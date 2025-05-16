// ... existing code ...
import { ChevronLeft, ChevronRight, Star } from "lucide-react"; // Added Star
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"; // Added Carousel components
import { Card, CardContent, CardHeader } from "@/components/ui/card"; // Added Card components
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const testimonials = [
  {
    quote:
      "I've always been overwhelmed by fragrance shopping, but Whiff made it super easy to find something I actually love!",
    author: "Alex, 26",
    rating: 5,
    image: "/lovable-uploads/testimonials/alex.jpg",
    role: "Fragrance Enthusiast",
  },
  {
    quote:
      "The budget filter is a game-changer! Found an amazing scent within my price range that I've been wearing daily.",
    author: "Taylor, 22",
    rating: 5,
    image: "/lovable-uploads/testimonials/taylor.jpg",
    role: "College Student",
  },
  {
    quote:
      "I was skeptical at first, but the recommendations were spot-on! Love that it considered my skin chemistry.",
    author: "Jordan, 29",
    rating: 4,
    image: "/lovable-uploads/testimonials/jordan.jpg",
    role: "Tech Professional",
  },
  {
    quote:
      "Found my signature scent on the first try! The quiz was fun and didn't feel overwhelming.",
    author: "Morgan, 24",
    rating: 5,
    image: "/lovable-uploads/testimonials/morgan.jpg",
    role: "Creative Director",
  },
];

const TestimonialsSection = () => {
  // const [currentIndex, setCurrentIndex] = useState(0); // No longer needed with shadcn Carousel

  // const handlePrevious = () => { // No longer needed
  //   setCurrentIndex((prevIndex) =>
  //     prevIndex === 0 ? testimonials.length - 1 : prevIndex - 1
  //   );
  // };

  // const handleNext = () => { // No longer needed
  //   setCurrentIndex((prevIndex) =>
  //     prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
  //   );
  // };

  return (
    <section className="py-16 bg-white" id="testimonials">
      {" "}
      {/* Added id for potential navigation */}
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            What Our Users Say
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Real feedback from fragrance enthusiasts who found their perfect
            match with Whiff.
          </p>
        </div>

        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full max-w-4xl mx-auto"
        >
          <CarouselContent>
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                {" "}
                {/* Adjust basis for desired items per view */}
                <div className="p-1">
                  <Card className="h-full flex flex-col">
                    {" "}
                    {/* Ensure card takes full height for alignment if needed */}
                    <CardHeader className="pb-4">
                      <div className="flex justify-start mb-2">
                        {" "}
                        {/* Changed to justify-start for LTR */}
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-5 h-5 ${
                              i < testimonial.rating
                                ? "text-whiff-lime-dark fill-whiff-lime-dark"
                                : "text-gray-300 fill-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <blockquote className="text-base italic text-gray-700 mb-6">
                        "{testimonial.quote}"
                      </blockquote>
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage
                            src={testimonial.image}
                            alt={testimonial.author}
                          />
                          <AvatarFallback>
                            {testimonial.author.split(",")[0][0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {testimonial.author}
                          </p>
                          <p className="text-sm text-gray-500">
                            {testimonial.role}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-[-50px] top-1/2 -translate-y-1/2 hidden md:flex" />{" "}
          {/* Adjusted positioning and visibility */}
          <CarouselNext className="absolute right-[-50px] top-1/2 -translate-y-1/2 hidden md:flex" />{" "}
          {/* Adjusted positioning and visibility */}
        </Carousel>

        {/* Optional: Dots for navigation (requires Embla API instance if using shadcn/ui Carousel with embla-carousel-react) */}
        {/* This part would require more setup with useState and useEffect to sync with Embla's API */}
        {/* For simplicity, this example focuses on Previous/Next buttons */}
      </div>
    </section>
  );
};

export default TestimonialsSection;
