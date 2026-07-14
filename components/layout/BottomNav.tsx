'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Heart, Home, MessageCircle, UtensilsCrossed } from 'lucide-react';

const items = [
  { href: '/dashboard', icon: Home },
  { href: '/chat', icon: MessageCircle },
  { href: '/meals/today', icon: UtensilsCrossed },
  { href: '/health', icon: Heart },
  { href: '/notifications', icon: Bell },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7DCCB] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-around px-3 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link key={item.href} href={item.href} className={`rounded-full p-3 ${isActive ? 'bg-[#F3FBF7] text-[#1D6B4E]' : 'text-[#6B7280]'}`}>
              <Icon className="h-5 w-5" />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
