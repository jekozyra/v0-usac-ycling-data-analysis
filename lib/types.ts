export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: string
  updatedAt: string
}

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  sql?: string
  results?: QueryResults
  suggestedVisualization?: VisualizationType
  executionTimeMs?: number
  createdAt: string
}

export interface QueryResults {
  columns: string[]
  rows: (string | number | null)[][]
  rowCount: number
}

export type VisualizationType = "table" | "bar" | "line" | "pie"

export interface ConversationSummary {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messageCount: number
}

export interface ChatRequest {
  conversationId: string
  message: string
}

export interface ChatResponse {
  message: Message
}

export interface ExecuteSqlRequest {
  sql: string
  conversationId: string
  messageId: string
}

export interface ExecuteSqlResponse {
  results: QueryResults
  suggestedVisualization: VisualizationType
  executionTimeMs: number
}
