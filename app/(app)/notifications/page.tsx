'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const load = async () => {
    const res = await fetch('/api/notifications');
    if (!res.ok) return;
    const data = await res.json();
    setNotifications(data.notifications || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const markRead = async (id: string) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    void load();
  };

  const markAll = async () => {
    await fetch('/api/notifications/read-all', { method: 'PATCH' });
    void load();
  };

  const visible = notifications.filter((n) => (filter === 'all' ? true : !n.is_read));

  const timeAgo = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const diff = Date.now() - d.getTime();
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return 'just now';
      if (mins < 60) return `${mins}m`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours}h`;
      const days = Math.floor(hours / 24);
      return `${days}d`;
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => setFilter('all')}>All</Button>
          <Button type="button" variant="ghost" onClick={() => setFilter('unread')}>Unread</Button>
          <Button type="button" onClick={markAll}>Mark all read</Button>
        </div>
      </div>

      <div className="space-y-2">
        {visible.map((n) => (
          <div key={n.id} className={`rounded-xl border p-3 ${n.is_read ? 'bg-white' : 'bg-[#F3FBF7]'}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{n.title}</div>
                <div className="mt-1 text-sm text-[#6B7280]">{n.message}</div>
                <div className="mt-2 text-xs text-[#9CA3AF]">{timeAgo(n.created_at)} ago</div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {!n.is_read ? <Button type="button" onClick={() => markRead(n.id)}>Mark read</Button> : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
