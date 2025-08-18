import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { Gender } from "@/lib/api";

type ProblemType = "indecisive" | "skin-chemistry" | "sensitive";

interface ProblemLongevityGenderSelectorProps {
  problem: ProblemType;
  onProblemChange: (problem: ProblemType) => void;
  longevity: number;
  onLongevityChange: (longevity: number) => void;
  gender: Gender;
  onGenderChange: (gender: Gender) => void;
}

export const ProblemLongevityGenderSelector = ({
  problem,
  onProblemChange,
  longevity,
  onLongevityChange,
  gender,
  onGenderChange,
}: ProblemLongevityGenderSelectorProps) => {
  const handleSliderChange = (values: number[]) => {
    const sliderValue = values[0];
    onLongevityChange(sliderValue);
  };

  const problemOptions = [
    {
      value: "indecisive" as const,
      label: "I am indecisive, I just want to find my perfect scent",
    },
    {
      value: "skin-chemistry" as const,
      label: "I can't seem to find what works for my skin chemistry",
      examples:
        "e.g. 'smells completely different than tester strip', 'fragrance turns sour or acidic', 'turns animalic/BO-like'",
    },
    {
      value: "sensitive" as const,
      label: "I am sensitive to ingredients/strong scents",
    },
  ];

  const genderOptions = [
    {
      value: "women" as const,
      label: "Female",
      emoji: "♀️",
      color: "text-whiff-magenta",
    },
    {
      value: "men" as const,
      label: "Male",
      emoji: "♂️",
      color: "text-blue-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Problem Selection */}
      <div className="space-y-4">
        <Label className="text-lg font-medium text-gray-900 flex items-center gap-2">
          What problem would you like to solve today?
        </Label>
        <p className="text-sm text-gray-600 mb-4">
          This selection determines the quiz for the next window
        </p>
        <div className="space-y-3">
          {problemOptions.map((option) => (
            <div key={option.value}>
              <div
                onClick={() => onProblemChange(option.value)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  problem === option.value
                    ? "border-whiff-lime bg-whiff-lime bg-opacity-10 text-black"
                    : "border-gray-200 hover:border-whiff-lime-dark hover:bg-whiff-lime hover:bg-opacity-5 text-gray-700"
                }`}
              >
                <div className="flex items-center">
                  <Input
                    type="radio"
                    name="problem"
                    checked={problem === option.value}
                    onChange={() => onProblemChange(option.value)}
                    className="h-4 w-4 mr-3"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </div>
              </div>
              {/* Show examples for skin-chemistry option */}
              {option.value === "skin-chemistry" && (
                <p className="text-xs text-gray-500 mt-2 ml-7 italic">
                  {option.examples}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Longevity Preference */}
      <div className="space-y-4 min-w-[300px]">
        <Label className="text-lg font-medium text-gray-900">
          How would you rank your preferred longevity?
        </Label>
        <div>
          <Slider
            value={[longevity]}
            onValueChange={handleSliderChange}
            min={1}
            max={3}
            step={1}
            aria-label="Longevity preference slider"
          />
          <span
            className="mt-4 flex w-full items-center justify-between gap-1 text-xs font-medium text-muted-foreground"
            aria-hidden="true"
          >
            <span
              className={
                longevity === 1
                  ? "text-whiff-magenta font-semibold"
                  : ""
              }
            >
              Not that long
            </span>
            <span
              className={
                longevity === 2
                  ? "text-whiff-magenta font-semibold"
                  : ""
              }
            >
              Moderate
            </span>
            <span
              className={
                longevity === 3
                  ? "text-whiff-magenta font-semibold"
                  : ""
              }
            >
              Very long
            </span>
          </span>
        </div>
      </div>

      {/* Gender Selection */}
      <div className="space-y-4">
        <Label className="text-lg font-medium text-gray-900">
          What category of scents should we help you find?
        </Label>
        <div className="grid grid-cols-2 gap-3">
          {genderOptions.map(({ value, label, emoji, color }) => (
            <div key={value} className="relative">
              <Input
                type="radio"
                id={`gender-${value}`}
                name="gender"
                value={value}
                checked={gender === value}
                onChange={() => onGenderChange(value)}
                className="sr-only peer"
              />
              <label
                htmlFor={`gender-${value}`}
                className="flex flex-col items-center gap-2 py-6 px-4 border-2 rounded-xl cursor-pointer transition-all
                         peer-checked:bg-whiff-lime peer-checked:border-whiff-lime peer-checked:text-black peer-checked:font-medium peer-checked:shadow-sm
                         border-gray-200 text-gray-700 hover:bg-whiff-lime hover:bg-opacity-5 hover:border-whiff-lime-dark"
              >
                <span className="text-2xl">{emoji}</span>
                <span className="text-sm font-medium">{label}</span>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
