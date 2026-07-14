'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7DCCB] bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="font-[family-name:var(--font-fraunces)] text-2xl font-bold text-[#1D6B4E]">
          WhatsCooking
        </Link>

        <nav className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="rounded-full border border-[#1D6B4E] px-4 py-2 text-sm font-semibold text-[#1D6B4E] transition hover:bg-[#F3FBF7]">
            Log in
          </Link>
          <Link href="/onboarding" className="rounded-full bg-[#1D6B4E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#155a3e]">
            Get Started
          </Link>
        </nav>

        <button type="button" className="rounded-full p-2 text-[#1D6B4E] md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-[#E7DCCB] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/login" className="rounded-full border border-[#1D6B4E] px-4 py-2 text-center text-sm font-semibold text-[#1D6B4E]" onClick={() => setOpen(false)}>
              Log in
            </Link>
            <Link href="/onboarding" className="rounded-full bg-[#1D6B4E] px-4 py-2 text-center text-sm font-semibold text-white" onClick={() => setOpen(false)}>
              Get Started
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
