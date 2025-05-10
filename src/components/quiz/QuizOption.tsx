
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

type QuizOptionProps = {
  id: string;
  label: string;
  description?: string;
  isSelected: boolean;
  onSelect: () => void;
}

const QuizOption = ({ id, label, description, isSelected, onSelect }: QuizOptionProps) => {
  const [isHovering, setIsHovering] = useState(false);
  
  return (
    <div
      className={`quiz-option ${isSelected ? 'selected' : ''} ${isHovering ? 'hover:shadow-md' : ''}`}
      onClick={onSelect}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="flex items-start">
        <div className="flex-1">
          <h3 className="font-medium">{label}</h3>
          {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        </div>
        <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 ${isSelected ? 'border-whiff-lime bg-whiff-lime' : 'border-gray-300'} flex items-center justify-center ml-4`}>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Check className="text-white" size={16} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizOption;
