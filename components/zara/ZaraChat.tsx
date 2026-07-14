'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Mic, Send } from 'lucide-react';
import { useZara } from '@/hooks/useZara';
import { ZaraMessage } from './ZaraMessage';
import { ZaraTyping } from './ZaraTyping';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useState } from 'react';
import { toast } from 'react-hot-toast';

export function ZaraChat({
  aiName,
  houseId,
  memberId,
  language,
}: {
  aiName: string;
  houseId: string;
  memberId: string;
  language: string;
}) {
  void houseId;
  void memberId;

  const [input, setInput] = useState('');
  const { messages, isLoading, error, sendMessage } = useZara();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const quickActions = useMemo(
    () => ['What to cook tonight?', 'Plan my week', 'How am I doing?', 'Start a challenge'],
    [],
  );

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }
    setInput('');
    await sendMessage(trimmed);
  };

  const handleVoice = () => {
    const speechRecognitionCtor = (window as Window & typeof globalThis & { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown }).SpeechRecognition;
    const speechRecognitionCtorFallback = (window as Window & typeof globalThis & { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown }).webkitSpeechRecognition;
    const SpeechRecognition = speechRecognitionCtor || speechRecognitionCtorFallback;

    if (!SpeechRecognition) {
      toast('Voice not supported in this browser');
      return;
    }

    const recognition = new (SpeechRecognition as new () => { lang: string; onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void })();
    recognition.lang = language;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ');
      setInput(transcript);
    };
    recognition.start();
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col rounded-3xl border border-[#D9E4D9] bg-[#FFF9EE] shadow-sm">
      <div className="flex items-center justify-between border-b border-[#D9E4D9] bg-[#FFF9EE] px-4 py-4">
        <div>
          <p className="text-lg font-semibold text-[#1D6B4E]">{aiName}</p>
          <p className="text-sm text-[#4B6B57]">● Online</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((message) => (
          <ZaraMessage
            key={message.id}
            role={message.role}
            content={message.content}
            timestamp={message.timestamp}
            aiName={aiName}
          />
        ))}
        {isLoading ? <ZaraTyping aiName={aiName} /> : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
      </div>

      <div className="border-t border-[#D9E4D9] bg-[#FFF9EE] px-4 py-3">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {quickActions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setInput(item)}
              className="rounded-full border border-[#D9E4D9] bg-white px-3 py-1.5 text-sm text-[#1D6B4E]"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Input
            label="Message"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask Zara anything..."
            className="flex-1"
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void handleSend();
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={handleVoice} className="rounded-full p-3">
            <Mic size={18} />
          </Button>
          <Button type="button" onClick={() => void handleSend()} className="rounded-full p-3">
            <Send size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
