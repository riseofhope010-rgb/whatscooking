'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NotificationBell from '@/components/layout/NotificationBell';
import {
  Bell,
  Building2,
  CalendarDays,
  Heart,
  Home,
  MessageCircle,
  Settings,
  Trophy,
  Users,
  UtensilsCrossed,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/chat', label: 'Message', icon: MessageCircle },
  { href: '/meals/today', label: 'Meals', icon: UtensilsCrossed },
  { href: '/meals/planner', label: 'Planner', icon: CalendarDays },
  { href: '/health', label: 'Health', icon: Heart },
  { href: '/challenges', label: 'Challenges', icon: Trophy },
  { href: '/groups', label: 'Groups', icon: Users },
  { href: '/network', label: 'Network', icon: Building2 },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-[240px] flex-col border-r border-[#E7DCCB] bg-white px-4 py-6">
      <div className="mb-6">
        <div className="font-[family-name:var(--font-fraunces)] text-2xl font-bold text-[#1D6B4E]">WhatsCooking</div>
        <div className="mt-1 text-sm text-[#6B7280]">Family house</div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? 'border-l-4 border-[#1D6B4E] bg-[#F3FBF7] text-[#1D6B4E]' : 'text-[#1A1A1A] hover:bg-[#F3FBF7] hover:text-[#1D6B4E]'}`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.href === '/notifications' ? <NotificationBell /> : item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="rounded-2xl border border-[#E7DCCB] bg-[#FAF8F3] p-3">
        <div className="font-semibold text-[#1A1A1A]">Admin Name</div>
        <div className="mt-1 text-xs text-[#6B7280]">House admin</div>
      </div>
    </aside>
  );
}
