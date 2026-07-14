import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-[#E7DCCB] bg-white text-[#1A1A1A]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <div className="font-[family-name:var(--font-fraunces)] text-2xl font-bold text-[#1D6B4E]">WhatsCooking</div>
            <div className="mt-2 text-sm text-[#6B7280]">Your family's food AI. Free forever.</div>
          </div>

          <div>
            <nav className="flex flex-col gap-2">
              <Link href="/how-it-works" className="text-sm hover:underline">How It Works</Link>
              <Link href="/recipes" className="text-sm hover:underline">Recipes</Link>
              <Link href="/about" className="text-sm hover:underline">About</Link>
              <Link href="#" className="text-sm hover:underline">Privacy Policy</Link>
              <Link href="#" className="text-sm hover:underline">Terms</Link>
            </nav>
          </div>

          <div>
            <div className="text-sm">Made with <span aria-hidden>❤️</span> for families everywhere</div>
          </div>
        </div>
      </div>

      <div className="bg-[#1D6B4E] text-white text-center py-3">
        © 2026 WhatsCooking. Free forever. For every family on earth.
      </div>
    </footer>
  );
}
