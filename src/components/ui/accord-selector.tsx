import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  maxSelections = 8,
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
      {/* Selected Options Display */}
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
          <div className="flex flex-wrap gap-2">
            {selectedOptions.map((option) => (
              <motion.div
                key={option}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="inline-flex items-center gap-1.5 bg-whiff-lime bg-opacity-20 text-black border border-whiff-lime rounded-full px-3 py-1.5 text-sm font-medium"
              >
                <span>{option}</span>
                <button
                  type="button"
                  onClick={() => removeOption(option)}
                  className="ml-1 rounded-full hover:bg-black hover:bg-opacity-10 p-0.5 transition-colors"
                  aria-label={`Remove ${option}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            ))}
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
                        <button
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
                        </button>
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
