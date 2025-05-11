import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CTASection = () => {
  return (
    <section className="py-16 bg-black text-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Perfect Scent?
          </h2>
          <p className="text-gray-300 mb-8 text-lg">
            Stop wasting money on fragrances that don't fit your style. Get
            personalized recommendations in minutes.
          </p>
          <Button
            asChild
            size="lg"
            className="bg-whiff-lime text-black hover:bg-whiff-lime/80"
          >
            <Link to="/coming-soon">
              Find Your Signature Scent <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
