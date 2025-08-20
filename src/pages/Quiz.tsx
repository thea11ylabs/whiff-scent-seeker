import { motion } from "framer-motion";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StepFiltersForm from "@/components/quiz/StepFiltersForm";

const Quiz = () => {
  const [showingResults, setShowingResults] = useState(false);
  return (
    <div className="min-h-screen">
      <div className="relative min-h-screen bg-gradient-to-b from-whiff-lime to-transparent">
        <Navbar />

        {/* Main Content */}
        <main className="pt-24 pb-8">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Section - Hide when showing results */}
            {!showingResults && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-12 max-w-4xl mx-auto"
              >
                <div className="mb-6">
                  <span className="inline-block px-4 py-2 bg-white bg-opacity-60 backdrop-blur-sm rounded-full text-sm font-medium text-black mb-4">
                    Data-Driven Fragrance Matching
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black mb-6">
                  Find Your Perfect
                  <span className="block text-black mt-2">Signature Scent</span>
                </h1>
                <p className="text-lg sm:text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
                  Our specialized algorithm analyzes thousands of fragrance profiles
                  and user preferences to deliver scientifically-matched
                  recommendations tailored to your unique scent profile.
                </p>
              </motion.div>
            )}

            {/* Filters Form Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="max-w-6xl mx-auto"
            >
              <StepFiltersForm onResultsStateChange={setShowingResults} />
            </motion.div>
          </div>
        </main>

        {/* Smooth transition overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"></div>
      </div>

      {/* Footer with white background */}
      <div className="bg-white">
        <Footer />
      </div>
    </div>
  );
};

export default Quiz;
