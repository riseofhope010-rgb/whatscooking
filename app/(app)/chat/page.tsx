'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { ZaraChat } from '@/components/zara/ZaraChat';
import { useHouse } from '@/hooks/useHouse';
import { useZara } from '@/hooks/useZara';
import { toast } from 'react-hot-toast';

export default function ChatPage() {
  const searchParams = useSearchParams();
  const { house, currentMember } = useHouse();
  const { sendMessage } = useZara();
  const language = ((currentMember as { language?: string } | null)?.language ?? 'en') as string;
  const didInit = useRef(false);

  useEffect(() => {
    if (searchParams.get('onboarding') === 'true' && !didInit.current) {
      didInit.current = true;
      const timer = window.setTimeout(() => {
        void sendMessage('__INIT__');
      }, 500);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams, sendMessage]);

  useEffect(() => {
    const speechRecognition = (window as Window & typeof globalThis & { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown }).SpeechRecognition;
    const webkitSpeechRecognition = (window as Window & typeof globalThis & { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (!speechRecognition && !webkitSpeechRecognition) {
      toast('Voice not supported in this browser');
    }
  }, []);

  if (!house || !currentMember) {
    return <div className="p-6 text-[#4B6B57]">Loading your chat…</div>;
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="rounded-3xl border border-[#D9E4D9] bg-[#FFF9EE] p-4 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#1D6B4E]">{house.ai_name}</h1>
        <p className="text-sm text-[#4B6B57]">● Online</p>
      </div>
      <ZaraChat aiName={house.ai_name} houseId={house.id} memberId={currentMember.id} language={language} />
    </div>
  );
}
