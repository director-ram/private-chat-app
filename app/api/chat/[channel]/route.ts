import { type NextRequest, NextResponse } from "next/server"

// Simple in-memory storage
const channels = new Map<
  string,
  {
    messages: any[]
    participants: string[]
    host: string
    created: number
  }
>()

export async function GET(request: NextRequest, { params }: { params: { channel: string } }) {
  const channel = params.channel
  const { searchParams } = new URL(request.url)
  const username = searchParams.get("username")

  if (!username) {
    return NextResponse.json({ error: "Username required" }, { status: 400 })
  }

  // Get or create channel
  if (!channels.has(channel)) {
    channels.set(channel, {
      messages: [],
      participants: [],
      host: username,
      created: Date.now(),
    })
  }

  const channelData = channels.get(channel)!

  // Add participant if not already in
  if (!channelData.participants.includes(username)) {
    channelData.participants.push(username)
  }

  return NextResponse.json({
    messages: channelData.messages,
    participants: channelData.participants,
    host: channelData.host,
  })
}

export async function POST(request: NextRequest, { params }: { params: { channel: string } }) {
  const channel = params.channel
  const { username, content, type = "text" } = await request.json()

  if (!username || !content) {
    return NextResponse.json({ error: "Username and content required" }, { status: 400 })
  }

  const message = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    username,
    content,
    type,
    timestamp: Date.now(),
  }

  // Get or create channel
  if (!channels.has(channel)) {
    channels.set(channel, {
      messages: [],
      participants: [username],
      host: username,
      created: Date.now(),
    })
  }

  const channelData = channels.get(channel)!
  channelData.messages.push(message)

  // Keep only last 100 messages
  if (channelData.messages.length > 100) {
    channelData.messages = channelData.messages.slice(-100)
  }

  return NextResponse.json({ success: true, message })
}
