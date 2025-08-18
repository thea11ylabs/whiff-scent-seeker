import { Label } from "@/components/ui/label";

interface CommonalitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

export const CommonalitySlider = ({
  value,
  onChange,
}: CommonalitySliderProps) => {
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

  // Handler for clicking on specific tick marks
  const handleTickClick = (tickValue: number) => {
    onChange(tickValue);
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium text-gray-700">
        Do you care if your fragrance is "common"?
      </Label>
      <div className="space-y-2">
        <div className="relative pt-1">
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
            aria-label="Commonality preference slider"
            title="Adjust your preference between niche and popular fragrances"
          />

          {/* Tick marks with labels */}
          <div className="relative w-full flex justify-between mt-2 px-[2px]">
            {[1, 2, 3, 4, 5].map((tickValue) => {
              const showTick = [2, 3, 4].includes(tickValue);
              const tickLabels = {
                2: "Niche",
                3: "Balanced",
                4: "Popular",
              };

              return (
                <div
                  key={tickValue}
                  className="flex flex-col items-center cursor-pointer"
                  onClick={() => handleTickClick(tickValue)}
                >
                  {showTick && (
                    <>
                      <div
                        className={`h-3 w-1 ${
                          value === tickValue ? "bg-magenta-500" : "bg-gray-300"
                        } rounded-full mb-1`}
                      />
                      <span
                        className={`text-xs ${
                          value === tickValue
                            ? "text-magenta-600 font-medium"
                            : "text-gray-500"
                        }`}
                      >
                        {tickLabels[tickValue as keyof typeof tickLabels]}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="text-center mt-3">
          <span className="text-sm font-medium text-gray-700 px-3 py-1 rounded-full bg-gray-100">
            {getCommonalityLabel(value)}
          </span>
        </div>
      </div>
    </div>
  );
};
