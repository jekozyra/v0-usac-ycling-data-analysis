import { v4 as uuid } from "uuid"
import type { Conversation, ConversationSummary, Message, QueryResults, VisualizationType } from "./types"

const conversations = new Map<string, Conversation>()

export function listConversations(): ConversationSummary[] {
  return Array.from(conversations.values())
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((c) => ({
      id: c.id,
      title: c.title,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      messageCount: c.messages.length,
    }))
}

export function getConversation(id: string): Conversation | undefined {
  return conversations.get(id)
}

export function createConversation(): Conversation {
  const now = new Date().toISOString()
  const conversation: Conversation = {
    id: uuid(),
    title: "New conversation",
    messages: [],
    createdAt: now,
    updatedAt: now,
  }
  conversations.set(conversation.id, conversation)
  return conversation
}

export function deleteConversation(id: string): boolean {
  return conversations.delete(id)
}

export function addMessage(
  conversationId: string,
  role: "user" | "assistant",
  content: string,
  extra?: {
    sql?: string
    results?: QueryResults
    suggestedVisualization?: VisualizationType
    executionTimeMs?: number
  }
): Message | null {
  const conversation = conversations.get(conversationId)
  if (!conversation) return null

  const message: Message = {
    id: uuid(),
    role,
    content,
    createdAt: new Date().toISOString(),
    ...extra,
  }

  conversation.messages.push(message)
  conversation.updatedAt = new Date().toISOString()

  // Auto-generate title from first user message
  if (role === "user" && conversation.messages.filter((m) => m.role === "user").length === 1) {
    conversation.title = content.length > 60 ? content.slice(0, 57) + "..." : content
  }

  return message
}

export function renameConversation(id: string, title: string): boolean {
  const conversation = conversations.get(id)
  if (!conversation) return false
  conversation.title = title
  conversation.updatedAt = new Date().toISOString()
  return true
}

export function updateMessageResults(
  conversationId: string,
  messageId: string,
  results: QueryResults,
  suggestedVisualization: VisualizationType,
  executionTimeMs: number
): boolean {
  const conversation = conversations.get(conversationId)
  if (!conversation) return false

  const message = conversation.messages.find((m) => m.id === messageId)
  if (!message) return false

  message.results = results
  message.suggestedVisualization = suggestedVisualization
  message.executionTimeMs = executionTimeMs
  conversation.updatedAt = new Date().toISOString()

  return true
}
