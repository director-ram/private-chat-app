import { type NextRequest, NextResponse } from "next/server"

// In-memory store for active channels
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

export async function POST(request: NextRequest) {
  try {
    const { channelNumber, username } = await request.json()

    if (!channelNumber || !username) {
      return NextResponse.json({
        success: false,
        message: "Channel number and username are required",
      })
    }

    // Check if channel exists and is hosted
    const existingChannel = activeChannels.get(channelNumber)

    if (!existingChannel) {
      return NextResponse.json({
        success: false,
        message: "Channel not found. Make sure the channel number is correct and the host is online.",
      })
    }

    // Check if channel is still active (within last 15 minutes)
    const now = Date.now()
    const channelAge = now - existingChannel.timestamp
    const maxAge = 15 * 60 * 1000 // 15 minutes

    if (channelAge >= maxAge) {
      activeChannels.delete(channelNumber)
      return NextResponse.json({
        success: false,
        message: "Channel has expired. Please ask the host to create a new channel.",
      })
    }

    // Strict access control: Only allow if channel is in "waiting" status
    if (existingChannel.status === "occupied" || existingChannel.connections >= 1) {
      return NextResponse.json({
        success: false,
        message: "Channel not found or is currently occupied.",
      })
    }

    // Check if channel already has a guest
    if (existingChannel.guest) {
      return NextResponse.json({
        success: false,
        message: "Channel not found.",
      })
    }

    // Check if user is trying to join their own hosted channel
    if (existingChannel.host === username) {
      return NextResponse.json({
        success: false,
        message: "You cannot join your own hosted channel. Share the channel number with someone else.",
      })
    }

    // Add guest to the channel and mark as occupied
    activeChannels.set(channelNumber, {
      ...existingChannel,
      guest: username,
      status: "occupied",
      connections: 1,
      timestamp: now, // Update timestamp
    })

    return NextResponse.json({
      success: true,
      message: "Successfully joined the channel!",
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Server error",
    })
  }
}
