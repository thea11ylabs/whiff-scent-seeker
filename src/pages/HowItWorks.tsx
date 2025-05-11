import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HowItWorksSection from "@/components/HowItWorksSection";
import CTASection from "@/components/CTASection";
import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";

const HowItWorks = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="pt-20">
        {/* Hero Section */}
        <section className="py-16 bg-whiff-lime/10">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <motion.h1
                className="text-4xl md:text-5xl font-bold mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                How Whiff Makes Fragrance Simple
              </motion.h1>
              <motion.p
                className="text-xl text-gray-600"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Our smart algorithm takes the guesswork out of fragrance
                shopping, giving you personalized recommendations in minutes.
              </motion.p>
            </div>
          </div>
        </section>

        <HowItWorksSection />

        {/* Detailed Process */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold mb-12 text-center">
                The Science Behind Our Recommendations
              </h2>

              <div className="space-y-12">
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-1/3">
                    <div className="bg-whiff-lime/10 rounded-lg p-6 h-full">
                      <h3 className="text-xl font-bold mb-4">
                        Data Collection
                      </h3>
                      <p className="text-gray-600">
                        We gather your preferences through our interactive quiz,
                        including scent families, budget, and personality
                        factors.
                      </p>
                    </div>
                  </div>
                  <div className="md:w-2/3">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-xl font-bold mb-4">
                        Why This Matters
                      </h3>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            Our questions are designed by fragrance experts to
                            capture the nuances of scent preference
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            Each response helps narrow down options from
                            thousands of possibilities
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            We consider factors often overlooked in traditional
                            fragrance shopping
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-1/3">
                    <div className="bg-whiff-lime/10 rounded-lg p-6 h-full">
                      <h3 className="text-xl font-bold mb-4">
                        Matching Algorithm
                      </h3>
                      <p className="text-gray-600">
                        Our proprietary algorithm analyzes your inputs against
                        our extensive fragrance database.
                      </p>
                    </div>
                  </div>
                  <div className="md:w-2/3">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-xl font-bold mb-4">
                        Why This Matters
                      </h3>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            We've analyzed thousands of fragrances and
                            categorized them by notes, longevity, and occasion
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            Our recommendations consider both the scientific
                            composition of scents and subjective preferences
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            We continuously improve our algorithm based on user
                            feedback
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-1/3">
                    <div className="bg-whiff-lime/10 rounded-lg p-6 h-full">
                      <h3 className="text-xl font-bold mb-4">
                        Personalized Results
                      </h3>
                      <p className="text-gray-600">
                        We deliver a curated selection of fragrances that match
                        your unique preferences and budget.
                      </p>
                    </div>
                  </div>
                  <div className="md:w-2/3">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-xl font-bold mb-4">
                        Why This Matters
                      </h3>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            No overwhelming options - just a focused selection
                            that's right for you
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            Each recommendation includes detailed information
                            about why it matches your preferences
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle
                            className="text-whiff-lime mr-2 mt-1 flex-shrink-0"
                            size={20}
                          />
                          <span>
                            Direct links to purchase options, with price
                            comparisons across retailers
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CTASection />
      </div>

      <Footer />
    </div>
  );
};

export default HowItWorks;
