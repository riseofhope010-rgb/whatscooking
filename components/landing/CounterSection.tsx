'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CounterSection() {
  const router = useRouter();
  const [count, setCount] = useState(0);
  useEffect(() => {
    const target = 2847391;
    const duration = 1200;
    const start = Date.now();
    const tick = () => {
      const progress = Math.min((Date.now() - start) / duration, 1);
      setCount(Math.round(target * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []);

  return (
    <section className="flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl rounded-[32px] border border-[#E7DCCB] bg-white p-8 text-center shadow-sm">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-[#1D6B4E]">Family food planning</p>
        <h1 className="font-[family-name:var(--font-fraunces)] text-4xl leading-tight text-[#1A1A1A]">What to cook today?</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-[#6B7280]">Every family. Every day. Everywhere.</p>

        <div className="mt-8 rounded-2xl border border-[#E7DCCB] bg-[#FAF8F3] px-5 py-4 text-lg text-[#1A1A1A] shadow-sm sm:px-8">
          <div className="font-[family-name:var(--font-fraunces)] text-3xl text-[#1D6B4E]">{count.toLocaleString()}</div>
          <div className="mt-2 text-sm text-[#6B7280]">families asked this today</div>
        </div>

        <button type="button" onClick={() => router.push('/onboarding')} className="mt-8 inline-flex items-center justify-center rounded-full bg-[#1D6B4E] px-6 py-3 text-base font-semibold text-white">We figured it out →</button>
      </div>
    </section>
  );
}
