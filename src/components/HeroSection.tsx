import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-whiff-lime to-transparent flex items-center">
      <div className="container mx-auto px-4 pt-16">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <div className="animate-fade-in">
              <h1 className="text-4xl md:text-6xl font-bold text-black mb-6">
                Find Your Next
                <br />
                <span>Best Scent</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-700 mb-8 max-w-lg">
                Indecisive about fragrances? We've got you! Discover
                personalized perfume recommendations tailored to your
                preferences and budget.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  asChild
                  size="lg"
                  className="bg-black text-white hover:bg-whiff-dark-gray"
                >
                  <Link to="/coming-soon">
                    Try Whiff <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-black text-black hover:bg-black hover:text-white"
                >
                  <Link to="/how-it-works">How It Works</Link>
                </Button>
              </div>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative w-72 h-72 md:w-96 md:h-96">
              <img
                src="/lovable-uploads/hero-illustration.png"
                alt="Whiff Color"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"></div>
    </div>
  );
};

export default HeroSection;
