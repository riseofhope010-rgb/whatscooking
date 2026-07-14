'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';

export default function VerifyPage() {
  return (
    <div className="rounded-[28px] border border-[#E7DCCB] bg-white p-8 text-center shadow-sm sm:p-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3FBF7] text-[#1D6B4E]">
        <Mail className="h-7 w-7" />
      </div>
      <h1 className="mt-5 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Check your email</h1>
      <p className="mt-3 text-[#6B7280]">We sent you a link to verify your account.</p>
      <Link href="/login" className="mt-6 inline-flex items-center justify-center rounded-full border border-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-[#1D6B4E] transition hover:bg-[#F3FBF7]">
        Back to login
      </Link>
    </div>
  );
}
