import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-300 py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img
                src="https://static.wixstatic.com/media/6bd302_6e5149a512d7448089cc78ba2ce16086~mv2.png/v1/fill/w_324,h_78,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/03_edited.png"
                alt="Skalena Logo"
                className="h-6 brightness-200"
              />
            </div>
            <p className="text-sm text-neutral-400">
              Skalena is an authorized Red Hat partner specializing in reselling and implementing Red Hat's AI solutions to help organizations accelerate their AI adoption journey.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Red Hat AI Solutions</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>Red Hat OpenShift AI</li>
              <li>Red Hat Enterprise Linux AI</li>
              <li>Red Hat Ansible Automation</li>
              <li>AI/ML Infrastructure & Platform</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Partnership</h4>
            <div className="flex items-center gap-3 mb-3">
              <img
                src="https://static.wixstatic.com/media/6bd302_65a195346d254ab58d599d2e0b498f3e~mv2.png/v1/fill/w_1200,h_264,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/logo-branca.png"
                alt="Red Hat Logo"
                className="h-8"
              />
              <span className="text-xs font-semibold text-white bg-red-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
                Authorized Partner
              </span>
            </div>
            <p className="text-sm text-neutral-400">
              As a Red Hat partner, Skalena delivers enterprise-grade AI solutions built on Red Hat's trusted open-source platform.
            </p>
          </div>
        </div>
        <div className="border-t border-neutral-700 pt-4 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs text-neutral-500">
            &copy; {new Date().getFullYear()} Skalena &mdash; Red Hat AI Partner. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mt-2 md:mt-0">
            <Link to="/privacy-terms">
              <span className="text-xs text-neutral-400 hover:text-white cursor-pointer transition">
                Privacy Policy & Terms
              </span>
            </Link>
            <span className="text-xs text-neutral-500">
              Powered by Red Hat AI & Gemini
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
