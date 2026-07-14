'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { NightReport, NightReportItem } from '@/types';
import toast from 'react-hot-toast';

interface Props {
  report: NightReport;
  aiName: string;
  onClose: () => void;
  onComplete: () => void;
}

export default function NightReportModal({ report, aiName, onClose, onComplete }: Props) {
  const [actions, setActions] = useState<Record<string, { action: 'approve' | 'reject' | 'edit'; editedValue?: string }>>({});

  const handleAction = (itemId: string, act: 'approve' | 'reject' | 'edit') => {
    setActions((prev) => ({ ...prev, [itemId]: { action: act, editedValue: prev[itemId]?.editedValue } }));
  };

  const handleEditChange = (itemId: string, value: string) => {
    setActions((prev) => ({ ...prev, [itemId]: { action: 'edit', editedValue: value } }));
  };

  const approveAll = () => {
    const next: Record<string, any> = {};
    report.detected_updates.forEach((it) => {
      next[it.id] = { action: 'approve' };
    });
    setActions(next);
  };

  const handleSubmit = async () => {
    const payload = {
      reportId: report.id,
      actions: Object.entries(actions).map(([id, data]) => ({ updateId: id, action: data.action, editedValue: data.editedValue })),
    };

    const resp = await fetch('/api/night-report/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (resp.ok) {
      toast.success('Report reviewed!');
      onComplete();
    } else {
      toast.error('Unable to submit review');
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`🌙 ${aiName}'s Night Report — ${report.report_date}`}>
      <div className="space-y-3">
        {report.detected_updates.map((item: NightReportItem) => (
          <div key={item.id} className="rounded-xl border border-[#E7DCCB] bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-[#1A1A1A]">{item.type}</div>
                <div className="mt-1 text-sm text-[#6B7280]">{item.description}</div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-2">
                  <Button type="button" onClick={() => handleAction(item.id, 'approve')}>✅ Approve</Button>
                  <Button type="button" variant="secondary" onClick={() => handleAction(item.id, 'edit')}>✏️ Edit</Button>
                  <Button type="button" variant="ghost" onClick={() => handleAction(item.id, 'reject')}>❌ Reject</Button>
                </div>
                {actions[item.id]?.action === 'edit' ? (
                  <div className="mt-2 flex w-full gap-2">
                    <Input label="Edit" value={actions[item.id]?.editedValue ?? item.description} onChange={(e) => handleEditChange(item.id, e.target.value)} />
                    <Button type="button" onClick={() => handleAction(item.id, 'approve')}>Save Edit</Button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ))}

        <div className="mt-4 flex items-center justify-between">
          <Button type="button" variant="secondary" onClick={approveAll}>Approve All</Button>
          <div className="flex gap-2">
            <Button type="button" onClick={() => { onClose(); }}>Close</Button>
            <Button type="button" onClick={handleSubmit}>Submit Review</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
