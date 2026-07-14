'use client';

import { useMemo, useState } from 'react';
import { isRTL } from '@/lib/i18n/config';

export function useLanguage() {
  const [language, setLanguageState] = useState(() => {
    if (typeof window === 'undefined') {
      return 'en';
    }

    return window.localStorage.getItem('wc_language') ?? 'en';
  });

  const setLanguage = (nextLanguage: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('wc_language', nextLanguage);
    }

    setLanguageState(nextLanguage);
  };

  return useMemo(() => ({ language, isRTL, setLanguage }), [language]);
}
