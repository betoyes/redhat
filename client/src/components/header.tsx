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
        </div>
        <div className="hidden md:flex items-center space-x-4">
          <Link href="/sales-leads">
            <button className="text-sm text-neutral-600 hover:text-neutral-900 px-3 py-2 rounded-md hover:bg-neutral-100 transition-colors">
              Sales Leads
            </button>
          </Link>
          {userEmail && (
            <span className="text-sm text-neutral-500 italic">{userEmail}</span>
          )}
        </div>
      </div>
    </header>
  );
}
