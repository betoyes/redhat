import { useState } from "react";
import { Link } from "wouter";

interface HeaderProps {
  userEmail?: string;
}

export default function Header({ userEmail }: HeaderProps) {
  return (
    <header className="bg-black py-4">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="flex items-center">
          <Link href="/">
            <img
              src="https://static.wixstatic.com/media/6bd302_65a195346d254ab58d599d2e0b498f3e~mv2.png/v1/fill/w_1200,h_264,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/logo-branca.png"
              alt="Company Logo"
              className="h-8 mr-4 cursor-pointer"
            />
          </Link>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          {userEmail && (
            <span className="text-sm text-white italic">{userEmail}</span>
          )}
        </div>
      </div>
    </header>
  );
}
