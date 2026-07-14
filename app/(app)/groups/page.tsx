'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHouse } from '@/hooks/useHouse';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import type { Group, GroupMember, Member } from '@/types';

interface GroupWithMemberCount extends Group {
  memberCount: number;
}

export default function GroupsPage() {
  const router = useRouter();
  const { currentMember } = useHouse();
  const [groups, setGroups] = useState<GroupWithMemberCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [form, setForm] = useState({ name: '', groupType: 'friends' });

  const loadGroups = async () => {
    if (!currentMember?.id) return;
    const supabase = getSupabaseBrowserClient();
    const { data: memberships } = await supabase.from('group_members').select('group_id').eq('member_id', currentMember.id);
    const groupIds = (memberships ?? []).map((entry) => entry.group_id);
    if (!groupIds.length) {
      setGroups([]);
      setLoading(false);
      return;
    }
    const { data: groupsData } = await supabase.from('groups').select('*').in('id', groupIds);
    const { data: memberRows } = await supabase.from('group_members').select('*').in('group_id', groupIds);
    const counts = memberRows?.reduce<Record<string, number>>((acc, row) => {
      acc[row.group_id] = (acc[row.group_id] ?? 0) + 1;
      return acc;
    }, {}) ?? {};
    setGroups(((groupsData as Group[] | null) ?? []).map((group) => ({ ...group, memberCount: counts[group.id] ?? 0 })));
    setLoading(false);
  };

  useEffect(() => {
    void loadGroups();
  }, [currentMember?.id]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentMember?.id) return;
    const response = await fetch('/api/groups/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, groupType: form.groupType }),
    });
    if (response.ok) {
      setCreateModalOpen(false);
      setForm({ name: '', groupType: 'friends' });
      await loadGroups();
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    const response = await fetch('/api/groups/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupCode: joinCode }),
    });
    if (response.ok) {
      setJoinCode('');
      await loadGroups();
    }
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1A1A1A]">Groups</h1>
          <p className="text-sm text-[#4B6B57]">Create circles for friends, family, or coworkers</p>
        </div>
        <Button type="button" onClick={() => setCreateModalOpen(true)}>Create Group</Button>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <Input label="Join a Group" value={joinCode} onChange={(event) => setJoinCode(event.target.value)} className="max-w-xs" />
          <Button type="button" variant="secondary" onClick={() => void handleJoin()}>Join</Button>
        </div>
      </Card>

      {loading ? <p className="text-sm text-[#4B6B57]">Loading groups...</p> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {groups.map((group) => (
          <Card key={group.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-[#1A1A1A]">{group.name}</h2>
                <p className="mt-1 text-sm text-[#6B7280]">{group.group_type}</p>
              </div>
              <Badge variant="adult">{group.memberCount} members</Badge>
            </div>
            <div className="mt-4 flex items-center justify-end">
              <Button type="button" variant="secondary" onClick={() => router.push(`/groups/${group.id}`)}>Open</Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Create group">
        <form className="space-y-3" onSubmit={handleCreate}>
          <Input label="Group name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          <label className="block text-sm font-semibold text-[#1A1A1A]">
            Type
            <select value={form.groupType} onChange={(event) => setForm((current) => ({ ...current, groupType: event.target.value }))} className="mt-1 w-full rounded-lg border border-[#D9D9D9] px-3 py-3">
              <option value="friends">friends</option>
              <option value="office">office</option>
              <option value="college">college</option>
              <option value="custom">custom</option>
            </select>
          </label>
          <Button type="submit">Create</Button>
        </form>
      </Modal>
    </div>
  );
}
