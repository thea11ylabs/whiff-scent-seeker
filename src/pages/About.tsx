import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CTASection from "@/components/CTASection";
import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
// Simple Accordion Component
const AccordionItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-neutral-200 dark:border-neutral-800">
      <Button
        className="flex justify-between items-center w-full py-5 text-left focus:outline-none px-0"
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <h3 className="font-bold text-xl md:text-2xl">{question}</h3>
        <span className="flex items-center justify-center ml-4 flex-shrink-0">
          {isOpen ? (
            <Minus className="h-5 w-5" />
          ) : (
            <Plus className="h-5 w-5" />
          )}
        </span>
      </Button>

      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-96 opacity-100 pb-6" : "max-h-0 opacity-0"
        }`}
      >
        <p className="text-neutral-700 dark:text-neutral-300 text-lg">
          {answer}
        </p>
      </div>
    </div>
  );
};

const About = () => {
  useEffect(() => {
    document.title = "About Whiff – Our Story, Mission & Team";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Learn about Whiff's mission, story, and the passionate team revolutionizing fragrance discovery with smart recommendations."
      );
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content =
        "Learn about Whiff's mission, story, and the passionate team revolutionizing fragrance discovery with smart recommendations.";
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <Navbar />

      <div className="pt-24 md:pt-32">
        {/* Hero Section */}
        <motion.section
          className="min-h-[50vh] flex items-center py-20 lg:py-32"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto">
              <motion.h1
                className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 tracking-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                About Whiff
              </motion.h1>
              <motion.p
                className="text-xl md:text-2xl text-neutral-700 dark:text-neutral-300 max-w-2xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
              >
                We aim to revolutionize how people shop for fragrances by using
                smart recommendations to simplify their journey from confusion
                to confidence – pairing each person with scents that truly
                resonate.
              </motion.p>
            </div>
          </div>
        </motion.section>

        {/* Our Story */}
        <section className="py-20 lg:py-32">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-12 md:mb-16">
                Our Story
              </h2>

              <div className="relative bg-white/80 dark:bg-neutral-900/60 rounded-xl p-8 shadow-lg shadow-whiff-dark-lime/30 border-l-8 border-whiff-dark-lime">
                <p>To My Scent Lovers,</p>
                <br />
                <p>
                  The Whiff initiative is one born out of deep customer empathy
                  and an intention to solve for a simple frustration: the
                  needless complication with finding the perfect fragrance. With
                  thousands of options out there in the market, most people end
                  up overwhelmed or disappointed with their purchases. Whiff
                  reverses this feeling of waste associated with unsatisfactory
                  purchases, into an emotionally gratifying financial decision
                  through its proprietary solution.
                </p>
                <br />
                <p>
                  As a fragrance enthusiast and former scents retailer of over a
                  decade, I believe that no one should be compelled to
                  understand complex perfume terminology or memorize note
                  pyramids just to find scents that make them feel good and fit
                  their lifestyle. Recognizing this gap, I began to help
                  numerous friends and family find their 'personal perfume' in
                  an individual capacity. I then decided to replicate this on a
                  large scale and started Whiff with a single goal of being that
                  trusted friend who knows everything about perfumes and can
                  quickly recommend perfect options based on your preferences
                  and budget.
                </p>
                <br />
                <p>
                  We have created a simple, engaging experience that makes
                  fragrance discovery accessible to everyone. No jargon, no
                  pretension—just personalized recommendations that work.
                </p>
                <div className="mt-8 text-right">
                  <p className="italic">Warm regards,</p>
                  <p className="font-bold text-xl text-whiff-magenta">
                    Clement
                  </p>
                  <p className="text-base text-neutral-500">Founder, Whiff</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-20 lg:py-32 bg-neutral-50 dark:bg-neutral-900">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-12 md:mb-20">
                Our Values
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
                {[
                  {
                    title: "Accessibility",
                    description:
                      "We believe fragrance should be for everyone, not just experts. We demystify the process to help anyone find their perfect scent.",
                  },
                  {
                    title: "Personalization",
                    description:
                      "No two people are the same. We focus on individual preferences rather than pushing trending or sponsored products.",
                  },
                  {
                    title: "Transparency",
                    description:
                      "We clearly explain our recommendations and never hide paid placements or sponsored content.",
                  },
                  {
                    title: "Innovation",
                    description:
                      "We continuously improve our algorithms and expand our database to provide better, more accurate recommendations.",
                  },
                ].map((value, i) => (
                  <motion.div
                    key={value.title}
                    className="border-t-2 border-black dark:border-white pt-6"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    <h3 className="font-bold text-xl md:text-2xl mb-4">
                      {value.title}
                    </h3>
                    <p className="text-neutral-700 dark:text-neutral-300">
                      {value.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section with Accordions */}
        <section className="py-20 lg:py-32">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-12 md:mb-16">
                Frequently Asked Questions
              </h2>

              <div className="space-y-8">
                <AccordionItem
                  question="How accurate are Whiff's recommendations?"
                  answer="Our users report over 90% satisfaction with their recommended fragrances."
                />

                <AccordionItem
                  question="Do you sell fragrances directly?"
                  answer="No, we don't sell fragrances. We provide recommendations and link you to trusted retailers where you can purchase. This allows us to remain unbiased in our recommendations."
                />

                <AccordionItem
                  question="Can Whiff recommend niche or indie fragrances?"
                  answer="Absolutely! Our database includes mainstream, designer, niche, and indie
fragrance   houses.   We   have   also   optimized   our   directory   to   include
suggestions from clean and natural perfumery because we believe in helping
users discover options they might never have found on their own."
                />

                <AccordionItem
                  question="How recent are your recommendations?"
                  answer="We update our database weekly with new releases and discontinued fragrances. Our team of fragrance experts regularly reviews and verifies information to ensure accuracy."
                />

                <AccordionItem
                  question="Do you offer samples or testers?"
                  answer="While we don't sell samples directly, we provide information about where you can find testers and samples for our recommended fragrances. Many of our retail partners offer sample programs or tester bottles in-store."
                />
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

export default About;
