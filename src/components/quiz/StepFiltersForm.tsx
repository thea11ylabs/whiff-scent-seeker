import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAtomValue } from "jotai";
import {
  SlidersHorizontal,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Search,
} from "lucide-react";
import { fetchOptions, fetchRecommend } from "@/lib/api";
import { devLog } from "@/lib/utils/logger";
import type { Gender, RecommendItem } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ProblemLongevityGenderSelector } from "./ProblemLongevityGenderSelector";
import { CommonalitySlider } from "./CommonalitySlider";
import { AccordSelection } from "./AccordSelection";
import { NotesSelection } from "./NotesSelection";
import { QuizResults } from "./QuizResults";
import { ScalablePerfumeSearch } from "./ScalablePerfumeSearch";
import { scrollOptionsAtom } from "@/lib/atoms";

type Step = "basic" | "accords" | "notes" | "results";
type ProblemType = "indecisive" | "skin-chemistry" | "sensitive";

interface StepFiltersFormProps {
  onResultsStateChange?: (showingResults: boolean) => void;
}

export default function StepFiltersForm({
  onResultsStateChange,
}: StepFiltersFormProps = {}) {
  const [currentStep, setCurrentStep] = useState<Step>("basic");
  const [problem, setProblem] = useState<ProblemType>("indecisive");
  const [gender, setGender] = useState<Gender>("women");
  const [longevity, setLongevity] = useState<number>(2); // Default to EDP
  const [priceRange, setPriceRange] = useState<number>(1); // Default to All Prices
  const [accords, setAccords] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [perfumeNames, setPerfumeNames] = useState<string[]>([]);
  const [selectedAccords, setSelectedAccords] = useState<string[]>([]);
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [dryDownNotes, setDryDownNotes] = useState<string[]>([]);
  const [commonality, setCommonality] = useState<number>(3);
  const [loading, setLoading] = useState(false);
  const [fetchingRecommendations, setFetchingRecommendations] = useState(false);
  const [results, setResults] = useState<RecommendItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // New states for alternative perfume selection flow
  const [dontKnowAccords, setDontKnowAccords] = useState<boolean>(false);
  const [ownedPerfumes, setOwnedPerfumes] = useState<string[]>([]);
  const [currentPerfumeInput, setCurrentPerfumeInput] = useState<string>("");

  // Scroll management - simple ref approach
  const formCardRef = useRef<HTMLDivElement>(null);
  const scrollOptions = useAtomValue(scrollOptionsAtom);

  // Scroll to form helper function
  const scrollToForm = useCallback(() => {
    if (formCardRef.current) {
      const element = formCardRef.current;
      const elementTop = element.getBoundingClientRect().top;
      const offsetTop = window.pageYOffset + elementTop - scrollOptions.offset;

      window.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: scrollOptions.behavior,
      });

      // Focus first interactive element after scroll
      setTimeout(() => {
        const firstInteractive = element.querySelector(
          'input, button, [tabindex="0"], [data-focus-target]'
        ) as HTMLElement;

        if (firstInteractive && typeof firstInteractive.focus === "function") {
          firstInteractive.focus({ preventScroll: true });
        }
      }, scrollOptions.focusDelay);
    }
  }, [scrollOptions]);

  // Filter notes based on search query
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const lowerQuery = searchQuery.toLowerCase().trim();
    return notes
      .filter((note) => note.toLowerCase().includes(lowerQuery))
      .slice(0, 50); // Limit to 50 results for performance
  }, [notes, searchQuery]);

  // Filter perfumes for owned perfume search
  const filteredOwnedPerfumeOptions = useMemo(() => {
    if (!currentPerfumeInput.trim() || currentPerfumeInput.length < 2)
      return [];

    const lowerQuery = currentPerfumeInput.toLowerCase().trim();

    // First try starts-with matches (higher priority)
    const startsWithMatches = perfumeNames.filter(
      (name) =>
        name.toLowerCase().startsWith(lowerQuery) &&
        !ownedPerfumes.includes(name)
    );

    // Then try contains matches
    const containsMatches = perfumeNames.filter(
      (name) =>
        !name.toLowerCase().startsWith(lowerQuery) &&
        name.toLowerCase().includes(lowerQuery) &&
        !ownedPerfumes.includes(name)
    );

    // Combine results with priority ordering, limit to 25 for performance
    return [...startsWithMatches, ...containsMatches].slice(0, 25);
  }, [currentPerfumeInput, perfumeNames, ownedPerfumes]);

  useEffect(() => {
    setResults(null);
    setLoading(true);

    fetchOptions(gender)
      .then((res) => {
        setAccords(res.accords);
        setNotes(res.notes);

        // Extract perfume names from the data for search functionality
        if (res.perfume_names) {
          setPerfumeNames(res.perfume_names);
        } else {
          // Fallback if API doesn't provide perfume names yet
          setPerfumeNames([]);
        }
      })
      .catch(() => setError("Failed to load options"))
      .finally(() => {
        setLoading(false);
      });
  }, [gender]);

  // Function to handle adding owned perfumes
  const addOwnedPerfume = (perfume: string) => {
    if (
      perfume &&
      !ownedPerfumes.includes(perfume) &&
      ownedPerfumes.length < 3
    ) {
      setOwnedPerfumes([...ownedPerfumes, perfume]);
      setCurrentPerfumeInput("");
    }
  };

  // Function to remove a perfume from owned perfumes
  const removeOwnedPerfume = (perfume: string) => {
    setOwnedPerfumes(ownedPerfumes.filter((p) => p !== perfume));
  };

  const canProceedFromBasic = useMemo(() => {
    return true; // Problem, gender and longevity are always set
  }, []);

  const canProceedFromAccords = useMemo(() => {
    if (dontKnowAccords) {
      return selectedAccords.length >= 2 || ownedPerfumes.length > 0;
    }
    return selectedAccords.length >= 2;
  }, [selectedAccords, dontKnowAccords, ownedPerfumes]);

  const canSubmit = useMemo(() => {
    // Standard flow - needs at least 2 accords or some notes
    if (!dontKnowAccords) {
      return selectedAccords.length >= 2 || selectedNotes.length > 0;
    }
    // Alternative flow - needs at least 2 accords OR at least one owned perfume
    else {
      return selectedAccords.length >= 2 || ownedPerfumes.length > 0;
    }
  }, [selectedAccords, selectedNotes, dontKnowAccords, ownedPerfumes]);

  const onSubmit = async () => {
    if (!canSubmit) return;

    setFetchingRecommendations(true);
    setError(null);

    try {
      // Ensure minimum loading time for smooth UX (at least 1.5 seconds)
      const startTime = Date.now();
      const minLoadingTime = 1500;

      // Always send selected accords and notes, regardless of mode
      // In "don't know accords" mode, selectedAccords contains the familiar scents the user picked
      
      // Convert price range selection to API format
      const getPriceRange = (priceValue: number) => {
        switch (priceValue) {
          case 1: return { low: 0, high: -1 }; // All Prices
          case 2: return { low: 0, high: 25 }; // Under $25
          case 3: return { low: 25, high: 50 }; // $25 - $50
          case 4: return { low: 50, high: 100 }; // $50 - $100
          case 5: return { low: 100, high: 200 }; // $100 - $200
          case 6: return { low: 200, high: -1 }; // $200+
          default: return { low: 0, high: -1 }; // Default to All Prices
        }
      };
      
      const apiPromise = fetchRecommend({
        gender,
        preferred_accords: selectedAccords, // Send familiar scents as accords
        preferred_notes: selectedNotes, // Send any selected notes
        dry_down_notes: dryDownNotes,
        commonality,
        longevity:
          longevity === 1 ? "edt" : longevity === 2 ? "edp" : "extrait",
        top_n: 5,
        owned_perfumes: ownedPerfumes, // Also send owned perfumes (auto-excluded from results)
        price_range: getPriceRange(priceRange), // Convert to price range object
      });

      if (dontKnowAccords && ownedPerfumes.length > 0) {
        devLog(
          '📝 Using "don\'t know accords" mode with familiar scents:',
          selectedAccords
        );
        devLog("🏠 Owned perfumes (will be auto-excluded):", ownedPerfumes);
      } else {
        devLog("📝 Using standard criteria-based search");
        devLog("🎯 Selected accords:", selectedAccords);
        devLog("🌿 Selected notes:", selectedNotes);
      }

      // Wait for both API and minimum loading time
      const [res] = await Promise.all([
        apiPromise,
        new Promise((resolve) => {
          const elapsed = Date.now() - startTime;
          const remaining = Math.max(0, minLoadingTime - elapsed);
          setTimeout(resolve, remaining);
        }),
      ]);

      setResults(res.results);
      setCurrentStep("results");

      // Scroll to top after results are set and step changes
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }, 100);
    } catch {
      setError("Failed to get recommendations");
    } finally {
      setFetchingRecommendations(false);
    }
  };

  const toggle = (
    item: string,
    list: string[],
    setter: (v: string[]) => void
  ) => {
    setter(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  };

  const handleStartOver = () => {
    setResults(null);
    setCurrentStep("basic");
    setProblem("indecisive");
    setPriceRange(1); // Reset to All Prices
    setSelectedAccords([]);
    setSelectedNotes([]);
    setDryDownNotes([]);
    setOwnedPerfumes([]);
    setDontKnowAccords(false);
    setSearchQuery("");
    setCurrentPerfumeInput("");
  };

  const handleUpdatePreferences = () => {
    setResults(null);
    setCurrentStep("basic");
  };

  const handleToggleDryDownNote = (note: string) => {
    if (dryDownNotes.includes(note)) {
      setDryDownNotes(dryDownNotes.filter((n) => n !== note));
    } else if (dryDownNotes.length < 3) {
      setDryDownNotes([...dryDownNotes, note]);
    }
  };

  const handleDontKnowAccordsChange = (value: boolean) => {
    setDontKnowAccords(value);
    if (value) {
      // When checking "I'm not familiar", clear any selected accords
      setSelectedAccords([]);
    } else {
      // When unchecking "I'm not familiar", clear owned perfumes AND selected accords
      setOwnedPerfumes([]);
      setSelectedAccords([]);
    }
  };

  const getStepNumber = () => {
    switch (currentStep) {
      case "basic":
        return 1;
      case "accords":
        return 2;
      case "notes":
        return 3;
      case "results":
        return 4;
      default:
        return 1;
    }
  };

  const getTotalSteps = () => {
    if (dontKnowAccords) return 2; // basic + accords (with perfumes)
    return 3; // basic + accords + notes
  };

  // Notify parent about results state changes
  useEffect(() => {
    const showingResults = results && currentStep === "results";
    onResultsStateChange?.(!!showingResults);
  }, [results, currentStep, onResultsStateChange]);

  // Show results overlay if we have results
  if (results && currentStep === "results") {
    return (
      <div className="space-y-8">
        {/* Sticky Header with Update Preferences Button */}
        <Card className="static z-40 bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-medium text-gray-900">
              Your Perfect Matches
            </CardTitle>
            <CardDescription className="text-gray-500 max-w-md mx-auto">
              Based on your preferences, here are our top recommendations
            </CardDescription>
            <Button
              variant="outline"
              onClick={handleUpdatePreferences}
              className="mt-4 border-whiff-magenta text-whiff-magenta hover:bg-whiff-magenta hover:text-white text-sm transition-all"
            >
              ← Update Preferences
            </Button>
          </CardHeader>
        </Card>

        {/* Scrollable Results Section with proper spacing */}
        <div className="pt-4">
          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <QuizResults
                results={results}
                onStartOver={handleStartOver}
                gender={gender}
                selectedAccords={selectedAccords}
                selectedNotes={selectedNotes}
                dryDownNotes={dryDownNotes}
                commonality={commonality}
                longevity={
                  longevity === 1 ? "edt" : longevity === 2 ? "edp" : "extrait"
                }
                ownedPerfumes={ownedPerfumes}
                onResultsUpdate={setResults}
              />
            </CardContent>
          </Card>
        </div>

        {/* Bottom spacing for better scrolling experience */}
        <div className="h-24"></div>
      </div>
    );
  }

  return (
    <div className="space-y-2 relative overflow-hidden">
      {/* Loading Overlay - Only for recommendation fetching */}
      <AnimatePresence>
        {fetchingRecommendations && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{
                scale: 1,
                opacity: 1,
                y: 0,
                transition: {
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                  duration: 0.6,
                },
              }}
              exit={{
                scale: 0.9,
                opacity: 0,
                y: -10,
                transition: { duration: 0.2 },
              }}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-md mx-4 text-center relative overflow-hidden"
            >
              {/* Animated background gradient */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-whiff-lime/5 to-whiff-magenta/5 rounded-3xl"
                animate={{
                  background: [
                    "linear-gradient(45deg, rgba(186, 230, 55, 0.05) 0%, rgba(245, 101, 101, 0.05) 100%)",
                    "linear-gradient(135deg, rgba(245, 101, 101, 0.05) 0%, rgba(186, 230, 55, 0.05) 100%)",
                    "linear-gradient(225deg, rgba(186, 230, 55, 0.05) 0%, rgba(245, 101, 101, 0.05) 100%)",
                    "linear-gradient(315deg, rgba(245, 101, 101, 0.05) 0%, rgba(186, 230, 55, 0.05) 100%)",
                  ],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              {/* Illustration with floating animation */}
              <motion.div
                className="relative z-10 mb-6"
                animate={{
                  y: [0, -5, 0],
                  rotate: [0, 1, 0, -1, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="w-48 h-48 mx-auto">
                  <img
                    src="/lovable-uploads/recs-illustration.png"
                    alt="Finding recommendations"
                    className="w-full h-full object-contain drop-shadow-lg"
                  />
                </div>
              </motion.div>

              <div className="space-y-4 relative z-10">
                <motion.h3
                  className="text-2xl font-semibold text-gray-900"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Finding Your Perfect Matches
                </motion.h3>

                <motion.p
                  className="text-gray-600 text-sm leading-relaxed max-w-xs mx-auto"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Analyzing thousands of fragrances to discover your ideal
                  scents...
                </motion.p>

                {/* Enhanced Progress bar */}
                <motion.div
                  className="mt-8"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden shadow-inner">
                    <motion.div
                      className="h-full bg-gradient-to-r from-whiff-lime via-whiff-lime/90 to-whiff-magenta/60 rounded-full shadow-sm"
                      initial={{ width: "0%", x: "-100%" }}
                      animate={{
                        width: ["0%", "100%", "100%"],
                        x: ["-100%", "0%", "0%"],
                      }}
                      transition={{
                        duration: 1.2,
                        times: [0, 0.7, 1],
                        repeat: Infinity,
                        repeatDelay: 0.3,
                        ease: "easeInOut",
                      }}
                    />
                  </div>

                  {/* Animated dots */}
                  <div className="flex justify-center items-center mt-4 space-x-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-whiff-lime rounded-full"
                        animate={{
                          scale: [1, 1.3, 1],
                          opacity: [0.4, 1, 0.4],
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: i * 0.2,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </div>

                  <motion.p
                    className="text-xs text-gray-500 mt-3"
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    Hang tight, this won't take long!
                  </motion.p>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress Indicator */}
      <div className="text-center">
        <div className="text-sm text-gray-500 mb-2">
          Step {getStepNumber()} of {getTotalSteps()}
        </div>
        <div className="w-full max-w-md mx-auto">
          <Progress
            value={(getStepNumber() / getTotalSteps()) * 100}
            className="h-2"
          />
        </div>
      </div>

      {/* Main Form Card */}
      <Card
        ref={formCardRef}
        className="bg-white border-0 shadow-sm rounded-2xl"
      >
        <CardHeader className="text-center pb-6">
          <CardDescription className="text-gray-500 max-w-md mx-auto">
            {currentStep === "basic" &&
              "Let's start with some basic preferences"}
            {currentStep === "accords" && "Now, tell us about accords you like"}
            {currentStep === "notes" &&
              "Finally, let's get specific about notes you enjoy"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Info (Problem + Longevity + Gender) */}
            {currentStep === "basic" && (
              <motion.div
                key="basic"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ProblemLongevityGenderSelector
                  problem={problem}
                  onProblemChange={setProblem}
                  longevity={longevity}
                  onLongevityChange={setLongevity}
                  gender={gender}
                  onGenderChange={setGender}
                  priceRange={priceRange}
                  onPriceRangeChange={setPriceRange}
                />

                <div className="mt-8 flex justify-end">
                  <Button
                    onClick={() => {
                      setCurrentStep("accords");
                      // Use Jotai smooth scroll to form card
                      setTimeout(() => {
                        scrollToForm();
                      }, 100);
                    }}
                    disabled={!canProceedFromBasic}
                    className="bg-whiff-lime text-black hover:bg-whiff-lime/10 px-6"
                  >
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Accords + Commonality */}
            {currentStep === "accords" && (
              <motion.div
                key="accords"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 relative"
                data-step-content
              >
                {/* Background Illustration - Top Right */}
                <div className="hidden md:block absolute top-1/4 -right-4 w-32 md:w-40 lg:w-48 pointer-events-none z-10">
                  <motion.img
                    src="/lovable-uploads/fragrance-accords.png"
                    alt="Fragrance accords illustration"
                    className="w-full h-auto"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.6, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  />
                </div>
                {dontKnowAccords && (
                  <>
                    <div className="hidden md:block absolute top-0 -right-4 w-32 md:w-40 lg:w-48 pointer-events-none z-10">
                      <motion.img
                        src="/lovable-uploads/fragrance-accords.png"
                        alt="Fragrance accords illustration"
                        className="w-full h-auto"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 0.6, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                      />
                    </div>

                    <div className="hidden md:block absolute top-1/2 -right-4 w-32 md:w-40 lg:w-48 pointer-events-none z-10">
                      <motion.img
                        src="/lovable-uploads/fragrance-accords.png"
                        alt="Fragrance accords illustration"
                        className="w-full h-auto"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 0.6, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                      />
                    </div>
                  </>
                )}
                <div className="hidden md:block absolute top-1/4 -left-4 w-32 md:w-40 lg:w-48 pointer-events-none z-10">
                  <motion.img
                    src="/lovable-uploads/fragrance-accords-left.png"
                    alt="Fragrance accords illustration"
                    className="w-full h-auto"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.6, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  />
                </div>
                {dontKnowAccords && (
                  <>
                    <div className="hidden md:block absolute top-0 -left-4 w-32 md:w-40 lg:w-48 pointer-events-none z-10">
                      <motion.img
                        src="/lovable-uploads/fragrance-accords-left.png"
                        alt="Fragrance accords illustration"
                        className="w-full h-auto"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 0.6, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                      />
                    </div>
                    <div className="hidden md:block absolute top-1/2 -left-4 w-32 md:w-40 lg:w-48 pointer-events-none z-10">
                      <motion.img
                        src="/lovable-uploads/fragrance-accords-left.png"
                        alt="Fragrance accords illustration"
                        className="w-full h-auto"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 0.6, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                      />
                    </div>
                  </>
                )}

                {/* Single column layout for all scenarios */}
                <div className="space-y-8 max-w-2xl mx-auto relative z-10">
                  <AccordSelection
                    accords={accords}
                    selectedAccords={selectedAccords}
                    onAccordsChange={setSelectedAccords}
                    dontKnowAccords={dontKnowAccords}
                    onDontKnowAccordsChange={handleDontKnowAccordsChange}
                    ownedPerfumes={ownedPerfumes}
                    onOwnedPerfumesChange={setOwnedPerfumes}
                    currentPerfumeInput={currentPerfumeInput}
                    onCurrentPerfumeInputChange={setCurrentPerfumeInput}
                    filteredOwnedPerfumeOptions={filteredOwnedPerfumeOptions}
                    onAddOwnedPerfume={addOwnedPerfume}
                    onRemoveOwnedPerfume={removeOwnedPerfume}
                    perfumeNames={perfumeNames}
                    gender={gender}
                    hideScalablePerfumeSearch={false}
                  />

                  <CommonalitySlider
                    value={commonality}
                    onChange={setCommonality}
                  />
                </div>

                <div className="flex justify-between pt-24">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep("basic")}
                    className="px-4"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>

                  {dontKnowAccords ? (
                    <Button
                      onClick={onSubmit}
                      disabled={
                        !canProceedFromAccords || fetchingRecommendations
                      }
                      className="bg-whiff-lime text-black hover:bg-whiff-lime/10 px-4"
                    >
                      {fetchingRecommendations ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Finding matches...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Recommendations
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        setCurrentStep("notes");
                        // Use Jotai smooth scroll to form card
                        setTimeout(() => {
                          scrollToForm();
                        }, 100);
                      }}
                      disabled={!canProceedFromAccords}
                      className="bg-whiff-lime text-black hover:bg-whiff-lime/10 px-6"
                    >
                      Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 3: Notes Selection */}
            {currentStep === "notes" && !dontKnowAccords && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                data-step-content
              >
                <NotesSelection
                  notes={notes}
                  selectedNotes={selectedNotes}
                  dryDownNotes={dryDownNotes}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onToggleNote={(note) =>
                    toggle(note, selectedNotes, setSelectedNotes)
                  }
                  onToggleDryDownNote={handleToggleDryDownNote}
                  filteredNotes={filteredNotes}
                />

                <div className="flex justify-between pt-8">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep("accords")}
                    className="px-4"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>

                  <Button
                    onClick={onSubmit}
                    disabled={!canSubmit || fetchingRecommendations}
                    className="bg-whiff-lime text-black hover:bg-whiff-lime/10 px-4"
                  >
                    {fetchingRecommendations ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Finding perfect matches...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Get Recommendations
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Display */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-200 rounded-lg p-4"
              >
                <div className="flex items-center space-x-2 text-red-800">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">{error}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}
