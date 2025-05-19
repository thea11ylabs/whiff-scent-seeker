import { UserCheck, Zap, Wallet, Droplet } from "lucide-react";
import { motion } from "framer-motion"; // Note: You might need to install framer-motion: yarn add framer-motion

const FeatureSection = () => {
  const features = [
    {
      icon: UserCheck,
      title: "Personalized Matches",
      description:
        "Get recommendations based on your unique preferences, not what everyone else is wearing. Also seamlessly find the perfect suggestions if you're gifting.",
    },
    {
      icon: Zap,
      title: "Quick Discovery",
      description:
        "Find your perfect scent in minutes, not hours spent browsing endless options.",
    },
    {
      icon: Wallet,
      title: "Budget-Friendly",
      description:
        "Set your price range and find great options without breaking the bank.",
    },
    {
      icon: Droplet,
      title: "Skin Chemistry Aware",
      description:
        "'Scent is different on my skin' – we account for individual variations in our recommendations.",
    },
  ];

  return (
    <section
      className="relative min-h-screen bg-white dark:bg-black overflow-hidden"
      id="features"
    >
      {/* Background decoration - subtle lines */}

      <div className="relative z-10 container mx-auto px-6 py-8 md:py-40 lg:py-16">
        {/* Heading with subtle animation */}
        <motion.div
          className="text-center mb-16 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h2 className="text-4xl md:text-6xl font-bold mb-8 text-black dark:text-white">
            Why Choose Whiff?
          </h2>
          <p className="text-neutral-800 dark:text-neutral-300 max-w-3xl mx-auto text-lg md:text-xl">
            We take the guesswork out of fragrance shopping with smart,
            personalized recommendations.
          </p>
        </motion.div>

        {/* Features with staggered reveal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-20 lg:gap-24 max-w-7xl mx-auto">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
              className="h-full"
            >
              <motion.div
                className="h-full relative overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 p-1"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bg-white dark:bg-black rounded-xl p-10 md:p-12 h-full flex flex-col">
                  {/* Icon with subtle outline */}
                  <div className="relative mb-8">
                    <div className="w-16 h-16 rounded-full border-2 border-black dark:border-white flex items-center justify-center">
                      <feature.icon
                        className="text-black dark:text-white"
                        size={28}
                      />
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-2xl md:text-3xl font-bold mb-5 text-black dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-neutral-700 dark:text-neutral-300 text-lg md:text-xl leading-relaxed flex-grow">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
