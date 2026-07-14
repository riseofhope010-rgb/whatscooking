'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

const languageOptions = [
  { code: 'en', flag: '🇺🇸', label: 'English' },
  { code: 'es', flag: '🇪🇸', label: 'Español' },
  { code: 'fr', flag: '🇫🇷', label: 'Français' },
  { code: 'de', flag: '🇩🇪', label: 'Deutsch' },
  { code: 'ar', flag: '🇸🇦', label: 'العربية' },
  { code: 'pt', flag: '🇧🇷', label: 'Português' },
  { code: 'hi', flag: '🇮🇳', label: 'हिन्दी' },
  { code: 'zh', flag: '🇨🇳', label: '中文' },
  { code: 'ja', flag: '🇯🇵', label: '日本語' },
  { code: 'it', flag: '🇮🇹', label: 'Italiano' },
];

const slides = [
  { emoji: '🏠', title: 'Create your family house', description: 'Set a home name and bring everyone together in one place.' },
  { emoji: '💬', title: 'Every member tells the AI what they love', description: 'Capture allergies, favorites, and family traditions.' },
  { emoji: '🍽️', title: 'AI suggests 3 meals — family votes', description: 'Choose the dishes everyone feels excited to try.' },
  { emoji: '📅', title: 'Plan your week, track health, beat challenges', description: 'Stay organized and celebrate everyday wins.' },
  { emoji: '🧠', title: 'Your AI learns your family every day', description: 'The experience becomes more personal over time.' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    if (typeof window === 'undefined') {
      return 'en';
    }

    return window.localStorage.getItem('wc_language') ?? 'en';
  });
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (step === 4) {
      router.push('/register');
    }
  }, [router, step]);

  const progress = useMemo(() => `${step} of 4`, [step]);

  const handleLanguageSelect = (code: string) => {
    setSelectedLanguage(code);
    window.localStorage.setItem('wc_language', code);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="w-full max-w-3xl rounded-[28px] border border-[#E7DCCB] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">Step 1</p>
              <h2 className="mt-2 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Choose your language</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {languageOptions.map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => handleLanguageSelect(option.code)}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-base transition ${selectedLanguage === option.code ? 'border-[#1D6B4E] bg-[#F3FBF7] text-[#1D6B4E]' : 'border-[#E7DCCB] bg-white text-[#1A1A1A]'}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-xl">{option.flag}</span>
                    <span>{option.label}</span>
                  </span>
                  {selectedLanguage === option.code ? <span className="text-sm font-semibold">✓</span> : null}
                </button>
              ))}
            </div>
            {selectedLanguage ? (
              <div className="mt-6 flex justify-end">
                <button type="button" onClick={() => setStep(2)} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#155a3e]">
                  Next →
                </button>
              </div>
            ) : null}
          </div>
        );
      case 2:
        return (
          <div className="w-full max-w-2xl rounded-[28px] border border-[#E7DCCB] bg-white p-8 text-center shadow-sm sm:p-10">
            <h2 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A] sm:text-4xl">
              You are about to give your family their own AI food planner.
            </h2>
            <p className="mt-4 text-lg text-[#6B7280]">Free. Private. Yours forever.</p>
            <button type="button" onClick={() => setStep(3)} className="mt-8 rounded-full bg-[#1D6B4E] px-6 py-3 text-base font-semibold text-white transition hover:bg-[#155a3e]">
              Sounds good — let&apos;s go →
            </button>
          </div>
        );
      case 3:
        return (
          <div className="w-full max-w-3xl rounded-[28px] border border-[#E7DCCB] bg-white p-6 shadow-sm sm:p-8">
            <div className="rounded-2xl border border-[#F0E4CC] bg-[#FAF8F3] p-6 text-center">
              <div className="text-4xl">{slides[activeSlide].emoji}</div>
              <h2 className="mt-4 font-[family-name:var(--font-fraunces)] text-2xl text-[#1A1A1A]">
                {slides[activeSlide].title}
              </h2>
              <p className="mt-3 text-[#6B7280]">{slides[activeSlide].description}</p>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <button type="button" disabled={activeSlide === 0} onClick={() => setActiveSlide((prev) => prev - 1)} className="rounded-full border border-[#1D6B4E] px-4 py-2 text-sm font-semibold text-[#1D6B4E] disabled:opacity-40">
                ← Prev
              </button>
              <div className="flex gap-2">
                {slides.map((slide, index) => (
                  <span key={slide.title} className={`h-2.5 w-2.5 rounded-full ${index === activeSlide ? 'bg-[#1D6B4E]' : 'bg-[#E7DCCB]'}`} />
                ))}
              </div>
              {activeSlide === slides.length - 1 ? (
                <button type="button" onClick={() => setStep(4)} className="rounded-full bg-[#1D6B4E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#155a3e]">
                  I&apos;m ready — create my house →
                </button>
              ) : (
                <button type="button" onClick={() => setActiveSlide((prev) => prev + 1)} className="rounded-full bg-[#1D6B4E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#155a3e]">
                  Next →
                </button>
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl">
        <div className="mb-6 flex items-center justify-between text-sm text-[#6B7280]">
          <span>Step {progress}</span>
          <div className="h-2 w-36 overflow-hidden rounded-full bg-[#E7DCCB]">
            <div className="h-full rounded-full bg-[#1D6B4E] transition-all" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
        </div>
        {renderStep()}
      </div>
    </section>
  );
}
