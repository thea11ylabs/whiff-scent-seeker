import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Comprehensive fragrance accord definitions with emojis and descriptions
const accordEmojis: { [key: string]: { emoji: string; description: string } } =
  {
    // Main fragrance families
    citrus: { emoji: "🍋", description: "Fresh lemon, bergamot" },
    floral: { emoji: "🌸", description: "Rose, jasmine bouquet" },
    woody: { emoji: "🌲", description: "Sandalwood, cedar" },
    oriental: { emoji: "🏺", description: "Spices, incense, amber" },
    fresh: { emoji: "💨", description: "Clean, airy, crisp" },
    gourmand: { emoji: "🧁", description: "Vanilla, caramel, edible" },

    // Aquatic & Marine
    aquatic: { emoji: "🌊", description: "Ocean breeze, water" },
    marine: { emoji: "⛵", description: "Sea salt, nautical" },

    // Green & Natural
    green: { emoji: "🌿", description: "Leaves, grass, herbs" },
    herbal: { emoji: "🌱", description: "Mint, basil, sage" },
    earthy: { emoji: "🌍", description: "Soil, mushroom, roots" },

    // Sweet & Fruity
    sweet: { emoji: "🍯", description: "Honey, sugar, candy" },
    fruity: { emoji: "🍑", description: "Berries, peach, apple" },

    // Spicy & Warm
    spicy: { emoji: "🌶️", description: "Pepper, cinnamon" },
    warm: { emoji: "🔥", description: "Cozy, embracing" },

    // Animal & Sensual
    animal: { emoji: "🦌", description: "Musk, ambergris, civet" },
    animalic: { emoji: "🦌", description: "Musk, ambergris, civet" },
    musky: { emoji: "🤍", description: "Clean musk, skin" },
    "white musky": { emoji: "/lovable-uploads/icons/freshly-laundered-sheets.png", description: "Fresh laundry, clean sheets" },
    sensual: { emoji: "💋", description: "Intimate, alluring" },

    // Leather & Smoky
    leather: { emoji: "🧥", description: "Leather jacket, saddle" },
    leathery: { emoji: "🧥", description: "Leather jacket, saddle" },
    smoky: { emoji: "🔥", description: "Incense, tobacco smoke" },
    tobacco: { emoji: "🍂", description: "Pipe tobacco, leaves" },

    // Powdery & Soft
    powdery: { emoji: "👶", description: "Baby powder, iris" },
    soft: { emoji: "🌤️", description: "Gentle, delicate" },
    aldehydic: { emoji: "✨", description: "Sparkling, soapy" },

    // Rich & Luxurious
    amber: { emoji: "🟡", description: "Golden resin, warm" },
    balsamic: { emoji: "🍯", description: "Resinous, sweet" },
    vanilla: { emoji: "🍦", description: "Creamy vanilla bean" },
    rich: { emoji: "💰", description: "Opulent, luxurious" },

    // Synthetic & Modern
    synthetic: { emoji: "🔬", description: "Modern, clean molecules" },
    ozonic: { emoji: "🌬️", description: "Ozone, fresh air" },

    // Specific notes that might appear as accords
    lavender: { emoji: "💜", description: "Purple lavender fields" },
    rose: { emoji: "🌹", description: "Classic red rose" },
    jasmine: { emoji: "🤍", description: "White jasmine bloom" },
    bergamot: { emoji: "🍊", description: "Earl grey citrus" },
    sandalwood: { emoji: "🪵", description: "Creamy wood" },
    patchouli: { emoji: "🍂", description: "Earthy, hippie" },
    vetiver: { emoji: "🌾", description: "Grass roots" },
    oud: { emoji: "🏺", description: "Arabian wood" },
    cedar: { emoji: "🌲", description: "Pencil shavings" },
    musk: { emoji: "🤍", description: "Clean skin scent" },

    // Seasonal & Mood
    summer: { emoji: "☀️", description: "Bright, sunny" },
    winter: { emoji: "❄️", description: "Cozy, warming" },
    evening: { emoji: "🌙", description: "Sophisticated, dark" },
    daytime: { emoji: "🌞", description: "Light, fresh" },

    // Intensity
    light: { emoji: "🪶", description: "Delicate, subtle" },
    intense: { emoji: "⚡", description: "Strong, powerful" },
    bold: { emoji: "💪", description: "Confident, statement" },
  };

// Helper function to get accord info
const getAccordInfo = (accordName: string) => {
  const lowerName = accordName.toLowerCase().trim();

  // Try the comprehensive mapping
  if (accordEmojis[lowerName]) {
    return {
      name: accordName,
      emoji: accordEmojis[lowerName].emoji,
      description: accordEmojis[lowerName].description,
      isImage: accordEmojis[lowerName].emoji.startsWith('/'),
    };
  }

  // Fallback for unknown accords
  return {
    name: accordName,
    emoji: "🌺",
    description: "Fragrance accord",
    isImage: false,
  };
};

