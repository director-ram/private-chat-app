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

    // Check if channel already exists
    const existingChannel = activeChannels.get(channelNumber)

    if (existingChannel) {
      // Check if the channel is still active (within last 15 minutes)
      const now = Date.now()
      const channelAge = now - existingChannel.timestamp
      const maxAge = 15 * 60 * 1000 // 15 minutes

      if (channelAge < maxAge) {
        return NextResponse.json({
          success: false,
          message: "This channel number is already in use. Please choose a different number.",
        })
      } else {
        // Channel is old, remove it
        activeChannels.delete(channelNumber)
      }
    }

    // Create new channel with host
    activeChannels.set(channelNumber, {
      host: username,
      timestamp: Date.now(),
      status: "waiting", // Host is waiting for a guest
    })

    return NextResponse.json({
      success: true,
      message: "Channel created successfully! Share the channel number with someone to start chatting.",
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Server error",
    })
  }
}
