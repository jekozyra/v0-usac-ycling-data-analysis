"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { ChevronDown, ChevronRight, Code, Pencil, Play, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Message, ExecuteSqlResponse } from "@/lib/types"

interface SqlViewerProps {
  sql: string
  conversationId: string
  messageId: string
  onSqlExecuted?: (
    messageId: string,
    results: Message["results"],
    visualization: Message["suggestedVisualization"],
    executionTimeMs: number
  ) => void
}

// Lightweight SQL keyword highlighting
function highlightSql(sql: string): React.ReactNode[] {
  const keywords = /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|LIMIT|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|AS|COUNT|SUM|AVG|MIN|MAX|DISTINCT|HAVING|UNION|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|LIKE|BETWEEN|IS|NULL|DESC|ASC|SUBSTR|CASE|WHEN|THEN|ELSE|END)\b/gi

  const parts = sql.split(keywords)
  return parts.map((part, i) => {
    if (keywords.test(part)) {
      return (
        <span key={i} className="text-chart-1 font-semibold">
          {part.toUpperCase()}
        </span>
      )
    }
    // Reset lastIndex since we're using a global regex
    keywords.lastIndex = 0
    return <span key={i}>{part}</span>
  })
}

export function SqlViewer({ sql, conversationId, messageId, onSqlExecuted }: SqlViewerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedSql, setEditedSql] = useState(sql)

  const executeMutation = useMutation({
    mutationFn: async (sqlToRun: string) => {
      const res = await fetch("/api/execute-sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sql: sqlToRun,
          conversationId,
          messageId,
        }),
      })
      if (!res.ok) throw new Error("Failed to execute SQL")
      return res.json() as Promise<ExecuteSqlResponse>
    },
    onSuccess: (data) => {
      onSqlExecuted?.(
        messageId,
        data.results,
        data.suggestedVisualization,
        data.executionTimeMs
      )
      setIsEditing(false)
    },
  })

  return (
    <div className="rounded-lg border border-border bg-muted/30">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center gap-2 px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {isExpanded ? (
          <ChevronDown className="size-3.5" />
        ) : (
          <ChevronRight className="size-3.5" />
        )}
        <Code className="size-3.5" />
        <span className="font-medium">SQL Query</span>
      </button>

      {/* Content */}
      {isExpanded && (
        <div className="border-t border-border">
          {isEditing ? (
            <div className="flex flex-col gap-2 p-3">
              <textarea
                value={editedSql}
                onChange={(e) => setEditedSql(e.target.value)}
                className={cn(
                  "min-h-[100px] w-full resize-y rounded-md border border-input bg-background p-3 font-mono text-xs",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
                spellCheck={false}
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => executeMutation.mutate(editedSql)}
                  disabled={executeMutation.isPending}
                  className="gap-1.5"
                >
                  <Play className="size-3" />
                  {executeMutation.isPending ? "Running..." : "Run"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(false)
                    setEditedSql(sql)
                  }}
                  className="gap-1.5"
                >
                  <X className="size-3" />
                  Cancel
                </Button>
              </div>
              {executeMutation.isError && (
                <p className="text-xs text-destructive">
                  Failed to execute query. Please check your SQL.
                </p>
              )}
            </div>
          ) : (
            <div className="relative">
              <pre className="overflow-x-auto p-3 pr-24 font-mono text-xs leading-relaxed">
                <code>{highlightSql(sql)}</code>
              </pre>
              <div className="absolute right-2 top-2 flex items-center gap-1">
                <CopyButton value={sql} />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(true)
                    setEditedSql(sql)
                  }}
                  className="gap-1.5 text-xs text-muted-foreground"
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
