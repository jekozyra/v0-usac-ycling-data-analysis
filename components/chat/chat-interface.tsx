"use client"

import { useCallback, useEffect, useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ChatInput, type ChatInputHandle } from "@/components/chat/chat-input"
import { MessageList } from "@/components/chat/message-list"
import { WelcomeScreen } from "@/components/chat/welcome-screen"
import type { Conversation, ChatResponse, Message } from "@/lib/types"

interface ChatInterfaceProps {
  conversation: Conversation | null
  onRequestNewConversation?: (initialMessage: string) => void
  pendingMessage?: string | null
  onPendingMessageConsumed?: () => void
  chatInputRef?: React.RefObject<ChatInputHandle | null>
}

export function ChatInterface({
  conversation,
  onRequestNewConversation,
  pendingMessage,
  onPendingMessageConsumed,
  chatInputRef,
}: ChatInterfaceProps) {
  const queryClient = useQueryClient()
  const lastUserMessageRef = useRef<string | null>(null)

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      lastUserMessageRef.current = message
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversation?.id,
          message,
        }),
      })
      if (!res.ok) throw new Error("Failed to send message")
      return res.json() as Promise<ChatResponse>
    },
    onMutate: async (message) => {
      // Optimistically add user message
      if (!conversation) return
      const optimisticUserMessage: Message = {
        id: `temp-${Date.now()}`,
        role: "user",
        content: message,
        createdAt: new Date().toISOString(),
      }
      queryClient.setQueryData<Conversation>(
        ["conversation", conversation.id],
        (old) => {
          if (!old) return old
          return {
            ...old,
            messages: [...old.messages, optimisticUserMessage],
          }
        }
      )
    },
    onSuccess: (data) => {
      if (!conversation) return
      // Replace optimistic data with real data from server
      queryClient.setQueryData<Conversation>(
        ["conversation", conversation.id],
        (old) => {
          if (!old) return old
          return {
            ...old,
            messages: [...old.messages, data.message],
          }
        }
      )
      // Refetch conversation list for updated title
      queryClient.invalidateQueries({ queryKey: ["conversations"] })
    },
    onError: () => {
      // Revert optimistic update
      if (conversation) {
        queryClient.invalidateQueries({
          queryKey: ["conversation", conversation.id],
        })
      }
    },
  })

  // Auto-send pending message when conversation becomes available
  const hasSentPending = useRef(false)
  useEffect(() => {
    if (conversation && pendingMessage && !hasSentPending.current) {
      hasSentPending.current = true
      chatMutation.mutate(pendingMessage)
      onPendingMessageConsumed?.()
    }
    if (!pendingMessage) {
      hasSentPending.current = false
    }
  }, [conversation, pendingMessage, chatMutation, onPendingMessageConsumed])

  const handleSend = useCallback(
    (message: string) => {
      if (!conversation) return
      chatMutation.mutate(message)
    },
    [conversation, chatMutation]
  )

  const handleRetry = useCallback(() => {
    if (lastUserMessageRef.current && conversation) {
      chatMutation.mutate(lastUserMessageRef.current)
    }
  }, [chatMutation, conversation])

  const handleSqlExecuted = useCallback(
    (
      messageId: string,
      results: Message["results"],
      visualization: Message["suggestedVisualization"],
      executionTimeMs: number
    ) => {
      if (!conversation) return
      queryClient.setQueryData<Conversation>(
        ["conversation", conversation.id],
        (old) => {
          if (!old) return old
          return {
            ...old,
            messages: old.messages.map((m) =>
              m.id === messageId
                ? { ...m, results, suggestedVisualization: visualization, executionTimeMs }
                : m
            ),
          }
        }
      )
    },
    [conversation, queryClient]
  )

  if (!conversation) {
    return (
      <div className="flex flex-1 flex-col">
        <WelcomeScreen
          onSuggestionClick={(query) => onRequestNewConversation?.(query)}
        />
      </div>
    )
  }

  const hasMessages = conversation.messages.length > 0

  return (
    <div className="flex flex-1 flex-col">
      {hasMessages ? (
        <MessageList
          messages={conversation.messages}
          conversationId={conversation.id}
          isLoading={chatMutation.isPending}
          error={chatMutation.error}
          onRetry={handleRetry}
          onSqlExecuted={handleSqlExecuted}
        />
      ) : (
        <WelcomeScreen onSuggestionClick={handleSend} />
      )}
      <ChatInput ref={chatInputRef} onSend={handleSend} isLoading={chatMutation.isPending} />
    </div>
  )
}
