'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

const suggestionChips = ['Zara', 'Maya', 'Chef', 'Cookie', 'Sage'];
const languageOptions = ['English', 'Español', 'Français', 'Deutsch', 'العربية', 'Português', 'हिन्दी', '中文', '日本語', 'Italiano'];

export default function HouseSetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [houseName, setHouseName] = useState('');
  const [aiName, setAiName] = useState('Zara');
  const [adminName, setAdminName] = useState('');
  const [relationship, setRelationship] = useState('Parent');
  const [language, setLanguage] = useState('English');
  const [age, setAge] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const previewText = useMemo(() => `Hi! I'm ${aiName || 'Zara'}. I'm going to take care of your family's meals. 🍽️`, [aiName]);

  const handleNext = () => {
    if (step === 1 && !houseName.trim()) {
      setError('House name is required.');
      return;
    }
    setError('');
    setStep((value) => value + 1);
  };

  const handleSubmit = async () => {
    if (!adminName.trim()) {
      setError('Your name is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/house/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          houseName,
          aiName,
          adminName,
          relationship,
          language,
          age: age ? Number(age) : null,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Unable to create your house.');
      }

      router.push(`/setup/invite?code=${payload.houseCode}&ai=${encodeURIComponent(payload.aiName)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create your house.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between text-sm text-[#6B7280]">
          <span>Step {step} of 3</span>
          <div className="h-2 w-32 overflow-hidden rounded-full bg-[#F3FBF7]">
            <div className="h-full rounded-full bg-[#1D6B4E] transition-all" style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        </div>

        {step === 1 ? (
          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">What should we call your house?</h1>
            <input
              value={houseName}
              onChange={(event) => setHouseName(event.target.value)}
              className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none"
              placeholder="The Johnson Family"
            />
            {error ? <p className="text-sm text-red-500">{error}</p> : null}
            <button type="button" onClick={handleNext} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white">
              Next
            </button>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Name your AI helper</h1>
            <div className="flex flex-wrap gap-2">
              {suggestionChips.map((chip) => (
                <button key={chip} type="button" onClick={() => setAiName(chip)} className="rounded-full border border-[#1D6B4E] px-3 py-1.5 text-sm font-medium text-[#1D6B4E]">
                  {chip}
                </button>
              ))}
            </div>
            <input
              value={aiName}
              onChange={(event) => setAiName(event.target.value)}
              className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none"
              placeholder="Zara"
            />
            <div className="rounded-2xl border border-[#DDF3E7] bg-[#F3FBF7] p-4 text-sm text-[#1D6B4E]">{previewText}</div>
            {error ? <p className="text-sm text-red-500">{error}</p> : null}
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className="rounded-full border border-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-[#1D6B4E]">
                Back
              </button>
              <button type="button" onClick={handleNext} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white">
                Next
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Create your admin profile</h1>
            <input value={adminName} onChange={(event) => setAdminName(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" placeholder="Your name" />
            <select value={relationship} onChange={(event) => setRelationship(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none">
              <option value="Husband">Husband</option>
              <option value="Wife">Wife</option>
              <option value="Parent">Parent</option>
              <option value="Single">Single</option>
              <option value="Other">Other</option>
            </select>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none">
              {languageOptions.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <input type="number" value={age} onChange={(event) => setAge(event.target.value)} className="w-full rounded-xl border border-[#D9D9D9] px-4 py-3 outline-none" placeholder="Age (optional)" />
            {error ? <p className="text-sm text-red-500">{error}</p> : null}
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)} className="rounded-full border border-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-[#1D6B4E]">
                Back
              </button>
              <button type="button" onClick={handleSubmit} disabled={loading} className="rounded-full bg-[#1D6B4E] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-70">
                {loading ? 'Creating...' : 'Create house'}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
