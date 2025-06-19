"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"

// Mock GIF data - in a real app, you'd use Giphy API
const mockGifs = [
  "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif",
  "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
  "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
  "https://media.giphy.com/media/l0HlvtIPzPdt2usKs/giphy.gif",
  "https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif",
  "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
  "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
  "https://media.giphy.com/media/l0HlR6eH8BMuDYawo/giphy.gif",
]

interface GifPickerProps {
  onGifSelect: (gifUrl: string) => void
}

export default function GifPicker({ onGifSelect }: GifPickerProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [gifs, setGifs] = useState(mockGifs)

  const handleSearch = () => {
    // In a real app, you'd search Giphy API here
    // For now, we'll just filter our mock data
    if (searchTerm.trim()) {
      setGifs(mockGifs.slice(0, 4)) // Show fewer results for "search"
    } else {
      setGifs(mockGifs)
    }
  }

  return (
    <Card className="w-80 h-64 shadow-lg border-purple-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Choose a GIF</CardTitle>
        <div className="flex space-x-2">
          <Input
            placeholder="Search GIFs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            className="text-sm"
          />
          <Button size="sm" onClick={handleSearch} className="px-2">
            <Search className="h-3 w-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-2">
        <div className="grid grid-cols-2 gap-2 h-40 overflow-y-auto">
          {gifs.map((gif, index) => (
            <button
              key={index}
              onClick={() => onGifSelect(gif)}
              className="relative overflow-hidden rounded-lg hover:opacity-80 transition-opacity"
            >
              <img src={gif || "/placeholder.svg"} alt={`GIF ${index + 1}`} className="w-full h-20 object-cover" />
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
