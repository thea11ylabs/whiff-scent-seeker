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
        price_range: { low: 0, high: maxPrice }, // Proper price range object
        owned_perfumes: ownedPerfumes, // Automatically excluded by backend
      });

      setFilteredResults(res.recommendations);
      onResultsUpdate(res.recommendations);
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
        <div className="sticky md:static top-16 z-30 bg-transparent border border-gray-200 rounded-xl shadow-none mb-6">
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 md:gap-12 xl:gap-16">
          {filteredResults.map((result, idx) => {
            // Create comprehensive note icons mapping
            const getNoteImage = (note: string) => {
              const noteMap: { [key: string]: string } = {
                // Florals
                'jasmine': '🌸', 'rose': '🌹', 'lavender': '💜', 'lily': '🌺',
                'peony': '🌸', 'magnolia': '🌸', 'freesia': '🌼', 'tuberose': '🌸',
                'orange blossom': '🍊', 'neroli': '🍊', 'gardenia': '🌸',
                'ylang-ylang': '🌺', 'iris': '💜', 'violet': '💜', 'peach blossom': '🍑',
                
                // Citrus
                'lemon': '🍋', 'lime': '🟢', 'orange': '🍊', 'grapefruit': '🍊',
                'bergamot': '🍋', 'mandarin': '🍊', 'citrus': '🍋', 'yuzu': '🍋',
                'petitgrain': '🍃', 'lemongrass': '🌿',
                
                // Fruits
                'apple': '🍎', 'pear': '🍐', 'peach': '🍑', 'apricot': '🍑',
                'strawberry': '🍓', 'raspberry': '🍇', 'blackberry': '🫐', 'cherry': '🍒',
                'plum': '🟣', 'fig': '🟫', 'pineapple': '🍍',
                'melon': '🍈', 'watermelon': '🍉', 'grape': '🍇',
                
                // Spices & Herbs
                'cinnamon': '🌶️', 'clove': '🌶️', 'nutmeg': '🌶️', 'cardamom': '🌶️',
                'black pepper': '⚫', 'pink pepper': '🌶️', 'ginger': '🫚',
                'thyme': '🌿', 'rosemary': '🌿', 'basil': '🌿', 'mint': '🌿',
                'sage': '🌿', 'tarragon': '🌿', 'spicy': '🌶️',
                
                // Woods
                'sandalwood': '🟫', 'cedar': '🌲', 'pine': '🌲', 'fir': '🌲',
                'birch': '🌳', 'oak': '🌳', 'teak': '🟫', 'rosewood': '🌳',
                'ebony': '⚫', 'bamboo': '🎋', 'woody': '🌲',
                
                // Resins & Balsams
                'amber': '🟠', 'frankincense': '🟫', 'myrrh': '🟫', 'benzoin': '🟡',
                'labdanum': '🟫', 'styrax': '🟫', 'elemi': '🟫',
                
                // Gourmand
                'vanilla': '🤍', 'chocolate': '🍫', 'caramel': '🟤', 'honey': '🍯',
                'coffee': '☕', 'cocoa': '🍫', 'almond': '🥜', 'hazelnut': '🌰',
                'coconut': '🥥', 'milk': '🥛', 'cream': '🥛', 'sugar': '🤍',
                'cake': '🧁', 'cookies': '🍪', 'bread': '🍞',
                
                // Musks & Animalic
                'musk': '⚫', 'white musk': '⚪', 'ambergris': '🌊', 'civet': '⚫',
                'castoreum': '🟫', 'deer musk': '🟤',
                
                // Aquatic & Fresh
                'sea breeze': '🌊', 'ocean': '🌊', 'water': '💧', 'rain': '🌧️',
                'ozone': '💨', 'fresh': '💙', 'aquatic': '🌊', 'marine': '🌊',
                
                // Green
                'grass': '🌿', 'leaves': '🍃', 'green': '🌿', 'stems': '🌿',
                'moss': '🟢', 'fern': '🌿', 'ivy': '🌿', 'tea': '🍃',
                'green tea': '🍃', 'matcha': '🍵',
                
                // Orientals
                'oud': '⚫', 'agarwood': '🟫', 'incense': '🕯️', 'patchouli': '🌿',
                'saffron': '🟡', 'star anise': '⭐', 'cumin': '🟤',
                
                // Aldehydes & Synthetics
                'aldehydes': '✨', 'iso e super': '🧪', 'ambroxan': '🧪',
                'hedione': '🧪', 'calone': '🧪',
                
                // Leather & Tobacco
                'leather': '🧥', 'suede': '🧥', 'tobacco': '🚬', 'pipe tobacco': '🚬',
                'birch tar': '⚫', 'smoke': '💨',
                
                // Other
                'powder': '🤍', 'soap': '🧼', 'clean': '✨', 'metallic': '🔩',
                'mineral': '🪨', 'salt': '🧂', 'earth': '🌍', 'soil': '🟫'
              };
              
              const lowerNote = note.toLowerCase().trim();
              return noteMap[lowerNote] || '🌸'; // Default to generic flower
            };

            // Get top 5 notes from main_accords
            const topNotes = result.main_accords 
              ? result.main_accords.split(',').slice(0, 5).map(note => note.trim())
              : [];

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="group"
              >
                <div className="bg-whiff-lime-light rounded-2xl transition-all duration-300 overflow-hidden transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer pt-8">
                  {/* Header with badges */}
                  <div className="absolute top-4 left-4 z-10">
                    <div className="bg-black text-white px-3 py-1 rounded-full text-xs font-medium">
                      EXCLUSIVE
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 z-10">
                    <div className="bg-gray-900 text-white px-3 py-1 rounded-full text-xs font-medium">
                      ${Math.floor(Math.random() * 150) + 50}
                    </div>
                  </div>

                  {/* Main perfume image */}
                  <div className="relative h-72 flex items-center justify-center bg-whiff-lime-light px-4">
                    <img
                      src={[
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzU2MzMyMC5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzk0MzU3MS5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kL2ltZy0yNzU0LTIucG5n',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzEzNjE5MzAucG5n',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/c2NlbnRiaXJkL3Byb2R1Y3QtaW5mb3JtYXRpb24tbWFuYWdlbWVudC9pbWctMTc0NjU3NTA2NzUwMi5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzU2MzMyMC5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzk0MzU3MS5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kL2ltZy0yNzU0LTIucG5n',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzEzNjE5MzAucG5n',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/c2NlbnRiaXJkL3Byb2R1Y3QtaW5mb3JtYXRpb24tbWFuYWdlbWVudC9pbWctMTc0NjU3NTA2NzUwMi5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzU2MzMyMC5wbmc=',
                        'https://imgcdn.scentbird.com/_/rt:fill/w:384/f:png/cHJvZHVjdC9yZWJyYW5kLzk0MzU3MS5wbmc='
                      ][idx % 12]}
                      alt={`${result.name} perfume bottle`}
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        // Fallback to a clean perfume bottle mockup if image fails
                        const target = e.currentTarget as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent && !parent.querySelector('.fallback-bottle')) {
                          const fallbackDiv = document.createElement('div');
                          fallbackDiv.className = 'fallback-bottle w-40 h-64 bg-gradient-to-br from-gray-800 to-black rounded-lg shadow-lg flex items-center justify-center relative overflow-hidden mx-auto';
                          fallbackDiv.innerHTML = `
                            <div class="w-32 h-48 bg-gradient-to-b from-amber-100 to-amber-200 rounded-lg relative">
                              <div class="absolute top-2 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gray-800 rounded-full"></div>
                              <div class="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs font-bold text-gray-800 rotate-90 origin-center whitespace-nowrap">
                                ${result.brand.slice(0, 8)}
                              </div>
                            </div>
                          `;
                          parent.appendChild(fallbackDiv);
                        }
                      }}
                    />
                  </div>

                  {/* Content */}
                  <div className="p-12 space-y-8">
                    {/* Brand and Name */}
                    <div className="text-center space-y-1">
                      <h3 className="text-2xl font-black text-black uppercase tracking-wide">
                        {result.brand}
                      </h3>
                      <p className="text-gray-700 font-light text-base">
                        {result.name}
                      </p>
                    </div>

                    {/* Note icons */}
                    <div className="flex justify-center space-x-4 pt-4">
                      {topNotes.map((note, noteIdx) => (
                        <div key={noteIdx} className="flex flex-col items-center space-y-2">
                          <div className="text-3xl">
                            {getNoteImage(note)}
                          </div>
                          <span className="text-xs text-gray-700 capitalize text-center leading-tight font-medium">
                            {note}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Buy Button */}
                    {result.link && (
                      <Button
                        asChild
                        className="w-full bg-whiff-lime text-black hover:bg-whiff-lime/90 font-medium mt-6 rounded-xl h-12"
                      >
                        <a
                          href={result.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2"
                        >
                          <span>Shop Now</span>
                          <svg
                            className="h-4 w-4"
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
                  </div>
                </div>
              </motion.div>
            );
          })}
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
