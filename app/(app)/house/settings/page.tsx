'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '../../../../lib/supabase/client';

interface HouseData {
  id: string;
  name: string;
  ai_name: string;
  budget_weekly: number | null;
  budget_monthly: number | null;
}

export default function HouseSettingsPage() {
  const router = useRouter();
  const [house, setHouse] = useState<HouseData | null>(null);
  const [houseName, setHouseName] = useState('');
  const [aiName, setAiName] = useState('');
  const [weeklyBudget, setWeeklyBudget] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [confirmName, setConfirmName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: memberData } = await supabase.from('members').select('*').eq('user_id', user?.id).maybeSingle();
      const { data: houseData } = await supabase.from('houses').select('*').eq('id', memberData?.house_id).maybeSingle();
      if (houseData) {
        setHouse(houseData);
        setHouseName(houseData.name);
        setAiName(houseData.ai_name);
        setWeeklyBudget(houseData.budget_weekly?.toString() ?? '');
        setMonthlyBudget(houseData.budget_monthly?.toString() ?? '');
      }
    };

    void load();
  }, []);

  const saveHouse = async () => {
    if (!house) return;
    const response = await fetch(`/api/house/${house.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: houseName, ai_name: aiName, budget_weekly: Number(weeklyBudget), budget_monthly: Number(monthlyBudget) }),
    });
    const payload = await response.json();
    setMessage(response.ok ? 'Updated house settings.' : payload.error || 'Unable to save.');
  };

  const deleteHouse = async () => {
    if (!house || confirmName !== house.name) {
      setMessage('Please type the house name to confirm deletion.');
      return;
    }

    const response = await fetch(`/api/house/${house.id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmName: house.name }),
    });

    if (response.ok) {
      router.push('/dashboard');
    } else {
      const payload = await response.json();
      setMessage(payload.error || 'Unable to delete house.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">House</div>
        <h1 className="mt-2 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">House settings</h1>
      </div>

      {message ? <div className="rounded-xl bg-[#F3FBF7] p-3 text-sm text-[#1D6B4E]">{message}</div> : null}

      <div className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">House name</label>
            <input value={houseName} onChange={(event) => setHouseName(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">AI name</label>
            <input value={aiName} onChange={(event) => setAiName(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">Weekly budget</label>
              <input type="number" value={weeklyBudget} onChange={(event) => setWeeklyBudget(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">Monthly budget</label>
              <input type="number" value={monthlyBudget} onChange={(event) => setMonthlyBudget(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" />
            </div>
          </div>
          <button type="button" onClick={saveHouse} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white">
            Save house
          </button>
        </div>
      </div>

      <div className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-[#1A1A1A]">Auto-approve rules</h2>
        <div className="mt-4 space-y-3 text-sm text-[#6B7280]">
          <label className="flex items-center gap-2"><input type="checkbox" /> Always auto-approve food preferences</label>
          <label className="flex items-center gap-2"><input type="checkbox" /> Always ask before health changes</label>
          <label className="flex items-center gap-2"><input type="checkbox" /> Always ask before events</label>
          <label className="flex items-center gap-2"><input type="checkbox" /> Never auto-approve master toggle</label>
        </div>
      </div>

      <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 shadow-sm">
        <h2 className="font-semibold text-red-700">Danger zone</h2>
        <p className="mt-2 text-sm text-red-600">Deleting your house removes everything for your family.</p>
        <input value={confirmName} onChange={(event) => setConfirmName(event.target.value)} className="mt-4 w-full rounded-xl border border-red-200 bg-white px-4 py-3 outline-none" placeholder="Type house name to confirm" />
        <button type="button" onClick={deleteHouse} className="mt-4 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">
          Delete House
        </button>
      </div>
    </div>
  );
}
