
import { motion } from 'framer-motion';
import WaitlistForm from '@/components/WaitlistForm';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const ComingSoon = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto">
          <Link to="/" className="inline-flex items-center text-gray-600 hover:text-black mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white p-8 rounded-lg shadow-sm"
          >
            <div className="text-center mb-8">
              <div className="relative w-24 h-24 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full bg-whiff-lime/20 animate-pulse-light"></div>
                <div className="absolute inset-4 rounded-full bg-whiff-lime/30 animate-pulse-light animation-delay-150"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src="/lovable-uploads/522a4bba-877f-4d94-b1c6-90feac2c0960.png"
                    alt="Whiff Logo"
                    className="w-16 h-16 object-contain"
                  />
                </div>
              </div>
              
              <h1 className="text-3xl font-bold mb-2">Whiff is Coming Soon!</h1>
              <p className="text-gray-600 mb-4">
                We're working hard to bring you personalized fragrance recommendations.
                Join our waitlist to be notified when we launch!
              </p>
            </div>
            
            <WaitlistForm />
          </motion.div>
          
          <div className="mt-12 text-center text-gray-500 text-sm">
            <p>Have questions? Email us at <a href="mailto:hello@whiff.app" className="text-black underline">hello@whiff.app</a></p>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default ComingSoon;
