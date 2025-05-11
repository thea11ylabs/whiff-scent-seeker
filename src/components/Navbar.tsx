import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white shadow-md py-4" : "bg-transparent py-4"
      }`}
    >
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <img
            src="/lovable-uploads/white-logo.svg"
            alt="Whiff Logo"
            className="h-10"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          <Link
            to="/"
            className="text-black hover:text-whiff-lime transition-colors font-medium"
          >
            Home
          </Link>
          <Link
            to="/how-it-works"
            className="text-black hover:text-whiff-lime transition-colors font-medium"
          >
            How It Works
          </Link>
          <Link
            to="/about"
            className="text-black hover:text-whiff-lime transition-colors font-medium"
          >
            About
          </Link>
          <Button
            asChild
            className="bg-black text-white hover:bg-whiff-dark-gray"
          >
            <Link to="/coming-soon">Try Whiff</Link>
          </Button>
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-black"
          >
            <Menu />
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white absolute top-full left-0 right-0 shadow-lg animate-fade-in">
          <div className="flex flex-col space-y-4 p-4">
            <Link
              to="/"
              className="text-black hover:text-whiff-lime py-2 px-4"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/how-it-works"
              className="text-black hover:text-whiff-lime py-2 px-4"
              onClick={() => setIsMenuOpen(false)}
            >
              How It Works
            </Link>
            <Link
              to="/about"
              className="text-black hover:text-whiff-lime py-2 px-4"
              onClick={() => setIsMenuOpen(false)}
            >
              About
            </Link>
            <Link
              to="/coming-soon"
              className="bg-black text-white py-2 px-4 rounded-md"
              onClick={() => setIsMenuOpen(false)}
            >
              Try Whiff
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
