'use client';

export function WaterTracker({
  glasses,
  goalGlasses = 8,
  onGlassClick,
}: {
  glasses: number;
  goalGlasses?: number;
  onGlassClick: (index: number) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: goalGlasses }, (_, index) => {
          const filled = index < glasses;
          return (
            <button
              key={index}
              type="button"
              onClick={() => onGlassClick(index + 1)}
              className={`rounded-2xl border px-3 py-2 text-xl ${filled ? 'border-[#1D6B4E] bg-[#E8F5EE] text-[#1D6B4E]' : 'border-[#D9E4D9] bg-white text-gray-400'}`}
            >
              🥛
            </button>
          );
        })}
      </div>
      <p className="text-sm text-[#4B6B57]">{glasses * 250}ml / {goalGlasses * 250}ml</p>
    </div>
  );
}
