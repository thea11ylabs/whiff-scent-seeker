import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CTASection from "@/components/CTASection";
import { motion } from "framer-motion";
import {
  CheckCircle,
  ArrowRight,
  Sparkles,
  Database,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
    },
  }),
};

const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Navbar />

      <div className="pt-20">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-whiff-lime/5 to-whiff-lime/20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/placeholder.svg')] opacity-5 bg-repeat"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto">
              <div className="flex md:flex-row items-center gap-8 flex-col-reverse">
                <div className="md:w-1/2">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative"
                  >
                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-whiff-lime rounded-full blur-3xl opacity-30"></div>
                    <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-whiff-magenta rounded-full blur-3xl opacity-20"></div>
                    <img
                      src="/lovable-uploads/hero-illustration.png"
                      alt="Fragrance personalization illustration"
                      className="rounded-2xl shadow-xl relative z-10 w-full"
                    />
                  </motion.div>
                </div>
                <div className="md:w-1/2 md:mt-0">
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="px-4 py-1 rounded-full bg-whiff-lime/20 text-whiff-magenta border border-whiff-lime/30 text-sm font-medium mb-4 hidden md:inline-block"
                  >
                    Our Process
                  </motion.span>
                  <motion.h1
                    className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-whiff-black via-whiff-magenta to-whiff-black bg-clip-text text-transparent"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    How Whiff Makes Fragrance Simple
                  </motion.h1>
                  <motion.p
                    className="text-xl text-gray-600 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    Our smart algorithm takes the guesswork out of fragrance
                    shopping, giving you personalized recommendations in
                    minutes.
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  ></motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Process Steps */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <motion.span
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="inline-block px-4 py-1 rounded-full bg-whiff-lime/20 text-whiff-magenta border border-whiff-lime/30 text-sm font-medium mb-4"
                >
                  3 Simple Steps
                </motion.span>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="text-3xl md:text-4xl font-bold mb-4"
                >
                  From Confusion to Confidence
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-xl text-gray-600 max-w-2xl mx-auto"
                >
                  We've simplified the fragrance discovery process into three
                  easy steps
                </motion.p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  {
                    icon: <Users className="h-10 w-10 text-whiff-magenta" />,
                    title: "Take Our Quiz",
                    description:
                      "Answer a few simple questions about your preferences and personality",
                    number: "01",
                  },
                  {
                    icon: <Database className="h-10 w-10 text-whiff-magenta" />,
                    title: "Our Algorithm Works",
                    description:
                      "Our algorithm matches your profile with thousands of fragrances",
                    number: "02",
                  },
                  {
                    icon: <Sparkles className="h-10 w-10 text-whiff-magenta" />,
                    title: "Get Recommendations",
                    description:
                      "Receive personalized fragrance suggestions perfectly suited to you, ranked based on relevance to your preference.",
                    number: "03",
                  },
                ].map((step, i) => (
                  <motion.div
                    key={i}
                    custom={i}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeIn}
                    className="relative flex flex-col items-center"
                  >
                    {/* Step number floating above card */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10">
                      <span className="text-4xl md:text-5xl font-bold text-whiff-magenta bg-whiff-lime/30 rounded-full px-5 py-1 shadow-md border-2 border-white">
                        {step.number}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-10 pt-16 border border-gray-100 shadow-sm hover:shadow-md transition-all group w-full flex flex-col items-center min-h-[280px]">
                      <div className="rounded-xl bg-whiff-lime/10 p-4 inline-flex items-center justify-center mb-6">
                        {step.icon}
                      </div>
                      <h3 className="text-xl font-bold mb-3 text-center">
                        {step.title}
                      </h3>
                      <p className="text-gray-600 text-center">
                        {step.description}
                      </p>
                      <div className="absolute bottom-0 left-0 h-1 bg-whiff-lime w-0 group-hover:w-full transition-all duration-300 rounded-b-2xl"></div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Process */}
        <section className="py-20 bg-gray-50 relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-whiff-lime/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-whiff-magenta/5 rounded-full blur-3xl"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <motion.span
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="inline-block px-4 py-1 rounded-full bg-whiff-lime/20 text-whiff-magenta border border-whiff-lime/30 text-sm font-medium mb-4"
                >
                  Behind the Scenes
                </motion.span>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="text-3xl md:text-4xl font-bold mb-4"
                >
                  The Science Behind Our Recommendations
                </motion.h2>
              </div>

              <div className="space-y-16">
                {[
                  {
                    title: "Data Collection",
                    description:
                      "We gather your preferences through our interactive quiz, including scentfamilies, budget, and personality factors. Our predictive analysis also factors " +
                      "in fragrance dry- down to refine results.  ",
                    image: "/lovable-uploads/data-input.svg",
                    points: [
                      "Our   questions   are   designed   by   fragrance   experts   to   capture   the " +
                        "nuances of scent preference.The quizzes are inclusive, capturing " +
                        "gamification for perfume lingo rookies.",
                      "Each   response   helps   narrow   down   options   from   thousands   of possibilities",

                      "We consider factors often overlooked in traditional fragrance shopping",
                    ],
                    isReversed: false,
                  },
                  {
                    title: "Matching Algorithm",
                    description:
                      "Our proprietary algorithm analyzes your inputs against our extensive fragrance database.",
                    image: "/lovable-uploads/matching-algorithms.svg",
                    points: [
                      "We've analyzed thousands of fragrances and categorized them by notes, longevity, and occasion",
                      "Our recommendations consider both the scientific composition of scents and subjective preferences",
                      "We continuously improve our algorithm based on user feedback",
                    ],
                    isReversed: true,
                  },
                  {
                    title: "Personalized Results",
                    description:
                      "We deliver a curated selection of fragrances that match your unique preferences and budget.",
                    image: "/lovable-uploads/results.svg",
                    points: [
                      "No overwhelming options - just a focused selection that's right for you",
                      "Each recommendation includes detailed information about why it matches your preferences",
                      "Direct links to purchase options, with price comparisons across retailers",
                    ],
                    isReversed: false,
                  },
                ].map((section, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className={`flex flex-col ${
                      section.isReversed ? "md:flex-row-reverse" : "md:flex-row"
                    } gap-12 items-center`}
                  >
                    <div className="md:w-2/5">
                      <div className="relative">
                        <div className="absolute inset-0 bg-whiff-magenta/10 blur-2xl rounded-full transform -translate-y-1/4"></div>
                        <img
                          src={section.image}
                          alt={section.title}
                          className="w-full rounded-2xl shadow-lg border-4 border-white relative z-10"
                        />
                      </div>
                    </div>
                    <div className="md:w-3/5">
                      <h3 className="text-2xl font-bold mb-3 inline-flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-whiff-lime/20 text-whiff-magenta flex items-center justify-center text-xl">
                          {i + 1}
                        </span>
                        {section.title}
                      </h3>
                      <p className="text-gray-600 mb-6 text-lg">
                        {section.description}
                      </p>
                      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h4 className="text-lg font-semibold mb-4">
                          Why This Matters
                        </h4>
                        <div className="space-y-3">
                          {section.points.map((point, j) => (
                            <motion.div
                              key={j}
                              custom={j}
                              initial="hidden"
                              whileInView="visible"
                              viewport={{ once: true }}
                              variants={fadeIn}
                              className="flex items-start"
                            >
                              <CheckCircle
                                className="text-whiff-lime-dark mr-3 mt-1 flex-shrink-0"
                                size={20}
                              />
                              <span className="text-gray-700">{point}</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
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
