import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-full font-semibold transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-70';
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  }[size];

  const variantClasses = {
    primary: 'bg-[#1D6B4E] text-white hover:bg-[#155a3e]',
    secondary: 'border border-[#1D6B4E] bg-white text-[#1D6B4E] hover:bg-[#F3FBF7]',
    ghost: 'bg-transparent text-[#1D6B4E] hover:bg-[#F3FBF7]',
  }[variant];

  return (
    <button type={type} disabled={disabled || loading} className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`} {...props}>
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
