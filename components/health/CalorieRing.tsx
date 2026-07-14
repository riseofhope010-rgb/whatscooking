'use client';

import { Fraunces } from 'next/font/google';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  weight: ['400', '700'],
});

export function CalorieRing({
  consumed,
  goal,
  size = 180,
}: {
  consumed: number;
  goal: number;
  size?: number;
}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(consumed / goal, 1);
  const offset = circumference * (1 - progress);

  const color = consumed < goal * 0.8 ? '#1D6B4E' : consumed < goal ? '#E8970A' : '#DC2626';
  const remaining = Math.max(goal - consumed, 0);

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox="0 0 140 140" className="-rotate-90">
        <circle cx="70" cy="70" r={radius} stroke="#E5E7EB" strokeWidth="16" fill="none" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          stroke={color}
          strokeWidth="16"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="mt-[-104px] flex flex-col items-center">
        <p className={`text-3xl font-semibold text-[#1F2937] ${fraunces.className}`}>{Math.round(consumed)}</p>
        <p className="text-sm text-[#4B6B57]">cal</p>
      </div>
      <p className="mt-4 text-sm font-medium text-[#1D6B4E]">
        {remaining > 0 ? `${remaining} remaining` : 'Goal reached! 🎉'}
      </p>
    </div>
  );
}
