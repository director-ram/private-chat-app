import { type NextRequest, NextResponse } from "next/server"

// In-memory message store
const channelMessages = new Map<string, any[]>()
const channelConnections = new Map<string, Set<ReadableStreamDefaultController>>()

export async function POST(request: NextRequest, { params }: { params: { channel: string } }) {
  try {
    const channel = params.channel
    const { username, content, type = "text" } = await request.json()

    if (!username || !content) {
      return NextResponse.json({ success: false, message: "Username and content required" })
    }

    const message = {
      id: Date.now().toString(),
      username,
      content,
      type,
      timestamp: Date.now(),
    }

    // Store message
    if (!channelMessages.has(channel)) {
      channelMessages.set(channel, [])
    }
    const messages = channelMessages.get(channel)!
    messages.push(message)

    // Keep only last 100 messages
    if (messages.length > 100) {
      messages.splice(0, messages.length - 100)
    }

    // Broadcast to all connections in this channel
    const connections = channelConnections.get(channel)
    if (connections) {
      const messageData = `data: ${JSON.stringify({ type: "message", message })}\n\n`
      connections.forEach((controller) => {
        try {
          controller.enqueue(messageData)
        } catch (error) {
          // Remove dead connections
          connections.delete(controller)
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server error" })
  }
}
