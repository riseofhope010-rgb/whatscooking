import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function Input({ label, error, helperText, className = '', ...props }: InputProps) {
  return (
    <div className="w-full">
      <label className="mb-1 block text-sm font-semibold text-[#1A1A1A]">{label}</label>
      <input
        className={`w-full rounded-lg border px-4 py-3 outline-none transition ${error ? 'border-red-500' : 'border-[#D9D9D9]'} ${className}`}
        {...props}
      />
      {error ? <p className="mt-1 text-sm text-red-500">{error}</p> : null}
      {!error && helperText ? <p className="mt-1 text-sm text-[#6B7280]">{helperText}</p> : null}
    </div>
  );
}
