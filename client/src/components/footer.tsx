import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-white/90 backdrop-blur-sm border-t border-gray-100 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-primary to-blue-400 flex items-center justify-center text-white mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-xl font-bold gradient-text">AI Readiness</span>
            </div>
            <p className="text-sm text-gray-500 ml-1">
              Evaluate and accelerate your organization's AI adoption journey with our comprehensive assessment platform.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Assessment</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/">
                  <span className="text-sm text-gray-500 hover:text-primary transition-colors">
                    Start Assessment
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/privacy-terms">
                  <span className="text-sm text-gray-500 hover:text-primary transition-colors">
                    Privacy & Terms
                  </span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Powered By</h3>
            <div className="flex flex-wrap gap-3">
              <div className="px-3 py-1.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                Gemini AI
              </div>
              <div className="px-3 py-1.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                OpenAI
              </div>
              <div className="px-3 py-1.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                Neon Database
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-500 mb-4 md:mb-0">
            © {new Date().getFullYear()} AI Adoption Assessment. All rights reserved.
          </p>
          
          <div className="flex space-x-6">
            <a href="#" className="text-gray-400 hover:text-gray-500">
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
