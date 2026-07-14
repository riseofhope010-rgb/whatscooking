'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PreferencesPage() {
  const router = useRouter();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      router.push('/chat?onboarding=true');
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [router]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-[28px] border border-[#E7DCCB] bg-white px-8 py-12 text-center shadow-sm">
      <div className="text-4xl">🧠</div>
      <h1 className="mt-4 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Setting up your AI...</h1>
      <p className="mt-2 text-[#6B7280]">We are preparing a tailored experience for your family.</p>
    </div>
  );
}
