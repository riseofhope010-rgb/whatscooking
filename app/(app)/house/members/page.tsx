'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getSupabaseBrowserClient } from '../../../../lib/supabase/client';
import Modal from '../../../../components/ui/Modal';

interface MemberRecord {
  id: string;
  name: string;
  relationship: string;
  role: string;
  language: string;
  age: number | null;
  house_id: string;
}

export default function HouseMembersPage() {
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [currentMember, setCurrentMember] = useState<MemberRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Parent');
  const [age, setAge] = useState('');
  const [isChild, setIsChild] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: currentData } = await supabase.from('members').select('*').eq('user_id', user?.id).maybeSingle();
      const { data: memberData } = await supabase.from('members').select('*').eq('house_id', currentData?.house_id).order('joined_at', { ascending: true });
      setCurrentMember(currentData as MemberRecord | null);
      setMembers((memberData as MemberRecord[]) ?? []);
    };

    void load();
  }, []);

  const handleAddMember = async () => {
    if (!currentMember) return;
    const response = await fetch('/api/members/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ houseId: currentMember.house_id, name, relationship, age: age ? Number(age) : null, isChild, healthConditions: [], allergies: [], religiousRules: null }),
    });
    const payload = await response.json();
    if (response.ok) {
      setMessage('Member added.');
      setIsModalOpen(false);
      setName('');
      setRelationship('Parent');
      setAge('');
      setIsChild(false);
    } else {
      setMessage(payload.error || 'Unable to add member.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">House</div>
          <h1 className="mt-2 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Family members</h1>
        </div>
        {currentMember?.role === 'admin' || currentMember?.role === 'co-admin' ? (
          <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-full bg-[#1D6B4E] px-4 py-2 text-sm font-semibold text-white">
            <span className="flex items-center gap-2"><Plus className="h-4 w-4" /> Add Member</span>
          </button>
        ) : null}
      </div>

      {message ? <div className="rounded-xl bg-[#F3FBF7] p-3 text-sm text-[#1D6B4E]">{message}</div> : null}

      <div className="grid gap-4">
        {members.map((member) => (
          <div key={member.id} className="flex flex-col gap-4 rounded-[24px] border border-[#E7DCCB] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3FBF7] text-sm font-semibold text-[#1D6B4E]">
                {member.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-[#1A1A1A]">{member.name}</div>
                <div className="text-sm text-[#6B7280]">{member.relationship} • {member.language}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F3FBF7] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#1D6B4E]">{member.role}</span>
              {member.age ? <span className="text-sm text-[#6B7280]">Age {member.age}</span> : null}
              {currentMember?.role === 'admin' || currentMember?.role === 'co-admin' ? (
                <>
                  <button type="button" className="rounded-full border border-[#1D6B4E] px-3 py-1.5 text-sm font-semibold text-[#1D6B4E]">Approve</button>
                  <button type="button" className="rounded-full border border-red-300 px-3 py-1.5 text-sm font-semibold text-red-500"><Trash2 className="mr-1 inline h-4 w-4" />Remove</button>
                  <button type="button" className="rounded-full border border-[#E8970A] px-3 py-1.5 text-sm font-semibold text-[#E8970A]">Promote</button>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add member" footer={undefined}>
        <div className="space-y-4">
          <input value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" placeholder="Name" />
          <input value={relationship} onChange={(event) => setRelationship(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" placeholder="Relationship" />
          <input type="number" value={age} onChange={(event) => setAge(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" placeholder="Age" />
          <label className="flex items-center gap-2 text-sm text-[#1A1A1A]">
            <input type="checkbox" checked={isChild} onChange={() => setIsChild((value) => !value)} />
            Child member
          </label>
          <button type="button" onClick={handleAddMember} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white">
            Save member
          </button>
        </div>
      </Modal>
    </div>
  );
}
