"use client"

import { useEffect, useRef } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageBubble } from "@/components/chat/message-bubble"
import type { Message } from "@/lib/types"

interface MessageListProps {
  messages: Message[]
  conversationId: string
  onSqlExecuted?: (
    messageId: string,
    results: Message["results"],
    visualization: Message["suggestedVisualization"],
    executionTimeMs: number
  ) => void
}

export function MessageList({ messages, conversationId, onSqlExecuted }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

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
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}
