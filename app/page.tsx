"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, MessageCircle, Crown, Users } from "lucide-react"

export default function HomePage() {
  const [channelNumber, setChannelNumber] = useState("")
  const [username, setUsername] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("host")
  const router = useRouter()

  const generateChannelNumber = () => {
    const randomNumber = Math.floor(100000 + Math.random() * 900000).toString()
    setChannelNumber(randomNumber)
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
        alert(data.message || "Failed to join channel")
      }
    } catch (error) {
      alert("Error joining channel")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20"></div>

      <Card className="w-full max-w-md relative z-10 backdrop-blur-sm bg-white/90 border-0 shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <MessageCircle className="h-12 w-12 text-purple-600" />
              <Heart className="h-6 w-6 text-pink-500 absolute -top-1 -right-1 animate-pulse" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            LoveChat
          </CardTitle>
          <CardDescription className="text-gray-600">Host a private channel or join someone special</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Your Name</label>
            <Input
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
            />
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="host" className="flex items-center space-x-2">
                <Crown className="h-4 w-4" />
                <span>Host</span>
              </TabsTrigger>
              <TabsTrigger value="join" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Join</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="host" className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Channel Number</label>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter or generate a channel number"
                    value={channelNumber}
                    onChange={(e) => setChannelNumber(e.target.value)}
                    className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generateChannelNumber}
                    className="border-purple-200 text-purple-600 hover:bg-purple-50"
                  >
                    Generate
                  </Button>
                </div>
              </div>

              <Button
                onClick={handleHostChannel}
                disabled={!channelNumber.trim() || !username.trim() || isLoading}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Crown className="h-4 w-4" />
                    <span>Host Channel</span>
                  </div>
                )}
              </Button>

              <div className="text-xs text-gray-500 text-center">
                💡 As a host, you create the channel and wait for someone to join
              </div>
            </TabsContent>

            <TabsContent value="join" className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Channel Number</label>
                <Input
                  placeholder="Enter the channel number to join"
                  value={channelNumber}
                  onChange={(e) => setChannelNumber(e.target.value)}
                  className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
                />
              </div>

              <Button
                onClick={handleJoinChannel}
                disabled={!channelNumber.trim() || !username.trim() || isLoading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Joining...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>Join Channel</span>
                  </div>
                )}
              </Button>

              <div className="text-xs text-gray-500 text-center">
                💡 Enter the channel number shared by your friend to join their chat
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
