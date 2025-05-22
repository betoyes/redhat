import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-black border-t border-gray-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <div className="flex items-center mb-4">
              <img 
                src="https://skls3.cloud.skalena.com.br/-J6koqZahj2" 
                alt="Skalena Logo" 
                className="h-8 mr-3"
              />
              <span className="text-xl font-bold gradient-text">AI Readiness</span>
            </div>
            <p className="text-sm text-gray-400 ml-1">
              Evaluate and accelerate your organization's AI adoption journey with our comprehensive assessment platform.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Assessment</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/">
                  <span className="text-sm text-gray-400 hover:text-primary transition-colors">
                    Start Assessment
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/privacy-terms">
                  <span className="text-sm text-gray-400 hover:text-primary transition-colors">
                    Privacy & Terms
                  </span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Powered By</h3>
            <div className="flex flex-wrap gap-3">
              <div className="px-3 py-1.5 bg-gray-800 rounded-full text-xs font-medium text-gray-300 border border-gray-700">
                Gemini AI
              </div>
              <div className="px-3 py-1.5 bg-gray-800 rounded-full text-xs font-medium text-gray-300 border border-gray-700">
                OpenAI
              </div>
              <div className="px-3 py-1.5 bg-gray-800 rounded-full text-xs font-medium text-gray-300 border border-gray-700">
                Neon Database
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-400 mb-4 md:mb-0">
            © {new Date().getFullYear()} Skalena AI Adoption Assessment. All rights reserved.
          </p>
          
          <div className="flex space-x-6">
            <a href="https://www.linkedin.com/company/skalena/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-300">
              <span className="sr-only">LinkedIn</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
