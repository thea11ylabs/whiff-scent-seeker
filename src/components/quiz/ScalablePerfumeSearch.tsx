import React, {
  useState,
  useRef,
  useMemo,
  useCallback,
  useEffect,
} from "react";
import { Search, X, Tag, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { fetchBrands, fetchOptions, fetchBrandPerfumes, fetchPerfumes } from "@/lib/api";


interface ScalablePerfumeSearchProps {
  ownedPerfumes: string[];
  onAddOwnedPerfume: (perfume: string) => void;
  onRemoveOwnedPerfume: (perfume: string) => void;
  gender?: "women" | "men" | "unisex";
}

type SearchMode = "brand" | "perfume";

export const ScalablePerfumeSearch: React.FC<ScalablePerfumeSearchProps> = ({
  ownedPerfumes,
  onAddOwnedPerfume,
  onRemoveOwnedPerfume,
  gender = "unisex",
}) => {
  const [activeTab, setActiveTab] = useState<SearchMode>("brand");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Track previous first 3 results for smart UI updates
  const prevBrandTop3 = useRef<string[]>([]);
  const prevPerfumeTop3 = useRef<string[]>([]);
  const prevFooterState = useRef<boolean>(false);

  // Debounce search query
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Only set timeout if searchQuery is not empty, to avoid unnecessary calls
    if (searchQuery.trim()) {
      debounceTimeout.current = setTimeout(() => {
        setDebouncedQuery(searchQuery);
      }, 300);
    } else {
      // Immediately clear for empty searches
      setDebouncedQuery("");
    }

    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [searchQuery]);

  // TanStack Query for brand search
  const {
    data: brandData,
    isLoading: isBrandsLoading,
    error: brandsError,
  } = useQuery({
    queryKey: ["brands", debouncedQuery],
    queryFn: () => fetchBrands(debouncedQuery || undefined, 20),
    enabled: activeTab === "brand" && !selectedBrand,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const brandResults = useMemo(() => brandData?.brands || [], [brandData]);

  // TanStack Query for perfume search
  const {
    data: perfumeData,
    isLoading: isPerfumesLoading,
    error: perfumesError,
  } = useQuery({
    queryKey: ["perfumes", gender, debouncedQuery, ownedPerfumes],
    queryFn: async () => {
      if (!debouncedQuery.trim() || debouncedQuery.trim().length < 2) return [];

      const genderParam = gender === "unisex" ? undefined : gender;
      const response = await fetchPerfumes(debouncedQuery, 20, genderParam);
      
      // Filter out owned perfumes
      const availablePerfumes = response.perfumes.filter((name: string) => 
        !ownedPerfumes.includes(name)
      );
      
      return availablePerfumes;
    },
    enabled: activeTab === "perfume" && debouncedQuery.trim().length >= 2,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  const perfumeResults = useMemo(() => perfumeData || [], [perfumeData]);

  // TanStack Query for brand perfumes
  const {
    data: brandPerfumesData,
    isLoading: isBrandPerfumesLoading,
    error: brandPerfumesError,
  } = useQuery({
    queryKey: ["brand-perfumes", selectedBrand, gender, ownedPerfumes],
    queryFn: async () => {
      if (!selectedBrand) return [];

      // Use the new dedicated API endpoint for brand perfumes
      const genderParam = gender === "unisex" ? undefined : gender;
      const response = await fetchBrandPerfumes(selectedBrand, genderParam);

      // Extract perfume names and filter out owned perfumes
      const perfumeNames = response.perfumes
        .map((p) => p.name)
        .filter((p: string) => !ownedPerfumes.includes(p));

      return perfumeNames;
    },
    enabled: !!selectedBrand,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const brandPerfumes = useMemo(
    () => brandPerfumesData || [],
    [brandPerfumesData]
  );

  // Smart animation logic - compare first 3 results directly in render cycle
  const areArraysEqual = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    return a.every((item, index) => item === b[index]);
  };

  // Smart comparison - only check and update when results actually change
  const currentBrandTop3 = useMemo(
    () => brandResults.slice(0, 3),
    [brandResults]
  );

  const currentPerfumeTop3 = useMemo(
    () => perfumeResults.slice(0, 3),
    [perfumeResults]
  );

  const currentBrandPerfumeTop3 = useMemo(
    () => brandPerfumes.slice(0, 3),
    [brandPerfumes]
  );

  const currentFooterState = useMemo(
    () => debouncedQuery.trim().length > 0,
    [debouncedQuery]
  );

  // Calculate animation states based on actual changes
  const shouldAnimateBrands = useMemo(() => {
    if (activeTab !== "brand" || selectedBrand) return false;
    const shouldAnimate = !areArraysEqual(
      currentBrandTop3,
      prevBrandTop3.current
    );
    prevBrandTop3.current = currentBrandTop3;
    return shouldAnimate;
  }, [currentBrandTop3, activeTab, selectedBrand]);

  const shouldAnimatePerfumes = useMemo(() => {
    if (selectedBrand && brandPerfumes.length > 0) {
      // Brand perfumes context - always animate when brand changes
      const shouldAnimate = !areArraysEqual(
        currentBrandPerfumeTop3,
        prevPerfumeTop3.current
      );
      prevPerfumeTop3.current = currentBrandPerfumeTop3;
      return shouldAnimate;
    } else if (activeTab === "perfume") {
      // Direct perfume search context
      const shouldAnimate = !areArraysEqual(
        currentPerfumeTop3,
        prevPerfumeTop3.current
      );
      prevPerfumeTop3.current = currentPerfumeTop3;
      return shouldAnimate;
    }
    return false;
  }, [
    selectedBrand,
    brandPerfumes.length,
    currentBrandPerfumeTop3,
    activeTab,
    currentPerfumeTop3,
  ]);

  const shouldAnimateFooter = useMemo(() => {
    if (selectedBrand && brandPerfumes.length > 0) {
      return false; // No footer when browsing brand perfumes
    }
    const shouldAnimate = currentFooterState !== prevFooterState.current;
    prevFooterState.current = currentFooterState;
    return shouldAnimate;
  }, [selectedBrand, brandPerfumes.length, currentFooterState]);

  // Handlers
  const handleBrandSelect = useCallback((brand: string) => {
    setSelectedBrand(brand);
    setShowDropdown(false);
    setSearchQuery("");
    setDebouncedQuery(""); // Clear debounced query too
  }, []);

  const handlePerfumeAdd = useCallback(
    (perfume: string) => {
      // Don't add if already at limit
      if (ownedPerfumes.length >= 3) return;

      onAddOwnedPerfume(perfume);
      // Reset everything after selecting a perfume - back to brand selection
      setSelectedBrand(null);
      setSearchQuery("");
      setDebouncedQuery("");
      setShowDropdown(false);
      // Reset animation refs
      prevBrandTop3.current = [];
      prevPerfumeTop3.current = [];
      prevFooterState.current = false;
      // Stay on brand tab for easy next selection
      setActiveTab("brand");
    },
    [onAddOwnedPerfume, ownedPerfumes.length]
  );

  const handleClearBrand = useCallback(() => {
    setSelectedBrand(null);
    setSearchQuery("");
    setDebouncedQuery("");
    // Reset animation refs
    prevPerfumeTop3.current = [];
  }, []);

  const handleTabSwitch = useCallback((tab: SearchMode) => {
    setActiveTab(tab);
    setSelectedBrand(null);
    setSearchQuery("");
    setDebouncedQuery("");
    setShowDropdown(false);
    // Reset animation refs
    prevBrandTop3.current = [];
    prevPerfumeTop3.current = [];
    prevFooterState.current = false;
  }, []);

  const handleInputChange = useCallback(
    (value: string) => {
      setSearchQuery(value);

      setShowDropdown(
        value.length > 0 || (activeTab === "brand" && !selectedBrand)
      );
    },
    [activeTab, selectedBrand]
  );

  // Memoize filtered perfumes for local filtering
  const filteredPerfumes = useMemo(() => {
    if (activeTab === "brand" && selectedBrand) {
      if (!searchQuery.trim()) return brandPerfumes;
      const query = searchQuery.toLowerCase();
      return brandPerfumes.filter((perfume: string) =>
        perfume.toLowerCase().includes(query)
      );
    }
    return perfumeResults;
  }, [activeTab, selectedBrand, searchQuery, brandPerfumes, perfumeResults]);

  const getFilteredPerfumes = () => filteredPerfumes;

  // Get current loading state
  const loading =
    isBrandsLoading || isPerfumesLoading || isBrandPerfumesLoading;
  const error =
    brandsError?.message ||
    perfumesError?.message ||
    brandPerfumesError?.message;

  // Check if at limit
  const isAtLimit = ownedPerfumes.length >= 3;

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium text-gray-900">
          Search for Perfumes You Own
        </Label>
        <p className="text-xs text-gray-500 mt-1">
          {isAtLimit
            ? "Maximum of 3 perfumes reached. Remove perfumes to add new ones."
            : "Browse by brand name or search directly by perfume name"}
        </p>
      </div>

      {/* Tab Navigation - Disable when at limit */}
      <Tabs
        value={activeTab}
        onValueChange={(value) =>
          !isAtLimit && handleTabSwitch(value as SearchMode)
        }
        className="w-full"
      >
        <TabsList
          className={`grid w-full grid-cols-2 bg-gray-100 rounded-lg p-1 ${
            isAtLimit ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          <TabsTrigger
            value="brand"
            className="flex items-center gap-1.5 text-xs"
            disabled={isAtLimit}
          >
            <Tag className="h-3 w-3" />
            Browse by Brand
          </TabsTrigger>
          <TabsTrigger
            value="perfume"
            className="flex items-center gap-1.5 text-xs"
            disabled={isAtLimit}
          >
            <Heart className="h-3 w-3" />
            Search by Name
          </TabsTrigger>
        </TabsList>

        <TabsContent value="brand" className="space-y-4 mt-4">
          {/* Selected Brand Display */}

          {/* Search Input */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  !isAtLimit && handleInputChange(e.target.value)
                }
                onFocus={() => !isAtLimit && setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                disabled={isAtLimit}
                placeholder={
                  isAtLimit
                    ? "Maximum limit reached"
                    : selectedBrand
                    ? `Search perfumes in ${selectedBrand}...`
                    : "Search brands..."
                }
                className={`w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:border-transparent ${
                  isAtLimit
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : ""
                }`}
              />
            </div>

            {/* Loading indicator */}
            {loading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin h-4 w-4 border-2 border-whiff-lime border-t-transparent rounded-full"></div>
              </div>
            )}

            {/* Dropdown Results */}
            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                >
                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 text-center text-red-600 text-sm"
                    >
                      {error}
                    </motion.div>
                  )}

                  {!loading && !error && (
                    <>
                      {/* Options List - Scrollable container */}
                      <div className={`max-h-32 overflow-y-auto`}>
                        {/* Brand Results (when no brand selected) */}
                        <AnimatePresence mode="wait">
                          {!selectedBrand && brandResults.length > 0 && (
                            <motion.div
                              key="brands"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="flex flex-col"
                            >
                              {brandResults.map((brand, index) => (
                                <motion.button
                                  key={brand}
                                  initial={
                                    shouldAnimateBrands
                                      ? { opacity: 0, y: 20 }
                                      : false
                                  }
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={
                                    shouldAnimateBrands
                                      ? {
                                          duration: 0.2,
                                          delay: Math.min(index * 0.05, 0.3),
                                          ease: "easeOut",
                                        }
                                      : { duration: 0 }
                                  }
                                  type="button"
                                  onClick={() => handleBrandSelect(brand)}
                                  className="py-3 px-4 text-left hover:bg-gray-50 transition-colors duration-150 flex items-center"
                                  whileHover={{
                                    backgroundColor: "rgb(249 250 251)",
                                  }}
                                  whileTap={{ scale: 0.98 }}
                                >
                                  <span className="text-sm font-medium text-gray-700">
                                    {brand}
                                  </span>
                                </motion.button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Perfume Results */}
                        <AnimatePresence mode="wait">
                          {getFilteredPerfumes().length > 0 && (
                            <motion.div
                              key="perfumes"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="flex flex-col"
                            >
                              {getFilteredPerfumes().map((perfume, index) => (
                                <motion.button
                                  key={perfume}
                                  initial={
                                    shouldAnimatePerfumes
                                      ? { opacity: 0, y: 20 }
                                      : false
                                  }
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={
                                    shouldAnimatePerfumes
                                      ? {
                                          duration: 0.2,
                                          delay: Math.min(index * 0.05, 0.3),
                                          ease: "easeOut",
                                        }
                                      : { duration: 0 }
                                  }
                                  type="button"
                                  onClick={() => handlePerfumeAdd(perfume)}
                                  className="py-3 px-4 text-left hover:bg-gray-50 transition-colors duration-150 flex items-center"
                                  whileHover={{
                                    backgroundColor: "rgb(249 250 251)",
                                  }}
                                  whileTap={{ scale: 0.98 }}
                                >
                                  <span className="text-sm text-gray-700">
                                    {perfume}
                                  </span>
                                </motion.button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Footer with Done button - Always show when there's a search query */}
                      <AnimatePresence>
                        {searchQuery.trim().length > 0 && (
                          <motion.div
                            initial={
                              shouldAnimateFooter
                                ? { opacity: 0, y: 10 }
                                : false
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={
                              shouldAnimateFooter
                                ? { duration: 0.2, delay: 0.1 }
                                : { duration: 0 }
                            }
                            className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-xl"
                          >
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>
                                {!selectedBrand
                                  ? `${brandResults.length} brand${
                                      brandResults.length !== 1 ? "s" : ""
                                    } found`
                                  : `${getFilteredPerfumes().length} perfume${
                                      getFilteredPerfumes().length !== 1
                                        ? "s"
                                        : ""
                                    } found`}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowDropdown(false)}
                                className="text-xs h-auto p-1"
                              >
                                Done
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {selectedBrand && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex items-center gap-2 p-3 bg-whiff-lime/10 rounded-lg"
              >
                <span className="text-sm font-medium">Brand:</span>
                <Badge variant="secondary" className="bg-whiff-lime/20">
                  {selectedBrand}
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearBrand}
                  className="ml-auto"
                >
                  <X className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        <TabsContent value="perfume" className="space-y-4 mt-4">
          {/* Search Input */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  !isAtLimit && handleInputChange(e.target.value)
                }
                onFocus={() => !isAtLimit && setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                disabled={isAtLimit}
                placeholder={
                  isAtLimit
                    ? "Maximum limit reached"
                    : "Search perfume names..."
                }
                className={`w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whiff-lime focus:border-transparent ${
                  isAtLimit
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : ""
                }`}
              />
            </div>

            {/* Loading indicator */}
            {loading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin h-4 w-4 border-2 border-whiff-lime border-t-transparent rounded-full"></div>
              </div>
            )}

            {/* Dropdown Results */}
            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                >
                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 text-center text-red-600 text-sm"
                    >
                      {error}
                    </motion.div>
                  )}

                  {loading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 text-center text-sm text-gray-600"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin h-4 w-4 border-2 border-whiff-lime border-t-transparent rounded-full"></div>
                        Searching perfumes...
                      </div>
                    </motion.div>
                  )}

                  {!loading && !error && (
                    <>
                      {/* Perfume Results - Scrollable container */}
                      <div className={`max-h-36 overflow-y-auto`}>
                        <AnimatePresence mode="wait">
                          {getFilteredPerfumes().length > 0 ? (
                            <motion.div
                              key="perfumes-list"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="flex flex-col"
                            >
                              {getFilteredPerfumes().map((perfume, index) => (
                                <motion.button
                                  key={perfume}
                                  initial={
                                    shouldAnimatePerfumes
                                      ? { opacity: 0, y: 20 }
                                      : false
                                  }
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={
                                    shouldAnimatePerfumes
                                      ? {
                                          duration: 0.2,
                                          delay: Math.min(index * 0.05, 0.3),
                                          ease: "easeOut",
                                        }
                                      : { duration: 0 }
                                  }
                                  type="button"
                                  onClick={() => handlePerfumeAdd(perfume)}
                                  className="py-3 px-4 text-left hover:bg-gray-50 transition-colors duration-150 flex items-center"
                                  whileHover={{
                                    backgroundColor: "rgb(249 250 251)",
                                  }}
                                  whileTap={{ scale: 0.98 }}
                                >
                                  <span className="text-sm text-gray-700">
                                    {perfume}
                                  </span>
                                </motion.button>
                              ))}
                            </motion.div>
                          ) : searchQuery.trim().length >= 2 ? (
                            <motion.div
                              key="no-results"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.2 }}
                              className="h-36 flex items-center justify-center flex-col gap-1"
                            >
                              <span className="text-sm text-gray-500">
                                No perfumes found
                              </span>
                              <span className="text-xs text-gray-400">
                                Try a different search term
                              </span>
                            </motion.div>
                          ) : searchQuery.trim().length === 1 ? (
                            <motion.div
                              key="type-more"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.2 }}
                              className="h-36 flex items-center justify-center flex-col gap-1"
                            >
                              <span className="text-sm text-gray-500">
                                Type at least 2 characters
                              </span>
                              <span className="text-xs text-gray-400">
                                e.g., "Chanel", "Dior", "Aventus"
                              </span>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </div>

                      {/* Footer with Done button */}
                      <AnimatePresence>
                        {searchQuery.trim().length > 0 && (
                          <motion.div
                            initial={
                              shouldAnimateFooter
                                ? { opacity: 0, y: 10 }
                                : false
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={
                              shouldAnimateFooter
                                ? { duration: 0.2, delay: 0.1 }
                                : { duration: 0 }
                            }
                            className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-xl"
                          >
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>
                                {getFilteredPerfumes().length} perfume
                                {getFilteredPerfumes().length !== 1
                                  ? "s"
                                  : ""}{" "}
                                found
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowDropdown(false)}
                                className="text-xs h-auto p-1"
                              >
                                Done
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </TabsContent>
      </Tabs>

      {/* Owned Perfumes List */}
      {ownedPerfumes.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Selected:</span>
            <span className="text-xs text-gray-500">
              ({ownedPerfumes.length} perfume
              {ownedPerfumes.length !== 1 ? "s" : ""})
            </span>
          </div>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
            {ownedPerfumes.map((perfume, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-whiff-lime bg-opacity-20 text-black border-whiff-lime flex items-center gap-1 text-xs"
              >
                <span>{perfume}</span>
                <button
                  onClick={() => onRemoveOwnedPerfume(perfume)}
                  className="ml-1 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
