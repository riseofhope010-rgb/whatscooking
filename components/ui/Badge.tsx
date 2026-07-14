import type { ReactNode } from 'react';

interface BadgeProps {
  variant: 'admin' | 'co-admin' | 'adult' | 'child' | 'guest' | 'pending';
  className?: string;
  children?: ReactNode;
}

export default function Badge({ variant, className = '', children }: BadgeProps) {
  const styles = {
    admin: 'bg-yellow-100 text-yellow-800',
    'co-admin': 'bg-amber-100 text-amber-800',
    adult: 'bg-blue-100 text-blue-800',
    child: 'bg-green-100 text-green-800',
    guest: 'bg-gray-100 text-gray-600',
    pending: 'bg-orange-100 text-orange-700',
  }[variant];

  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] ${styles} ${className}`}>{children}</span>;
}
