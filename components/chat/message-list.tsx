"use client"

import { useEffect, useRef } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageBubble } from "@/components/chat/message-bubble"
import { ThinkingIndicator } from "@/components/chat/thinking-indicator"
import type { Message } from "@/lib/types"

interface MessageListProps {
  messages: Message[]
  conversationId: string
  isLoading?: boolean
  error?: Error | null
  onRetry?: () => void
  onSqlExecuted?: (
    messageId: string,
    results: Message["results"],
    visualization: Message["suggestedVisualization"],
    executionTimeMs: number
  ) => void
}

export function MessageList({
  messages,
  conversationId,
  isLoading,
  error,
  onRetry,
  onSqlExecuted,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading, error])

  return (
    <ScrollArea className="flex-1">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            conversationId={conversationId}
            onSqlExecuted={onSqlExecuted}
          />
        ))}

        {/* Error state with retry */}
        {error && !isLoading && (
          <div className="flex justify-start">
            <div className="flex max-w-[85%] flex-col gap-2 rounded-2xl rounded-bl-md border border-destructive/30 bg-destructive/5 px-4 py-3">
              <p className="text-sm text-destructive">
                Something went wrong: {error.message || "Failed to get a response."}
              </p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="self-start rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground transition-colors hover:bg-destructive/90"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Thinking indicator */}
        {isLoading && <ThinkingIndicator />}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}
