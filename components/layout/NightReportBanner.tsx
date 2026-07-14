'use client';

import { Button } from '@/components/ui/Button';
import { X } from 'lucide-react';

interface Props {
  reportId: string;
  aiName: string;
  itemCount: number;
  onDismiss: () => void;
  onReview: () => void;
}

export default function NightReportBanner({ reportId, aiName, itemCount, onDismiss, onReview }: Props) {
  return (
    <div className="rounded-[20px] border border-[#E7DCCB] bg-[#1D6B4E] p-4 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-2xl">🌙</div>
          <div>
            <div className="font-semibold">{aiName}'s night report is ready — {itemCount} update{itemCount === 1 ? '' : 's'} to review</div>
            <div className="text-sm opacity-90">Review detected updates and approve or edit as needed</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onReview} className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-[#1D6B4E]">Review Now</button>
          <button type="button" onClick={onDismiss} className="rounded-full p-2 text-white opacity-90"><X className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}
