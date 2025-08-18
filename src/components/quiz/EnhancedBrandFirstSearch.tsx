import React, { useMemo, useState } from "react";
import { Search, Building2, Sparkles, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface PerfumeData {
  name: string;
  brand: string;
  sex: string;
  link?: string;
}

interface EnhancedBrandFirstSearchProps {
  perfumeData: PerfumeData[]; // Full perfume data with brands
  ownedPerfumes: string[];
  onAddOwnedPerfume: (perfume: string) => void;
  onRemoveOwnedPerfume: (perfume: string) => void;
}

export const EnhancedBrandFirstSearch = ({
  perfumeData,
  ownedPerfumes,
  onAddOwnedPerfume,
  onRemoveOwnedPerfume,
}: EnhancedBrandFirstSearchProps) => {
  const [searchMode, setSearchMode] = useState<"brand" | "perfume">("brand");
  const [brandQuery, setBrandQuery] = useState("");
  const [perfumeQuery, setPerfumeQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  // Extract unique brands from perfume data
  const uniqueBrands = useMemo(() => {
    const brandSet = new Set(perfumeData.map(p => p.brand));
    return Array.from(brandSet).sort();
  }, [perfumeData]);

  // Filter brands based on search
  const filteredBrands = useMemo(() => {
    if (!brandQuery.trim()) return uniqueBrands.slice(0, 10); // Show top 10 initially
    
    const query = brandQuery.toLowerCase().trim();
    const startsWithMatches = uniqueBrands.filter(brand =>
      brand.toLowerCase().startsWith(query)
    );
    const containsMatches = uniqueBrands.filter(brand =>
      !brand.toLowerCase().startsWith(query) &&
      brand.toLowerCase().includes(query)
    );
    
    return [...startsWithMatches, ...containsMatches].slice(0, 15);
  }, [uniqueBrands, brandQuery]);

  // Filter perfumes based on selected brand or direct search
  const filteredPerfumes = useMemo(() => {
    let baseData = perfumeData;
    
    // If a brand is selected, filter by that brand first
    if (selectedBrand) {
      baseData = perfumeData.filter(p => p.brand === selectedBrand);
    }
    
    // If searching directly by perfume name
    if (perfumeQuery.trim()) {
      const query = perfumeQuery.toLowerCase().trim();
      const startsWithMatches = baseData.filter(p =>
        p.name.toLowerCase().startsWith(query) &&
        !ownedPerfumes.includes(p.name)
      );
      const containsMatches = baseData.filter(p =>
        !p.name.toLowerCase().startsWith(query) &&
        p.name.toLowerCase().includes(query) &&
        !ownedPerfumes.includes(p.name)
      );
      
      return [...startsWithMatches, ...containsMatches].slice(0, 20);
    }
    
    // If only brand is selected, return all perfumes from that brand
    if (selectedBrand) {
      return baseData.filter(p => !ownedPerfumes.includes(p.name)).slice(0, 20);
    }
    
    return [];
  }, [perfumeData, selectedBrand, perfumeQuery, ownedPerfumes]);

  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand);
    setBrandQuery(brand);
    setSearchMode("perfume");
    setPerfumeQuery(""); // Clear perfume search when brand changes
  };

  const resetBrandSelection = () => {
    setSelectedBrand(null);
    setBrandQuery("");
    setPerfumeQuery("");
    setSearchMode("brand");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Building2 className="h-5 w-5 text-whiff-lime" />
          <Label className="text-lg font-semibold text-black">
            Brand-First Perfume Search
          </Label>
        </div>
        
        {/* Search Mode Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSearchMode("brand")}
            className={`px-3 py-1 text-sm rounded-md transition-all ${
              searchMode === "brand"
                ? "bg-white shadow-sm text-black font-medium"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            By Brand
          </button>
          <button
            onClick={() => setSearchMode("perfume")}
            className={`px-3 py-1 text-sm rounded-md transition-all ${
              searchMode === "perfume"
                ? "bg-white shadow-sm text-black font-medium"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            By Perfume
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 via-white to-gray-50/50 rounded-xl p-6 shadow-sm">
        {/* Step 1: Brand Selection */}
        {(searchMode === "brand" || !selectedBrand) && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">
                Step 1: Choose a Brand
              </h3>
              {selectedBrand && (
                <Button
                  variant="ghost"
                  onClick={resetBrandSelection}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  <X className="h-4 w-4 mr-1" />
                  Reset
                </Button>
              )}
            </div>
            
            {/* Brand Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search for a brand... (e.g., Chanel, Dior)"
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 text-gray-800"
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
              />
            </div>

            {/* Brand Results */}
            {filteredBrands.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-lg shadow-md max-h-60 overflow-y-auto">
                {filteredBrands.map((brand) => {
                  const perfumeCount = perfumeData.filter(p => p.brand === brand).length;
                  const isSelected = selectedBrand === brand;
                  
                  return (
                    <div
                      key={brand}
                      onClick={() => handleBrandSelect(brand)}
                      className={`px-4 py-3 cursor-pointer transition-all border-l-4 ${
                        isSelected
                          ? "border-whiff-lime bg-whiff-lime/10 text-black font-medium"
                          : "border-transparent hover:border-whiff-lime/50 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{brand}</span>
                        <span className="text-sm text-gray-500">
                          {perfumeCount} fragrance{perfumeCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Perfume Selection (when brand is selected) */}
        {selectedBrand && (
          <div className="space-y-4 mt-6">
            <div className="flex items-center space-x-2">
              <div className="flex items-center px-3 py-1 bg-whiff-lime/20 rounded-full">
                <Building2 className="h-4 w-4 mr-1 text-whiff-lime" />
                <span className="text-sm font-medium">{selectedBrand}</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
              <h3 className="font-medium text-gray-900">Step 2: Choose Perfumes</h3>
            </div>

            {/* Perfume Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${selectedBrand} perfumes...`}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 text-gray-800"
                value={perfumeQuery}
                onChange={(e) => setPerfumeQuery(e.target.value)}
              />
            </div>

            {/* Perfume Results */}
            {filteredPerfumes.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-lg shadow-md max-h-80 overflow-y-auto">
                {filteredPerfumes.map((perfume) => (
                  <div
                    key={perfume.name}
                    onClick={() => onAddOwnedPerfume(perfume.name)}
                    className="px-4 py-3 cursor-pointer hover:bg-whiff-lime/5 border-b border-gray-50 last:border-b-0 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900">
                          {perfume.name}
                        </span>
                        <div className="flex items-center mt-1 space-x-2">
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {perfume.sex}
                          </span>
                        </div>
                      </div>
                      <Sparkles className="h-4 w-4 text-whiff-lime opacity-60" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedBrand && perfumeQuery && filteredPerfumes.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No perfumes found matching "{perfumeQuery}" from {selectedBrand}</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            )}
          </div>
        )}

        {/* Direct Perfume Search Mode */}
        {searchMode === "perfume" && !selectedBrand && (
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">
              Search All Perfumes Directly
            </h3>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search any perfume across all brands..."
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:ring-opacity-50 text-gray-800"
                value={perfumeQuery}
                onChange={(e) => setPerfumeQuery(e.target.value)}
              />
            </div>

            {/* Direct Perfume Results */}
            {perfumeQuery && filteredPerfumes.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-lg shadow-md max-h-80 overflow-y-auto">
                {filteredPerfumes.map((perfume) => (
                  <div
                    key={perfume.name}
                    onClick={() => onAddOwnedPerfume(perfume.name)}
                    className="px-4 py-3 cursor-pointer hover:bg-whiff-lime/5 border-b border-gray-50 last:border-b-0 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900">
                          {perfume.name}
                        </span>
                        <div className="flex items-center mt-1 space-x-2">
                          <span className="text-xs text-whiff-lime bg-whiff-lime/10 px-2 py-1 rounded font-medium">
                            {perfume.brand}
                          </span>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {perfume.sex}
                          </span>
                        </div>
                      </div>
                      <Sparkles className="h-4 w-4 text-whiff-lime opacity-60" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Perfumes Display */}
      {ownedPerfumes.length > 0 && (
        <div className="space-y-3">
          <Label className="text-sm font-medium text-gray-700">
            Selected Perfumes ({ownedPerfumes.length}/3):
          </Label>
          <div className="flex flex-wrap gap-2">
            {ownedPerfumes.map((perfume) => {
              const perfumeData_item = perfumeData.find(p => p.name === perfume);
              return (
                <div
                  key={perfume}
                  className="group flex items-center gap-2 bg-gradient-to-r from-white via-white to-gray-50 rounded-full pl-3 pr-2 py-1.5 border border-gray-200 shadow-sm hover:shadow-md transition-all"
                >
                  <div>
                    <span className="text-sm text-gray-700 font-medium">
                      {perfume}
                    </span>
                    {perfumeData_item && (
                      <div className="text-xs text-gray-500">
                        by {perfumeData_item.brand}
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onRemoveOwnedPerfume(perfume)}
                    className="w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 text-gray-500 hover:from-red-100 hover:to-red-200 hover:text-red-600 transition-all p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
