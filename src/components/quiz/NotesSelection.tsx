import { Heart, TrendingUp, X, CheckIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NotesSelectionProps {
  notes: string[];
  selectedNotes: string[];
  dryDownNotes: string[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onToggleNote: (note: string) => void;
  onToggleDryDownNote: (note: string) => void;
  filteredNotes: string[];
}

export const NotesSelection = ({
  selectedNotes,
  dryDownNotes,
  searchQuery,
  onSearchChange,
  onToggleNote,
  onToggleDryDownNote,
  filteredNotes,
}: NotesSelectionProps) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Heart className="h-5 w-5 text-whiff-magenta" />
        <Label className="text-lg font-semibold text-black">
          Fragrance Notes
        </Label>
      </div>
      <p className="text-sm text-gray-600 mb-2">
        Search and select specific notes that appeal to you
      </p>
      <div className="p-4 bg-gray-50 rounded-lg border">
        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search notes..."
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <Button
                type="button"
                variant="ghost"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0"
                onClick={() => onSearchChange("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Dropdown Results */}
          {searchQuery && (
            <div className="max-h-40 overflow-y-auto border rounded-md shadow-sm bg-white">
              {filteredNotes.length > 0 ? (
                filteredNotes.map((note) => (
                  <div
                    key={note}
                    className={`px-3 py-2 cursor-pointer hover:bg-gray-100 ${
                      selectedNotes.includes(note)
                        ? dryDownNotes.includes(note)
                          ? "bg-amber-50"
                          : "bg-rose-50"
                        : ""
                    }`}
                    onClick={() => onToggleNote(note)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex-grow">{note}</span>
                      <div className="flex items-center space-x-2">
                        {selectedNotes.includes(note) && (
                          <CheckIcon className="h-4 w-4 text-whiff-magenta" />
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-3 py-2 text-gray-500 text-center">
                  No matching notes
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Selected Notes Section */}
      {selectedNotes.length > 0 && (
        <div className="space-y-6 mt-4">
          {/* Selected Notes */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Selected Notes:
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedNotes.map((note) => (
                <Badge
                  key={note}
                  variant="secondary"
                  className={`${
                    dryDownNotes.includes(note)
                      ? "bg-amber-100 text-amber-800 border-amber-200"
                      : "bg-rose-100 text-rose-800 border-rose-200"
                  } flex items-center gap-1 cursor-pointer`}
                  onClick={() => onToggleNote(note)}
                >
                  <span>{note}</span>
                  {dryDownNotes.includes(note) && (
                    <TrendingUp className="h-3 w-3 ml-1" />
                  )}
                </Badge>
              ))}
            </div>
          </div>

          {/* Dry Down Selector - Limited to 3 */}
          {selectedNotes.length > 0 && (
            <div className="border-t pt-4">
              <Label
                htmlFor="drydown-selector"
                className="text-sm font-medium text-gray-700 flex items-center mb-2"
              >
                <TrendingUp className="h-4 w-4 mr-1 text-amber-600" />
                Select up to 3 dry down notes (lingering base notes):
              </Label>

              {dryDownNotes.length >= 3 &&
                dryDownNotes.length > 0 && (
                  <div className="text-xs text-amber-600 mb-2">
                    Maximum of 3 dry down notes reached
                  </div>
                )}

              <div className="grid grid-cols-3 gap-2">
                {selectedNotes.map((note) => (
                  <div
                    key={note}
                    onClick={() => onToggleDryDownNote(note)}
                    className={`
                      px-3 py-2 rounded-md text-sm cursor-pointer text-center transition-all
                      ${
                        dryDownNotes.includes(note)
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100"
                      }
                      ${
                        !dryDownNotes.includes(note) &&
                        dryDownNotes.length >= 3
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }
                    `}
                  >
                    {note}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
