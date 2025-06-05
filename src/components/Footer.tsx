import { Mail, Instagram } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center mb-4">
              <img
                src="/lovable-uploads/white-logo.svg"
                alt="Whiff Logo"
                className="h-12"
              />
            </Link>
            <p className="text-gray-600">
              Finding your perfect scent shouldn't be complicated.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-4">Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-600 hover:text-black">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/how-it-works"
                  className="text-gray-600 hover:text-black"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-600 hover:text-black">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/team" className="text-gray-600 hover:text-black">
                  Team
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-4">Social</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-gray-600">
                <a
                  href="mailto:info@trywhiff.ca"
                  className="flex items-center hover:text-black transition-colors underline"
                >
                  <Mail className="h-5 w-5 mr-2" />
                  info@trywhiff.ca
                </a>
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <a
                  href="https://instagram.com/mywhiffapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center hover:text-black transition-colors underline"
                >
                  <Instagram className="h-5 w-5 mr-2" />
                  @mywhiffapp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-12 pt-8">
          <p className="text-center text-gray-600">
            &copy; {new Date().getFullYear()} Whiff, Inc.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
