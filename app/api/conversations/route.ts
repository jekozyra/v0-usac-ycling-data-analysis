import { NextResponse } from "next/server"
import { listConversations, createConversation } from "@/lib/conversations"

export async function GET() {
  const conversations = listConversations()
  return NextResponse.json(conversations)
}

export async function POST() {
  const conversation = createConversation()
  return NextResponse.json(conversation)
}
