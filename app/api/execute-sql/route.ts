import { NextResponse } from "next/server"
import { updateMessageResults, getConversation } from "@/lib/conversations"
import type { ExecuteSqlRequest, QueryResults, VisualizationType } from "@/lib/types"

// --- STUB ---
// Replace this with actual SQLite execution via better-sqlite3
// and visualization suggestion logic.

function executeMockSql(sql: string): {
  results: QueryResults
  suggestedVisualization: VisualizationType
  executionTimeMs: number
} {
  const lowerSql = sql.toLowerCase()

  // Very basic heuristic for mock data
  const hasGroupBy = lowerSql.includes("group by")
  const hasCount = lowerSql.includes("count(")
  const hasOrderBy = lowerSql.includes("order by")

  if (hasGroupBy && hasCount) {
    return {
      results: {
        columns: ["group", "count"],
        rows: [
          ["Group A", 150],
          ["Group B", 120],
          ["Group C", 95],
          ["Group D", 78],
          ["Group E", 45],
        ],
        rowCount: 5,
      },
      suggestedVisualization: "bar",
      executionTimeMs: 28,
    }
  }

  return {
    results: {
      columns: ["col1", "col2", "col3"],
      rows: [
        ["value1", "value2", 100],
        ["value3", "value4", 200],
        ["value5", "value6", 300],
      ],
      rowCount: 3,
    },
    suggestedVisualization: "table",
    executionTimeMs: 15,
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ExecuteSqlRequest

    if (!body.sql || !body.conversationId || !body.messageId) {
      return NextResponse.json(
        { error: "sql, conversationId, and messageId are required" },
        { status: 400 }
      )
    }

    const conversation = getConversation(body.conversationId)
    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      )
    }

    // Execute SQL (stub)
    const result = executeMockSql(body.sql)

    // Update the message in the conversation
    updateMessageResults(
      body.conversationId,
      body.messageId,
      result.results,
      result.suggestedVisualization,
      result.executionTimeMs
    )

    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
