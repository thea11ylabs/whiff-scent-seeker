
import { Heart, Zap, Gift, Star } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) => {
  return (
    <div className="p-6 bg-white rounded-xl shadow-md transition-all duration-300 hover:shadow-lg hover:translate-y-[-5px] border border-gray-100">
      <div className="bg-whiff-lime/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
        <Icon className="text-black" size={24} />
      </div>
      <h3 className="font-bold text-xl mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

const FeaturesSection = () => {
  const features = [
    {
      icon: Heart,
      title: "Personalized Matches",
      description: "Get recommendations based on your unique preferences, not what everyone else is wearing."
    },
    {
      icon: Zap,
      title: "Quick Discovery",
      description: "Find your perfect scent in minutes, not hours spent browsing endless options."
    },
    {
      icon: Gift,
      title: "Budget-Friendly",
      description: "Set your price range and find great options without breaking the bank."
    },
    {
      icon: Star,
      title: "Skin Chemistry Aware",
      description: "'Scent is different on my skin' – we account for individual variations in our recommendations."
    }
  ];

  return (
    <section className="py-16 bg-white" id="features">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Whiff?</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We take the guesswork out of fragrance shopping with smart, personalized recommendations.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