// Component to render either emoji or image
const AccordIcon = ({ emoji, isImage, alt }: { emoji: string; isImage: boolean; alt: string }) => {
  if (isImage) {
    return (
      <img 
        src={emoji} 
        alt={alt}
        className="w-4 h-4 object-contain"
      />
    );
  }
  return <span>{emoji}</span>;
};

interface AccordSelectorProps {
  options: string[];
  selectedOptions: string[];
  onChange: (selectedOptions: string[]) => void;
  placeholder?: string;
  maxSelections?: number;
  className?: string;
}

export function AccordSelector({
  options,
  selectedOptions,
  onChange,
  placeholder = "Select fragrance accords...",
  maxSelections = 3,
  className = "",
}: AccordSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Use all options without filtering
  const filteredOptions = options;

  const toggleOption = (option: string) => {
    if (selectedOptions.includes(option)) {
      // Remove from selection
      onChange(selectedOptions.filter((o) => o !== option));
    } else {
      // Add to selection (if under limit)
      if (selectedOptions.length < maxSelections) {
        onChange([...selectedOptions, option]);
      }
    }
  };

  const removeOption = (option: string) => {
    onChange(selectedOptions.filter((o) => o !== option));
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Selected Options Display with Emoji Badges */}
      {selectedOptions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">
              Selected ({selectedOptions.length}/{maxSelections})
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="text-xs text-gray-500 hover:text-gray-700 h-auto p-0"
            >
              Clear all
            </Button>
          </div>
          
          {/* Cute Badge Components */}
          <div className="flex flex-wrap gap-2">
            {selectedOptions.map((accordName) => {
              const accordInfo = getAccordInfo(accordName);
              return (
                <Badge
                  key={accordName}
                  variant="secondary"
                  className="bg-whiff-lime bg-opacity-20 text-black border-whiff-lime flex items-center gap-1"
                >
                  <AccordIcon 
                    emoji={accordInfo.emoji} 
                    isImage={accordInfo.isImage} 
                    alt={`${accordName} icon`} 
                  />
                  {accordName}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeOption(accordName);
                    }}
                    className="ml-1 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    ×
                  </button>
                </Badge>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Selector Button */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`
            w-full px-4 py-3 text-left bg-white border border-gray-200 rounded-xl 
            hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 
            transition-all duration-200
            ${
              isOpen
                ? "border-whiff-lime ring-2 ring-whiff-lime ring-opacity-20"
                : ""
            }
          `}
        >
          {selectedOptions.length === 0 ? (
            <span className="text-gray-500">{placeholder}</span>
          ) : (
            <span className="text-black font-medium">
              {selectedOptions.length} accord
              {selectedOptions.length !== 1 ? "s" : ""} selected
            </span>
          )}
          {!isOpen && (
            <motion.div
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </motion.div>
          )}
        </button>

        {/* Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: "auto", scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
            >
              {/* Options List */}
              <div className="max-h-36 overflow-y-auto">
                {filteredOptions.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    No accords found
                  </div>
                ) : (
                  <div className="py-2">
                    {filteredOptions.map((option) => {
                      const isSelected = selectedOptions.includes(option);
                      const isDisabled =
                        !isSelected && selectedOptions.length >= maxSelections;

                      return (
                        <Button
                          variant="ghost"
                          key={option}
                          type="button"
                          onClick={() => !isDisabled && toggleOption(option)}
                          disabled={isDisabled}
                          className={`
                            w-full px-4 py-2.5 text-left hover:bg-gray-50 flex items-center justify-between
                            transition-colors duration-150
                            ${isSelected ? "bg-whiff-lime bg-opacity-10" : ""}
                            ${
                              isDisabled
                                ? "opacity-50 cursor-not-allowed"
                                : "cursor-pointer"
                            }
                          `}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`
                              w-4 h-4 rounded border-2 flex items-center justify-center transition-colors
                              ${
                                isSelected
                                  ? "bg-whiff-lime border-whiff-lime"
                                  : "border-gray-300 hover:border-gray-400"
                              }
                            `}
                            >
                              {isSelected && (
                                <Check className="w-3 h-3 text-black" />
                              )}
                            </div>
                            <div>
                              <div
                                className={`text-sm ${
                                  isSelected
                                    ? "font-medium text-black"
                                    : "text-gray-700"
                                }`}
                              >
                                {option}
                              </div>
                            </div>
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-xl">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>
                    {selectedOptions.length} of {maxSelections} selected
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                    className="text-xs h-auto p-1"
                  >
                    Done
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
