import { useEffect, useRef, useState } from 'react';
import { HELD_COUNT, READY_COUNT } from '../data';
import { Badge, Icon, button, primary } from './ui';

export type ApprovalKind = 'fix' | 'recovery';

export function ApprovalModal({ kind, onConfirm, onClose }: { kind: ApprovalKind; onConfirm: (note: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLElement>('button')?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const els = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), textarea, input') ?? []);
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', handler);
    return () => { document.removeEventListener('keydown', handler); previous?.focus(); };
  }, [onClose]);

  const isFix = kind === 'fix';
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#2a1f3d]/60 p-5" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="approval-title" className="w-full max-w-lg rounded-xl bg-[#fffaf0] p-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <Badge tone="orange">Human approval required</Badge>
          <button aria-label="Close approval dialog" className={button} onClick={onClose}><Icon name="close" /></button>
        </div>
        <h2 id="approval-title" className="mt-5 text-2xl font-semibold tracking-tight text-[#37284f]">
          {isFix ? 'Approve the proposed fix?' : `Recover ${READY_COUNT} registrations?`}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[#645b70]">
          {isFix
            ? 'The retry-safe, idempotent consumer will be marked approved for staging. No production code is changed in this demo.'
            : `Only records with matching payment evidence will be reconstructed. The ${HELD_COUNT} held records remain unchanged. Duplicate protection is enabled.`}
        </p>
        <dl className="my-5 grid grid-cols-3 gap-3 rounded-md border border-[#dcd2ec] bg-[#f3eefc] p-4 text-sm">
          <div><dt className="text-xs text-[#6c5e78]">Scope</dt><dd className="mt-1 font-medium">{isFix ? '1 service' : `${READY_COUNT} records`}</dd></div>
          <div><dt className="text-xs text-[#6c5e78]">Risk</dt><dd className="mt-1"><Badge>Low</Badge></dd></div>
          <div><dt className="text-xs text-[#6c5e78]">Rollback</dt><dd className="mt-1 font-medium">Available</dd></div>
        </dl>
        <p className="mb-4 rounded-md border border-[#dcd2ec] bg-[#eef3e6] p-3 text-sm leading-6 text-[#4f5d43]">
          This is a local simulation. Approval is saved in this browser only. No production data will be modified.
        </p>
        <label className="mb-2 block text-sm font-medium" htmlFor="approval-note">Approval note <span className="font-normal text-[#7c856e]">(optional)</span></label>
        <textarea id="approval-note" className="min-h-24 w-full rounded-md border border-[#d5cce6] bg-white p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7651c7]" value={note} onChange={e => setNote(e.target.value)} placeholder="Add context to the audit trail…" />
        <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#6842d9]" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
          <span>I have reviewed the evidence and understand the impact.</span>
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <button className={button} onClick={onClose}>Cancel</button>
          <button className={primary} disabled={!confirmed} onClick={() => { onConfirm(note.trim()); onClose(); }}>
            Approve simulation <Icon name="check" />
          </button>
        </div>
      </div>
    </div>
  );
}
