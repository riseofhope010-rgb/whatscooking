export function generateHouseCode(houseName: string): string {
  const firstWord = houseName.trim().split(/\s+/)[0] ?? 'HOME';
  const prefix = firstWord.slice(0, 4).toUpperCase();
  const paddedPrefix = prefix.padEnd(4, 'X');
  const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();

  return `${paddedPrefix}-${randomDigits}`;
}
