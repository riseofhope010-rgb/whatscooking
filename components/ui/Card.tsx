import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
  padding?: 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', header, footer, padding = 'md' }: CardProps) {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-8',
  }[padding];

  return (
    <div className={`rounded-xl border border-[#E7DCCB] bg-white shadow-sm ${paddingClasses} ${className}`}>
      {header ? <div className="mb-4 border-b border-[#F0E4CC] pb-4">{header}</div> : null}
      {children}
      {footer ? <div className="mt-4 border-t border-[#F0E4CC] pt-4">{footer}</div> : null}
    </div>
  );
}
