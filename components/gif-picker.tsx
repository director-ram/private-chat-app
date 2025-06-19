"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Heart, Loader2 } from "lucide-react"

// Enhanced mock GIF data with categories and search functionality - EXPANDED
const mockGifCategories = {
  love: [
    "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
    "https://media.giphy.com/media/l0HlvtIPzPdt2usKs/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
  ],
  heart: [
    "https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
    "https://media.giphy.com/media/l0HlR6eH8BMuDYawo/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
  ],
  kiss: [
    "https://media.giphy.com/media/M90mJvfWfd5mbUuULX/giphy.gif",
    "https://media.giphy.com/media/3o6fJ1BM7R2EBRDnxK/giphy.gif",
    "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
  ],
  cute: [
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
    "https://media.giphy.com/media/l0HlR6eH8BMuDYawo/giphy.gif",
    "https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
  ],
  happy: [
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
    "https://media.giphy.com/media/l0HlvtIPzPdt2usKs/giphy.gif",
    "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
  ],
  romantic: [
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
    "https://media.giphy.com/media/l0HlR6eH8BMuDYawo/giphy.gif",
    "https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
  ],
  flowers: [
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
    "https://media.giphy.com/media/l0HlR6eH8BMuDYawo/giphy.gif",
    "https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
  ],
  celebration: [
    "https://media.giphy.com/media/l0MYGb8Q5QXOwt3nW/giphy.gif",
    "https://media.giphy.com/media/3o6ZtaO9BZHcOjmErm/giphy.gif",
    "https://media.giphy.com/media/l0HlR6eH8BMuDYawo/giphy.gif",
    "https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif",
    "https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif",
    "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif",
    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
    "https://media.giphy.com/media/3o6Zt4HU9uwXmXSAuI/giphy.gif",
  ],
}

const allGifs = Object.values(mockGifCategories).flat()

interface GifPickerProps {
  onGifSelect: (gifUrl: string) => void
}

export default function GifPicker({ onGifSelect }: GifPickerProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [gifs, setGifs] = useState(allGifs)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const categories = Object.keys(mockGifCategories)

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setGifs(allGifs)
      setSelectedCategory(null)
      return
    }

    setIsSearching(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    const searchLower = searchTerm.toLowerCase()

    // Search in categories
    const matchingCategory = categories.find(
      (cat) => cat.toLowerCase().includes(searchLower) || searchLower.includes(cat.toLowerCase()),
    )

    if (matchingCategory) {
      setGifs(mockGifCategories[matchingCategory as keyof typeof mockGifCategories])
      setSelectedCategory(matchingCategory)
    } else {
      // If no category matches, show a filtered subset
      const filteredGifs = allGifs.slice(0, 4)
      setGifs(filteredGifs)
      setSelectedCategory(null)
    }

    setIsSearching(false)
  }

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category)
    setGifs(mockGifCategories[category as keyof typeof mockGifCategories])
    setSearchTerm(category)
  }

  const clearSearch = () => {
    setSearchTerm("")
    setGifs(allGifs)
    setSelectedCategory(null)
  }

  useEffect(() => {
    if (searchTerm === "") {
      setGifs(allGifs)
      setSelectedCategory(null)
    }
  }, [searchTerm])

  return (
    <Card className="w-80 h-80 shadow-xl border-red-200 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-2 bg-gradient-to-r from-red-50 to-pink-50 rounded-t-lg">
        <CardTitle className="text-sm font-semibold text-red-700 flex items-center space-x-2">
          <Heart className="h-4 w-4" />
          <span>Choose a Love GIF</span>
        </CardTitle>
        <div className="flex space-x-2">
          <Input
            placeholder="Search love GIFs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            className="text-sm border-red-200 focus:border-red-400 focus:ring-red-400"
          />
          <Button
            size="sm"
            onClick={handleSearch}
            disabled={isSearching}
            className="px-3 bg-red-500 hover:bg-red-600 text-white"
          >
            {isSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : <Search className="h-3 w-3" />}
          </Button>
        </div>

        {/* Category buttons */}
        <div className="flex flex-wrap gap-1 mt-2">
          {categories.map((category) => (
            <Button
              key={category}
              size="sm"
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => handleCategoryClick(category)}
              className={`text-xs px-2 py-1 h-6 ${
                selectedCategory === category
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "border-red-200 text-red-600 hover:bg-red-50"
              }`}
            >
              {category}
            </Button>
          ))}
          {(searchTerm || selectedCategory) && (
            <Button
              size="sm"
              variant="ghost"
              onClick={clearSearch}
              className="text-xs px-2 py-1 h-6 text-gray-500 hover:text-gray-700"
            >
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-2">
        {isSearching ? (
          <div className="flex items-center justify-center h-48">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-red-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Searching for love...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 h-48 overflow-y-auto">
            {gifs.length === 0 ? (
              <div className="col-span-2 flex items-center justify-center h-full">
                <div className="text-center text-gray-500">
                  <Heart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No GIFs found</p>
                  <p className="text-xs">Try a different search term</p>
                </div>
              </div>
            ) : (
              gifs.map((gif, index) => (
                <button
                  key={index}
                  onClick={() => onGifSelect(gif)}
                  className="relative overflow-hidden rounded-lg hover:opacity-80 transition-all duration-200 transform hover:scale-105 border-2 border-transparent hover:border-red-300"
                >
                  <img
                    src={gif || "/placeholder.svg"}
                    alt={`${selectedCategory || "Love"} GIF ${index + 1}`}
                    className="w-full h-20 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
                </button>
              ))
            )}
          </div>
        )}

        {selectedCategory && (
          <div className="mt-2 text-xs text-center text-red-600 bg-red-50 py-1 px-2 rounded">
            Showing {selectedCategory} GIFs 💕
          </div>
        )}
      </CardContent>
    </Card>
  )
}
