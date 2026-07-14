'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/profile');
      if (!res.ok) return;
      const data = await res.json();
      setProfile(data.profile || {});
    };
    void load();
  }, []);

  const save = async () => {
    setLoading(true);
    await fetch(`/api/members/${profile.id}/update`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: profile.name }) });
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Profile</h2>
        <div className="mt-4 grid gap-2">
          <Input label="Name" value={profile.name ?? ''} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          <Button onClick={save} disabled={loading}>Save</Button>
        </div>
      </section>

      <section className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <div className="mt-4 text-sm text-[#6B7280]">Control your notification preferences in-app.</div>
      </section>

      <section className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Danger Zone</h2>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" className="text-red-600">Leave House</Button>
          <Button variant="secondary" className="text-red-600">Delete Account</Button>
        </div>
      </section>
    </div>
  );
}
