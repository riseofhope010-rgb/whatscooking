'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Mail, Loader2 } from 'lucide-react';
import { getSupabaseBrowserClient } from '../../../lib/supabase/client';

export default function RegisterPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ firstName?: string; email?: string; password?: string; submit?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors: { firstName?: string; email?: string; password?: string } = {};
    if (!firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!email.includes('@')) nextErrors.email = 'Please enter a valid email';
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    setErrors({});

    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { first_name: firstName },
        },
      });

      if (error) {
        setErrors({ submit: error.message });
        return;
      }

      router.push('/auth/verify');
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Unable to register right now.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[28px] border border-[#E7DCCB] bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F3FBF7] text-[#1D6B4E]">
          <Mail className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">Create your account</h1>
        <p className="mt-2 text-sm text-[#6B7280]">Cook better together with your family.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">First name</label>
          <input
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className={`w-full rounded-lg border px-4 py-3 outline-none ${errors.firstName ? 'border-red-500' : 'border-[#D9D9D9]'}`}
            placeholder="Your name"
          />
          {errors.firstName ? <p className="mt-1 text-sm text-red-500">{errors.firstName}</p> : null}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">Email</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={`w-full rounded-lg border px-4 py-3 outline-none ${errors.email ? 'border-red-500' : 'border-[#D9D9D9]'}`}
            placeholder="you@example.com"
          />
          {errors.email ? <p className="mt-1 text-sm text-red-500">{errors.email}</p> : null}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">Password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`w-full rounded-lg border px-4 py-3 outline-none ${errors.password ? 'border-red-500' : 'border-[#D9D9D9]'}`}
            placeholder="At least 8 characters"
          />
          {errors.password ? <p className="mt-1 text-sm text-red-500">{errors.password}</p> : null}
        </div>

        {errors.submit ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errors.submit}</p> : null}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="flex w-full items-center justify-center rounded-full bg-[#1D6B4E] px-4 py-3 font-semibold text-white transition hover:bg-[#155a3e] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create account'}
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[#1D6B4E]">
          Log in
        </Link>
      </p>
    </div>
  );
}
