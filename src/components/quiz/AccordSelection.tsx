import { Sparkles, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AccordSelector } from "@/components/ui/accord-selector";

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
}

// Curated accord definitions with emojis and descriptions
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

// Helper function to get accord info
const getAccordInfo = (accordName: string) => {
  return (
    curatedAccords.find(
      (accord) => accord.name.toLowerCase() === accordName.toLowerCase()
    ) || { name: accordName, emoji: "🌺", description: "" }
  );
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

      {/* Alternative perfume selection when "don't know" is checked */}
      {dontKnowAccords && (
        <div className="space-y-6">
          <div className="py-6 bg-gradient-to-br from-gray-50 via-white to-gray-50/50 rounded-xl shadow-sm">
            <h3 className="font-medium text-gray-900 text-lg mb-3">
              What are some favorite perfumes you've used in the past?
            </h3>
            <p className="text-sm text-gray-500 mb-5 max-w-md">
              We'll analyze these to understand your preferences and recommend
              similar fragrances
            </p>

            {/* Selected perfumes display */}
            {ownedPerfumes.length > 0 && (
              <div className="mb-6 space-y-3">
                <Label className="text-xs uppercase tracking-wider text-gray-500">
                  Selected ({ownedPerfumes.length}/3)
                </Label>
                <div className="flex flex-wrap gap-2">
                  {ownedPerfumes.map((perfume) => (
                    <div
                      key={perfume}
                      className="group flex items-center gap-2 bg-gradient-to-r from-white via-white to-gray-50 rounded-full pl-3 pr-2 py-1.5 border border-gray-200 shadow-sm hover:shadow-md transition-all"
                    >
                      <span className="text-sm text-gray-700 font-medium">
                        {perfume}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => onRemoveOwnedPerfume(perfume)}
                        className="w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 text-gray-500 hover:from-red-100 hover:to-red-200 hover:text-red-600 transition-all p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Perfume search input */}
            {ownedPerfumes.length < 3 && (
              <div className="relative">
                <input
                  type="text"
                  list="owned-perfume-list"
                  placeholder="Search for perfumes you've tried before..."
                  className="w-full px-4 py-3 bg-gradient-to-r from-white to-gray-50/30 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 shadow-sm text-gray-800 focus:bg-white transition-all"
                  value={currentPerfumeInput}
                  onChange={(e) => onCurrentPerfumeInputChange(e.target.value)}
                />
                {currentPerfumeInput && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-0"
                    onClick={() => onCurrentPerfumeInputChange("")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}

                <datalist id="owned-perfume-list">
                  {filteredOwnedPerfumeOptions.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>

                {/* Custom dropdown */}
                {currentPerfumeInput.length >= 2 &&
                  filteredOwnedPerfumeOptions.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-gradient-to-b from-white to-gray-50/30 border border-gray-100 rounded-lg shadow-xl backdrop-blur-sm max-h-60 overflow-y-auto divide-y divide-gray-100">
                      {filteredOwnedPerfumeOptions.map((name) => (
                        <div
                          key={name}
                          className="px-4 py-3 cursor-pointer hover:bg-gradient-to-r hover:from-whiff-lime/10 hover:to-whiff-lime/5 text-gray-700 text-sm transition-all"
                          onClick={() => onAddOwnedPerfume(name)}
                        >
                          {name}
                        </div>
                      ))}
                    </div>
                  )}

                {/* Empty state when no results found */}
                {currentPerfumeInput.length >= 2 &&
                  filteredOwnedPerfumeOptions.length === 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-gradient-to-b from-white to-gray-50/30 border border-gray-100 rounded-lg shadow-xl backdrop-blur-sm p-4 text-center">
                      <p className="text-gray-500 text-sm">
                        No matching perfumes found
                      </p>
                    </div>
                  )}
              </div>
            )}
          </div>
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
