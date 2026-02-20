"use client"

import { cn } from "@/lib/utils"
import type { Message } from "@/lib/types"
import { SqlViewer } from "@/components/sql/sql-viewer"
import { ResultsDisplay } from "@/components/results/results-display"
import { Clock, Database } from "lucide-react"
import { useRelativeTime } from "@/hooks/use-relative-time"

interface MessageBubbleProps {
  message: Message
  conversationId: string
  onSqlExecuted?: (
    messageId: string,
    results: Message["results"],
    visualization: Message["suggestedVisualization"],
    executionTimeMs: number
  ) => void
}

function MessageTimestamp({ dateString }: { dateString: string }) {
  const relative = useRelativeTime(dateString)
  return (
    <time
      dateTime={dateString}
      className="text-[10px] text-muted-foreground/60 select-none"
      title={new Date(dateString).toLocaleString()}
    >
      {relative}
    </time>
  )
}

export function MessageBubble({ message, conversationId, onSqlExecuted }: MessageBubbleProps) {
  if (message.role === "user") {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground leading-relaxed">
          {message.content}
        </div>
        <MessageTimestamp dateString={message.createdAt} />
      </div>
    )
  }

  return (
    <div className="flex justify-start">
      <div className="flex max-w-full flex-col gap-3 md:max-w-[85%]">
        {/* Text response */}
        <div className="text-sm text-foreground leading-relaxed">
          {message.content}
        </div>

        {/* SQL viewer */}
        {message.sql && (
          <SqlViewer
            sql={message.sql}
            conversationId={conversationId}
            messageId={message.id}
            onSqlExecuted={onSqlExecuted}
          />
        )}

        {/* Results */}
        {message.results && (
          <ResultsDisplay
            results={message.results}
            suggestedVisualization={message.suggestedVisualization ?? "table"}
          />
        )}

        {/* Metadata */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {message.results && (
            <span className="flex items-center gap-1">
              <Database className="size-3" />
              {message.results.rowCount} {message.results.rowCount === 1 ? "row" : "rows"}
            </span>
          )}
          {message.executionTimeMs !== undefined && (
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {message.executionTimeMs}ms
            </span>
          )}
          <MessageTimestamp dateString={message.createdAt} />
        </div>
      </div>
    </div>
  )
}
