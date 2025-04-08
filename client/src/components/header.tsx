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
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white text-xl font-bold mr-3 cursor-pointer">
              AI
            </div>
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
