'use client';

export function ZaraMessage({
  role,
  content,
  timestamp,
  aiName,
}: {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  aiName: string;
}) {
  const isUser = role === 'user';
  const timeLabel = timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] ${isUser ? 'text-right' : 'text-left'}`}>
        {!isUser ? (
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D6B4E] text-sm font-semibold text-white">
              {aiName.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-[#4B6B57]">{aiName}</span>
          </div>
        ) : null}
        <div
          className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
            isUser
              ? 'rounded-tr-sm bg-[#1D6B4E] text-white'
              : 'rounded-tl-sm border border-[#D9E4D9] bg-white text-[#1F2937]'
          }`}
        >
          {content}
        </div>
        <p className="mt-1 text-xs text-gray-400">{timeLabel}</p>
      </div>
    </div>
  );
}
