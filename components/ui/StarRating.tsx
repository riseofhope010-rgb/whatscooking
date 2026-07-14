'use client';

export function StarRating({
  value,
  onChange,
  readonly = false,
}: {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
}) {
  if (readonly) {
    const filledStars = Math.round(value / 2);
    return (
      <div className="flex items-center gap-1 text-lg text-[#F59E0B]">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index}>{index < filledStars ? '★' : '☆'}</span>
        ))}
        <span className="ml-2 text-sm text-[#4B6B57]">{value}/10</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        type="range"
        min={1}
        max={10}
        step={1}
        value={value}
        onChange={(event) => onChange?.(Number(event.target.value))}
        className="accent-[#1D6B4E]"
      />
      <div className="text-sm font-medium text-[#1D6B4E]">{value}/10 ⭐</div>
    </div>
  );
}
