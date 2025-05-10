
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-whiff-lime/10 to-transparent flex items-center">
      <div className="container mx-auto px-4 pt-16">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <div className="animate-fade-in">
              <h1 className="text-4xl md:text-6xl font-bold text-black mb-6">
                Find Your Next
                <br />
                <span className="text-whiff-lime">Best Scent</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-700 mb-8 max-w-lg">
                Indecisive about fragrances? We've got you! Discover personalized perfume recommendations tailored to your preferences and budget.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  asChild
                  size="lg" 
                  className="bg-black text-white hover:bg-whiff-dark-gray"
                >
                  <Link to="/coming-soon">
                    Join Waitlist <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button 
                  asChild
                  size="lg" 
                  variant="outline" 
                  className="border-black text-black hover:bg-black hover:text-white"
                >
                  <Link to="/how-it-works">
                    How It Works
                  </Link>
                </Button>
              </div>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative w-72 h-72 md:w-96 md:h-96">
              <div className="absolute inset-0 rounded-full bg-whiff-lime/20 animate-pulse-light"></div>
              <div className="absolute inset-4 rounded-full bg-whiff-lime/30 animate-pulse-light animation-delay-150"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <img
                  src="/lovable-uploads/522a4bba-877f-4d94-b1c6-90feac2c0960.png"
                  alt="Whiff Logo"
                  className="w-48 h-48 md:w-64 md:h-64 object-contain animate-wave"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
    </div>
  );
};

export default HeroSection;
