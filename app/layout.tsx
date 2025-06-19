import type React from "react"
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Love Chat",
  description: "Connect hearts across the digital world 💕",
  generator: "v0.dev",
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M16 28c-1 0-2-0.5-2.5-1.5C8 20 4 16 4 11c0-4 3-7 7-7 2 0 4 1 5 2.5C17 5 19 4 21 4c4 0 7 3 7 7 0 5-4 9-9.5 15.5C18 27.5 17 28 16 28z' fill='%23dc2626'/></svg>",
        type: "image/svg+xml",
      },
    ],
    shortcut:
      "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M16 28c-1 0-2-0.5-2.5-1.5C8 20 4 16 4 11c0-4 3-7 7-7 2 0 4 1 5 2.5C17 5 19 4 21 4c4 0 7 3 7 7 0 5-4 9-9.5 15.5C18 27.5 17 28 16 28z' fill='%23dc2626'/></svg>",
    apple:
      "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M16 28c-1 0-2-0.5-2.5-1.5C8 20 4 16 4 11c0-4 3-7 7-7 2 0 4 1 5 2.5C17 5 19 4 21 4c4 0 7 3 7 7 0 5-4 9-9.5 15.5C18 27.5 17 28 16 28z' fill='%23dc2626'/></svg>",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><defs><linearGradient id='heart-gradient' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' style='stop-color:%23dc2626'/><stop offset='50%25' style='stop-color:%23ef4444'/><stop offset='100%25' style='stop-color:%23f87171'/></linearGradient></defs><path d='M16 28c-1 0-2-0.5-2.5-1.5C8 20 4 16 4 11c0-4 3-7 7-7 2 0 4 1 5 2.5C17 5 19 4 21 4c4 0 7 3 7 7 0 5-4 9-9.5 15.5C18 27.5 17 28 16 28z' fill='url(%23heart-gradient)' stroke='%23991b1b' strokeWidth='0.5'/></svg>"
        />
        <link
          rel="apple-touch-icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 180'><defs><linearGradient id='heart-gradient-large' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' style='stop-color:%23dc2626'/><stop offset='50%25' style='stop-color:%23ef4444'/><stop offset='100%25' style='stop-color:%23f87171'/></linearGradient></defs><rect width='180' height='180' fill='%23fef2f2' rx='20'/><path d='M90 140c-5 0-10-2.5-12.5-7.5C60 110 40 95 40 70c0-20 15-35 35-35 10 0 20 5 25 12.5C105 40 115 35 125 35c20 0 35 15 35 35 0 25-20 40-37.5 62.5C120 137.5 95 140 90 140z' fill='url(%23heart-gradient-large)' stroke='%23991b1b' strokeWidth='2'/></svg>"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
