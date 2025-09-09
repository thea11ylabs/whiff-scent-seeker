import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Star, TrendingUp, Clock, DollarSign, Filter, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
import { formatUserRatingAsStars } from "@/lib/utils/rating";
import { NotesAccordion } from "@/components/ui/notes-accordion";

const MagentaStarRating = ({
  rating,
  maxRating = 10,
}: {
  rating: number | undefined;
  maxRating?: number;
}) => {
  if (!rating || rating <= 0) {
    return <span className="text-gray-500 text-xs">No rating</span>;
  }

  const normalizedRating = (rating / maxRating) * 5;
  const fullStars = Math.floor(normalizedRating);
  const hasHalfStar = normalizedRating - fullStars >= 0.5;

  let starCount = fullStars;
  if (hasHalfStar && fullStars < 5) {
    starCount += 1;
  }

  return (
    <div className="flex items-center">
      {[...Array(starCount)].map((_, i) => (
        <Star key={i} className="h-4 w-4 text-fuchsia-500 fill-fuchsia-500" />
      ))}
    </div>
  );
};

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
  const navigate = useNavigate();
  const [priceFilter, setPriceFilter] = useState<string | null>(null);
  const [filteredResults, setFilteredResults] =
    useState<RecommendItem[]>(results);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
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
    { label: "All Prices", value: "all", max: 500 },
    { label: "Under $100", value: "100", max: 100 },
    { label: "$100 - $250", value: "250", max: 250 },
    { label: "$250 - $500", value: "500", max: 500 },
    { label: "$500+", value: "500+", max: 500 },    
  ];

  const handleSaveRecommendations = async () => {
    setSaving(true);
    
    try {
      // Store recommendations in localStorage for later retrieval after sign in
      const recommendationsToSave = {
        results: filteredResults,
        preferences: {
          gender,
          selectedAccords,
          selectedNotes,
          dryDownNotes,
          commonality,
          longevity,
          priceFilter
        },
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem('saved_recommendations', JSON.stringify(recommendationsToSave));
      
      // Add a small delay for UX
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Navigate to sign in page
      navigate('/signin?from=recommendations');
      
    } catch (error) {
      console.error('Error saving recommendations:', error);
    } finally {
      setSaving(false);
    }
  };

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
        longevity:
          longevity === "edp"
            ? "edp"
            : longevity === "edt"
            ? "edt"
            : longevity === "parfum"
            ? "extrait"
            : "any",
        top_n: 5,
        price_range: maxPrice,
        owned_perfumes: ownedPerfumes, // Automatically excluded by backend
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
        <div className="sticky md:static top-16 z-30 bg-white/80 backdrop-blur-md border border-white/20 rounded-xl shadow-lg mb-6 before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/10 before:to-white/5 before:rounded-xl before:pointer-events-none">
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
                      <CardTitle className="text-lg font-semibold text-black line-clamp-2 flex justify-between">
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
                        <span className="relative group inline-block">
                          <Badge
                            variant="outline"
                            className="text-xs font-medium cursor-help"
                          >
                            {result.longevity === 1
                              ? "EDT"
                              : result.longevity === 3
                              ? "Parfum"
                              : "EDP"}
                          </Badge>
                          <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 z-50 invisible group-hover:visible px-3 py-2 rounded-md bg-black text-white text-xs whitespace-normal shadow-lg transition-all duration-200 opacity-0 group-hover:opacity-90">
                            {result.longevity === 1
                              ? "Eau de Toilette (EDT): Lighter, fresh, typically 4-6 hours longevity"
                              : result.longevity === 3
                              ? "Parfum: Most concentrated, longest lasting (8+ hours)"
                              : "Eau de Parfum (EDP): Richer, longer lasting (6-8 hours)"}
                            <span className="absolute h-2 w-2 bg-black transform rotate-45 left-1/2 -translate-x-1/2 -bottom-1"></span>
                          </span>
                        </span>
                      </CardTitle>
                      <CardDescription className="text-gray-600 font-medium">
                        {result.brand}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Main Accords as elegant tags */}
                  {result.main_accords && (
                    <div className="flex flex-wrap gap-1.5 justify-start">
                      {result.main_accords
                        .split(",")
                        .slice(0, 4)
                        .map((accord, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 text-xs bg-whiff-lime/10 text-gray-700 rounded-full border border-whiff-lime/20 font-medium"
                          >
                            {accord.trim()}
                          </span>
                        ))}
                    </div>
                  )}

                  {/* Notes displayed in collapsible accordion */}
                  <NotesAccordion
                    topNotes={result.top_notes}
                    middleNotes={result.middle_notes}
                    baseNotes={result.base_notes}
                  />

                  {/* Scoring Section - Restored */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {result.score_accord && (
                      <div className="bg-gray-50 rounded p-2">
                        <Label className="text-gray-500">Accord Score</Label>
                        <p className="font-semibold text-gray-700">
                          {result.score_accord.toFixed(2)}
                        </p>
                      </div>
                    )}
                    {result.score_notes && (
                      <div className="bg-gray-50 rounded p-2">
                        <Label className="text-gray-500">Notes Score</Label>
                        <p className="font-semibold text-gray-700">
                          {result.score_notes.toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {result.score_total && (
                      <div className="bg-gray-50 rounded p-2">
                        <Label className="text-gray-500">Total Score</Label>
                        <p className="font-semibold text-gray-700">
                          {result.score_total.toFixed(2)}
                        </p>
                      </div>
                    )}
                    {result.user_rating && (
                      <div className="bg-gray-50 rounded p-2">
                        <Label className="text-gray-500">User Rating</Label>
                        <MagentaStarRating rating={result.user_rating} />
                      </div>
                    )}
                  </div>

                  {/* Buy from FragranceNet Button */}
                  {result.link && (
                    <Button
                      asChild
                      className="w-full bg-whiff-lime text-black hover:bg-whiff-lime/90 font-medium mt-4"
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
        
        {/* Save Recommendations Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center space-y-4 py-8 border-t border-gray-200 mt-8"
        >
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Love these recommendations?
            </h3>
            <p className="text-sm text-gray-600 max-w-md">
              Save your personalized fragrance recommendations and access them anytime.
              Sign in to create your fragrance profile.
            </p>
          </div>
          
          <Button
            onClick={handleSaveRecommendations}
            disabled={saving}
            className="bg-whiff-lime text-black hover:bg-whiff-lime/90 font-medium px-8 py-3 text-base"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 border-t-transparent mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Recommendations
              </>
            )}
          </Button>
          
          <p className="text-xs text-gray-500 text-center max-w-sm">
            You'll be redirected to sign in. Your recommendations will be saved and ready when you return.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};
