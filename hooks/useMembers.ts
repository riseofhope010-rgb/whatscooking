'use client';

import { useEffect, useMemo, useState } from 'react';
import { useHouse } from './useHouse';
import type { Member } from '@/types';

export function useMembers() {
  const { house } = useHouse();
  const houseId = house?.id ?? '';
  const [members, setMembers] = useState<Member[]>([]);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const timer = window.setTimeout(() => {
      void (async () => {
        if (!houseId) {
          setMembers([]);
          setCurrentMember(null);
          setIsLoading(false);
          return;
        }

        setIsLoading(true);
        try {
          const response = await fetch('/api/members');
          if (!response.ok) {
            throw new Error('Unable to load members');
          }

          const payload = await response.json();
          if (isMounted) {
            setMembers(payload.members ?? []);
            setCurrentMember(payload.currentMember ?? null);
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      })();
    }, 0);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, [houseId]);

  return useMemo(
    () => ({
      members,
      currentMember,
      isAdmin: Boolean(currentMember && 'is_admin' in currentMember ? currentMember.is_admin : false),
      isLoading,
    }),
    [currentMember, isLoading, members],
  );
}
