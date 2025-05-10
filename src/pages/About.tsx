
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CTASection from '@/components/CTASection';
import { motion } from 'framer-motion';

const About = () => {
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
                About Whiff
              </motion.h1>
              <motion.p 
                className="text-xl text-gray-600"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                We're making fragrance discovery fun, approachable, and personalized.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center">Our Story</h2>
              
              <div className="prose prose-lg mx-auto">
                <p>
                  Whiff was born from a simple frustration: finding the perfect fragrance is needlessly complicated. 
                  With thousands of options on the market, most people end up overwhelmed or disappointed with their purchases.
                </p>
                
                <p>
                  Our founder, a fragrance enthusiast, realized that most people don't need to understand complex perfume 
                  terminology or memorize note pyramids - they just want to find scents that make them feel good and fit their 
                  lifestyle.
                </p>

                <p>
                  So we built Whiff with a single mission: to be the trusted friend who knows everything about perfume and can 
                  quickly recommend perfect options based on your preferences and budget.
                </p>
                
                <p>
                  We leverage technology to create a simple, engaging experience that makes fragrance discovery accessible 
                  to everyone. No jargon, no pretension—just personalized recommendations that work.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold mb-12 text-center">Our Values</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h3 className="font-bold text-xl mb-3">Accessibility</h3>
                  <p className="text-gray-600">
                    We believe fragrance should be for everyone, not just experts. We demystify the process to help anyone find their perfect scent.
                  </p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h3 className="font-bold text-xl mb-3">Personalization</h3>
                  <p className="text-gray-600">
                    No two people are the same. We focus on individual preferences rather than pushing trending or sponsored products.
                  </p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h3 className="font-bold text-xl mb-3">Transparency</h3>
                  <p className="text-gray-600">
                    We clearly explain our recommendations and never hide paid placements or sponsored content.
                  </p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h3 className="font-bold text-xl mb-3">Innovation</h3>
                  <p className="text-gray-600">
                    We continuously improve our algorithms and expand our database to provide better, more accurate recommendations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold text-xl mb-2">How accurate are Whiff's recommendations?</h3>
                  <p className="text-gray-600">
                    Our algorithm has been trained on thousands of fragrances and user preferences. While scent is subjective, 
                    our users report over 85% satisfaction with their recommended fragrances.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-bold text-xl mb-2">Do you sell fragrances directly?</h3>
                  <p className="text-gray-600">
                    No, we don't sell fragrances. We provide recommendations and link you to trusted retailers where you can purchase.
                    This allows us to remain unbiased in our recommendations.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-bold text-xl mb-2">How do you make money?</h3>
                  <p className="text-gray-600">
                    We earn affiliate commissions when users purchase through our referral links. This doesn't affect our 
                    recommendations or increase prices for our users.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-bold text-xl mb-2">Can Whiff recommend niche or indie fragrances?</h3>
                  <p className="text-gray-600">
                    Absolutely! Our database includes mainstream, designer, niche, and indie fragrance houses. We believe 
                    in helping users discover options they might never have found on their own.
                  </p>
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

export default About;
