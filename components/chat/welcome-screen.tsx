"use client"

import { Database } from "lucide-react"

const SUGGESTED_QUERIES = [
  "Show me the top 10 riders by race wins in 2023",
  "What categories had the most races in Colorado?",
  "Compare race participation trends from 2010-2023",
  "Which states had the most events last year?",
]

interface WelcomeScreenProps {
  onSuggestionClick: (query: string) => void
}

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4">
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
          <Database className="size-6 text-muted-foreground" />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold text-foreground text-balance">
            USAC Results Explorer
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed text-balance">
            Ask questions about USA Cycling results from 2002 to present. Your
            questions are translated to SQL and the results are displayed as
            tables and charts.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Try asking
          </p>
          {SUGGESTED_QUERIES.map((query) => (
            <button
              key={query}
              onClick={() => onSuggestionClick(query)}
              className="rounded-lg border border-border bg-card px-4 py-3 text-left text-sm text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {query}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
