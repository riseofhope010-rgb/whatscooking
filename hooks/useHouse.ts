'use client';

import { useCallback, useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '../lib/supabase/client';

interface HouseRecord {
  id: string;
  name: string;
  ai_name: string;
}

interface MemberRecord {
  id: string;
  house_id: string;
  user_id: string | null;
  name: string;
  role: string;
}

export function useHouse() {
  const [house, setHouse] = useState<HouseRecord | null>(null);
  const [currentMember, setCurrentMember] = useState<MemberRecord | null>(null);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const supabase = getSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: memberData } = await supabase.from('members').select('*').eq('user_id', user?.id).maybeSingle();
      const { data: houseData } = await supabase.from('houses').select('*').eq('id', memberData?.house_id).maybeSingle();
      const { data: memberList } = await supabase.from('members').select('*').eq('house_id', memberData?.house_id).order('joined_at', { ascending: true });

      setHouse((houseData as HouseRecord | null) ?? null);
      setCurrentMember((memberData as MemberRecord | null) ?? null);
      setMembers((memberList as MemberRecord[] | null) ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load house data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const run = async () => {
      await fetchData();
    };

    void run();

    const handleFocus = () => {
      void fetchData();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchData]);

  return {
    house,
    currentMember,
    members,
    isAdmin: currentMember?.role === 'admin' || currentMember?.role === 'co-admin',
    isLoading,
    error,
    refetch: fetchData,
  };
}
