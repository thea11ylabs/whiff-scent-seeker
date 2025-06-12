import { CheckCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const HowItWorksSection = () => {
  const steps = [
    {
      number: "01",
      title: "Take the Quiz",
      description:
        "Answer a few simple questions about your preferences and we'll start understanding your taste.",
    },
    {
      number: "02",
      title: "Get Matched",
      description:
        "Our algorithm analyzes your responses and generates personalized fragrance recommendations.",
    },
    {
      number: "03",
      title: "Explore Options",
      description:
        "Browse your matches, compare notes, and find the perfect scent that fits your budget.",
    },
    {
      number: "04",
      title: "Make a Decision",
      description:
        "Purchase with confidence, knowing your choice is backed by data-driven personalization.",
    },
  ];

  return (
    <section
      className="min-h-screen flex flex-col justify-center py-16 lg:py-32 bg-whiff-lime/10 dark:bg-neutral-800/50"
      id="how-it-works"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 lg:mb-24">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-black dark:text-white">
            How Whiff Works
          </h2>
          <p className="text-neutral-800/80 dark:text-neutral-100/80 max-w-2xl mx-auto">
            Finding your perfect fragrance has never been easier.
          </p>
        </div>

        {/* User Flow - Expanded with more vertical spacing */}
        <div className="relative mb-24 lg:mb-32">
          {" "}
          {/* Added substantial margin-bottom for spacing */}
          {/* Visual connecting line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-whiff-lime-dark/30 dark:bg-whiff-lime/30 hidden lg:block transform -translate-x-1/2"></div>
          {/* Steps */}
          <div className="space-y-16 lg:space-y-32">
            {" "}
            {/* Much more vertical spacing between steps */}
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex flex-col ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center gap-6 lg:gap-16`}
              >
                {/* Step number in circle */}
                <div className="relative z-10 flex-shrink-0">
                  <div className="bg-gradient-to-br from-whiff-lime to-whiff-lime-dark dark:from-whiff-lime-dark dark:to-whiff-lime w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-neutral-800 dark:text-neutral-800 font-bold text-xl md:text-2xl">
                      {step.number}
                    </span>
                  </div>
                </div>

                {/* Step content */}
                <Card className="w-full lg:w-2/3 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 shadow-lg rounded-xl transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
                  <CardContent className="p-8">
                    <h3 className="font-bold text-2xl md:text-3xl mb-4 text-black dark:text-pink-400">
                      {step.title}
                    </h3>
                    <p className="text-neutral-800/80 dark:text-neutral-100/80 text-lg">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* "Smell like YOU" card - kept the same as before */}
        <div className="rounded-xl p-8 md:p-12 shadow-xl bg-gradient-to-br from-whiff-lime via-whiff-lime-dark to-whiff-lime dark:from-whiff-lime-dark/80 dark:via-whiff-lime/80 dark:to-whiff-lime-dark/80">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="md:w-2/3 text-left">
              <h3 className="text-2xl md:text-3xl font-bold mb-3 text-neutral-800 dark:text-neutral-900">
                Smell like YOU, on your budget
              </h3>
              <p className="text-neutral-800/90 dark:text-neutral-900/90 mb-6">
                Our recommendations adapt to your preferences, not the other way
                around.
              </p>
              <ul className="space-y-2">
                {[
                  "No more blind purchases",
                  "Options for every price point",
                  "Accounts for skin chemistry differences",
                ].map((item) => (
                  <li key={item} className="flex items-center justify-start">
                    <CheckCircle
                      className="text-neutral-800 dark:text-neutral-900 mr-2 flex-shrink-0"
                      size={20}
                    />
                    <span className="text-neutral-800 dark:text-neutral-900">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:w-1/3 justify-center hidden md:flex">
              <div className="relative w-full h-64 md:h-96">
                <picture>
                  <source
                    srcSet="/lovable-uploads/webp/results-sample.webp"
                    type="image/webp"
                  />
                  <img
                    src="/lovable-uploads/results-sample.png"
                    alt="Sample results"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
