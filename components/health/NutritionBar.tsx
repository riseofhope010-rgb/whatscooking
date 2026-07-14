'use client';

export function NutritionBar({
  label,
  current,
  goal,
  unit,
  color,
}: {
  label: string;
  current: number;
  goal: number;
  unit: 'g' | 'mg';
  color?: string;
}) {
  const width = Math.min((current / goal) * 100, 100);
  const fillColor = color ?? (width >= 70 ? '#16A34A' : width >= 40 ? '#E8970A' : '#DC2626');

  return (
    <div className="rounded-2xl border border-[#D9E4D9] bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-sm text-[#4B6B57]">
        <span className="font-medium text-[#1F2937]">{label}</span>
        <span>{current}{unit} / {goal}{unit}</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-[#E5E7EB]">
        <div className="h-2.5 rounded-full transition-all duration-500" style={{ width: `${width}%`, backgroundColor: fillColor }} />
      </div>
    </div>
  );
}
