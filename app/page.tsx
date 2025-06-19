"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, MessageCircle, Crown, Users, Sparkles, Copy, Check } from "lucide-react"

export default function HomePage() {
  const [channelNumber, setChannelNumber] = useState("")
  const [username, setUsername] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("host")
  const [copied, setCopied] = useState(false)
  const router = useRouter()

  const generateChannelNumber = () => {
    const randomNumber = Math.floor(100000 + Math.random() * 900000).toString()
    setChannelNumber(randomNumber)
  }

  const copyChannelNumber = async () => {
    if (channelNumber) {
      await navigator.clipboard.writeText(channelNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleHostChannel = async () => {
    if (!channelNumber.trim() || !username.trim()) return

    setIsLoading(true)

    try {
      const response = await fetch("/api/channels/host", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelNumber: channelNumber.trim(), username: username.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        router.push(`/chat/${channelNumber}?username=${encodeURIComponent(username)}&role=host`)
      } else {
        alert(data.message || "Failed to host channel")
      }
    } catch (error) {
      alert("Error hosting channel")
    } finally {
      setIsLoading(false)
    }
  }

  const handleJoinChannel = async () => {
    if (!channelNumber.trim() || !username.trim()) return

    setIsLoading(true)

    try {
      const response = await fetch("/api/channels/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelNumber: channelNumber.trim(), username: username.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        router.push(`/chat/${channelNumber}?username=${encodeURIComponent(username)}&role=guest`)
      } else {
        if (data.message.includes("not found") || data.message.includes("occupied")) {
          alert("Channel Not Found")
        } else {
          alert(data.message || "Failed to join channel")
        }
      }
    } catch (error) {
      alert("Channel Not Found")
    } finally {
      setIsLoading(false)
    }
  }

  const handleHostAndJoin = async () => {
    if (!channelNumber.trim() || !username.trim()) return

    setIsLoading(true)

    try {
      // First, host the channel
      const hostResponse = await fetch("/api/channels/host", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelNumber: channelNumber.trim(), username: username.trim() }),
      })

      const hostData = await hostResponse.json()

      if (hostData.success) {
        // Immediately join the hosted channel
        router.push(`/chat/${channelNumber}?username=${encodeURIComponent(username)}&role=host`)
      } else {
        alert(hostData.message || "Failed to create channel")
      }
    } catch (error) {
      alert("Error creating channel")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-400 via-pink-500 to-rose-600 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 text-red-300/20 animate-pulse">
          <Heart className="h-8 w-8" />
        </div>
        <div className="absolute top-32 right-20 text-pink-300/20 animate-bounce">
          <Heart className="h-6 w-6" />
        </div>
        <div className="absolute bottom-20 left-32 text-rose-300/20 animate-pulse">
          <Heart className="h-10 w-10" />
        </div>
        <div className="absolute bottom-40 right-10 text-red-300/20 animate-bounce">
          <Heart className="h-7 w-7" />
        </div>
      </div>

      <div className="absolute inset-0 bg-black/10"></div>

      <Card className="w-full max-w-md relative z-10 backdrop-blur-lg bg-white/95 border-0 shadow-2xl ring-1 ring-red-200/50">
        <CardHeader className="text-center space-y-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-t-lg">
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-full blur-lg opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-red-500 to-pink-500 p-3 rounded-full">
                <MessageCircle className="h-8 w-8 text-white" />
              </div>
              <Heart className="h-5 w-5 text-red-500 absolute -top-1 -right-1 animate-pulse" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-red-600 via-pink-600 to-rose-600 bg-clip-text text-transparent">
            LoveChat
          </CardTitle>
          <CardDescription className="text-gray-700 font-medium">
            Connect hearts across the digital world 💕
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-800 flex items-center space-x-2">
              <Heart className="h-4 w-4 text-red-500" />
              <span>Your Name</span>
            </label>
            <Input
              placeholder="Enter your lovely name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="border-red-200 focus:border-red-400 focus:ring-red-400 bg-red-50/50"
            />
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-red-100">
              <TabsTrigger
                value="host"
                className="flex items-center space-x-2 data-[state=active]:bg-red-500 data-[state=active]:text-white"
              >
                <Crown className="h-4 w-4" />
                <span>Host</span>
              </TabsTrigger>
              <TabsTrigger
                value="join"
                className="flex items-center space-x-2 data-[state=active]:bg-pink-500 data-[state=active]:text-white"
              >
                <Users className="h-4 w-4" />
                <span>Join</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="host" className="space-y-4 mt-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800 flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-red-500" />
                  <span>Channel Number</span>
                </label>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter or generate a love code"
                    value={channelNumber}
                    onChange={(e) => setChannelNumber(e.target.value)}
                    className="border-red-200 focus:border-red-400 focus:ring-red-400 bg-red-50/50"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generateChannelNumber}
                    className="border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
                  >
                    Generate
                  </Button>
                </div>
                {channelNumber && (
                  <div className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg border border-red-200">
                    <span className="text-sm text-red-700 font-mono">{channelNumber}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={copyChannelNumber}
                      className="h-6 w-6 p-0 text-red-600 hover:bg-red-100"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleHostAndJoin}
                  disabled={!channelNumber.trim() || !username.trim() || isLoading}
                  className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Creating Love Space...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Heart className="h-4 w-4" />
                      <span>Create & Enter Love Space</span>
                    </div>
                  )}
                </Button>

                <Button
                  onClick={handleHostChannel}
                  disabled={!channelNumber.trim() || !username.trim() || isLoading}
                  variant="outline"
                  className="w-full border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400 font-medium py-3"
                >
                  <div className="flex items-center space-x-2">
                    <Crown className="h-4 w-4" />
                    <span>Just Create (Wait for Love)</span>
                  </div>
                </Button>
              </div>

              <div className="text-xs text-red-600 text-center bg-red-50 p-3 rounded-lg border border-red-200">
                💝 Create your private love space and share the code with someone special
              </div>
            </TabsContent>

            <TabsContent value="join" className="space-y-4 mt-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800 flex items-center space-x-2">
                  <Heart className="h-4 w-4 text-pink-500" />
                  <span>Love Code</span>
                </label>
                <Input
                  placeholder="Enter the love code to join"
                  value={channelNumber}
                  onChange={(e) => setChannelNumber(e.target.value)}
                  className="border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-pink-50/50"
                />
              </div>

              <Button
                onClick={handleJoinChannel}
                disabled={!channelNumber.trim() || !username.trim() || isLoading}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Finding Love...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Heart className="h-4 w-4" />
                    <span>Join Love Space</span>
                  </div>
                )}
              </Button>

              <div className="text-xs text-pink-600 text-center bg-pink-50 p-3 rounded-lg border border-pink-200">
                💕 Enter the love code shared by your special someone
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
