"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"

// Organized emojis with love-themed categories
const emojiCategories = {
  love: ["❤️", "💕", "💖", "💗", "💓", "💞", "💘", "💝", "💟", "♥️", "💋", "😍", "🥰", "😘", "😗", "😙", "😚", "🤗"],
  hearts: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝"],
  faces: ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗"],
  gestures: ["👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇"],
  symbols: ["💫", "⭐", "🌟", "✨", "⚡", "💥", "💢", "💨", "💦", "💤", "🕳️", "💣", "💬", "👁️‍🗨️", "🗨️", "🗯️", "💭", "🔥"],
}

const allEmojis = Object.values(emojiCategories).flat()

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void
}

export default function EmojiPicker({ onEmojiSelect }: EmojiPickerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("love")
  const [currentEmojis, setCurrentEmojis] = useState(emojiCategories.love)

  const categories = Object.keys(emojiCategories)

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setCurrentEmojis(emojiCategories[category as keyof typeof emojiCategories])
  }

  return (
    <Card className="w-72 h-64 shadow-xl border-red-200 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-2 bg-gradient-to-r from-red-50 to-pink-50 rounded-t-lg">
        <CardTitle className="text-sm font-semibold text-red-700 flex items-center space-x-2">
          <Heart className="h-4 w-4" />
          <span>Express Your Love</span>
        </CardTitle>

        {/* Category buttons */}
        <div className="flex flex-wrap gap-1">
          {categories.map((category) => (
            <Button
              key={category}
              size="sm"
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => handleCategoryChange(category)}
              className={`text-xs px-2 py-1 h-6 capitalize ${
                selectedCategory === category
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "border-red-200 text-red-600 hover:bg-red-50"
              }`}
            >
              {category}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-2">
        <div className="grid grid-cols-9 gap-1 h-40 overflow-y-auto">
          {currentEmojis.map((emoji, index) => (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-red-100 text-lg transition-all duration-200 transform hover:scale-110"
              onClick={() => onEmojiSelect(emoji)}
            >
              {emoji}
            </Button>
          ))}
        </div>

        <div className="mt-2 text-xs text-center text-red-600 bg-red-50 py-1 px-2 rounded">
          Showing {selectedCategory} emojis 💕
        </div>
      </CardContent>
    </Card>
  )
}
