import { Sparkles, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AccordSelector } from "@/components/ui/accord-selector";
import { EnhancedPerfumeSearch } from "./EnhancedPerfumeSearch";

interface AccordSelectionProps {
  accords: string[];
  selectedAccords: string[];
  onAccordsChange: (accords: string[]) => void;
  dontKnowAccords: boolean;
  onDontKnowAccordsChange: (value: boolean) => void;
  ownedPerfumes: string[];
  onOwnedPerfumesChange: (perfumes: string[]) => void;
  currentPerfumeInput: string;
  onCurrentPerfumeInputChange: (input: string) => void;
  filteredOwnedPerfumeOptions: string[];
  onAddOwnedPerfume: (perfume: string) => void;
  onRemoveOwnedPerfume: (perfume: string) => void;
  perfumeNames: string[]; // Add this prop for brand-first search
}

// Comprehensive fragrance accord definitions with emojis and descriptions
const accordEmojis: { [key: string]: { emoji: string; description: string } } = {
  // Main fragrance families
  "citrus": { emoji: "🍋", description: "Fresh lemon, bergamot" },
  "floral": { emoji: "🌸", description: "Rose, jasmine bouquet" },
  "woody": { emoji: "🌲", description: "Sandalwood, cedar" },
  "oriental": { emoji: "🏺", description: "Spices, incense, amber" },
  "fresh": { emoji: "💨", description: "Clean, airy, crisp" },
  "gourmand": { emoji: "🧁", description: "Vanilla, caramel, edible" },
  
  // Aquatic & Marine
  "aquatic": { emoji: "🌊", description: "Ocean breeze, water" },
  "marine": { emoji: "⛵", description: "Sea salt, nautical" },
  
  // Green & Natural
  "green": { emoji: "🌿", description: "Leaves, grass, herbs" },
  "herbal": { emoji: "🌱", description: "Mint, basil, sage" },
  "earthy": { emoji: "🌍", description: "Soil, mushroom, roots" },
  
  // Sweet & Fruity
  "sweet": { emoji: "🍯", description: "Honey, sugar, candy" },
  "fruity": { emoji: "🍑", description: "Berries, peach, apple" },
  
  // Spicy & Warm
  "spicy": { emoji: "🌶️", description: "Pepper, cinnamon" },
  "warm": { emoji: "🔥", description: "Cozy, embracing" },
  
  // Animal & Sensual
  "animal": { emoji: "🦌", description: "Musk, ambergris, civet" },
  "animalic": { emoji: "🦌", description: "Musk, ambergris, civet" },
  "musky": { emoji: "🤍", description: "Clean musk, skin" },
  "sensual": { emoji: "💋", description: "Intimate, alluring" },
  
  // Leather & Smoky
  "leather": { emoji: "🧥", description: "Leather jacket, saddle" },
  "leathery": { emoji: "🧥", description: "Leather jacket, saddle" },
  "smoky": { emoji: "🔥", description: "Incense, tobacco smoke" },
  "tobacco": { emoji: "🍂", description: "Pipe tobacco, leaves" },
  
  // Powdery & Soft
  "powdery": { emoji: "👶", description: "Baby powder, iris" },
  "soft": { emoji: "🌤️", description: "Gentle, delicate" },
  "aldehydic": { emoji: "✨", description: "Sparkling, soapy" },
  
  // Rich & Luxurious
  "amber": { emoji: "🟡", description: "Golden resin, warm" },
  "balsamic": { emoji: "🍯", description: "Resinous, sweet" },
  "vanilla": { emoji: "🍦", description: "Creamy vanilla bean" },
  "rich": { emoji: "💰", description: "Opulent, luxurious" },
  
  // Synthetic & Modern
  "synthetic": { emoji: "🔬", description: "Modern, clean molecules" },
  "ozonic": { emoji: "🌬️", description: "Ozone, fresh air" },
  
  // Specific notes that might appear as accords
  "lavender": { emoji: "💜", description: "Purple lavender fields" },
  "rose": { emoji: "🌹", description: "Classic red rose" },
  "jasmine": { emoji: "🤍", description: "White jasmine bloom" },
  "bergamot": { emoji: "🍊", description: "Earl grey citrus" },
  "sandalwood": { emoji: "🪵", description: "Creamy wood" },
  "patchouli": { emoji: "🍂", description: "Earthy, hippie" },
  "vetiver": { emoji: "🌾", description: "Grass roots" },
  "oud": { emoji: "🏺", description: "Arabian wood" },
  "cedar": { emoji: "🌲", description: "Pencil shavings" },
  "musk": { emoji: "🤍", description: "Clean skin scent" },
  
  // Seasonal & Mood
  "summer": { emoji: "☀️", description: "Bright, sunny" },
  "winter": { emoji: "❄️", description: "Cozy, warming" },
  "evening": { emoji: "🌙", description: "Sophisticated, dark" },
  "daytime": { emoji: "🌞", description: "Light, fresh" },
  
  // Intensity
  "light": { emoji: "🪶", description: "Delicate, subtle" },
  "intense": { emoji: "⚡", description: "Strong, powerful" },
  "bold": { emoji: "💪", description: "Confident, statement" },
};

