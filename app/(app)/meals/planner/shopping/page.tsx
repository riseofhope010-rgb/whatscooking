'use client';

import { useEffect, useState } from 'react';
import { useHouse } from '@/hooks/useHouse';
import { Button } from '@/components/ui/Button';

interface ShoppingListItem {
  name: string;
  checked: boolean;
}

export default function PlannerShoppingPage() {
  const { house } = useHouse();
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!house?.id) return;
      setLoading(true);
      const response = await fetch(`/api/planner?houseId=${house.id}`);
      const payload = await response.json();
      const source = payload.plan?.shopping_list ?? {};
      const flattened = Object.values(source).flatMap((section: unknown) => Array.isArray(section) ? section : []);
      setItems(flattened.map((name: unknown) => ({ name: String(name), checked: false })));
      setLoading(false);
    };
    void load();
  }, [house?.id]);

  const toggleItem = (index: number) => {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, checked: !item.checked } : item));
  };

  const progress = items.length ? Math.round((items.filter((item) => item.checked).length / items.length) * 100) : 0;

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F2937]">Shopping list</h1>
          <p className="text-sm text-[#4B6B57]">Track ingredients for the approved plan</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => window.print()}>Print</Button>
          <Button type="button" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(items.map((item) => item.name).join(', '))}`, '_blank')}>Share</Button>
        </div>
      </div>

      <div className="rounded-3xl border border-[#D9E4D9] bg-[#FFF9EE] p-4 shadow-sm">
        <p className="text-sm text-[#4B6B57]">Progress: {progress}%</p>
        <div className="mt-2 h-2.5 w-full rounded-full bg-white">
          <div className="h-2.5 rounded-full bg-[#1D6B4E]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {loading ? <p className="text-sm text-[#4B6B57]">Loading shopping list...</p> : null}
      <div className="space-y-2">
        {items.map((item, index) => (
          <label key={`${item.name}-${index}`} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#D9E4D9] bg-white p-3 text-sm text-[#1F2937] shadow-sm">
            <input type="checkbox" checked={item.checked} onChange={() => toggleItem(index)} className="h-4 w-4 rounded border-[#D9E4D9]" />
            <span className={item.checked ? 'line-through text-[#4B6B57]' : ''}>{item.name}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
