
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

type QuizHeaderProps = {
  currentStep: number;
  totalSteps: number;
}

const QuizHeader = ({ currentStep, totalSteps }: QuizHeaderProps) => {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <span className="text-sm text-gray-500">Step {currentStep} of {totalSteps}</span>
      </div>
      
      <div className="w-full bg-gray-200 h-2 rounded-full mt-4">
        <div 
          className="bg-whiff-lime h-2 rounded-full transition-all duration-500 ease-in-out"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        ></div>
      </div>
    </div>
  );
};

export default QuizHeader;