// Curated accord selection for the simple UI (when users check "don't know accords")
const curatedAccords = [
  {
    name: "Citrus",
    emoji: "🍋",
    description: "Fresh lemon peel",
  },
  {
    name: "Floral",
    emoji: "🌸",
    description: "Flower bouquet",
  },
  {
    name: "Woody",
    emoji: "🌲",
    description: "Cedarwood or pencils",
  },
  {
    name: "Gourmand",
    emoji: "🧁",
    description: "Vanilla cake, caramel",
  },
  {
    name: "Aquatic",
    emoji: "🌊",
    description: "Sea breeze, fresh air",
  },
  {
    name: "Green",
    emoji: "🌿",
    description: "Cut grass, green tea",
  },
  {
    name: "Musky",
    emoji: "🤍",
    description: "Clean sheets, cotton",
  },
  {
    name: "Spicy",
    emoji: "🌶️",
    description: "Chai, cinnamon",
  },
  {
    name: "Leather",
    emoji: "🧥",
    description: "New bag, car interior",
  },
];

// Helper function to get accord info - uses comprehensive mapping
const getAccordInfo = (accordName: string) => {
  const lowerName = accordName.toLowerCase().trim();
  
  // First try the comprehensive mapping
  if (accordEmojis[lowerName]) {
    return {
      name: accordName,
      emoji: accordEmojis[lowerName].emoji,
      description: accordEmojis[lowerName].description
    };
  }
  
  // Then try the curated accords for exact matches
  const curatedMatch = curatedAccords.find(
    (accord) => accord.name.toLowerCase() === lowerName
  );
  
  if (curatedMatch) {
    return curatedMatch;
  }
  
  // Fallback for unknown accords
  return { 
    name: accordName, 
    emoji: "🌺", 
    description: "Fragrance accord" 
  };
};

