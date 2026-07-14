'use client';

import { useState } from 'react';

interface LeaderboardEntry {
  rank: number;
  memberName: string;
  score: number;
  streak: number;
  completedDays: number;
}

interface LeaderboardProps {
  participants: LeaderboardEntry[];
}

const rankEmojis = ['🥇', '🥈', '🥉'];

export function Leaderboard({ participants }: LeaderboardProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleParticipants = expanded ? participants : participants.slice(0, 10);

  return (
    <div className="rounded-2xl border border-[#E7DCCB] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[#1A1A1A]">Leaderboard</h3>
        <span className="text-sm text-[#4B6B57]">Top {visibleParticipants.length}</span>
      </div>

      <div className="mt-4 space-y-2">
        {visibleParticipants.map((participant) => {
          const rankLabel = participant.rank <= 3 ? rankEmojis[participant.rank - 1] : participant.rank;
          const isTop = participant.rank === 1;

          return (
            <div key={`${participant.memberName}-${participant.rank}`} className={`rounded-xl border p-3 ${isTop ? 'border-yellow-200 bg-yellow-50' : 'border-[#E7DCCB] bg-[#F9FAFB]'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{rankLabel}</span>
                  <div>
                    <p className="text-sm font-semibold text-[#1A1A1A]">{participant.memberName}</p>
                    <p className="text-xs text-[#6B7280]">{participant.completedDays} days checked in</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-[#1D6B4E] px-2 py-1 text-xs font-semibold text-white">{participant.score}</span>
                  <p className="mt-1 text-xs text-[#4B6B57]">🔥 {participant.streak} days</p>
                </div>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[#E5E7EB]">
                <div className="h-2 rounded-full bg-[#1D6B4E]" style={{ width: `${Math.min(participant.score * 10, 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {participants.length > 10 ? (
        <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-3 text-sm font-semibold text-[#1D6B4E]">
          {expanded ? 'Show fewer' : `Show all ${participants.length} participants`}
        </button>
      ) : null}
    </div>
  );
}
