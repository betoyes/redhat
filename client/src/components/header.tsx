import { useState } from "react";
import { Link } from "wouter";

interface HeaderProps {
  userEmail?: string;
}

export default function Header({ userEmail }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm py-4">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="flex items-center">
          <Link href="/">
            <img 
              src="https://static.wixstatic.com/media/6bd302_57ce2dfb96c74b9fa6a81c1f1564bc86~mv2.png/v1/fill/w_1200,h_264,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/logo-preta.png" 
              alt="Company Logo" 
              className="h-8 mr-4 cursor-pointer"
            />
          </Link>
          <h1 className="text-2xl font-semibold text-neutral-900">AI Adoption Assessment</h1>
        </div>
        <div className="hidden md:block">
          {userEmail && (
            <span className="text-sm text-neutral-500 italic">{userEmail}</span>
          )}
        </div>
      </div>
    </header>
  );
}
