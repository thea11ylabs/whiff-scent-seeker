import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Gender, RecommendItem } from "@/lib/api";
import { fetchOptions, fetchRecommend } from "@/lib/api";

// Import step components
import { ProblemLongevityGenderSelector } from "./ProblemLongevityGenderSelector";
import { CommonalitySlider } from "./CommonalitySlider";
import { AccordSelection } from "./AccordSelection";
import { NotesSelection } from "./NotesSelection";
import { QuizResults } from "./QuizResults";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type ProblemType = "indecisive" | "skin-chemistry" | "sensitive";

const STEPS = [
  { number: 1, title: "Gender", description: "Who are you shopping for?" },
  {
    number: 2,
    title: "Experience",
    description: "What's your fragrance challenge?",
  },
  { number: 3, title: "Style", description: "How adventurous are you?" },
  { number: 4, title: "Longevity", description: "How long should it last?" },
  { number: 5, title: "Scents", description: "What do you love?" },
  { number: 6, title: "Notes", description: "Fine-tune your preferences" },
  { number: 7, title: "Owned", description: "Perfumes you already have" },
  { number: 8, title: "Results", description: "Your recommendations" },
] as const;

interface SteppedQuizProps {
  onResultsStateChange?: (showingResults: boolean) => void;
}

export const SteppedQuiz = ({ onResultsStateChange }: SteppedQuizProps) => {
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [direction, setDirection] = useState(0); // For animation direction

  // Quiz state
  const [problem, setProblem] = useState<ProblemType>("indecisive");
  const [gender, setGender] = useState<Gender>("women");
  const [longevity, setLongevity] = useState<number>(2);
  const [commonality, setCommonality] = useState<number>(3);
  const [accords, setAccords] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [perfumeNames, setPerfumeNames] = useState<string[]>([]);
  const [selectedAccords, setSelectedAccords] = useState<string[]>([]);
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [dryDownNotes, setDryDownNotes] = useState<string[]>([]);
  const [dontKnowAccords, setDontKnowAccords] = useState<boolean>(false);
  const [ownedPerfumes, setOwnedPerfumes] = useState<string[]>([]);
  const [currentPerfumeInput, setCurrentPerfumeInput] = useState<string>("");

  // Loading and results
  const [loading, setLoading] = useState(false);
  const [fetchingRecommendations, setFetchingRecommendations] = useState(false);
  const [results, setResults] = useState<RecommendItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load options when gender changes
  useEffect(() => {
    setLoading(true);
    fetchOptions(gender)
      .then((res) => {
        setAccords(res.accords);
        setNotes(res.notes);
        if (res.perfume_names) {
          setPerfumeNames(res.perfume_names);
        }
      })
      .catch(() => setError("Failed to load options"))
      .finally(() => setLoading(false));
  }, [gender]);

  // Update results state for parent component
  useEffect(() => {
    onResultsStateChange?.(currentStep === 8);
  }, [currentStep, onResultsStateChange]);

  const nextStep = () => {
    if (currentStep < 8) {
      setDirection(1);
      let nextStepNumber = currentStep + 1;
      
      // Skip steps based on user choices
      if (currentStep === 5 && dontKnowAccords) {
        // If user doesn't know accords, skip notes selection (step 6) and go to owned perfumes (step 7)
        nextStepNumber = 7;
      }
      
      setCurrentStep(nextStepNumber as Step);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setDirection(-1);
      let prevStepNumber = currentStep - 1;
      
      // Skip steps based on user choices when going back
      if (currentStep === 7 && dontKnowAccords) {
        // If user doesn't know accords and is at step 7, go back to step 5 (skip step 6)
        prevStepNumber = 5;
      }
      
      setCurrentStep(prevStepNumber as Step);
    }
  };

  const canProceedFromStep = (step: Step): boolean => {
    switch (step) {
      case 1:
        return true; // Always can proceed from gender selection
      case 2:
        return true; // Always can proceed from problem selection
      case 3:
        return true; // Always can proceed from commonality
      case 4:
        return true; // Always can proceed from longevity
      case 5:
        if (dontKnowAccords) {
          return selectedAccords.length >= 2 || ownedPerfumes.length > 0;
        }
        return selectedAccords.length >= 2;
      case 6:
        return true; // Always can proceed from notes (optional)
      case 7:
        return true; // Always can proceed from owned perfumes (optional)
      case 8:
        return false; // Can't proceed from results
      default:
        return false;
    }
  };

  const submitQuiz = async () => {
    if (!canProceedFromStep(7)) return;

    setFetchingRecommendations(true);
    setError(null);

    try {
      const longevityMapping = { 1: "edt", 2: "edp", 3: "extrait" } as const;

      const res = await fetchRecommend({
        gender,
        preferred_accords: selectedAccords,
        preferred_notes: selectedNotes,
        dry_down_notes: dryDownNotes,
        commonality,
        longevity:
          longevityMapping[longevity as keyof typeof longevityMapping] || "edp",
        top_n: 5,
        owned_perfumes: ownedPerfumes,
      });

      setResults(res.results);
      nextStep(); // Go to results step
    } catch (error) {
      setError("Failed to get recommendations. Please try again.");
    } finally {
      setFetchingRecommendations(false);
    }
  };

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

  const removeOwnedPerfume = (perfume: string) => {
    setOwnedPerfumes(ownedPerfumes.filter((p) => p !== perfume));
  };

  const filteredOwnedPerfumeOptions = () => {
    if (!currentPerfumeInput.trim() || currentPerfumeInput.length < 2)
      return [];
    const lowerQuery = currentPerfumeInput.toLowerCase().trim();
    return perfumeNames
      .filter(
        (name) =>
          name.toLowerCase().includes(lowerQuery) &&
          !ownedPerfumes.includes(name)
      )
      .slice(0, 25);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Who are you shopping for?
              </h2>
              <p className="text-gray-600">
                Select the gender preference for fragrance recommendations.
              </p>
            </div>
            <div className="flex justify-center">
              <div className="flex space-x-4">
                {(["women", "men"] as const).map((genderOption) => (
                  <button
                    key={genderOption}
                    onClick={() => setGender(genderOption)}
                    className={`px-6 py-3 rounded-lg border-2 font-medium transition-all ${
                      gender === genderOption
                        ? "border-whiff-lime bg-whiff-lime text-black"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                    }`}
                  >
                    {genderOption === "women" ? "Women" : "Men"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                What's your fragrance challenge?
              </h2>
              <p className="text-gray-600">
                Tell us what brings you here today.
              </p>
            </div>
            <div className="flex justify-center">
              <div className="flex flex-col space-y-3">
                {(
                  [
                    {
                      value: "indecisive",
                      label: "I'm indecisive about fragrances",
                    },
                    {
                      value: "skin-chemistry",
                      label: "Fragrances don't last on my skin",
                    },
                    { value: "sensitive", label: "I have sensitive skin" },
                  ] as const
                ).map((problemOption) => (
                  <button
                    key={problemOption.value}
                    onClick={() => setProblem(problemOption.value)}
                    className={`px-6 py-3 rounded-lg border-2 font-medium transition-all text-left ${
                      problem === problemOption.value
                        ? "border-whiff-lime bg-whiff-lime text-black"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                    }`}
                  >
                    {problemOption.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                How adventurous are you with fragrances?
              </h2>
              <p className="text-gray-600">
                This helps us find fragrances that match your discovery style.
              </p>
            </div>
            <CommonalitySlider value={commonality} onChange={setCommonality} />
          </div>
        );
      case 4:
        return (
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                How long should your fragrance last?
              </h2>
              <p className="text-gray-600">Choose your preferred longevity.</p>
            </div>
            <div className="flex justify-center">
              <div className="flex space-x-4">
                {(
                  [
                    {
                      value: 1,
                      label: "Light & Fresh (2-4 hours)",
                      type: "EDT",
                    },
                    { value: 2, label: "Moderate (4-6 hours)", type: "EDP" },
                    {
                      value: 3,
                      label: "Long-lasting (8+ hours)",
                      type: "Parfum",
                    },
                  ] as const
                ).map((longevityOption) => (
                  <button
                    key={longevityOption.value}
                    onClick={() => setLongevity(longevityOption.value)}
                    className={`px-4 py-3 rounded-lg border-2 font-medium transition-all text-center ${
                      longevity === longevityOption.value
                        ? "border-whiff-lime bg-whiff-lime text-black"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                    }`}
                  >
                    <div className="text-sm">{longevityOption.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                What scents do you love?
              </h2>
              <p className="text-gray-600">
                Select the fragrance accords that appeal to you most.
              </p>
            </div>
            <AccordSelection
              accords={accords}
              selectedAccords={selectedAccords}
              onAccordsChange={setSelectedAccords}
              dontKnowAccords={dontKnowAccords}
              onDontKnowAccordsChange={setDontKnowAccords}
              ownedPerfumes={ownedPerfumes}
              onOwnedPerfumesChange={setOwnedPerfumes}
              currentPerfumeInput={currentPerfumeInput}
              onCurrentPerfumeInputChange={setCurrentPerfumeInput}
              filteredOwnedPerfumeOptions={filteredOwnedPerfumeOptions()}
              onAddOwnedPerfume={addOwnedPerfume}
              onRemoveOwnedPerfume={removeOwnedPerfume}
              perfumeNames={perfumeNames}
              gender={gender}
              hideScalablePerfumeSearch={true}
            />
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Fine-tune your preferences
              </h2>
              <p className="text-gray-600">
                Add specific notes you love to make your recommendations even
                better. (Optional)
              </p>
            </div>
            <NotesSelection
              notes={notes}
              selectedNotes={selectedNotes}
              onNotesChange={setSelectedNotes}
              dryDownNotes={dryDownNotes}
              onDryDownNotesChange={setDryDownNotes}
            />
          </div>
        );
      case 7:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Tell us about perfumes you already own
              </h2>
              <p className="text-gray-600">
                This helps us understand your preferences and avoid recommending
                what you already have. (Optional)
              </p>
            </div>
            <div className="mt-6">
              <AccordSelection
                accords={accords}
                selectedAccords={selectedAccords}
                onAccordsChange={setSelectedAccords}
                dontKnowAccords={true}
                onDontKnowAccordsChange={setDontKnowAccords}
                ownedPerfumes={ownedPerfumes}
                onOwnedPerfumesChange={setOwnedPerfumes}
                currentPerfumeInput={currentPerfumeInput}
                onCurrentPerfumeInputChange={setCurrentPerfumeInput}
                filteredOwnedPerfumeOptions={filteredOwnedPerfumeOptions()}
                onAddOwnedPerfume={addOwnedPerfume}
                onRemoveOwnedPerfume={removeOwnedPerfume}
                perfumeNames={perfumeNames}
                gender={gender}
                hideScalablePerfumeSearch={false}
              />
            </div>
          </div>
        );
      case 8:
        return results ? (
          <QuizResults
            results={results}
            onStartOver={() => {
              setCurrentStep(1);
              setResults(null);
              setSelectedAccords([]);
              setSelectedNotes([]);
              setDryDownNotes([]);
              setOwnedPerfumes([]);
              setDontKnowAccords(false);
            }}
            gender={gender}
            selectedAccords={selectedAccords}
            selectedNotes={selectedNotes}
            dryDownNotes={dryDownNotes}
            commonality={commonality}
            longevity={
              longevity === 1 ? "edt" : longevity === 3 ? "parfum" : "edp"
            }
            ownedPerfumes={ownedPerfumes}
            onResultsUpdate={setResults}
          />
        ) : (
          <div className="text-center">Loading results...</div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress value={(currentStep / 8) * 100} className="h-2" />
        <div className="text-center text-sm text-gray-500">
          <span>Step {currentStep} of 8</span>
        </div>
      </div>

      {/* Step Content */}
      <Card className="min-h-[500px] bg-transparent border-none shadow-none">
        <CardContent>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </Button>

        <div className="flex gap-2">
          {currentStep < 7 && (
            <Button
              onClick={nextStep}
              disabled={!canProceedFromStep(currentStep) || loading}
              className="flex items-center gap-2 bg-whiff-lime text-black hover:bg-whiff-lime/90"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}

          {currentStep === 7 && (
            <Button
              onClick={submitQuiz}
              disabled={!canProceedFromStep(7) || fetchingRecommendations}
              className="flex items-center gap-2 bg-whiff-lime text-black hover:bg-whiff-lime/90"
            >
              {fetchingRecommendations ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 border-t-transparent" />
                  Getting Recommendations...
                </>
              ) : (
                <>
                  Get Recommendations
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
