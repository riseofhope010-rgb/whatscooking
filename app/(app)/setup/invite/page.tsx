'use client';

import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Check } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function InvitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('code') ?? '';
  const aiName = searchParams.get('ai') ?? 'Zara';
  const appUrl = useMemo(() => (typeof window !== 'undefined' ? window.location.origin : 'https://whatscooking.app'), []);

  const handleCopy = async (value: string) => {
    await navigator.clipboard.writeText(value);
    toast.success('Copied! ✓');
  };

  const handleWhatsApp = () => {
    const shareText = `Join our family on WhatsCooking! Use code ${code} or this link: ${appUrl}/join/${code}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-[28px] border border-[#E7DCCB] bg-white p-8 shadow-sm sm:p-10">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3FBF7] text-[#1D6B4E]">
          <Check className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Your house is ready! 🎉</h1>
        <p className="mt-2 text-[#6B7280]">{aiName} is waiting to help your family cook better.</p>
      </div>

      <div className="rounded-2xl bg-[#FAF8F3] p-5">
        <div className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">House code</div>
        <div className="mt-2 font-mono text-3xl font-semibold text-[#1A1A1A]">{code}</div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => handleCopy(code)} className="rounded-full border border-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-[#1D6B4E]">
          Copy code
        </button>
        <button type="button" onClick={() => handleCopy(`${appUrl}/join/${code}`)} className="rounded-full border border-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-[#1D6B4E]">
          Copy invite link
        </button>
        <button type="button" onClick={handleWhatsApp} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white">
          Share on WhatsApp
        </button>
      </div>

      <div className="flex items-center justify-between">
        <button type="button" onClick={() => router.push('/setup/preferences')} className="rounded-full border border-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-[#1D6B4E]">
          Skip for now
        </button>
        <button type="button" onClick={() => router.push('/setup/preferences')} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white">
          Continue
        </button>
      </div>
    </div>
  );
}
