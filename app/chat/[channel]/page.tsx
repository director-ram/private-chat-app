"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, Smile, ImageIcon, Heart, Crown, Users, Copy, Check, Wifi, WifiOff } from "lucide-react"
import EmojiPicker from "@/components/emoji-picker"
import GifPicker from "@/components/gif-picker"

// Add these imports at the top
import { saveChatData, loadChatData } from "@/lib/cookies"

interface Message {
  id: string
  username: string
  content: string
  type: "text" | "gif" | "emoji" | "system"
  timestamp: number
  isLocal?: boolean // Add flag to track local messages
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
  const [connectionStatus, setConnectionStatus] = useState("Connecting...")
  const [participants, setParticipants] = useState<string[]>([])
  const [host, setHost] = useState<string>("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const pollingRef = useRef<NodeJS.Timeout | null>(null)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const [isDataLoaded, setIsDataLoaded] = useState(false)
  // Add ref to track pending messages
  const pendingMessagesRef = useRef<Set<string>>(new Set())

  const channel = params.channel as string
  const username = searchParams.get("username") || "Anonymous"
  const role = searchParams.get("role") || "guest"

  // Update page title when in chat
  useEffect(() => {
    document.title = `Love Chat - ${channel}`
    return () => {
      document.title = "Love Chat"
    }
  }, [channel])

  const copyChannelNumber = async () => {
    await navigator.clipboard.writeText(channel)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Improved duplicate detection function
  const isDuplicateMessage = (newMsg: Message, existingMessages: Message[]) => {
    return existingMessages.some(
      (msg) =>
        msg.id === newMsg.id ||
        (msg.content === newMsg.content &&
          msg.username === newMsg.username &&
          msg.type === newMsg.type &&
          Math.abs(msg.timestamp - newMsg.timestamp) < 5000), // Within 5 seconds
    )
  }

  // Update the polling function with better duplicate handling
  const pollMessages = async () => {
    try {
      // Properly encode the username for URL
      const encodedUsername = encodeURIComponent(username)
      const response = await fetch(`/api/chat/${encodeURIComponent(channel)}?username=${encodedUsername}`)

      if (response.ok) {
        const serverData = await response.json()

        // Load cached data from cookies
        const cachedData = loadChatData(channel)

        let finalMessages = serverData.messages || []
        let finalParticipants = serverData.participants || []
        let finalHost = serverData.host || ""

        // If we have cached data and server data is empty or older, use cached data
        if (cachedData && (!serverData.messages || serverData.messages.length === 0)) {
          finalMessages = cachedData.messages || []
          finalParticipants = cachedData.participants || []
          finalHost = cachedData.host || ""
        } else if (cachedData && serverData.messages) {
          // Merge cached and server messages with improved duplicate removal
          const allMessages = [...(cachedData.messages || []), ...serverData.messages]
          const uniqueMessages: Message[] = []

          allMessages.forEach((message) => {
            if (!isDuplicateMessage(message, uniqueMessages)) {
              uniqueMessages.push(message)
            }
          })

          // Sort by timestamp
          finalMessages = uniqueMessages.sort((a, b) => a.timestamp - b.timestamp)

          // Merge participants
          const allParticipants = [...(cachedData.participants || []), ...serverData.participants]
          finalParticipants = [...new Set(allParticipants)]

          finalHost = serverData.host || cachedData.host || ""
        }

        // Remove local flags and clear pending messages that are now confirmed
        finalMessages = finalMessages.map((msg) => {
          if (msg.isLocal && pendingMessagesRef.current.has(msg.id)) {
            pendingMessagesRef.current.delete(msg.id)
            return { ...msg, isLocal: false }
          }
          return msg
        })

        setMessages(finalMessages)
        setParticipants(finalParticipants)
        setHost(finalHost)
        setIsConnected(true)
        setConnectionStatus("Connected")
        setIsDataLoaded(true)

        // Save merged data to cookies
        saveChatData(channel, finalMessages, finalParticipants, finalHost)
      } else {
        throw new Error("Failed to fetch messages")
      }
    } catch (error) {
      console.error("Polling error:", error)

      // If server fails, try to load from cookies
      const cachedData = loadChatData(channel)
      if (cachedData && !isDataLoaded) {
        setMessages(cachedData.messages || [])
        setParticipants(cachedData.participants || [])
        setHost(cachedData.host || "")
        setIsDataLoaded(true)
      }

      setIsConnected(false)
      setConnectionStatus("Connection lost - Using cached data")
    }
  }

  // Improved sendMessage function with proper encoding
  const sendMessage = async (content: string, type: "text" | "gif" | "emoji" = "text") => {
    if (!content.trim()) return

    // Create a unique message ID
    const messageId = `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Create the message object with local flag
    const newMessage: Message = {
      id: messageId,
      username,
      content,
      type,
      timestamp: Date.now(),
      isLocal: true,
    }

    // Check if this message already exists (prevent double-clicking)
    if (isDuplicateMessage(newMessage, messages)) {
      return
    }

    // Add to pending messages
    pendingMessagesRef.current.add(messageId)

    // Immediately add to local state
    const updatedMessages = [...messages, newMessage]
    setMessages(updatedMessages)

    // Save to cookies immediately
    saveChatData(channel, updatedMessages, participants, host)

    // Clear input for text messages
    if (type === "text") {
      setNewMessage("")
    }

    try {
      // Prepare the request body with proper encoding
      const requestBody = {
        username: username,
        content: content,
        type: type,
      }

      const response = await fetch(`/api/chat/${encodeURIComponent(channel)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        // Message sent successfully, the next poll will handle the server response
        // Remove from pending after a short delay
        setTimeout(() => {
          pendingMessagesRef.current.delete(messageId)
        }, 3000)
      } else {
        console.error("Failed to send message to server, but saved locally")
        // Remove from pending if server fails
        pendingMessagesRef.current.delete(messageId)
      }
    } catch (error) {
      console.error("Failed to send message to server:", error)
      // Remove from pending if request fails
      pendingMessagesRef.current.delete(messageId)
    }
  }

  // Add cleanup when leaving the page
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Clear pending messages
      pendingMessagesRef.current.clear()
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
    }
  }, [channel])

  // Load initial data from cookies on component mount
  useEffect(() => {
    if (!channel || !username) {
      router.push("/")
      return
    }

    // Try to load cached data first
    const cachedData = loadChatData(channel)
    if (cachedData) {
      setMessages(cachedData.messages || [])
      setParticipants(cachedData.participants || [])
      setHost(cachedData.host || "")
      setIsDataLoaded(true)
    }

    // Then start polling
    pollMessages()

    // Set up polling every 2 seconds
    pollingRef.current = setInterval(pollMessages, 2000)

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
      }
    }
  }, [channel, username, router])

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

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget
    // Only consider "at bottom" if within 10px of the actual bottom
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 10
    setShouldAutoScroll(isAtBottom)
  }

  // Auto-scroll effect - only when shouldAutoScroll is true and there are new messages
  useEffect(() => {
    if (shouldAutoScroll && messagesEndRef.current) {
      // Use a small delay to ensure DOM is updated
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
      }, 50)
    }
  }, [messages.length, shouldAutoScroll]) // Only trigger on message count change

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
                {host === username ? (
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

              <div className="flex items-center space-x-4">
                <div className="text-xs text-gray-700 text-center font-medium">
                  <div>
                    You are {host === username ? "the Host" : "a Participant"} {host === username && "👑"}
                  </div>
                  <div className="text-pink-600">
                    {participants.length} participant{participants.length !== 1 ? "s" : ""}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {isConnected ? (
                    <Wifi className="h-4 w-4 text-green-500" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-red-500" />
                  )}
                  <span className="text-xs text-gray-600">{connectionStatus}</span>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Messages */}
        <Card className="mx-4 flex-1 backdrop-blur-lg bg-white/95 border-0 shadow-xl ring-1 ring-red-200/50 overflow-hidden">
          <CardContent className="p-0 h-full flex flex-col">
            <ScrollArea
              className="flex-1 p-4"
              ref={scrollAreaRef}
              onScrollCapture={handleScroll}
              style={{ height: "100%" }}
            >
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <div className="bg-gradient-to-r from-red-100 to-pink-100 p-6 rounded-2xl">
                      <Heart className="h-12 w-12 mx-auto mb-4 text-red-400" />
                      <p className="text-lg font-medium text-red-600">No messages yet</p>
                      <p className="text-sm text-red-500 mt-2">Start spreading the love! 💕</p>
                      <p className="text-xs text-gray-600 mt-2">
                        Share channel #{channel} with others to start chatting
                      </p>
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
                              ? `bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg ${
                                  message.isLocal ? "opacity-70" : ""
                                }`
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
                          <div className="text-xs opacity-70 mt-2 flex items-center justify-between">
                            <span>
                              {new Date(message.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {message.isLocal && <span className="text-xs opacity-50 ml-2">Sending...</span>}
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
                disabled={!newMessage.trim()}
                className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
