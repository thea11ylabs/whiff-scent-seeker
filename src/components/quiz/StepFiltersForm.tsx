import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import debounce from "lodash.debounce";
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

type Step = "basic" | "accords" | "notes" | "results";
type ProblemType = "indecisive" | "skin-chemistry" | "sensitive";

export default function StepFiltersForm() {
  const [currentStep, setCurrentStep] = useState<Step>("basic");
  const [problem, setProblem] = useState<ProblemType>("indecisive");
  const [gender, setGender] = useState<Gender>("women");
  const [longevity, setLongevity] = useState<number>(2); // Default to EDP
  const [accords, setAccords] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [perfumeNames, setPerfumeNames] = useState<string[]>([]);
  const [selectedAccords, setSelectedAccords] = useState<string[]>([]);
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [dryDownNotes, setDryDownNotes] = useState<string[]>([]);
  const [commonality, setCommonality] = useState<number>(3);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecommendItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // New states for alternative perfume selection flow
  const [dontKnowAccords, setDontKnowAccords] = useState<boolean>(false);
  const [ownedPerfumes, setOwnedPerfumes] = useState<string[]>([]);
  const [currentPerfumeInput, setCurrentPerfumeInput] = useState<string>("");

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
      return ownedPerfumes.length > 0;
    }
    return selectedAccords.length > 0;
  }, [selectedAccords, dontKnowAccords, ownedPerfumes]);

  const canSubmit = useMemo(() => {
    // Standard flow - needs either accords or notes
    if (!dontKnowAccords) {
      return selectedAccords.length > 0 || selectedNotes.length > 0;
    }
    // Alternative flow - needs at least one owned perfume
    else {
      return ownedPerfumes.length > 0;
    }
  }, [selectedAccords, selectedNotes, dontKnowAccords, ownedPerfumes]);

  const onSubmit = async () => {
    if (!canSubmit) return;

    setLoading(true);
    setError(null);

    try {
      // If using "I don't know accords" mode with owned perfumes
      if (dontKnowAccords && ownedPerfumes.length > 0) {
        const res = await fetchRecommend({
          gender,
          preferred_accords: [],
          preferred_notes: [],
          dry_down_notes: [],
          commonality,
          longevity: longevity === 1 ? "edt" : longevity === 2 ? "edp" : "extrait",
          top_n: 5,
          owned_perfumes: ownedPerfumes, // Send owned perfumes to backend
          exclude_perfumes: ownedPerfumes, // Exclude these from recommendations
        });
        setResults(res.results);
      }
      // Standard criteria-based search
      else {
        const res = await fetchRecommend({
          gender,
          preferred_accords: selectedAccords,
          preferred_notes: selectedNotes,
          dry_down_notes: dryDownNotes,
          commonality,
          longevity: longevity === 1 ? "edt" : longevity === 2 ? "edp" : "extrait",
          top_n: 5,
        });
        setResults(res.results);
      }
      setCurrentStep("results");
    } catch {
      setError("Failed to get recommendations");
    } finally {
      setLoading(false);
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
      setSelectedAccords([]);
    } else {
      setOwnedPerfumes([]);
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

  // Show results overlay if we have results
  if (results && currentStep === "results") {
    return (
      <div className="space-y-8">
        {/* Results covering the form area */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="text-center pb-6">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-whiff-lime rounded-xl shadow-sm">
                <CheckCircle2 className="h-6 w-6 text-black" />
              </div>
            </div>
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

          <CardContent>
            <QuizResults 
              results={results} 
              onStartOver={handleStartOver}
              gender={gender}
              selectedAccords={selectedAccords}
              selectedNotes={selectedNotes}
              dryDownNotes={dryDownNotes}
              commonality={commonality}
              longevity={longevity === 1 ? "edt" : longevity === 2 ? "edp" : "extrait"}
              ownedPerfumes={ownedPerfumes}
              onResultsUpdate={setResults}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-2xl p-8 shadow-2xl max-w-md mx-4 text-center"
            >
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-whiff-lime rounded-full animate-ping opacity-20"></div>
                  <div className="relative bg-whiff-lime rounded-full p-4 inline-flex">
                    <Search className="h-8 w-8 text-black animate-pulse" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <motion.h3 
                  className="text-xl font-semibold text-gray-900"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Finding Your Perfect Matches
                </motion.h3>
                
                <div className="space-y-2">
                  <motion.p 
                    className="text-sm text-gray-600"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    Analyzing thousands of fragrances...
                  </motion.p>
                  
                  <motion.div 
                    className="flex items-center justify-center space-x-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                  >
                    <Loader2 className="h-4 w-4 animate-spin text-whiff-lime" />
                    <span className="text-xs text-gray-500">This may take a few seconds</span>
                  </motion.div>
                </div>
                
                {/* Progress dots */}
                <div className="flex justify-center space-x-2 mt-6">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 bg-whiff-lime rounded-full"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 1, 0.3],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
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
      <Card className="bg-white border-0 shadow-sm rounded-2xl">
        <CardHeader className="text-center pb-6">
          <CardDescription className="text-gray-500 max-w-md mx-auto">
            {currentStep === "basic" &&
              "Let's start with some basic preferences"}
            {currentStep === "accords" &&
              "Now, tell us about fragrance families you like"}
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
                />

                <div className="mt-8 flex justify-end">
                  <Button
                    onClick={() => {
                      setCurrentStep("accords");
                      // Scroll to top and focus on first interactive element
                      setTimeout(() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        const firstInteractive = document.querySelector('[data-step-content] input, [data-step-content] button, [data-step-content] [tabindex="0"]') as HTMLElement;
                        if (firstInteractive) {
                          firstInteractive.focus();
                        }
                      }, 100);
                    }}
                    disabled={!canProceedFromBasic}
                    className="bg-whiff-lime text-black hover:opacity-90 px-6"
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
                className="space-y-6"
                data-step-content
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                  />

                  <CommonalitySlider
                    value={commonality}
                    onChange={setCommonality}
                  />
                </div>

                <div className="flex justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep("basic")}
                    className="px-6"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>

                  {dontKnowAccords ? (
                    <Button
                      onClick={onSubmit}
                      disabled={!canProceedFromAccords || loading}
                      className="bg-whiff-lime text-black hover:opacity-90 px-6"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Finding matches...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Get Recommendations
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        setCurrentStep("notes");
                        // Scroll to top and focus on first interactive element
                        setTimeout(() => {
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          const firstInteractive = document.querySelector('[data-step-content] input, [data-step-content] button, [data-step-content] [tabindex="0"]') as HTMLElement;
                          if (firstInteractive) {
                            firstInteractive.focus();
                          }
                        }, 100);
                      }}
                      disabled={!canProceedFromAccords}
                      className="bg-whiff-lime text-black hover:opacity-90 px-6"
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
                    className="px-6"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>

                  <Button
                    onClick={onSubmit}
                    disabled={!canSubmit || loading}
                    className="bg-whiff-lime text-black hover:opacity-90 px-6"
                  >
                    {loading ? (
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
