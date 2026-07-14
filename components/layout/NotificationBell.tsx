'use client';

import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import Link from 'next/link';

export default function NotificationBell() {
  const [count, setCount] = useState(0);

  const fetchCount = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (!res.ok) return;
      const data = await res.json();
      const unread = (data.notifications || []).filter((n: any) => !n.is_read).length;
      setCount(unread);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    fetchCount();
    const t = setInterval(fetchCount, 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <Link href="/notifications" className="relative inline-flex items-center">
      <Bell className="h-5 w-5" />
      {count > 0 ? <span className="absolute -top-1 -right-2 inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">{count}</span> : null}
    </Link>
  );
}
