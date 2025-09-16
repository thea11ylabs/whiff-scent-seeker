import { motion } from "framer-motion";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SteppedQuiz } from "@/components/quiz/SteppedQuiz";

const Quiz = () => {
  const [showingResults, setShowingResults] = useState(false);
  return (
    <div className="min-h-screen bg-whiff-lime-light" id="quiz-container">
      <div className="relative">
        <Navbar />

        {/* Main Content */}
        <main className="pt-24 pb-8">
          <div
            className={`${
              showingResults
                ? "w-[95%] mx-auto px-2 sm:px-4"
                : "container mx-auto px-4 sm:px-6 lg:px-8"
            }`}
          >
            {/* Header Section - Hide when showing results */}
            {!showingResults && (
              <div className="text-center mb-12">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black mb-6">
                  Find Your Perfect Scent
                </h1>
              </div>
            )}

            {/* Filters Form Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className={`${showingResults ? "w-full" : "max-w-6xl mx-auto"}`}
            >
              <SteppedQuiz onResultsStateChange={setShowingResults} />
            </motion.div>
          </div>
        </main>
      </div>

      {/* Footer with white background */}
      <div className="bg-white">
        <Footer />
      </div>
    </div>
  );
};

export default Quiz;