export const AccordSelection = ({
  accords,
  selectedAccords,
  onAccordsChange,
  dontKnowAccords,
  onDontKnowAccordsChange,
  ownedPerfumes,
  currentPerfumeInput,
  onCurrentPerfumeInputChange,
  filteredOwnedPerfumeOptions,
  onAddOwnedPerfume,
  onRemoveOwnedPerfume,
  perfumeNames,
}: AccordSelectionProps) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Sparkles className="h-5 w-5 text-whiff-lime" />
        <Label className="text-lg font-semibold text-black">
          Fragrance Accords
        </Label>
      </div>
      <p className="text-sm text-gray-600 mb-4">
        Select the main fragrance families you prefer
      </p>

      {/* "I don't know accords" checkbox - moved before accord selection */}
      <div className="flex items-center mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center h-5">
          <input
            id="dont-know-accords"
            type="checkbox"
            checked={dontKnowAccords}
            onChange={(e) => onDontKnowAccordsChange(e.target.checked)}
            className="h-5 w-5 rounded-md border-gray-300 text-whiff-lime focus:ring-whiff-lime focus:ring-opacity-20"
          />
        </div>
        <div className="ml-3 flex items-center">
          <label
            htmlFor="dont-know-accords"
            className="text-sm font-medium text-gray-700 cursor-pointer"
          >
            I'm not familiar with fragrance terminology
          </label>
          <div className="ml-2 group relative">
            <div className="absolute bottom-full left-0 mb-2 w-64 bg-white p-3 rounded-lg shadow-lg border border-gray-100 hidden group-hover:block text-xs text-gray-600 z-20">
              Select this option to get recommendations based on perfumes you
              already own instead of selecting accords
            </div>
          </div>
        </div>
      </div>

      {/* Curated accord selection with visual grid when checkbox is checked */}
      {dontKnowAccords && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">
                Select up to 3 fragrance families you like:
              </h3>
              <p className="text-xs text-gray-600 italic">
                Choose scents that smell like familiar things to you
              </p>
            </div>
            <span className="text-xs text-gray-500">
              {selectedAccords.length}/3 selected
            </span>
          </div>

          <div className="mb-3">
            <h4 className="text-sm font-semibold text-gray-800 text-center">
              Smells like...
            </h4>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            {curatedAccords.map((accord) => {
              const isSelected = selectedAccords.includes(accord.name);
              const isDisabled = !isSelected && selectedAccords.length >= 3;

              return (
                <div
                  key={accord.name}
                  onClick={() => {
                    if (isDisabled) return;

                    if (isSelected) {
                      // Remove from selection
                      onAccordsChange(
                        selectedAccords.filter((name) => name !== accord.name)
                      );
                    } else {
                      // Add to selection
                      onAccordsChange([...selectedAccords, accord.name]);
                    }
                  }}
                  className={`relative flex flex-col items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    isSelected
                      ? "border-whiff-lime bg-gradient-to-br from-whiff-lime/10 via-whiff-lime/5 to-whiff-lime/10 text-black shadow-md"
                      : isDisabled
                      ? "border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                      : "border-gray-200 bg-gradient-to-br from-white to-gray-50/30 hover:border-whiff-lime-dark hover:bg-gradient-to-br hover:from-whiff-lime/5 hover:to-whiff-lime/10 hover:shadow-md text-gray-700"
                  }`}
                >
                  <span className="text-3xl mb-2">{accord.emoji}</span>
                  <span className="text-sm font-semibold text-center text-gray-900 mb-1 leading-tight">
                    {accord.description}
                  </span>
                  <span className="text-xs text-center text-gray-500 leading-tight">
                    ({accord.name})
                  </span>

                  {/* Selection indicator */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-gradient-to-br from-whiff-lime to-whiff-lime-dark rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-black text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Show selected accords as badges */}
          {selectedAccords.length > 0 && (
            <div className="mt-4">
              <Label className="text-xs uppercase tracking-wider text-gray-500 mb-2 block">
                Selected Fragrance Families
              </Label>
              <div className="flex flex-wrap gap-2">
                {selectedAccords.map((accordName) => {
                  const accordInfo = getAccordInfo(accordName);
                  return (
                    <Badge
                      key={accordName}
                      variant="secondary"
                      className="bg-whiff-lime bg-opacity-20 text-black border-whiff-lime flex items-center gap-1"
                    >
                      <span>{accordInfo.emoji}</span>
                      {accordName}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onAccordsChange(
                            selectedAccords.filter(
                              (name) => name !== accordName
                            )
                          );
                        }}
                        className="ml-1 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        ×
                      </button>
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {selectedAccords.length >= 3 && (
            <p className="text-xs text-gray-500 mt-2 italic">
              Maximum of 3 selections reached. Click on selected items to remove
              them.
            </p>
          )}
        </div>
      )}

      {/* Standard accord selection - show all available accords */}
      {!dontKnowAccords && (
        <div>
          <AccordSelector
            options={accords}
            selectedOptions={selectedAccords}
            onChange={onAccordsChange}
            placeholder="Select fragrance accords..."
          />
        </div>
      )}

      {/* Enhanced brand-first perfume selection when "don't know" is checked */}
      {dontKnowAccords && (
        <div className="space-y-6">
          <EnhancedPerfumeSearch
            perfumeNames={perfumeNames}
            ownedPerfumes={ownedPerfumes}
            currentPerfumeInput={currentPerfumeInput}
            onCurrentPerfumeInputChange={onCurrentPerfumeInputChange}
            onAddOwnedPerfume={onAddOwnedPerfume}
            onRemoveOwnedPerfume={onRemoveOwnedPerfume}
            filteredOwnedPerfumeOptions={filteredOwnedPerfumeOptions}
          />
        </div>
      )}

      {/* Display selected accords (when not in "don't know" mode) */}
      {selectedAccords.length > 0 && !dontKnowAccords && (
        <div className="flex flex-wrap gap-2">
          {selectedAccords.map((accord) => {
            const accordInfo = getAccordInfo(accord);
            return (
              <Badge
                key={accord}
                variant="secondary"
                className="bg-whiff-lime bg-opacity-20 text-black border-whiff-lime flex items-center gap-1"
              >
                <span>{accordInfo.emoji}</span>
                {accord}
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
};
