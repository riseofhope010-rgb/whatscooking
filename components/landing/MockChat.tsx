'use client';

export default function MockChat() {
  const messages = [
    { who: 'Zara', text: "I see Lina loves spicy food. Would you like a family-friendly spicy pasta tonight?" },
    { who: 'Parent', text: "Yes — but keep it kid-friendly. No nuts." },
    { who: 'Zara', text: "Great! I'll suggest 'Creamy Arrabiata Pasta' for dinner." },
  ];

  return (
    <div className="mx-auto max-w-2xl rounded-xl border p-4">
      {messages.map((m, i) => (
        <div key={i} className={`mb-3 flex ${m.who === 'Zara' ? 'justify-start' : 'justify-end'}`}>
          <div className={`max-w-[80%] rounded-lg p-3 ${m.who === 'Zara' ? 'bg-[#F3FBF7] text-[#1D6B4E]' : 'bg-[#F7F7F7] text-[#1A1A1A]'}`}>
            <div className="text-sm font-semibold">{m.who}</div>
            <div className="mt-1 text-sm">{m.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
