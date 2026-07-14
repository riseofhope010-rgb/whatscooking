'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useHouse } from '@/hooks/useHouse';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import type { Challenge, Group, Member } from '@/types';

interface GroupMemberRecord {
  id: string;
  member_id: string;
  joined_at: string;
}

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { house } = useHouse();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: groupData } = await supabase.from('groups').select('*').eq('id', id).maybeSingle();
      const { data: groupMemberRows } = await supabase.from('group_members').select('*').eq('group_id', id);
      const memberIds = (groupMemberRows ?? []).map((row) => row.member_id);
      const { data: memberRows } = memberIds.length ? await supabase.from('members').select('*').in('id', memberIds) : { data: [] };
      const { data: challengeRows } = await supabase.from('challenges').select('*').eq('group_id', id);
      setGroup(groupData as Group | null);
      setMembers((memberRows as Member[] | null) ?? []);
      setChallenges((challengeRows as Challenge[] | null) ?? []);
      setSuggestions(JSON.parse(typeof window !== 'undefined' ? window.localStorage.getItem(`group-suggestions-${id}`) ?? '[]' : '[]'));
      setLoading(false);
    };

    void load();
  }, [id]);

  const handleAddSuggestion = () => {
    if (!input.trim()) return;
    const next = [...suggestions, input.trim()];
    setSuggestions(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`group-suggestions-${id}`, JSON.stringify(next));
    }
    setInput('');
  };

  const initials = useMemo(() => {
    return members.map((member) => (member.name ?? '').split(' ').map((token) => token[0]).join('').slice(0, 2).toUpperCase());
  }, [members]);

  if (loading) {
    return <div className="p-6 text-sm text-[#4B6B57]">Loading group...</div>;
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1A1A1A]">{group?.name}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="adult">{group?.group_type}</Badge>
              <Badge variant="pending">{members.length} members</Badge>
            </div>
          </div>
          <div className="text-sm text-[#4B6B57]">Code: {group?.group_code}</div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <Card>
          <h2 className="text-lg font-semibold text-[#1A1A1A]">Members</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {members.map((member, index) => (
              <div key={member.id} className="flex flex-col items-center rounded-2xl bg-[#F9FAFB] p-3 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1D6B4E] text-sm font-semibold text-white">{initials[index]}</div>
                <p className="mt-2 text-sm font-medium text-[#1A1A1A]">{member.name}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-[#1A1A1A]">What should we eat today?</h2>
          <div className="mt-3 flex gap-2">
            <Input label="Suggestion" value={input} onChange={(event) => setInput(event.target.value)} className="flex-1" />
            <Button type="button" onClick={handleAddSuggestion}>Add Suggestion</Button>
          </div>
          <div className="mt-4 space-y-2">
            {suggestions.map((suggestion) => (
              <div key={suggestion} className="rounded-xl border border-[#E7DCCB] bg-[#F9FAFB] p-3 text-sm text-[#4B6B57]">{suggestion}</div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-[#1A1A1A]">Active challenges</h2>
        <div className="mt-3 grid gap-2">
          {challenges.map((challenge) => (
            <div key={challenge.id} className="rounded-xl border border-[#E7DCCB] bg-[#F9FAFB] p-3 text-sm text-[#4B6B57]">{challenge.title}</div>
          ))}
        </div>
      </Card>
    </div>
  );
}
