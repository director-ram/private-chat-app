import type { NextRequest } from "next/server"
import type { ReadableStreamDefaultController } from "stream/web"

// In-memory message store and channel data
const channelMessages = new Map<string, any[]>()
const channelConnections = new Map<string, Set<ReadableStreamDefaultController>>()
const activeChannels = new Map<
  string,
  {
    host: string
    guest?: string
    timestamp: number
    status: "waiting" | "active" | "occupied"
    connections: number
  }
>()

export async function GET(request: NextRequest, { params }: { params: { channel: string } }) {
  const channel = params.channel
  const url = new URL(request.url)
  const username = url.searchParams.get("username")
  const role = url.searchParams.get("role")

  if (!username) {
    return new Response("Username required", { status: 400 })
  }

  // Initialize channel messages if it doesn't exist
  if (!channelMessages.has(channel)) {
    channelMessages.set(channel, [])
  }
  if (!channelConnections.has(channel)) {
    channelConnections.set(channel, new Set())
  }

  const connections = channelConnections.get(channel)!
  const channelData = activeChannels.get(channel)

  // Verify user is authorized for this channel
  if (channelData) {
    const isAuthorized = channelData.host === username || channelData.guest === username
    if (!isAuthorized) {
      return new Response(
        `data: ${JSON.stringify({
          type: "error",
          message: "You are not authorized to access this channel.",
        })}\n\n`,
        {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        },
      )
    }
  }

  const stream = new ReadableStream({
    start(controller: ReadableStreamDefaultController) {
      connections.add(controller)

      // Send existing messages
      const messages = channelMessages.get(channel) || []
      messages.forEach((message) => {
        controller.enqueue(`data: ${JSON.stringify({ type: "message", message })}\n\n`)
      })

      // Send connection confirmation with role info
      controller.enqueue(
        `data: ${JSON.stringify({
          type: "connected",
          message: `Connected as ${role === "host" ? "Host" : "Guest"}`,
          role: role,
          channelData: channelData,
        })}\n\n`,
      )

      // If this is a guest joining, notify the host and update channel status
      if (role === "guest" && channelData && channelData.status === "waiting") {
        // Update channel to active status
        activeChannels.set(channel, {
          ...channelData,
          status: "active",
          timestamp: Date.now(),
        })

        const joinMessage = {
          id: `system-${Date.now()}`,
          username: "System",
          content: `${username} has joined the love space! 💕`,
          type: "system",
          timestamp: Date.now(),
        }

        // Store the system message
        const messages = channelMessages.get(channel)!
        messages.push(joinMessage)

        // Broadcast to all connections
        const messageData = `data: ${JSON.stringify({ type: "message", message: joinMessage })}\n\n`
        connections.forEach((conn) => {
          try {
            conn.enqueue(messageData)
          } catch (error) {
            connections.delete(conn)
          }
        })
      }
    },
    cancel(controller: ReadableStreamDefaultController) {
      connections.delete(controller)

      // If no more connections, clean up the channel after a delay
      if (connections.size === 0) {
        setTimeout(() => {
          if (connections.size === 0) {
            activeChannels.delete(channel)
            channelMessages.delete(channel)
          }
        }, 30000) // 30 seconds delay
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
