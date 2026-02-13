import { Link } from "wouter";

interface HeaderProps {
  userEmail?: string;
}

export default function Header({ userEmail }: HeaderProps) {
  return (
    <header className="bg-white border-b border-neutral-200 py-3">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <img
                src="https://static.wixstatic.com/media/6bd302_6e5149a512d7448089cc78ba2ce16086~mv2.png/v1/fill/w_324,h_78,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/03_edited.png"
                alt="Skalena Logo"
                className="h-8"
              />
            </div>
          </Link>
          <div className="hidden sm:block h-8 w-px bg-neutral-300" />
          <div className="hidden sm:flex items-center gap-2">
            <img
              src="https://www.redhat.com/rhdc/managed-files/rhb-logos-red_hat_logo-hero_image_2.svg"
              alt="Red Hat Logo"
              className="h-7"
            />
          </div>
          <div className="hidden md:flex items-center">
            <span className="text-xs font-semibold text-white bg-red-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
              Red Hat Partner
            </span>
          </div>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          {userEmail && (
            <span className="text-sm text-neutral-600 italic">{userEmail}</span>
          )}
        </div>
      </div>
    </header>
  );
}
