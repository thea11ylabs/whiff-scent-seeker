import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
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

type Step = 1 | 2 | 3 | 4 | 5;
type ProblemType = "indecisive" | "skin-chemistry" | "sensitive";

const STEPS = [
  { number: 1, title: "Your Profile", description: "Tell us about yourself" },
  { number: 2, title: "Fragrance Style", description: "What do you prefer?" },
  { number: 3, title: "Scent Preferences", description: "Choose your accords" },
  { number: 4, title: "Fine-tune", description: "Adjust your preferences" },
  { number: 5, title: "Results", description: "Your recommendations" },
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
    onResultsStateChange?.(currentStep === 5);
  }, [currentStep, onResultsStateChange]);

  const nextStep = () => {
    if (currentStep < 5) {
      setDirection(1);
      setCurrentStep((prev) => (prev + 1) as Step);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setDirection(-1);
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  const canProceedFromStep = (step: Step): boolean => {
    switch (step) {
      case 1:
        return true; // Always can proceed from profile
      case 2:
        return true; // Always can proceed from commonality
      case 3:
        if (dontKnowAccords) {
          return selectedAccords.length >= 2 || ownedPerfumes.length > 0;
        }
        return selectedAccords.length >= 2;
      case 4:
        if (dontKnowAccords) {
          return selectedAccords.length >= 2 || ownedPerfumes.length > 0;
        }
        return selectedAccords.length >= 2 || selectedNotes.length > 0;
      case 5:
        return false; // Can't proceed from results
      default:
        return false;
    }
  };

  const submitQuiz = async () => {
    if (!canProceedFromStep(4)) return;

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
        longevity: longevityMapping[longevity as keyof typeof longevityMapping] || "edp",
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
    if (perfume && !ownedPerfumes.includes(perfume) && ownedPerfumes.length < 3) {
      setOwnedPerfumes([...ownedPerfumes, perfume]);
      setCurrentPerfumeInput("");
    }
  };

  const removeOwnedPerfume = (perfume: string) => {
    setOwnedPerfumes(ownedPerfumes.filter((p) => p !== perfume));
  };

  const filteredOwnedPerfumeOptions = () => {
    if (!currentPerfumeInput.trim() || currentPerfumeInput.length < 2) return [];
    const lowerQuery = currentPerfumeInput.toLowerCase().trim();
    return perfumeNames
      .filter((name) => name.toLowerCase().includes(lowerQuery) && !ownedPerfumes.includes(name))
      .slice(0, 25);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <ProblemLongevityGenderSelector
            problem={problem}
            onProblemChange={setProblem}
            gender={gender}
            onGenderChange={setGender}
            longevity={longevity}
            onLongevityChange={setLongevity}
          />
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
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
      case 3:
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
              hideScalablePerfumeSearch={true} // Hide in stepped layout
            />
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Fine-tune your preferences
              </h2>
              <p className="text-gray-600">
                Add specific notes you love to make your recommendations even better.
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
      case 5:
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
            longevity={longevity === 1 ? "edt" : longevity === 3 ? "parfum" : "edp"}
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
      {/* Step Indicators */}
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                currentStep >= step.number
                  ? "bg-whiff-lime border-whiff-lime text-black"
                  : "border-gray-300 text-gray-500"
              } ${currentStep === step.number ? "ring-2 ring-whiff-lime ring-opacity-50" : ""}`}
            >
              {currentStep > step.number ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <span className="text-sm font-semibold">{step.number}</span>
              )}
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-4 ${
                  currentStep > step.number ? "bg-whiff-lime" : "bg-gray-300"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress value={(currentStep / 5) * 100} className="h-2" />
        <div className="flex justify-between text-sm text-gray-500">
          <span>Step {currentStep} of 5</span>
          <span>{STEPS[currentStep - 1].title}</span>
        </div>
      </div>

      {/* Step Content */}
      <Card className="min-h-[500px]">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-xl font-medium text-gray-800">
            {STEPS[currentStep - 1].description}
          </CardTitle>
        </CardHeader>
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
          {currentStep < 4 && (
            <Button
              onClick={nextStep}
              disabled={!canProceedFromStep(currentStep) || loading}
              className="flex items-center gap-2 bg-whiff-lime text-black hover:bg-whiff-lime/90"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}

          {currentStep === 4 && (
            <Button
              onClick={submitQuiz}
              disabled={!canProceedFromStep(4) || fetchingRecommendations}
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
