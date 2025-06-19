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

// Add automatic cleanup for old channels (older than 24 hours)
const cleanupOldChannels = () => {
  const now = Date.now()
  const maxAge = 24 * 60 * 60 * 1000 // 24 hours

  for (const [channelId, channelData] of channels.entries()) {
    if (now - channelData.created > maxAge) {
      channels.delete(channelId)
    }
  }
}

// Run cleanup periodically
setInterval(cleanupOldChannels, 60 * 60 * 1000) // Every hour

export async function GET(request: NextRequest, { params }: { params: { channel: string } }) {
  const channel = decodeURIComponent(params.channel)
  const { searchParams } = new URL(request.url)
  const username = searchParams.get("username")

  if (!username) {
    return NextResponse.json({ error: "Username required" }, { status: 400 })
  }

  // Decode the username properly
  const decodedUsername = decodeURIComponent(username)

  // Clean up old channels
  cleanupOldChannels()

  // Get or create channel
  if (!channels.has(channel)) {
    channels.set(channel, {
      messages: [],
      participants: [],
      host: decodedUsername,
      created: Date.now(),
    })
  }

  const channelData = channels.get(channel)!

  // Add participant if not already in
  if (!channelData.participants.includes(decodedUsername)) {
    channelData.participants.push(decodedUsername)

    // Add system message for new participant (except for host)
    if (channelData.host !== decodedUsername && channelData.messages.length > 0) {
      const systemMessage = {
        id: `system-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        username: "System",
        content: `${decodedUsername} joined the love space 💕`,
        type: "system" as const,
        timestamp: Date.now(),
      }
      channelData.messages.push(systemMessage)
    }
  }

  // Return response with proper UTF-8 headers
  return new NextResponse(
    JSON.stringify({
      messages: channelData.messages,
      participants: channelData.participants,
      host: channelData.host,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    },
  )
}

export async function POST(request: NextRequest, { params }: { params: { channel: string } }) {
  const channel = decodeURIComponent(params.channel)

  try {
    // Parse the request body properly
    const body = await request.text()
    const { username, content, type = "text" } = JSON.parse(body)

    if (!username || !content) {
      return new NextResponse(JSON.stringify({ error: "Username and content required" }), {
        status: 400,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      })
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

    // Enhanced duplicate detection - check for exact content, user, type, and recent timestamp
    const isDuplicate = channelData.messages.some(
      (msg) =>
        msg.content === content && msg.username === username && msg.type === type && Date.now() - msg.timestamp < 10000, // Within 10 seconds
    )

    if (!isDuplicate) {
      const message = {
        id: `server-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        username,
        content,
        type,
        timestamp: Date.now(),
      }

      channelData.messages.push(message)

      // Keep only last 200 messages
      if (channelData.messages.length > 200) {
        channelData.messages = channelData.messages.slice(-200)
      }

      return new NextResponse(JSON.stringify({ success: true, message }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      })
    } else {
      // Return success but indicate it was a duplicate
      return new NextResponse(JSON.stringify({ success: true, message: null, duplicate: true }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      })
    }
  } catch (error) {
    console.error("Error parsing request:", error)
    return new NextResponse(JSON.stringify({ error: "Invalid request format" }), {
      status: 400,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    })
  }
}
