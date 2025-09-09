import { Sparkles, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AccordSelector } from "@/components/ui/accord-selector";
import { ScalablePerfumeSearch } from "./ScalablePerfumeSearch";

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
  gender?: "women" | "men" | "unisex";
  hideScalablePerfumeSearch?: boolean; // Hide the perfume search section when using split layout
}

// Comprehensive fragrance accord definitions with emojis and descriptions
// (Now moved to accord-selector.tsx for centralized management)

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
    emoji: "/lovable-uploads/icons/freshly-laundered-sheets.png",
    description: "Clean sheets, cotton",
    isImage: true,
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

// Component to render either emoji or image
const AccordIcon = ({
  emoji,
  isImage,
  alt,
}: {
  emoji: string;
  isImage?: boolean;
  alt: string;
}) => {
  if (isImage) {
    return <img src={emoji} alt={alt} className="w-16 h-16 object-contain" />;
  }
  return <span className="text-2xl">{emoji}</span>;
};

// Helper function to get accord info for curated accords only
// (Main accord emoji mapping moved to accord-selector.tsx)
const getAccordInfo = (accordName: string) => {
  const lowerName = accordName.toLowerCase().trim();

  // Try the curated accords for exact matches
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
    description: "Fragrance accord",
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
  gender = "unisex",
  hideScalablePerfumeSearch = false,
}: AccordSelectionProps) => {
  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <Label className="text-lg font-semibold text-black">
          Fragrance Accords
        </Label>
      </div>

      {/* "I don't know accords" checkbox - moved before accord selection */}
      <div className="flex mb-6 p-4 rounded-lg">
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
                Select 2-3 scents that smell like familiar items/experiences to
                you:
              </h3>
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
                  <div className="mb-2">
                    <AccordIcon
                      emoji={accord.emoji}
                      isImage={accord.isImage}
                      alt={`${accord.name} icon`}
                    />
                  </div>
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

          {selectedAccords.length >= 3 && (
            <p className="text-xs text-gray-500 mt-2 italic">
              Maximum of 3 selections reached. Click on selected items to remove
              them.
            </p>
          )}
          {selectedAccords.length === 1 && (
            <p className="text-xs text-gray-600 mt-2">
              Select at least one more to continue.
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

      {/* Brand-first perfume search when "don't know" is checked - hide when using split layout */}
      {dontKnowAccords && !hideScalablePerfumeSearch && (
        <div className="space-y-8 rounded-lg">
          <div className="my-8">
            <h2 className="text-xl font-medium text-gray-700 mb-2">
              Tell us about perfumes you already own:
            </h2>
            <p className="text-xs text-gray-600">
              This helps us understand your preferences better. We'd not
              recommend perfumes you add here.
            </p>
          </div>
          <ScalablePerfumeSearch
            ownedPerfumes={ownedPerfumes}
            onAddOwnedPerfume={onAddOwnedPerfume}
            onRemoveOwnedPerfume={onRemoveOwnedPerfume}
            gender={gender}
          />
        </div>
      )}

      {/* Selected accords now displayed by AccordSelector component itself */}
    </div>
  );
};
