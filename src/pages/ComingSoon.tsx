import { motion } from "framer-motion";
import WaitlistForm from "@/components/WaitlistForm";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const ComingSoon = () => {
  return (
    <div className="h-screen bg-white dark:bg-black text-black dark:text-white flex items-center justify-center overflow-hidden">
      <div className="container mx-auto px-4 w-full">
        <Link
          to="/"
          className="absolute top-8 left-8 inline-flex items-center text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="mx-auto"
        >
          {/* Centered heading section */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Logo animation - preserved and centered */}
            <div className="relative w-28 h-28 mx-auto mb-8">
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-b from-black/5 to-transparent dark:from-white/5"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1 }}
              />
              <motion.div
                className="absolute inset-0 rounded-full border border-black/5 dark:border-white/5"
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.6, 0.3, 0.6],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute inset-4 rounded-full border border-black/10 dark:border-white/10"
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.8, 0.4, 0.8],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5,
                }}
              />
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  duration: 1,
                  delay: 0.3,
                  ease: "easeOut",
                }}
              >
                <img
                  src="/lovable-uploads/white-logo.svg"
                  alt="Whiff Logo"
                  className="w-14 h-14 object-contain dark:invert"
                />
              </motion.div>
            </div>

            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-4 tracking-tight"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              Coming Soon
            </motion.h1>

            <motion.p
              className="text-neutral-600 dark:text-neutral-300 text-base md:text-lg leading-relaxed max-w-md mx-auto mb-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              We're crafting personalized fragrance recommendations that adapt
              to your unique preferences.
            </motion.p>
          </motion.div>

          {/* Stretched form section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="max-w-2xl mx-auto"
          >
            <WaitlistForm />

            <motion.div
              className="text-center text-neutral-500 dark:text-neutral-400 text-sm mt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 1 }}
            >
              <p>
                Questions? Email us at{" "}
                <a
                  href="mailto:hello@whiff.app"
                  className="text-black dark:text-white underline underline-offset-2"
                >
                  hello@trywhiff.ca
                </a>
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default ComingSoon;
