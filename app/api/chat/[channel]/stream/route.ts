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

  // Strict access control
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

    // Check connection limits - only allow 2 connections max (host + guest)
    if (connections.size >= 2) {
      return new Response(
        `data: ${JSON.stringify({
          type: "error",
          message: "Channel is currently occupied.",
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

      // Update connection count
      if (channelData) {
        activeChannels.set(channel, {
          ...channelData,
          connections: connections.size,
          status: connections.size >= 2 ? "occupied" : channelData.status,
        })
      }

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

      // If this is a guest joining, notify the host
      if (role === "guest" && channelData) {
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

      // Update connection count
      const channelData = activeChannels.get(channel)
      if (channelData) {
        activeChannels.set(channel, {
          ...channelData,
          connections: connections.size,
          status: connections.size === 0 ? "waiting" : channelData.status,
        })
      }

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
