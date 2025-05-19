import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import QuizHeader from "@/components/quiz/QuizHeader";
import QuizOption from "@/components/quiz/QuizOption";
import QuizNavigation from "@/components/quiz/QuizNavigation";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { HeartHandshake } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Define quiz questions
const quizSteps = [
  {
    id: "scent-preference",
    question: "What type of scents do you typically enjoy?",
    subtitle: "Choose all that apply",
    type: "multiple",
    options: [
      { id: "floral", label: "Floral", description: "Rose, jasmine, lily" },
      { id: "woody", label: "Woody", description: "Cedar, sandalwood, oud" },
      { id: "fresh", label: "Fresh", description: "Citrus, aquatic, green" },
      {
        id: "oriental",
        label: "Oriental",
        description: "Amber, vanilla, spices",
      },
      {
        id: "fruity",
        label: "Fruity",
        description: "Berries, tropical fruits, apple",
      },
      {
        id: "gourmand",
        label: "Gourmand",
        description: "Chocolate, caramel, coffee",
      },
      {
        id: "unknown",
        label: "I don't know my preferred perfume nomenclature",
        description: "No worries! We'll help you discover your preferences",
      },
    ],
  },
  {
    id: "occasion",
    question: "When do you plan to wear this fragrance?",
    subtitle: "Select one option",
    type: "single",
    options: [
      {
        id: "everyday",
        label: "Everyday",
        description: "Your go-to signature scent",
      },
      { id: "work", label: "Work", description: "Professional and subtle" },
      {
        id: "date",
        label: "Date Night",
        description: "Romantic and captivating",
      },
      {
        id: "special",
        label: "Special Occasions",
        description: "Memorable and distinctive",
      },
      {
        id: "seasonal",
        label: "Seasonal",
        description: "Perfect for a specific time of year",
      },
    ],
  },
  {
    id: "longevity",
    question: "How important is longevity to you?",
    subtitle: "How long should your fragrance last?",
    type: "single",
    options: [
      {
        id: "light",
        label: "Light",
        description: "2-4 hours, subtle presence",
      },
      {
        id: "moderate",
        label: "Moderate",
        description: "4-6 hours, balanced projection",
      },
      {
        id: "strong",
        label: "Strong",
        description: "6-8 hours, noticeable presence",
      },
      {
        id: "very-strong",
        label: "Very Strong",
        description: "8+ hours, maximum longevity",
      },
    ],
  },
  {
    id: "budget",
    question: "What's your budget for this fragrance?",
    subtitle: "Slide to set your maximum price",
    type: "slider",
    min: 20,
    max: 300,
    step: 10,
  },
  {
    id: "personality",
    question: "Which word best describes your personality?",
    subtitle: "Select one option",
    type: "single",
    options: [
      {
        id: "adventurous",
        label: "Adventurous",
        description: "Bold and exciting",
      },
      {
        id: "elegant",
        label: "Elegant",
        description: "Sophisticated and refined",
      },
      { id: "playful", label: "Playful", description: "Fun and youthful" },
      {
        id: "mysterious",
        label: "Mysterious",
        description: "Intriguing and unique",
      },
      {
        id: "casual",
        label: "Casual",
        description: "Relaxed and approachable",
      },
    ],
  },
];

