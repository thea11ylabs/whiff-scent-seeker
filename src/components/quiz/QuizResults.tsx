import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Star, TrendingUp, Clock, DollarSign, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RecommendItem, Gender } from "@/lib/api";
import { fetchRecommend } from "@/lib/api";

interface QuizResultsProps {
  results: RecommendItem[];
  onStartOver: () => void;
  // Add these props to enable price filtering
  gender?: Gender;
  selectedAccords?: string[];
  selectedNotes?: string[];
  dryDownNotes?: string[];
  commonality?: number;
  longevity?: string;
  ownedPerfumes?: string[];
  onResultsUpdate?: (newResults: RecommendItem[]) => void;
}

export const QuizResults = ({
  results,
  onStartOver,
  gender,
  selectedAccords = [],
  selectedNotes = [],
  dryDownNotes = [],
  commonality = 3,
  longevity = "edp",
  ownedPerfumes = [],
  onResultsUpdate,
}: QuizResultsProps) => {
  const [priceFilter, setPriceFilter] = useState<string | null>(null);
  const [filteredResults, setFilteredResults] =
    useState<RecommendItem[]>(results);
  const [loading, setLoading] = useState(false);
  const getCommonalityLabel = (value: number) => {
    const labels = [
      "Very Niche",
      "Niche",
      "Balanced",
      "Popular",
      "Very Popular",
    ];
    return labels[Math.round(value) - 1] || "Balanced";
  };

  const priceRanges = [
    { label: "Under $25", value: "0-25", max: 25 },
    { label: "$25 - $50", value: "25-50", max: 50 },
    { label: "$50 - $100", value: "50-100", max: 100 },
    { label: "$100 - $200", value: "100-200", max: 200 },
    { label: "$200+", value: "200+", max: 500 },
  ];

  const applyPriceFilter = async (priceRange: string | null) => {
    if (!gender || !onResultsUpdate) return;

    setPriceFilter(priceRange);
    setLoading(true);

    try {
      // Determine price range for API
      let maxPrice = 500; // Default max
      if (priceRange) {
        const range = priceRanges.find((r) => r.value === priceRange);
        if (range) maxPrice = range.max;
      }

      // Call API with price filter
      const res = await fetchRecommend({
        gender,
        preferred_accords: selectedAccords,
        preferred_notes: selectedNotes,
        dry_down_notes: dryDownNotes,
        commonality,
        longevity,
        top_n: 5,
        price_range: maxPrice,
        ...(ownedPerfumes.length > 0 && {
          owned_perfumes: ownedPerfumes,
          exclude_perfumes: ownedPerfumes,
        }),
      });

      setFilteredResults(res.results);
      onResultsUpdate(res.results);
    } catch (error) {
      // Silent error handling
    } finally {
      setLoading(false);
    }
  };

  // Update filtered results when results prop changes
  useEffect(() => {
    setFilteredResults(results);
  }, [results]);

  return (
    <div className="space-y-6">
      {/* Sticky Price Filter Section */}
      {gender && onResultsUpdate && (
        <div className="sticky md:static top-64 z-30 bg-white/80 backdrop-blur-md border border-white/20 rounded-xl shadow-lg mb-6 before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/10 before:to-white/5 before:rounded-xl before:pointer-events-none">
          <CardContent className="p-4 relative">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4 text-gray-600" />
              <Label className="text-sm font-medium text-gray-700">
                Filter by Price Range
              </Label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!priceFilter ? "default" : "outline"}
                size="sm"
                onClick={() => applyPriceFilter(null)}
                disabled={loading}
                className={
                  !priceFilter
                    ? "bg-whiff-lime text-black hover:opacity-90"
                    : ""
                }
              >
                All Prices
              </Button>
              {priceRanges.map((range) => (
                <Button
                  key={range.value}
                  variant={priceFilter === range.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => applyPriceFilter(range.value)}
                  disabled={loading}
                  className={
                    priceFilter === range.value
                      ? "bg-whiff-lime text-black hover:opacity-90"
                      : ""
                  }
                >
                  <DollarSign className="h-3 w-3 mr-1" />
                  {range.label}
                </Button>
              ))}
            </div>
            {loading && (
              <p className="text-sm text-gray-500 mt-2">Filtering results...</p>
            )}
          </CardContent>
        </div>
      )}

      {/* Scrollable Results Section with proper spacing */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="space-y-6 pt-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResults.map((result, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow rounded-xl">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-black line-clamp-2">
                        {result.link ? (
                          <a
                            href={result.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-whiff-lime transition-colors"
                          >
                            {result.name}
                          </a>
                        ) : (
                          result.name
                        )}
                      </CardTitle>
                      <CardDescription className="text-gray-600 font-medium">
                        {result.brand}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {result.main_accords && (
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        Main Accords
                      </Label>
                      <p className="text-sm text-gray-700">
                        {result.main_accords}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-gray-50 rounded p-2">
                      <Label className="text-gray-500">Accord Score</Label>
                      <p className="font-semibold text-gray-700">
                        {result.score_accord.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <Label className="text-gray-500">Notes Score</Label>
                      <p className="font-semibold text-gray-700">
                        {result.score_notes.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 mb-3">
                    <Badge variant="outline" className="text-xs">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {getCommonalityLabel(Math.round(result.w_comm))}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {result.longevity === 1
                        ? "EDT"
                        : result.longevity === 3
                        ? "Parfum"
                        : "EDP"}
                    </Badge>
                  </div>

                  {/* Buy from FragranceNet Button */}
                  {result.link && (
                    <Button
                      asChild
                      className="w-full bg-whiff-lime text-black hover:bg-whiff-lime/90 font-medium"
                      size="sm"
                    >
                      <a
                        href={result.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        <span>Buy from FragranceNet</span>
                        <svg
                          className="h-3 w-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
