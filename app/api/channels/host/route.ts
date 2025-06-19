import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    // Parse the request body properly to handle UTF-8 characters
    const body = await request.text()
    const { channelNumber, username } = JSON.parse(body)

    if (!channelNumber || !username) {
      return new NextResponse(
        JSON.stringify({
          success: false,
          message: "Channel number and username are required",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
        },
      )
    }

    // Always allow hosting - channel creation happens in the chat API
    return new NextResponse(
      JSON.stringify({
        success: true,
        message: "Channel created successfully!",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    )
  } catch (error) {
    return new NextResponse(
      JSON.stringify({
        success: false,
        message: "Server error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    )
  }
}