const Quiz = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState<Record<string, any>>({
    "scent-preference": [],
    occasion: "",
    longevity: "",
    budget: 150,
    personality: "",
  });
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const currentQuestion = quizSteps[currentStep - 1];
  const totalSteps = quizSteps.length;

  const handleOptionSelect = (questionId: string, optionId: string) => {
    if (currentQuestion.type === "multiple") {
      setAnswers((prev) => {
        const currentSelections = [...prev[questionId]];

        if (currentSelections.includes(optionId)) {
          return {
            ...prev,
            [questionId]: currentSelections.filter((id) => id !== optionId),
          };
        } else {
          return {
            ...prev,
            [questionId]: [...currentSelections, optionId],
          };
        }
      });
    } else if (currentQuestion.type === "single") {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: optionId,
      }));
    }
  };

  const handleSliderChange = (value: number[]) => {
    setAnswers((prev) => ({
      ...prev,
      budget: value[0],
    }));
  };

  const isOptionSelected = (questionId: string, optionId: string) => {
    if (currentQuestion.type === "multiple") {
      return answers[questionId].includes(optionId);
    } else {
      return answers[questionId] === optionId;
    }
  };

  const canContinue = () => {
    const answer = answers[currentQuestion.id];

    if (currentQuestion.type === "multiple") {
      return answer.length > 0;
    } else if (currentQuestion.type === "single") {
      return !!answer;
    } else if (currentQuestion.type === "slider") {
      return true; // Slider always has a value
    }

    return false;
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Show results
      setShowResults(true);

      // In a real app, you'd send the answers to the backend here
      console.log("Quiz answers:", answers);

      toast({
        title: "Quiz completed!",
        description:
          "We're analyzing your preferences to find your perfect scent.",
      });
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleStartOver = () => {
    setCurrentStep(1);
    setShowResults(false);
    setAnswers({
      "scent-preference": [],
      occasion: "",
      longevity: "",
      budget: 150,
      personality: "",
    });
  };

  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          {!showResults ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={pageVariants}
                transition={{ duration: 0.3 }}
                className="quiz-card"
              >
                <QuizHeader currentStep={currentStep} totalSteps={totalSteps} />

                <div className="mb-8">
                  <h1 className="text-2xl font-bold mb-2">
                    {currentQuestion.question}
                  </h1>
                  <p className="text-gray-500">{currentQuestion.subtitle}</p>
                </div>

                <div className="space-y-4">
                  {currentQuestion.type === "slider" ? (
                    <div>
                      <div className="mb-8">
                        <Slider
                          defaultValue={[answers.budget]}
                          max={currentQuestion.max}
                          min={currentQuestion.min}
                          step={currentQuestion.step}
                          onValueChange={handleSliderChange}
                        />
                        <div className="flex justify-between mt-2">
                          <span className="text-sm text-gray-500">
                            ${currentQuestion.min}
                          </span>
                          <span className="text-lg font-medium">
                            ${answers.budget}
                          </span>
                          <span className="text-sm text-gray-500">
                            ${currentQuestion.max}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    currentQuestion.options.map((option) => (
                      <QuizOption
                        key={option.id}
                        id={option.id}
                        label={option.label}
                        description={option.description}
                        isSelected={isOptionSelected(
                          currentQuestion.id,
                          option.id
                        )}
                        onSelect={() =>
                          handleOptionSelect(currentQuestion.id, option.id)
                        }
                      />
                    ))
                  )}
                </div>

                <QuizNavigation
                  handlePrev={handlePrev}
                  handleNext={handleNext}
                  isFirstStep={currentStep === 1}
                  isLastStep={currentStep === totalSteps}
                  canContinue={canContinue()}
                />
              </motion.div>
            </AnimatePresence>
          ) : (
            <motion.div
              initial="initial"
              animate="animate"
              variants={pageVariants}
              className="quiz-card text-center"
            >
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-whiff-lime/20 rounded-full flex items-center justify-center">
                  <HeartHandshake className="h-10 w-10 text-black" />
                </div>
              </div>

              <h1 className="text-2xl font-bold mb-4">
                Thanks for completing the quiz!
              </h1>
              <p className="text-gray-600 mb-8">
                Based on your preferences, we've found some great fragrance
                matches for you. (In a real app, personalized results would
                appear here.)
              </p>

              <div className="bg-gray-100 p-6 rounded-lg mb-8">
                <h2 className="font-bold mb-2">Your Preferences Summary:</h2>
                <ul className="text-left space-y-2 text-sm">
                  <li>
                    <span className="font-medium">Scent types:</span>{" "}
                    {answers["scent-preference"].join(", ")}
                  </li>
                  <li>
                    <span className="font-medium">Occasion:</span>{" "}
                    {answers["occasion"]}
                  </li>
                  <li>
                    <span className="font-medium">Longevity:</span>{" "}
                    {answers["longevity"]}
                  </li>
                  <li>
                    <span className="font-medium">Budget:</span> Up to $
                    {answers["budget"]}
                  </li>
                  <li>
                    <span className="font-medium">Personality:</span>{" "}
                    {answers["personality"]}
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  variant="outline"
                  onClick={handleStartOver}
                  className="border-black text-black hover:bg-black hover:text-white"
                >
                  Retake Quiz
                </Button>
                <Button
                  className="bg-black text-white hover:bg-whiff-dark-gray"
                  asChild
                >
                  <Link to="/">Back to Home</Link>
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Quiz;
