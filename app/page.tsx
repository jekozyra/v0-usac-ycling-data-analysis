"use client"

import { useState, useCallback, useRef } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { ConversationSidebar } from "@/components/chat/conversation-sidebar"
import { ChatInterface } from "@/components/chat/chat-interface"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import type { ConversationSummary, Conversation } from "@/lib/types"
import type { ChatInputHandle } from "@/components/chat/chat-input"

export default function Home() {
  const queryClient = useQueryClient()
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [pendingMessage, setPendingMessage] = useState<string | null>(null)
  const chatInputRef = useRef<ChatInputHandle>(null)

  // Build a ref that points to the underlying textarea for keyboard shortcuts
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const textareaCallbackRef = useCallback(() => {
    textareaRef.current = chatInputRef.current?.getTextarea() ?? null
  }, [])

  // We re-derive every render, which is fine since it's cheap
  textareaRef.current = chatInputRef.current?.getTextarea() ?? null

  // Fetch conversation list
  const { data: conversations = [] } = useQuery<ConversationSummary[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      const res = await fetch("/api/conversations")
      if (!res.ok) throw new Error("Failed to fetch conversations")
      return res.json()
    },
  })

  // Fetch active conversation
  const { data: activeConversation = null } = useQuery<Conversation | null>({
    queryKey: ["conversation", activeConversationId],
    queryFn: async () => {
      if (!activeConversationId) return null
      const res = await fetch(`/api/conversations/${activeConversationId}`)
      if (!res.ok) throw new Error("Failed to fetch conversation")
      return res.json()
    },
    enabled: !!activeConversationId,
  })

  // Create new conversation
  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/conversations", { method: "POST" })
      if (!res.ok) throw new Error("Failed to create conversation")
      return res.json() as Promise<Conversation>
    },
    onSuccess: (data) => {
      setActiveConversationId(data.id)
      queryClient.invalidateQueries({ queryKey: ["conversations"] })
    },
  })

  // Delete conversation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete conversation")
    },
    onSuccess: (_, deletedId) => {
      if (activeConversationId === deletedId) {
        setActiveConversationId(null)
      }
      queryClient.invalidateQueries({ queryKey: ["conversations"] })
    },
  })

  const handleNewConversation = useCallback(() => {
    setPendingMessage(null)
    createMutation.mutate()
  }, [createMutation])

  const handleNewConversationWithMessage = useCallback(
    (initialMessage: string) => {
      setPendingMessage(initialMessage)
      createMutation.mutate()
    },
    [createMutation]
  )

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConversationId(id)
  }, [])

  const handleDeleteConversation = useCallback(
    (id: string) => {
      deleteMutation.mutate(id)
    },
    [deleteMutation]
  )

  // Keyboard shortcuts: Cmd/Ctrl+N, /, Escape
  useKeyboardShortcuts({
    onNewConversation: handleNewConversation,
    chatInputRef: textareaRef,
  })

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <ConversationSidebar
        conversations={conversations}
        activeId={activeConversationId}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />
      <main className="flex flex-1 flex-col">
        <ChatInterface
          conversation={activeConversation}
          onRequestNewConversation={handleNewConversationWithMessage}
          pendingMessage={pendingMessage}
          onPendingMessageConsumed={() => setPendingMessage(null)}
          chatInputRef={chatInputRef}
        />
      </main>
    </div>
  )
}
