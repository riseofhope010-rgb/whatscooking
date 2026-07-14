'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EmailCTA() {
  const [email, setEmail] = useState('');
  const router = useRouter();

  const submit = () => {
    try {
      localStorage.setItem('whatscooking_waitlist_email', email);
    } catch {}
    router.push('/onboarding');
  };

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="flex gap-2">
        <input aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border px-3 py-2" placeholder="you@family.com" />
        <button onClick={submit} className="rounded-full bg-[#1D6B4E] px-4 py-2 text-white">Get Started Free</button>
      </div>
    </div>
  );
}
