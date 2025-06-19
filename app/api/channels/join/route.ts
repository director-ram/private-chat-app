import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { channelNumber, username } = await request.json()

    if (!channelNumber || !username) {
      return NextResponse.json({
        success: false,
        message: "Channel number and username are required",
      })
    }

    // Always allow joining - validation happens in the chat API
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
