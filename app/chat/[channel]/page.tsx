"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, Send, Smile, ImageIcon, Heart, Crown, Users } from "lucide-react"
import EmojiPicker from "@/components/emoji-picker"
import GifPicker from "@/components/gif-picker"

interface Message {
  id: string
  username: string
  content: string
  type: "text" | "gif" | "emoji"
  timestamp: number
}

export default function ChatPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isConnected, setIsConnected] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showGifPicker, setShowGifPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  const channel = params.channel as string
  const username = searchParams.get("username") || "Anonymous"
  const role = searchParams.get("role") || "guest"

  useEffect(() => {
    if (!channel || !username) {
      router.push("/")
      return
    }

    // Connect to Server-Sent Events
    const eventSource = new EventSource(`/api/chat/${channel}/stream?username=${encodeURIComponent(username)}`)
    eventSourceRef.current = eventSource

    eventSource.onopen = () => {
      setIsConnected(true)
    }

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === "message") {
        setMessages((prev) => [...prev, data.message])
      } else if (data.type === "error") {
        alert(data.message)
        router.push("/")
      }
    }

    eventSource.onerror = () => {
      setIsConnected(false)
    }

    return () => {
      eventSource.close()
    }
  }, [channel, username, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async (content: string, type: "text" | "gif" | "emoji" = "text") => {
    if (!content.trim()) return

    try {
      await fetch(`/api/chat/${channel}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, content, type }),
      })

      if (type === "text") {
        setNewMessage("")
      }
    } catch (error) {
      console.error("Failed to send message:", error)
    }
  }

  const handleSendMessage = () => {
    sendMessage(newMessage)
  }

  const handleEmojiSelect = (emoji: string) => {
    setNewMessage((prev) => prev + emoji)
    setShowEmojiPicker(false)
  }

  const handleGifSelect = (gifUrl: string) => {
    sendMessage(gifUrl, "gif")
    setShowGifPicker(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500">
      <div className="absolute inset-0 bg-black/10"></div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <Card className="m-4 mb-0 backdrop-blur-sm bg-white/90 border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/")}
                className="text-purple-600 hover:text-purple-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Leave Chat
              </Button>

              <CardTitle className="text-lg font-semibold text-center flex items-center space-x-2">
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Channel #{channel}
                </span>
                {role === "host" ? (
                  <Crown className="h-4 w-4 text-yellow-500" />
                ) : (
                  <Users className="h-4 w-4 text-blue-500" />
                )}
                <Heart className="h-4 w-4 text-pink-500 animate-pulse" />
              </CardTitle>

              <div className="flex items-center space-x-2">
                <div className="text-xs text-gray-600 text-center">
                  You are the {role === "host" ? "Host" : "Guest"}
                  {role === "host" && " - Share this channel number with someone special!"}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`}></div>
                <span className="text-xs text-gray-600">{isConnected ? "Connected" : "Disconnected"}</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Messages */}
        <Card className="mx-4 flex-1 backdrop-blur-sm bg-white/90 border-0 shadow-lg">
          <CardContent className="p-0 h-full">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Heart className="h-8 w-8 mx-auto mb-2 text-pink-400" />
                    <p>No messages yet. Start the conversation! 💕</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.username === username ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                          message.username === username
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {message.username !== username && (
                          <div className="text-xs opacity-70 mb-1">{message.username}</div>
                        )}

                        {message.type === "gif" ? (
                          <img
                            src={message.content || "/placeholder.svg"}
                            alt="GIF"
                            className="rounded-lg max-w-full h-auto"
                            style={{ maxHeight: "200px" }}
                          />
                        ) : (
                          <div className="break-words">{message.content}</div>
                        )}

                        <div className="text-xs opacity-70 mt-1">
                          {new Date(message.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Input */}
        <Card className="m-4 mt-0 backdrop-blur-sm bg-white/90 border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="text-purple-600 hover:text-purple-700"
                >
                  <Smile className="h-4 w-4" />
                </Button>
                {showEmojiPicker && (
                  <div className="absolute bottom-full left-0 mb-2">
                    <EmojiPicker onEmojiSelect={handleEmojiSelect} />
                  </div>
                )}
              </div>

              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowGifPicker(!showGifPicker)}
                  className="text-purple-600 hover:text-purple-700"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
                {showGifPicker && (
                  <div className="absolute bottom-full left-0 mb-2">
                    <GifPicker onGifSelect={handleGifSelect} />
                  </div>
                )}
              </div>

              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 border-purple-200 focus:border-purple-400 focus:ring-purple-400"
              />

              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || !isConnected}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
