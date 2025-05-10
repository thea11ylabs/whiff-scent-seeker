
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const testimonials = [
  {
    quote: "I've always been overwhelmed by fragrance shopping, but Whiff made it super easy to find something I actually love!",
    author: "Alex, 26",
    rating: 5
  },
  {
    quote: "The budget filter is a game-changer! Found an amazing scent within my price range that I've been wearing daily.",
    author: "Taylor, 22",
    rating: 5
  },
  {
    quote: "I was skeptical at first, but the recommendations were spot-on! Love that it considered my skin chemistry.",
    author: "Jordan, 29",
    rating: 4
  },
  {
    quote: "Found my signature scent on the first try! The quiz was fun and didn't feel overwhelming.",
    author: "Morgan, 24",
    rating: 5
  }
];

const TestimonialsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? testimonials.length - 1 : prevIndex - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
    );
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Users Say</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Real feedback from fragrance enthusiasts who found their perfect match with Whiff.
          </p>
        </div>

        <div className="max-w-4xl mx-auto relative">
          <div className="bg-gray-50 rounded-xl p-8 shadow-md">
            <div className="flex justify-center mb-6">
              {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                <svg key={i} className="w-6 h-6 text-whiff-lime" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            
            <blockquote className="text-xl italic text-center mb-6">
              "{testimonials[currentIndex].quote}"
            </blockquote>
            
            <p className="text-center font-medium">- {testimonials[currentIndex].author}</p>
            
            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full ${
                    index === currentIndex ? 'bg-whiff-lime' : 'bg-gray-300'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          </div>
          
          <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-full">
            <Button
              onClick={handlePrevious}
              variant="outline"
              className="rounded-full border-gray-300 hidden md:flex"
              size="icon"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-full">
            <Button
              onClick={handleNext}
              variant="outline"
              className="rounded-full border-gray-300 hidden md:flex"
              size="icon"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
