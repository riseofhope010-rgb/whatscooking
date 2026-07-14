import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import type { Challenge } from '@/types';

interface ChallengeCardProps {
  challenge: Challenge;
  participantCount: number;
  myScore?: number;
  myStreak?: number;
  onView?: () => void;
}

const categoryMeta = {
  food: { emoji: '🍽️', label: 'Food' },
  health: { emoji: '🥗', label: 'Health' },
  fitness: { emoji: '💪', label: 'Fitness' },
  custom: { emoji: '✨', label: 'Custom' },
} as const;

export function ChallengeCard({ challenge, participantCount, myScore, myStreak, onView }: ChallengeCardProps) {
  const meta = categoryMeta[challenge.category] ?? categoryMeta.custom;
  const today = new Date();
  const endDate = new Date(challenge.end_date);
  const diffDays = Math.max(Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)), 0);

  return (
    <div className="rounded-2xl border border-[#E7DCCB] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-[#4B6B57]">
            <span>{meta.emoji}</span>
            <span>{meta.label}</span>
          </div>
          <h3 className="mt-1 text-lg font-semibold text-[#1A1A1A]">{challenge.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-[#6B7280]">{challenge.description}</p>
        </div>
        <Badge variant="adult" className="shrink-0">{challenge.duration_type}</Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[#4B6B57]">
        <span className="rounded-full bg-[#F3FBF7] px-2 py-1">{diffDays} days left</span>
        <span className="rounded-full bg-[#FFF9EE] px-2 py-1">{participantCount} participants</span>
      </div>

      {typeof myScore === 'number' ? (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F9FAFB] px-3 py-2 text-sm">
          <span className="font-medium text-[#1A1A1A]">My progress</span>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#1D6B4E] px-2 py-1 text-white">Score {myScore}</span>
            <span className="text-[#4B6B57]">🔥 {myStreak ?? 0} days</span>
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex items-center justify-between">
        <Button type="button" variant="secondary" onClick={onView}>
          View Challenge
        </Button>
        <Link href={`/challenges/${challenge.id}`} className="text-sm font-semibold text-[#1D6B4E]">
          Open details
        </Link>
      </div>
    </div>
  );
}
