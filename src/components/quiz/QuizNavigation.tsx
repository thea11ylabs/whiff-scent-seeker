
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

type QuizNavigationProps = {
  handlePrev: () => void;
  handleNext: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  canContinue: boolean;
}

const QuizNavigation = ({ 
  handlePrev, 
  handleNext, 
  isFirstStep, 
  isLastStep,
  canContinue
}: QuizNavigationProps) => {
  return (
    <div className="flex justify-between mt-8">
      <Button
        variant="outline"
        onClick={handlePrev}
        disabled={isFirstStep}
        className={isFirstStep ? 'invisible' : ''}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>
      
      <Button
        onClick={handleNext}
        disabled={!canContinue}
        className={`bg-black text-white hover:bg-whiff-dark-gray ${!canContinue ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {isLastStep ? 'Get Results' : 'Continue'} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
};

export default QuizNavigation;
