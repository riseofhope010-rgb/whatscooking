'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSupabaseBrowserClient } from '../../../../lib/supabase/client';

export default function JoinHousePage() {
  const { code } = useParams<{ code: string }>();
  const [house, setHouse] = useState<{ name: string; ai_name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.from('houses').select('name, ai_name').eq('house_code', code).maybeSingle();
      if (!data) {
        setError('We could not find that house code.');
      } else {
        setHouse(data);
      }
      setLoading(false);
    };

    void load();
  }, [code]);

  const handleRequest = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/house/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ houseCode: code }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to send request.');
      setMessage(payload.success ? 'Request sent! Admin will approve your request.' : 'Request sent!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send request.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center text-[#6B7280]">Loading house...</div>;
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 rounded-[28px] border border-[#E7DCCB] bg-white p-8 shadow-sm">
      {error ? <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">{error}</div> : null}
      {message ? <div className="rounded-xl bg-[#F3FBF7] p-4 text-sm text-[#1D6B4E]">{message}</div> : null}
      {house ? (
        <>
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">Join house</div>
            <h1 className="mt-2 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">{house.name}</h1>
            <p className="mt-2 text-[#6B7280]">{house.ai_name} is ready to help your family plan meals.</p>
          </div>
          <button type="button" onClick={handleRequest} disabled={loading} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-70">
            Request to Join
          </button>
        </>
      ) : null}
    </div>
  );
}
