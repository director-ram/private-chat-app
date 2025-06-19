"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, Send, Smile, ImageIcon, Heart, Crown, Users, Copy, Check } from "lucide-react"
import EmojiPicker from "@/components/emoji-picker"
import GifPicker from "@/components/gif-picker"

interface Message {
  id: string
  username: string
  content: string
  type: "text" | "gif" | "emoji" | "system"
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
  const [copied, setCopied] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  const channel = params.channel as string
  const username = searchParams.get("username") || "Anonymous"
  const role = searchParams.get("role") || "guest"

  const copyChannelNumber = async () => {
    await navigator.clipboard.writeText(channel)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    if (!channel || !username) {
      router.push("/")
      return
    }

    // Connect to Server-Sent Events
    const eventSource = new EventSource(
      `/api/chat/${channel}/stream?username=${encodeURIComponent(username)}&role=${role}`,
    )
    eventSourceRef.current = eventSource

    eventSource.onopen = () => {
      setIsConnected(true)
    }

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === "message") {
        setMessages((prev) => [...prev, data.message])
      } else if (data.type === "error") {
        alert("Channel Not Found")
        router.push("/")
      }
    }

    eventSource.onerror = () => {
      setIsConnected(false)
    }

    return () => {
      eventSource.close()
    }
  }, [channel, username, role, router])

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
    <div className="min-h-screen bg-gradient-to-br from-red-400 via-pink-500 to-rose-600 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 text-red-300/10 animate-pulse">
          <Heart className="h-12 w-12" />
        </div>
        <div className="absolute top-40 right-32 text-pink-300/10 animate-bounce">
          <Heart className="h-8 w-8" />
        </div>
        <div className="absolute bottom-32 left-40 text-rose-300/10 animate-pulse">
          <Heart className="h-10 w-10" />
        </div>
      </div>

      <div className="absolute inset-0 bg-black/5"></div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <Card className="m-4 mb-0 backdrop-blur-lg bg-white/95 border-0 shadow-xl ring-1 ring-red-200/50">
          <CardHeader className="pb-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-t-lg">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/")}
                className="text-red-600 hover:text-red-700 hover:bg-red-100"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Leave Love Space
              </Button>

              <CardTitle className="text-lg font-bold text-center flex items-center space-x-2">
                <span className="bg-gradient-to-r from-red-600 via-pink-600 to-rose-600 bg-clip-text text-transparent">
                  Love Space #{channel}
                </span>
                {role === "host" ? (
                  <Crown className="h-4 w-4 text-yellow-500" />
                ) : (
                  <Users className="h-4 w-4 text-pink-500" />
                )}
                <Heart className="h-4 w-4 text-red-500 animate-pulse" />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={copyChannelNumber}
                  className="h-6 w-6 p-0 text-red-600 hover:bg-red-100"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </Button>
              </CardTitle>

              <div className="flex items-center space-x-2">
                <div className="text-xs text-gray-700 text-center font-medium">
                  You are the {role === "host" ? "Host" : "Guest"}
                  {role === "host" && " 👑"}
                </div>
                <div className={`h-2 w-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`}></div>
                <span className="text-xs text-gray-600">{isConnected ? "Connected" : "Disconnected"}</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Messages */}
        <Card className="mx-4 flex-1 backdrop-blur-lg bg-white/95 border-0 shadow-xl ring-1 ring-red-200/50">
          <CardContent className="p-0 h-full">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <div className="bg-gradient-to-r from-red-100 to-pink-100 p-6 rounded-2xl">
                      <Heart className="h-12 w-12 mx-auto mb-4 text-red-400" />
                      <p className="text-lg font-medium text-red-600">No messages yet</p>
                      <p className="text-sm text-red-500 mt-2">Start spreading the love! 💕</p>
                    </div>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.type === "system"
                          ? "justify-center"
                          : message.username === username
                            ? "justify-end"
                            : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                          message.type === "system"
                            ? "bg-gradient-to-r from-red-100 to-pink-100 text-red-700 text-center text-sm font-medium"
                            : message.username === username
                              ? "bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg"
                              : "bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 shadow-md"
                        }`}
                      >
                        {message.username !== username && message.type !== "system" && (
                          <div className="text-xs opacity-70 mb-1 font-medium">{message.username}</div>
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

                        {message.type !== "system" && (
                          <div className="text-xs opacity-70 mt-2">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        )}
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
        <Card className="m-4 mt-0 backdrop-blur-lg bg-white/95 border-0 shadow-xl ring-1 ring-red-200/50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-100"
                >
                  <Smile className="h-4 w-4" />
                </Button>
                {showEmojiPicker && (
                  <div className="absolute bottom-full left-0 mb-2 z-50">
                    <EmojiPicker onEmojiSelect={handleEmojiSelect} />
                  </div>
                )}
              </div>

              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowGifPicker(!showGifPicker)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-100"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
                {showGifPicker && (
                  <div className="absolute bottom-full left-0 mb-2 z-50">
                    <GifPicker onGifSelect={handleGifSelect} />
                  </div>
                )}
              </div>

              <Input
                placeholder="Type your love message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 border-red-200 focus:border-red-400 focus:ring-red-400 bg-red-50/30"
              />

              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || !isConnected}
                className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg"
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
