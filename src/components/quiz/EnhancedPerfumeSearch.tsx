import React, { useMemo, useState } from "react";
import { Search, Tag, Sparkles, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface EnhancedPerfumeSearchProps {
  perfumeNames: string[];
  ownedPerfumes: string[];
  currentPerfumeInput: string;
  onCurrentPerfumeInputChange: (input: string) => void;
  onAddOwnedPerfume: (perfume: string) => void;
  onRemoveOwnedPerfume: (perfume: string) => void;
  filteredOwnedPerfumeOptions: string[];
}

// More robust brand extraction from perfume names
const extractBrandFromPerfumeName = (name: string): string => {
  if (!name) return ""; // Guard against null/undefined
  
  // Format: "Perfume Name by Brand Name"
  if (name.includes(" by ")) {
    const brandPart = name.split(" by ")[1];
    if (brandPart && brandPart.trim()) {
      return brandPart.trim();
    }
  }
  
  // Comprehensive list of common perfume brands
  // Expanded list based on your top brands data
  const commonBrands = [
    "Lattafa", "Calvin Klein", "Elizabeth Arden", "Gianni Versace", "Versace",
    "Dolce & Gabbana", "Burberry", "Lancome", "Jimmy Choo", "Gucci",
    "Tom Ford", "Marc Jacobs", "Christian Dior", "Dior", "Yves Saint Laurent", "YSL",
    "Coach", "Ralph Lauren", "Paco Rabanne", "Giorgio Armani", "Armani",
    "Creed", "Mont Blanc", "Armaf", "Maison Alhambra", "Thierry Mugler", 
    "Juicy Couture", "Parfums de Marly", "Hermes", "Chanel", "Prada", "Valentino",
    "Estee Lauder", "Bond No. 9", "Givenchy", "Clinique", "Donna Karan",
    "Issey Miyake", "Jean Paul Gaultier", "Davidoff", "Nautica"
  ];
  
  // Check for exact brand match at start of perfume name
  for (const brand of commonBrands) {
    // Full word matching to avoid partial matches
    if (name.toLowerCase().startsWith(brand.toLowerCase() + " ") || 
        name.toLowerCase() === brand.toLowerCase()) {
      return brand;
    }
  }
  
  // Check for brand initials + product name format (e.g., "CK One")
  const brandInitials = {
    "CK": "Calvin Klein",
    "YSL": "Yves Saint Laurent",
    "D & G": "Dolce & Gabbana",
    "CH": "Carolina Herrera"
  };
  
  for (const [initial, fullBrand] of Object.entries(brandInitials)) {
    if (name.startsWith(initial + " ")) {
      return fullBrand;
    }
  }
  
  // Fallback: Use first word or first two words if they're short
  const words = name.split(' ').filter(Boolean); // Remove empty parts
  
  // If no words or just one word, return as is
  if (words.length <= 1) return name;
  
  // If first word is very short (like "La" or "Le"), use first two words
  if (words[0].length < 3 && words.length > 1) {
    return words.slice(0, 2).join(' ');
  }
  
  // Otherwise just use the first word
  return words[0];
};

export const EnhancedPerfumeSearch = ({
  perfumeNames,
  ownedPerfumes,
  currentPerfumeInput,
  onCurrentPerfumeInputChange,
  onAddOwnedPerfume,
  onRemoveOwnedPerfume,
  filteredOwnedPerfumeOptions,
}: EnhancedPerfumeSearchProps) => {
  const [searchMode, setSearchMode] = useState<"brand" | "perfume">("brand");
  const [brandQuery, setBrandQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  
// Extract brand information from perfume names
  const brandData = useMemo(() => {
    const brandMap = new Map<string, string[]>();
    
    // Filter out empty names first
    perfumeNames.filter(Boolean).forEach(name => {
      const brand = extractBrandFromPerfumeName(name);
      // Skip empty brands or ultra-short brand names (likely errors)
      if (!brand || brand.length < 2) return;
      
      if (!brandMap.has(brand)) {
        brandMap.set(brand, []);
      }
      brandMap.get(brand)?.push(name);
    });
    
    // Convert to array and sort alphabetically for easier scanning
    // (previously sorted by count, now by name as per feedback)
    return Array.from(brandMap.entries())
      .map(([brand, perfumes]) => ({
        brand,
        perfumeCount: perfumes.length,
        perfumes
      }))
      .filter(item => item.perfumeCount > 0) // Only include brands with actual perfumes
      .sort((a, b) => a.brand.localeCompare(b.brand)); // Alphabetical sorting
  }, [perfumeNames]);
  
  // Filter brands based on search
  const filteredBrands = useMemo(() => {
    if (!brandQuery.trim()) return brandData.slice(0, 10); // Show top 10 initially
    
    const query = brandQuery.toLowerCase().trim();
    const startsWithMatches = brandData.filter(item =>
      item.brand.toLowerCase().startsWith(query)
    );
    const containsMatches = brandData.filter(item =>
      !item.brand.toLowerCase().startsWith(query) &&
      item.brand.toLowerCase().includes(query)
    );
    
    return [...startsWithMatches, ...containsMatches].slice(0, 15);
  }, [brandData, brandQuery]);
  
  // Filter perfumes based on selected brand
  const brandFilteredPerfumes = useMemo(() => {
    if (!selectedBrand) return [];
    
    // More robust filtering with fallbacks
    return perfumeNames.filter(name => {
      if (ownedPerfumes.includes(name)) return false; // Skip already selected
      
      const perfumeBrand = extractBrandFromPerfumeName(name);
      
      // Case insensitive comparison for more reliable matching
      return perfumeBrand.toLowerCase() === selectedBrand.toLowerCase();
    });
  }, [perfumeNames, selectedBrand, ownedPerfumes]);
  
  // Search within brand-filtered perfumes
  const filteredBrandPerfumes = useMemo(() => {
    if (!brandFilteredPerfumes.length) return [];
    
    // Always show all perfumes from the brand when no search input
    // (up to a reasonable limit for performance)
    if (!currentPerfumeInput || !currentPerfumeInput.trim()) {
      return brandFilteredPerfumes.slice(0, 20);
    }
    
    const query = currentPerfumeInput.toLowerCase().trim();
    
    // Priority matching - exact start matches first
    const startsWithMatches = brandFilteredPerfumes.filter(
      name => name.toLowerCase().startsWith(query)
    );
    
    // Then partial matches
    const containsMatches = brandFilteredPerfumes.filter(
      name => !name.toLowerCase().startsWith(query) && 
             name.toLowerCase().includes(query)
    );
    
    return [...startsWithMatches, ...containsMatches].slice(0, 20);
  }, [brandFilteredPerfumes, currentPerfumeInput]);
  
  // Simple brand selection handler
  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand);
    setBrandQuery(""); // Clear brand search query after selection
    setSearchMode("perfume");
    onCurrentPerfumeInputChange(""); // Clear perfume search input
  };
  
  // Simple reset handler
  const resetBrandSelection = () => {
    setSelectedBrand(null);
    setBrandQuery("");
    setSearchMode("brand");
    onCurrentPerfumeInputChange("");
  };
  
  // Handle mode switching with clear logic
  const handleModeSwitch = (mode: "brand" | "perfume") => {
    if (mode === "brand") {
      // Go back to brand selection mode
      // If we have a selected brand, keep it for editing
      // If we don't have a selected brand, just switch to brand mode
      setSearchMode("brand");
      onCurrentPerfumeInputChange(""); // Clear perfume search
      // Keep brandQuery and selectedBrand as they are
    } else if (mode === "perfume") {
      // Switch to direct perfume search mode (not brand-specific)
      setSearchMode("perfume");
      setSelectedBrand(null); // Clear any selected brand
      setBrandQuery(""); // Clear brand search
      onCurrentPerfumeInputChange(""); // Clear perfume search
    }
  };
  
  return (
    <div className="py-6 bg-gradient-to-br from-gray-50 via-white to-gray-50/50 rounded-xl shadow-sm">
      <h3 className="font-medium text-gray-900 text-lg mb-3 px-6">
        What are some favorite perfumes you've used in the past?
      </h3>
      <p className="text-sm text-gray-500 mb-5 max-w-md px-6">
        We'll analyze these to understand your preferences and recommend
        similar fragrances
      </p>
      
      {/* Selected perfumes display */}
      {ownedPerfumes.length > 0 && (
        <div className="mb-6 space-y-3 px-6">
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
      
      {/* Search Mode Toggle */}
      {ownedPerfumes.length < 3 && (
        <div className="mb-4 px-6">
          <div className="flex bg-gray-100 rounded-lg p-1 w-fit">
            <button
              type="button"
              onClick={() => handleModeSwitch("brand")}
              className={`px-3 py-1 text-sm rounded-md transition-all ${
                searchMode === "brand" && !selectedBrand
                  ? "bg-white shadow-sm text-black font-medium"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              <Tag className="h-3 w-3 inline-block mr-1" />
              By Brand
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("perfume")}
              className={`px-3 py-1 text-sm rounded-md transition-all ${
                searchMode === "perfume" && !selectedBrand
                  ? "bg-white shadow-sm text-black font-medium"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              <Sparkles className="h-3 w-3 inline-block mr-1" />
              By Perfume
            </button>
          </div>
        </div>
      )}
      
      {ownedPerfumes.length < 3 && (
        <div className="px-6 space-y-4">
          {/* Brand Search Mode */}
          {searchMode === "brand" && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search for a brand... (e.g., Calvin Klein, Versace)"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 shadow-sm text-gray-800"
                  value={brandQuery}
                  onChange={(e) => setBrandQuery(e.target.value)}
                  autoComplete="off"
                />
              </div>
              
              {/* Show current selected brand if exists and no search query */}
              {selectedBrand && !brandQuery.trim() && (
                <div className="bg-whiff-lime/10 border border-whiff-lime/30 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Tag className="h-4 w-4 mr-2 text-whiff-lime" />
                      <span className="text-sm font-medium text-gray-900">
                        Currently selected: {selectedBrand}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode("perfume");
                      }}
                      className="text-xs bg-whiff-lime text-black px-2 py-1 rounded hover:bg-whiff-lime/80 transition-colors"
                    >
                      Continue with {selectedBrand}
                    </button>
                  </div>
                </div>
              )}
              
              {filteredBrands.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-lg shadow-md max-h-60 overflow-y-auto">
                  {filteredBrands.map((item) => (
                    <button
                      key={item.brand}
                      type="button"
                      onClick={() => handleBrandSelect(item.brand)}
                      className="w-full text-left px-4 py-3 cursor-pointer hover:bg-gradient-to-r hover:from-whiff-lime/10 hover:to-whiff-lime/5 text-gray-700 transition-all"
                    >
                      <div className="flex items-center">
                        <span className="font-medium">{item.brand}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Perfume Search when Brand is selected */}
          {searchMode === "perfume" && selectedBrand && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex items-center px-3 py-1 bg-whiff-lime/20 rounded-full">
                  <Tag className="h-4 w-4 mr-1 text-whiff-lime" />
                  <span className="text-sm font-medium">{selectedBrand}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={resetBrandSelection}
                  className="text-xs text-gray-500 hover:text-gray-700 h-6 px-2"
                >
                  <X className="h-3 w-3 mr-1" />
                  Reset
                </Button>
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${selectedBrand} perfumes...`}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 shadow-sm text-gray-800"
                  value={currentPerfumeInput}
                  onChange={(e) => onCurrentPerfumeInputChange(e.target.value)}
                  autoComplete="off"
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
              </div>
              
              {/* Always show perfumes when a brand is selected */}
              {filteredBrandPerfumes.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-lg shadow-md max-h-60 overflow-y-auto divide-y divide-gray-100">
                  {filteredBrandPerfumes.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className="w-full text-left px-4 py-3 cursor-pointer hover:bg-gradient-to-r hover:from-whiff-lime/10 hover:to-whiff-lime/5 text-gray-700 text-sm transition-all"
                      onClick={() => onAddOwnedPerfume(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              
              {currentPerfumeInput && currentPerfumeInput.trim() && filteredBrandPerfumes.length === 0 && (
                <div className="bg-white border border-gray-100 rounded-lg shadow-md p-4 text-center">
                  <p className="text-gray-500 text-sm">
                    No matching perfumes found for "{currentPerfumeInput}" from {selectedBrand}
                  </p>
                </div>
              )}
            </div>
          )}
          
          {/* Direct Perfume Search (No Brand) */}
          {searchMode === "perfume" && !selectedBrand && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search for perfumes you've tried before..."
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 shadow-sm text-gray-800"
                  value={currentPerfumeInput}
                  onChange={(e) => onCurrentPerfumeInputChange(e.target.value)}
                  autoComplete="off"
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
              </div>
              
              {/* Custom dropdown for direct perfume search */}
              {currentPerfumeInput.length >= 2 && filteredOwnedPerfumeOptions.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-lg shadow-md max-h-60 overflow-y-auto divide-y divide-gray-100">
                  {filteredOwnedPerfumeOptions.map((name) => {
                    const brand = extractBrandFromPerfumeName(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        className="w-full text-left px-4 py-3 cursor-pointer hover:bg-gradient-to-r hover:from-whiff-lime/10 hover:to-whiff-lime/5 text-gray-700 text-sm transition-all"
                        onClick={() => onAddOwnedPerfume(name)}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              )}
              
              {/* Empty state when no results found */}
              {currentPerfumeInput.length >= 2 && filteredOwnedPerfumeOptions.length === 0 && (
                <div className="bg-white border border-gray-100 rounded-lg shadow-md p-4 text-center">
                  <p className="text-gray-500 text-sm">
                    No matching perfumes found
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
