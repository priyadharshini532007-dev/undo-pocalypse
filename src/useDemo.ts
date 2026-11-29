import { useCallback, useEffect, useRef, useState } from 'react';
import { HELD_COUNT, READY_COUNT, initialAudit, type AuditEntry, type Stage } from './data';

const STORAGE_KEY = 'undo-demo-state-v2';
const ACTOR = 'Alex Morgan · demo';

interface Persisted {
  audit: AuditEntry[];
  tested: boolean;
  fixApproved: boolean;
  replayed: boolean;
  approved: boolean;
}

const fresh = (): Persisted => ({ audit: initialAudit, tested: false, fixApproved: false, replayed: false, approved: false });

function load(): Persisted {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && Array.isArray(raw.audit) && typeof raw.tested === 'boolean') return { ...fresh(), ...raw };
  } catch { /* Storage unavailable or corrupt: start fresh. */ }
  return fresh();
}

const now = () => new Date().toLocaleTimeString('en-GB');

export function useDemo() {
  const [saved, setSaved] = useState<Persisted>(load);
  const [testing, setTesting] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [toast, setToast] = useState('');
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* Session state still works. */ }
  }, [saved]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const addLog = useCallback((stage: Stage, title: string, detail: string, patch: Partial<Persisted> = {}) => {
    const entry: AuditEntry = { time: now(), title, detail, actor: ACTOR, stage };
    setSaved(prev => ({ ...prev, ...patch, audit: [entry, ...prev.audit] }));
  }, []);

  const refreshSnapshot = () => {
    addLog('Detection', 'System snapshot refreshed', '1,000 transactions rechecked against the event journal');
    setToast('Snapshot refreshed. All 1,000 transactions checked.');
  };

  const runTests = () => {
    if (testing) return;
    setTesting(true);
    later(() => {
      setTesting(false);
      addLog('Fix Testing', 'Regression suite passed', '6 of 6 simulated regression checks passed in the sandbox', { tested: true });
      setToast('6 of 6 simulated regression tests passed.');
    }, 1400);
  };

  const approveFix = (note: string) => {
    addLog('Fix Testing', 'Fix approved for staging', `Idempotent, retry-safe consumer approved.${note ? ` ${note}` : ''}`, { fixApproved: true });
    setToast('Fix approved for staging in this local simulation.');
  };

  const runReplay = () => {
    if (replaying) return;
    setReplaying(true);
    later(() => {
      setReplaying(false);
      addLog('Reconstruction', 'Isolated replay completed', `40 events evaluated; ${READY_COUNT} safe reconstructions and ${HELD_COUNT} held records. Zero production writes.`, { replayed: true });
      setToast('Replay verified in the isolated copy.');
    }, 1900);
  };

  const approveRecovery = (note: string) => {
    const detail = `${READY_COUNT} registrations reconstructed · ${HELD_COUNT} held.${note ? ` ${note}` : ''}`;
    const base = Date.now();
    const stamp = (n: number) => new Date(base + n).toLocaleTimeString('en-GB');
    const entries: AuditEntry[] = [
      { time: stamp(2), title: 'Recovery verified', detail: 'Post-recovery consistency check passed in simulation', actor: 'Data validation', stage: 'Verification' },
      { time: stamp(1), title: 'Recovery simulated', detail: `${READY_COUNT} records written to the isolated copy. Production unchanged.`, actor: 'Recovery engine', stage: 'Recovery' },
      { time: stamp(0), title: 'Recovery approved', detail, actor: ACTOR, stage: 'Approval' },
    ];
    setSaved(prev => ({ ...prev, approved: true, audit: [...entries, ...prev.audit] }));
    setToast(`${READY_COUNT} records recovered in this local simulation. Production is unchanged.`);
  };

  const reset = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setTesting(false);
    setReplaying(false);
    setSaved(fresh());
    setToast('Demo reset to the start of the incident.');
  };

  return { ...saved, testing, replaying, toast, setToast, addLog, refreshSnapshot, runTests, approveFix, runReplay, approveRecovery, reset };
}

export type Demo = ReturnType<typeof useDemo>;
