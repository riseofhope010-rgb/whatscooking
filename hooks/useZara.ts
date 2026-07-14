'use client';

import { useCallback, useMemo, useState } from 'react';
import { useHouse } from './useHouse';

export type ZaraMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

export function useZara() {
  const { house, currentMember } = useHouse();
  const houseId = house?.id ?? '';
  const memberId = currentMember?.id ?? '';
  const language = ((currentMember as { language?: string } | null)?.language ?? 'en') as string;
  const [messages, setMessages] = useState<ZaraMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) {
        return;
      }

      const optimisticMessage: ZaraMessage = {
        id: Date.now().toString(),
        role: 'user',
        content,
        timestamp: new Date(),
      };

      setMessages((current) => [...current, optimisticMessage]);
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: messages.map((message) => ({ role: message.role, content: message.content })),
            houseId,
            memberId,
            language,
          }),
        });

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.error ?? 'Unable to contact Zara');
        }

        const reply = payload.reply ?? 'I am here to help.';
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(reply);
          utterance.lang = language;
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utterance);
        }

        setMessages((current) => [
          ...current,
          {
            id: `${Date.now()}-assistant`,
            role: 'assistant',
            content: reply,
            timestamp: new Date(),
          },
        ]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to send message');
      } finally {
        setIsLoading(false);
      }
    },
    [houseId, language, memberId, messages],
  );

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return useMemo(
    () => ({ messages, isLoading, error, sendMessage, clearChat }),
    [clearChat, error, isLoading, messages, sendMessage],
  );
}
