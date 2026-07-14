export const SUPPORTED_LOCALES = ['en','es','fr','de','ar','pt','hi','zh','ja','it'] as const;

export type Locale = typeof SUPPORTED_LOCALES[number];

export const DEFAULT_LOCALE = 'en';

export const RTL_LOCALES = ['ar'];

export function isRTL(locale: string): boolean {
  return RTL_LOCALES.includes(locale);
}
