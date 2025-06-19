"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"

// Organized emojis with love-themed categories - MASSIVELY EXPANDED FACES
const emojiCategories = {
  love: [
    "❤️",
    "💕",
    "💖",
    "💗",
    "💓",
    "💞",
    "💘",
    "💝",
    "💟",
    "♥️",
    "💋",
    "😍",
    "🥰",
    "😘",
    "😗",
    "😙",
    "😚",
    "🤗",
    "💑",
    "💏",
    "👨‍❤️‍👨",
    "👩‍❤️‍👩",
    "👨‍❤️‍👩",
    "💐",
    "🌹",
    "🌺",
    "🌸",
    "🌷",
    "🌻",
    "💒",
    "💍",
    "💎",
  ],
  hearts: [
    "❤️",
    "🧡",
    "💛",
    "💚",
    "💙",
    "💜",
    "🖤",
    "🤍",
    "🤎",
    "💔",
    "❣️",
    "💕",
    "💞",
    "💓",
    "💗",
    "💖",
    "💘",
    "💝",
    "💟",
    "♥️",
    "💌",
    "💐",
    "🌹",
    "💒",
    "💍",
    "💎",
    "🔥",
    "✨",
    "⭐",
    "🌟",
    "💫",
    "🎀",
  ],
  // MASSIVELY EXPANDED FACES - ALL EMOTIONS
  faces: [
    // Happy & Positive Emotions
    "😀", // grinning face
    "😃", // grinning face with big eyes
    "😄", // grinning face with smiling eyes
    "😁", // beaming face with smiling eyes
    "😆", // grinning squinting face
    "😅", // grinning face with sweat
    "🤣", // rolling on the floor laughing
    "😂", // face with tears of joy
    "🙂", // slightly smiling face
    "🙃", // upside-down face
    "😉", // winking face
    "😊", // smiling face with smiling eyes
    "😇", // smiling face with halo
    "🥰", // smiling face with hearts
    "😍", // smiling face with heart-eyes
    "🤩", // star-struck
    "😘", // face blowing a kiss
    "😗", // kissing face
    "☺️", // smiling face
    "😚", // kissing face with closed eyes
    "😙", // kissing face with smiling eyes
    "🥲", // smiling face with tear
    "😋", // face savoring food
    "😛", // face with tongue
    "😜", // winking face with tongue
    "🤪", // zany face
    "😝", // squinting face with tongue
    "🤑", // money-mouth face
    "🤗", // hugging face
    "🤭", // face with hand over mouth
    "🤫", // shushing face
    "🤔", // thinking face
    "🤐", // zipper-mouth face
    "🤨", // face with raised eyebrow
    "😐", // neutral face
    "😑", // expressionless face
    "😶", // face without mouth
    "😶‍🌫️", // face in clouds
    "😏", // smirking face
    "😒", // unamused face
    "🙄", // face with rolling eyes
    "😬", // grimacing face
    "😮‍💨", // face exhaling
    "🤥", // lying face

    // Sad & Negative Emotions
    "😔", // pensive face
    "😕", // confused face
    "🙁", // slightly frowning face
    "☹️", // frowning face
    "😣", // persevering face
    "😖", // confounded face
    "😫", // tired face
    "😩", // weary face
    "🥺", // pleading face
    "😢", // crying face
    "😭", // loudly crying face
    "😤", // face with steam from nose
    "😠", // angry face
    "😡", // pouting face
    "🤬", // face with symbols on mouth
    "🤯", // exploding head
    "😳", // flushed face
    "🥵", // hot face
    "🥶", // cold face
    "😱", // face screaming in fear
    "😨", // fearful face
    "😰", // anxious face with sweat
    "😥", // sad but relieved face
    "😓", // downcast face with sweat
    "🤗", // hugging face
    "🤔", // thinking face
    "🤭", // face with hand over mouth
    "🤫", // shushing face
    "🤥", // lying face
    "😶", // face without mouth
    "😐", // neutral face
    "😑", // expressionless face
    "😬", // grimacing face
    "🙄", // face with rolling eyes
    "😯", // hushed face
    "😦", // frowning face with open mouth
    "😧", // anguished face
    "😮", // face with open mouth
    "😲", // astonished face
    "🥱", // yawning face
    "😴", // sleeping face
    "🤤", // drooling face
    "😪", // sleepy face
    "😵", // dizzy face
    "😵‍💫", // face with spiral eyes
    "🤐", // zipper-mouth face
    "🥴", // woozy face
    "🤢", // nauseated face
    "🤮", // face vomiting
    "🤧", // sneezing face
    "😷", // face with medical mask
    "🤒", // face with thermometer
    "🤕", // face with head-bandage
    "🤑", // money-mouth face
    "🤠", // cowboy hat face
    "😎", // smiling face with sunglasses
    "🤓", // nerd face
    "🧐", // face with monocle
    "😕", // confused face
    "😟", // worried face
    "🙁", // slightly frowning face
    "☹️", // frowning face
    "😮", // face with open mouth
    "😯", // hushed face
    "😲", // astonished face
    "😳", // flushed face
    "🥺", // pleading face
    "😦", // frowning face with open mouth
    "😧", // anguished face
    "😨", // fearful face
    "😰", // anxious face with sweat
    "😥", // sad but relieved face
    "😢", // crying face
    "😭", // loudly crying face
    "😱", // face screaming in fear
    "😖", // confounded face
    "😣", // persevering face
    "😞", // disappointed face
    "😓", // downcast face with sweat
    "😩", // weary face
    "😫", // tired face
    "🥱", // yawning face
    "😴", // sleeping face
    "😪", // sleepy face
    "🤤", // drooling face
    "😋", // face savoring food
    "🤨", // face with raised eyebrow
    "🧐", // face with monocle
    "🤓", // nerd face
    "😎", // smiling face with sunglasses
    "🥸", // disguised face
    "🤩", // star-struck
    "🥳", // partying face
    "😏", // smirking face
    "😒", // unamused face
    "😞", // disappointed face
    "😔", // pensive face
    "😟", // worried face
    "😕", // confused face
    "🙁", // slightly frowning face
    "☹️", // frowning face
    "😣", // persevering face
    "😖", // confounded face
    "😫", // tired face
    "😩", // weary face
    "🥺", // pleading face
    "😢", // crying face
    "😭", // loudly crying face
    "😤", // face with steam from nose
    "😠", // angry face
    "😡", // pouting face
    "🤬", // face with symbols on mouth
    "🤯", // exploding head
    "😳", // flushed face
    "🥵", // hot face
    "🥶", // cold face
    "😶‍🌫️", // face in clouds
    "😱", // face screaming in fear
    "😨", // fearful face
    "😰", // anxious face with sweat
    "😥", // sad but relieved face
    "😓", // downcast face with sweat
    "🤗", // hugging face
    "🤔", // thinking face
    "🤭", // face with hand over mouth
    "🤫", // shushing face
    "🤥", // lying face
    "😶", // face without mouth
    "😐", // neutral face
    "😑", // expressionless face
    "😬", // grimacing face
    "🙄", // face with rolling eyes
    "😯", // hushed face
    "😦", // frowning face with open mouth
    "😧", // anguished face
    "😮", // face with open mouth
    "😲", // astonished face
    "🥱", // yawning face
    "😴", // sleeping face
    "🤤", // drooling face
    "😪", // sleepy face
    "😵", // dizzy face
    "😵‍💫", // face with spiral eyes
    "🤐", // zipper-mouth face
    "🥴", // woozy face
    "🤢", // nauseated face
    "🤮", // face vomiting
    "🤧", // sneezing face
    "😷", // face with medical mask
    "🤒", // face with thermometer
    "🤕", // face with head-bandage
    "🤑", // money-mouth face
    "🤠", // cowboy hat face
    "😈", // smiling face with horns
    "👿", // angry face with horns
    "👹", // ogre
    "👺", // goblin
    "🤡", // clown face
    "💩", // pile of poo
    "👻", // ghost
    "💀", // skull
    "☠️", // skull and crossbones
    "👽", // alien
    "👾", // alien monster
    "🤖", // robot
    "🎃", // jack-o-lantern
    "😺", // grinning cat
    "😸", // grinning cat with smiling eyes
    "😹", // cat with tears of joy
    "😻", // smiling cat with heart-eyes
    "😼", // cat with wry smile
    "😽", // kissing cat
    "🙀", // weary cat
    "😿", // crying cat
    "😾", // pouting cat
  ],
  gestures: [
    "👋",
    "🤚",
    "🖐️",
    "✋",
    "🖖",
    "👌",
    "🤌",
    "🤏",
    "✌️",
    "🤞",
    "🤟",
    "🤘",
    "🤙",
    "👈",
    "👉",
    "👆",
    "🖕",
    "👇",
    "☝️",
    "👍",
    "👎",
    "👊",
    "✊",
    "🤛",
    "🤜",
    "👏",
    "🙌",
    "👐",
    "🤲",
    "🤝",
    "🙏",
    "✍️",
    "💅",
    "🤳",
    "💪",
    "🦾",
    "🦿",
    "🦵",
    "🦶",
    "👂",
    "🦻",
    "👃",
    "🧠",
    "🫀",
    "🫁",
    "🦷",
    "🦴",
    "👀",
    "👁️",
    "👅",
    "👄",
    "💋",
  ],
  symbols: [
    "💫",
    "⭐",
    "🌟",
    "✨",
    "⚡",
    "💥",
    "💢",
    "💨",
    "💦",
    "💤",
    "🕳️",
    "💣",
    "💬",
    "👁️‍🗨️",
    "🗨️",
    "🗯️",
    "💭",
    "🔥",
    "💯",
    "💢",
    "💥",
    "💫",
    "💦",
    "💨",
    "🕳️",
    "💣",
    "💤",
    "👋",
    "💖",
    "💘",
    "💝",
    "💗",
    "💓",
    "💞",
    "💕",
    "💟",
    "❣️",
    "💔",
    "❤️‍🔥",
    "❤️‍🩹",
    "♥️",
    "🧡",
    "💛",
    "💚",
    "💙",
    "💜",
    "🤎",
    "🖤",
    "🤍",
  ],
  animals: [
    "🐶",
    "🐱",
    "🐭",
    "🐹",
    "🐰",
    "🦊",
    "🐻",
    "🐼",
    "🐻‍❄️",
    "🐨",
    "🐯",
    "🦁",
    "🐮",
    "🐷",
    "🐽",
    "🐸",
    "🐵",
    "🙈",
    "🙉",
    "🙊",
    "🐒",
    "🐔",
    "🐧",
    "🐦",
    "🐤",
    "🐣",
    "🐥",
    "🦆",
    "🦅",
    "🦉",
    "🦇",
    "🐺",
    "🐗",
    "🐴",
    "🦄",
    "🐝",
    "🐛",
    "🦋",
    "🐌",
    "🐞",
    "🐜",
    "🦟",
    "🦗",
    "🕷️",
    "🕸️",
    "🦂",
    "🐢",
    "🐍",
    "🦎",
    "🦖",
    "🦕",
    "🐙",
    "🦑",
    "🦐",
    "🦞",
    "🦀",
    "🐡",
    "🐠",
    "🐟",
    "🐬",
    "🐳",
    "🐋",
    "🦈",
    "🐊",
    "🐅",
    "🐆",
    "🦓",
    "🦍",
    "🦧",
    "🐘",
    "🦛",
    "🦏",
    "🐪",
    "🐫",
    "🦒",
    "🦘",
    "🐃",
    "🐂",
    "🐄",
    "🐎",
    "🐖",
    "🐏",
    "🐑",
    "🦙",
    "🐐",
    "🦌",
    "🐕",
    "🐩",
    "🦮",
    "🐕‍🦺",
    "🐈",
    "🐈‍⬛",
    "🐓",
    "🦃",
    "🦚",
    "🦜",
    "🦢",
    "🦩",
    "🕊️",
    "🐇",
    "🦝",
    "🦨",
    "🦡",
    "🦦",
    "🦥",
    "🐁",
    "🐀",
    "🐿️",
    "🦔",
  ],
  food: [
    "🍎",
    "🍏",
    "🍐",
    "🍊",
    "🍋",
    "🍌",
    "🍉",
    "🍇",
    "🍓",
    "🫐",
    "🍈",
    "🍒",
    "🍑",
    "🥭",
    "🍍",
    "🥥",
    "🥝",
    "🍅",
    "🍆",
    "🥑",
    "🥦",
    "🥬",
    "🥒",
    "🌶️",
    "🫑",
    "🌽",
    "🥕",
    "🫒",
    "🧄",
    "🧅",
    "🥔",
    "🍠",
    "🥐",
    "🥯",
    "🍞",
    "🥖",
    "🥨",
    "🧀",
    "🥚",
    "🍳",
    "🧈",
    "🥞",
    "🧇",
    "🥓",
    "🥩",
    "🍗",
    "🍖",
    "🦴",
    "🌭",
    "🍔",
    "🍟",
    "🍕",
    "🫓",
    "🥪",
    "🥙",
    "🧆",
    "🌮",
    "🌯",
    "🫔",
    "🥗",
    "🥘",
    "🫕",
    "🥫",
    "🍝",
    "🍜",
    "🍲",
    "🍛",
    "🍣",
    "🍱",
    "🥟",
    "🦪",
    "🍤",
    "🍙",
    "🍚",
    "🍘",
    "🍥",
    "🥠",
    "🥮",
    "🍢",
    "🍡",
    "🍧",
    "🍨",
    "🍦",
    "🥧",
    "🧁",
    "🍰",
    "🎂",
    "🍮",
    "🍭",
    "🍬",
    "🍫",
    "🍿",
    "🍩",
    "🍪",
    "🌰",
    "🥜",
    "🍯",
  ],
  activities: [
    "⚽",
    "🏀",
    "🏈",
    "⚾",
    "🥎",
    "🎾",
    "🏐",
    "🏉",
    "🥏",
    "🎱",
    "🪀",
    "🏓",
    "🏸",
    "🏒",
    "🏑",
    "🥍",
    "🏏",
    "🪃",
    "🥅",
    "⛳",
    "🪁",
    "🏹",
    "🎣",
    "🤿",
    "🥊",
    "🥋",
    "🎽",
    "🛹",
    "🛷",
    "⛸️",
    "🥌",
    "🎿",
    "⛷️",
    "🏂",
    "🪂",
    "🏋️‍♀️",
    "🏋️",
    "🏋️‍♂️",
    "🤼‍♀️",
    "🤼",
    "🤼‍♂️",
    "🤸‍♀️",
    "🤸",
    "🤸‍♂️",
    "⛹️‍♀️",
    "⛹️",
    "⛹️‍♂️",
    "🤺",
    "🤾‍♀️",
    "🤾",
    "🤾‍♂️",
    "🏌️‍♀️",
    "🏌️",
    "🏌️‍♂️",
    "🏇",
    "🧘‍♀️",
    "🧘",
    "🧘‍♂️",
    "🏄‍♀️",
    "🏄",
    "🏄‍♂️",
    "🏊‍♀️",
    "🏊",
    "🏊‍♂️",
    "🤽‍♀️",
    "🤽",
    "🤽‍♂️",
    "🚣‍♀️",
    "🚣",
    "🚣‍♂️",
    "🧗‍♀️",
    "🧗",
    "🧗‍♂️",
    "🚵‍♀️",
    "🚵",
    "🚵‍♂️",
    "🚴‍♀️",
    "🚴",
    "🚴‍♂️",
    "🏆",
    "🥇",
    "🥈",
    "🥉",
    "🏅",
    "🎖️",
    "🏵️",
    "🎗️",
  ],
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
    <Card className="w-80 h-72 shadow-xl border-red-200 bg-white/95 backdrop-blur-sm">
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
              {category === "faces" ? `faces (${emojiCategories.faces.length})` : category}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-2">
        <div className="grid grid-cols-10 gap-1 h-48 overflow-y-auto">
          {currentEmojis.map((emoji, index) => (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-red-100 text-lg transition-all duration-200 transform hover:scale-110"
              onClick={() => onEmojiSelect(emoji)}
              title={emoji}
            >
              {emoji}
            </Button>
          ))}
        </div>

        <div className="mt-2 text-xs text-center text-red-600 bg-red-50 py-1 px-2 rounded">
          Showing {currentEmojis.length} {selectedCategory} emojis 💕
        </div>
      </CardContent>
    </Card>
  )
}
