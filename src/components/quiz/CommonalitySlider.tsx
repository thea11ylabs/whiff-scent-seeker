import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface CommonalitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

const commonalityOptions = [
  { value: 1, label: "Very Niche", description: "Unique & rare finds" },
  { value: 2, label: "Niche", description: "Less common choices" },
  { value: 3, label: "Balanced", description: "Mix of popular & unique" },
  { value: 4, label: "Popular", description: "Well-known favorites" },
  { value: 5, label: "Very Popular", description: "Mainstream classics" },
];

export const CommonalitySlider = ({
  value,
  onChange,
}: CommonalitySliderProps) => {
  return (
    <div className="space-y-4">
      <Label className="text-lg font-medium text-gray-900">
        Do you care if your fragrance is "common"?
      </Label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {commonalityOptions.map((option) => {
          const isSelected = value === option.value;
          return (
            <motion.div
              key={option.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Button
                variant={isSelected ? "default" : "outline"}
                onClick={() => onChange(option.value)}
                className={`w-full h-auto p-4 flex flex-col items-start text-left transition-all ${
                  isSelected
                    ? "bg-whiff-lime text-black hover:bg-whiff-lime/90 border-whiff-lime shadow-md"
                    : "hover:border-whiff-lime/50 hover:bg-whiff-lime/5"
                }`}
              >
                <div className="font-semibold text-sm">{option.label}</div>
                <div className="text-xs opacity-70 mt-1 font-normal">
                  {option.description}
                </div>
              </Button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
