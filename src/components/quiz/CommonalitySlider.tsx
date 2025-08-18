import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface CommonalitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

export const CommonalitySlider = ({
  value,
  onChange,
}: CommonalitySliderProps) => {
  const handleSliderChange = (values: number[]) => {
    const sliderValue = values[0];
    onChange(sliderValue);
  };

  return (
    <div className="space-y-4 min-w-[300px]">
      <Label className="text-lg font-medium text-gray-900">
        Do you care if your fragrance is "common"?
      </Label>
      <div>
        <Slider
          value={[value]}
          onValueChange={handleSliderChange}
          min={1}
          max={5}
          step={1}
          aria-label="Commonality preference slider"
        />
        <span
          className="mt-4 flex w-full items-center justify-between gap-1 text-xs font-medium text-muted-foreground"
          aria-hidden="true"
        >
          <span
            className={
              value === 1
                ? "text-whiff-magenta font-semibold"
                : ""
            }
          >
            Very Niche
          </span>
          <span
            className={
              value === 2
                ? "text-whiff-magenta font-semibold"
                : ""
            }
          >
            Niche
          </span>
          <span
            className={
              value === 3
                ? "text-whiff-magenta font-semibold"
                : ""
            }
          >
            Balanced
          </span>
          <span
            className={
              value === 4
                ? "text-whiff-magenta font-semibold"
                : ""
            }
          >
            Popular
          </span>
          <span
            className={
              value === 5
                ? "text-whiff-magenta font-semibold"
                : ""
            }
          >
            Very Popular
          </span>
        </span>
      </div>
    </div>
  );
};
