'use client';

export function ZaraTyping({ aiName }: { aiName: string }) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[75%]">
        <div className="mb-1 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D6B4E] text-sm font-semibold text-white">
            {aiName.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium text-[#4B6B57]">{aiName}</span>
        </div>
        <div className="rounded-2xl rounded-tl-sm border border-[#D9E4D9] bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-2.5 w-2.5 rounded-full bg-[#1D6B4E] animate-bounce"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
