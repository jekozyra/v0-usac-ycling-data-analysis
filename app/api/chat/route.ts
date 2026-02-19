import { NextResponse } from "next/server"
import { addMessage, getConversation } from "@/lib/conversations"
import type { ChatRequest, QueryResults, VisualizationType } from "@/lib/types"

// --- MOCK DATA ---
// This is a stub. Replace the body of generateResponse() with your
// Anthropic NL-to-SQL pipeline when ready. The frontend expects
// the shape returned below.

function generateMockResponse(userMessage: string): {
  text: string
  sql: string
  results: QueryResults
  suggestedVisualization: VisualizationType
  executionTimeMs: number
} {
  const lowerMsg = userMessage.toLowerCase()

  // Return different mock data based on keywords
  if (lowerMsg.includes("top") || lowerMsg.includes("best") || lowerMsg.includes("win")) {
    return {
      text: "Here are the top riders by race wins. The data shows the most successful competitors in the selected time period.",
      sql: `SELECT rider_name, COUNT(*) as wins\nFROM results\nWHERE place = 1\nGROUP BY rider_name\nORDER BY wins DESC\nLIMIT 10;`,
      results: {
        columns: ["rider_name", "wins"],
        rows: [
          ["Alex Johnson", 47],
          ["Maria Garcia", 42],
          ["Chris Lee", 38],
          ["Sarah Miller", 35],
          ["James Wilson", 33],
          ["Emma Davis", 30],
          ["Ryan Brown", 28],
          ["Lisa Anderson", 25],
          ["David Martinez", 23],
          ["Amy Thomas", 21],
        ],
        rowCount: 10,
      },
      suggestedVisualization: "bar",
      executionTimeMs: 45,
    }
  }

  if (lowerMsg.includes("trend") || lowerMsg.includes("over time") || lowerMsg.includes("year")) {
    return {
      text: "Here is the trend of race participation over the years. You can see a general upward trend with some variation.",
      sql: `SELECT SUBSTR(race_date, 1, 4) as year, COUNT(DISTINCT rider_id) as participants\nFROM results\nGROUP BY year\nORDER BY year;`,
      results: {
        columns: ["year", "participants"],
        rows: [
          ["2018", 12450],
          ["2019", 13200],
          ["2020", 8100],
          ["2021", 11800],
          ["2022", 14500],
          ["2023", 15300],
          ["2024", 16100],
        ],
        rowCount: 7,
      },
      suggestedVisualization: "line",
      executionTimeMs: 62,
    }
  }

  if (lowerMsg.includes("category") || lowerMsg.includes("breakdown") || lowerMsg.includes("distribution")) {
    return {
      text: "Here is the breakdown by racing category. Road racing dominates the total count of results.",
      sql: `SELECT category, COUNT(*) as total_results\nFROM results\nGROUP BY category\nORDER BY total_results DESC;`,
      results: {
        columns: ["category", "total_results"],
        rows: [
          ["Road", 45200],
          ["Criterium", 32100],
          ["Time Trial", 18700],
          ["Cyclocross", 15400],
          ["Mountain Bike", 12800],
          ["Track", 8600],
        ],
        rowCount: 6,
      },
      suggestedVisualization: "pie",
      executionTimeMs: 38,
    }
  }

  // Default response
  return {
    text: "Here are the results for your query. The table below shows the matching data from the USAC results database.",
    sql: `SELECT rider_name, race_name, race_date, place, category\nFROM results\nWHERE race_date >= '2023-01-01'\nORDER BY race_date DESC\nLIMIT 10;`,
    results: {
      columns: ["rider_name", "race_name", "race_date", "place", "category"],
      rows: [
        ["Alex Johnson", "Boulder Road Race", "2023-09-15", 1, "Cat 1"],
        ["Maria Garcia", "Denver Criterium", "2023-09-10", 2, "Cat 1"],
        ["Chris Lee", "Colorado Springs TT", "2023-09-08", 1, "Cat 2"],
        ["Sarah Miller", "Fort Collins CX", "2023-09-03", 3, "Cat 1"],
        ["James Wilson", "Pueblo Circuit Race", "2023-08-28", 1, "Cat 3"],
        ["Emma Davis", "Durango MTB Classic", "2023-08-22", 2, "Cat 2"],
        ["Ryan Brown", "Aspen Hill Climb", "2023-08-15", 1, "Cat 1"],
        ["Lisa Anderson", "Vail Time Trial", "2023-08-10", 4, "Cat 2"],
      ],
      rowCount: 8,
    },
    suggestedVisualization: "table",
    executionTimeMs: 31,
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequest

    if (!body.conversationId || !body.message) {
      return NextResponse.json(
        { error: "conversationId and message are required" },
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

    // Add user message
    addMessage(body.conversationId, "user", body.message)

    // Generate response (stub - replace with Anthropic + SQLite pipeline)
    const mockResponse = generateMockResponse(body.message)

    // Add assistant message
    const assistantMessage = addMessage(
      body.conversationId,
      "assistant",
      mockResponse.text,
      {
        sql: mockResponse.sql,
        results: mockResponse.results,
        suggestedVisualization: mockResponse.suggestedVisualization,
        executionTimeMs: mockResponse.executionTimeMs,
      }
    )

    return NextResponse.json({ message: assistantMessage })
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
