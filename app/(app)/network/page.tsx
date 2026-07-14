'use client';

import { useEffect, useState } from 'react';
import { useHouse } from '@/hooks/useHouse';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { Toggle } from '@/components/ui/Toggle';
import type { House, Member } from '@/types';

interface ConnectionRecord {
  id: string;
  house_a: string;
  house_b: string;
  relationship: string;
  status: 'pending' | 'connected';
}

export default function NetworkPage() {
  const { house, currentMember, members } = useHouse();
  const [connections, setConnections] = useState<ConnectionRecord[]>([]);
  const [houses, setHouses] = useState<Record<string, House>>({});
  const [houseCode, setHouseCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [isPublic, setIsPublic] = useState(Boolean((currentMember as { is_public?: boolean } | null | undefined)?.is_public));

  const loadConnections = async () => {
    if (!house?.id) return;
    const supabase = getSupabaseBrowserClient();
    const { data: connectionRows } = await supabase.from('house_connections').select('*').or(`house_a.eq.${house.id},house_b.eq.${house.id}`);
    const houseIds = Array.from(new Set((connectionRows ?? []).flatMap((row) => [row.house_a, row.house_b]).filter((value) => value !== house.id)));
    const { data: houseRows } = houseIds.length ? await supabase.from('houses').select('*').in('id', houseIds) : { data: [] };
    const nextHouseMap = Object.fromEntries(((houseRows as House[] | null) ?? []).map((entry) => [entry.id, entry]));
    setConnections((connectionRows as ConnectionRecord[] | null) ?? []);
    setHouses(nextHouseMap);
    setLoading(false);
  };

  useEffect(() => {
    void loadConnections();
  }, [house?.id]);

  useEffect(() => {
    setIsPublic(Boolean((currentMember as { is_public?: boolean } | null | undefined)?.is_public));
  }, [currentMember]);

  const handleConnect = async () => {
    if (!house?.id || !houseCode.trim()) return;
    const response = await fetch('/api/network/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theirHouseCode: houseCode }),
    });
    if (response.ok) setHouseCode('');
  };

  const handleAccept = async (connectionId: string) => {
    await fetch('/api/network/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ connectionId }),
    });
    await loadConnections();
  };

  const handlePublicToggle = async (value: boolean) => {
    setIsPublic(value);
    await fetch('/api/members/visibility', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: value }),
    });
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1A1A1A]">Family network</h1>
        <p className="text-sm text-[#4B6B57]">Share goals and connect with nearby families</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1A1A1A]">My House</h2>
            <p className="mt-1 text-sm text-[#4B6B57]">{house?.name}</p>
            <p className="text-sm text-[#6B7280]">AI helper: {house?.ai_name}</p>
          </div>
          <div className="text-sm text-[#4B6B57]">Members: {members.length}</div>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1A1A1A]">Connect to Family</h2>
            <p className="text-sm text-[#4B6B57]">Enter a house code to request a connection</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input label="House code" value={houseCode} onChange={(event) => setHouseCode(event.target.value)} className="max-w-[180px]" />
            <Button type="button" onClick={() => void handleConnect()}>Send Request</Button>
          </div>
        </div>
      </Card>

      <Card>
        <Toggle checked={isPublic} onChange={handlePublicToggle} label="Share my food preferences with connected houses" description="Allow connected families to see your public profile" />
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[#1A1A1A]">Connected houses</h2>
        {loading ? <p className="text-sm text-[#4B6B57]">Loading connections...</p> : null}
        {connections.map((connection) => {
          const otherHouseId = connection.house_a === house?.id ? connection.house_b : connection.house_a;
          const otherHouse = houses[otherHouseId];
          const isIncoming = connection.house_b === house?.id;
          return (
            <Card key={connection.id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[#1A1A1A]">{otherHouse?.name ?? 'Connected house'}</h3>
                  <p className="mt-1 text-sm text-[#4B6B57]">{connection.relationship}</p>
                </div>
                <div className="flex items-center gap-2">
                  {connection.status === 'connected' ? <Badge variant="adult">Connected ✓</Badge> : null}
                  {connection.status === 'pending' && isIncoming ? (
                    <>
                      <Badge variant="pending">Wants to connect</Badge>
                      <Button type="button" variant="secondary" onClick={() => void handleAccept(connection.id)}>Approve</Button>
                      <Button type="button" variant="ghost" onClick={() => void handleAccept(connection.id)}>Decline</Button>
                    </>
                  ) : null}
                  {connection.status === 'pending' && !isIncoming ? <Badge variant="pending">Waiting for approval...</Badge> : null}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
