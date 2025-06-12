import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-200 py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-sm text-neutral-500">
              © {new Date().getFullYear()} Skalena AI Adoption Assessment. All
              rights reserved.
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4">
            <Link to="/privacy-terms">
              <span className="text-sm text-primary hover:underline cursor-pointer">
                Privacy Policy & Terms
              </span>
            </Link>
            <p className="text-sm text-neutral-500">
              Powered by Gemini AI and Open IA
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
