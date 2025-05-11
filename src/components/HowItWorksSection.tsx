
import { CheckCircle, ArrowRight } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";

const HowItWorksSection = () => {
  const steps = [
    {
      number: "01",
      title: "Take the Quiz",
      description: "Answer a few simple questions about your preferences and we'll start understanding your taste."
    },
    {
      number: "02",
      title: "Get Matched",
      description: "Our algorithm analyzes your responses and generates personalized fragrance recommendations."
    },
    {
      number: "03",
      title: "Explore Options",
      description: "Browse your matches, compare notes, and find the perfect scent that fits your budget."
    },
    {
      number: "04",
      title: "Make a Decision",
      description: "Purchase with confidence, knowing your choice is backed by data-driven personalization."
    },
  ];

  return (
    <section className="py-16 bg-black text-white" id="how-it-works">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How Whiff Works</h2>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Finding your perfect fragrance has never been easier.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {steps.map((step, index) => (
            <Card key={index} className="border-none shadow-md relative overflow-visible bg-whiff-dark-gray text-white">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <span className="bg-whiff-lime text-black rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg">
                    {step.number}
                  </span>
                  <div className="h-1 bg-whiff-lime w-16 ml-2 hidden lg:block"></div>
                </div>
                <h3 className="font-bold text-xl mb-2">{step.title}</h3>
                <p className="text-gray-300">{step.description}</p>
                
                {/* Arrow pointing to the next card */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <div className="bg-whiff-lime rounded-full p-2 shadow-md">
                      <ArrowRight className="text-black h-5 w-5" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 bg-whiff-dark-gray text-white rounded-xl p-8 shadow-lg border border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-2/3 mb-6 md:mb-0">
              <h3 className="text-2xl font-bold mb-2">Smell like YOU, on your budget</h3>
              <p className="text-gray-300">Our recommendations adapt to your preferences, not the other way around.</p>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center">
                  <CheckCircle className="text-whiff-lime mr-2" size={20} />
                  <span>No more blind purchases</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="text-whiff-lime mr-2" size={20} />
                  <span>Options for every price point</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="text-whiff-lime mr-2" size={20} />
                  <span>Accounts for skin chemistry differences</span>
                </li>
              </ul>
            </div>
            <div className="md:w-1/3 flex justify-center">
              <img 
                src="/lovable-uploads/b8149c41-09a5-45e6-8125-85fde9adf558.png"
                alt="Whiff Logo" 
                className="w-40 h-40 object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
