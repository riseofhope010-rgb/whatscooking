'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHouse } from '@/hooks/useHouse';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { ChallengeCard } from '@/components/challenges/ChallengeCard';
import type { Challenge, Member } from '@/types';

const tabs = ['House Challenges', 'Group Challenges', 'My Personal Challenges'] as const;
type TabValue = (typeof tabs)[number];

interface ChallengeParticipantRecord {
  challenge_id: string;
  member_id: string;
}

export default function ChallengesPage() {
  const router = useRouter();
  const { house, currentMember } = useHouse();
  const [activeTab, setActiveTab] = useState<TabValue>('House Challenges');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [participantMap, setParticipantMap] = useState<Record<string, ChallengeParticipantRecord[]>>({});
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [form, setForm] = useState({ title: '', description: '', category: 'food', durationType: 'weekly', startDate: '', endDate: '' });

  const loadChallenges = async () => {
    if (!house?.id || !currentMember?.id) {
      return;
    }

    setLoading(true);
    const supabase = getSupabaseBrowserClient();
    const { data: challengeData } = await supabase.from('challenges').select('*').eq('house_id', house.id).order('created_at', { ascending: false });
    const { data: participantData } = await supabase.from('challenge_participants').select('challenge_id, member_id').eq('member_id', currentMember.id);
    const nextMap: Record<string, ChallengeParticipantRecord[]> = {};
    (participantData ?? []).forEach((entry) => {
      if (!nextMap[entry.challenge_id]) {
        nextMap[entry.challenge_id] = [];
      }
      nextMap[entry.challenge_id].push(entry);
    });
    setChallenges((challengeData as Challenge[] | null) ?? []);
    setParticipantMap(nextMap);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!house?.id || !currentMember?.id) {
        return;
      }
      setLoading(true);
      const supabase = getSupabaseBrowserClient();
      const { data: challengeData } = await supabase.from('challenges').select('*').eq('house_id', house.id).order('created_at', { ascending: false });
      const { data: participantData } = await supabase.from('challenge_participants').select('challenge_id, member_id').eq('member_id', currentMember.id);
      const nextMap: Record<string, ChallengeParticipantRecord[]> = {};
      (participantData ?? []).forEach((entry) => {
        if (!nextMap[entry.challenge_id]) {
          nextMap[entry.challenge_id] = [];
        }
        nextMap[entry.challenge_id].push(entry);
      });
      if (!active) return;
      setChallenges((challengeData as Challenge[] | null) ?? []);
      setParticipantMap(nextMap);
      setLoading(false);
    };

    void run();
    return () => {
      active = false;
    };
  }, [house?.id, currentMember?.id]);

  const visibleChallenges = useMemo(() => {
    if (activeTab === 'Group Challenges') {
      return challenges.filter((challenge) => challenge.is_group_challenge);
    }
    if (activeTab === 'My Personal Challenges') {
      return challenges.filter((challenge) => challenge.created_by === currentMember?.id || Boolean(participantMap[challenge.id]));
    }
    return challenges.filter((challenge) => !challenge.is_group_challenge);
  }, [activeTab, challenges, currentMember?.id, participantMap]);

  const openCreateModal = () => {
    const today = new Date().toISOString().slice(0, 10);
    setForm((current) => ({ ...current, startDate: today, endDate: today }));
    setModalOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!house?.id || !currentMember?.id) return;

    const payload = {
      houseId: house.id,
      title: form.title,
      description: form.description,
      category: form.category,
      durationType: form.durationType,
      startDate: form.startDate || new Date().toISOString().slice(0, 10),
      endDate: form.endDate || (() => {
        const today = new Date();
        if (form.durationType === 'daily') return today.toISOString().slice(0, 10);
        if (form.durationType === 'weekly') {
          const next = new Date(today);
          next.setDate(today.getDate() + 7);
          return next.toISOString().slice(0, 10);
        }
        if (form.durationType === 'monthly') {
          const next = new Date(today);
          next.setDate(today.getDate() + 30);
          return next.toISOString().slice(0, 10);
        }
        return today.toISOString().slice(0, 10);
      })(),
    };

    const response = await fetch('/api/challenges/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      setModalOpen(false);
      setForm({ title: '', description: '', category: 'food', durationType: 'weekly', startDate: '', endDate: '' });
      await loadChallenges();
    }
  };

  const handleJoinGroup = async () => {
    if (!joinCode.trim()) return;
    const response = await fetch('/api/groups/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupCode: joinCode }),
    });
    if (response.ok) {
      setJoinCode('');
      router.push('/groups');
    }
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1A1A1A]">Challenges</h1>
          <p className="text-sm text-[#4B6B57]">Stay motivated with family and group goals</p>
        </div>
        <Button type="button" onClick={openCreateModal}>Create Challenge</Button>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`rounded-full px-3 py-2 text-sm ${activeTab === tab ? 'bg-[#1D6B4E] text-white' : 'bg-[#F3FBF7] text-[#4B6B57]'}`}>
              {tab}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input label="Join group challenge" value={joinCode} onChange={(event) => setJoinCode(event.target.value)} className="max-w-xs" />
          <Button type="button" variant="secondary" onClick={() => void handleJoinGroup()}>Join by code</Button>
        </div>
      </Card>

      {loading ? <p className="text-sm text-[#4B6B57]">Loading challenges...</p> : null}
      <div className="grid gap-3">
        {visibleChallenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            participantCount={0}
            onView={() => router.push(`/challenges/${challenge.id}`)}
          />
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create challenge">
        <form className="space-y-3" onSubmit={handleSubmit}>
          <Input label="Title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
          <label className="block text-sm font-semibold text-[#1A1A1A]">
            Description
            <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="mt-1 min-h-24 w-full rounded-lg border border-[#D9D9D9] px-4 py-3" required />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[#1A1A1A]">
              Category
              <select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className="mt-1 w-full rounded-lg border border-[#D9D9D9] px-3 py-3">
                <option value="food">food</option>
                <option value="health">health</option>
                <option value="fitness">fitness</option>
                <option value="custom">custom</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-[#1A1A1A]">
              Duration
              <select value={form.durationType} onChange={(event) => setForm((current) => ({ ...current, durationType: event.target.value }))} className="mt-1 w-full rounded-lg border border-[#D9D9D9] px-3 py-3">
                <option value="daily">daily</option>
                <option value="weekly">weekly</option>
                <option value="monthly">monthly</option>
                <option value="custom">custom</option>
              </select>
            </label>
          </div>
          <Input label="Start date" type="date" value={form.startDate} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))} required />
          {form.durationType === 'custom' ? <Input label="End date" type="date" value={form.endDate} onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))} required /> : null}
          <Button type="submit">Save challenge</Button>
        </form>
      </Modal>
    </div>
  );
}
