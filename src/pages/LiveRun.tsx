import { useState } from 'react';

interface Run {
  run_id: string;
  status: string;
  missing?: number;
  root_cause?: { root_cause: string; source: string };
  patch?: { code: string; source: string };
  validation?: { passed: boolean; reason: string | null; tests: Record<string, boolean> };
  plan?: { insert: { payment_id: string }[]; hold: { payment_id: string; reason: string }[] };
  plan_hash?: string;
  inserted?: number;
}

interface Audit {
  valid: boolean;
  entries: { seq: number; actor: string; action: string; hash: string }[];
}

const box = 'rounded-2xl border border-[#b8a6ca] bg-[#fffaf0] p-5';
const btn = 'min-h-11 rounded-lg bg-[#39264f] px-4 text-sm font-semibold text-white disabled:opacity-40';

export function LiveRun() {
  const [token, setToken] = useState(''); // kept in memory only, never stored
  const [run, setRun] = useState<Run | null>(null);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function call<T>(path: string, body?: unknown, method = 'POST'): Promise<T> {
    const res = await fetch(`/api${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 200)}`);
    return res.json() as Promise<T>;
  }

  async function act(work: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await work();
      setAudit(await call<Audit>('/audit', undefined, 'GET'));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'request failed');
    } finally {
      setBusy(false);
    }
  }

  const start = () => act(async () => setRun(await call<Run>('/incidents')));
  const reset = () => act(async () => { await call('/demo/reset'); setRun(null); });
  const approve = () => act(async () =>
    setRun(await call<Run>(`/incidents/${run!.run_id}/approve`, { plan_hash: run!.plan_hash })));

  return (
    <div className="grid gap-5">
      <div className={`${box} flex flex-wrap items-end gap-3`}>
        <label className="grid flex-1 gap-1 text-sm">
          Operator token
          <input type="password" value={token} onChange={e => setToken(e.target.value)} autoComplete="off" className="min-h-11 rounded-lg border border-[#b8a6ca] bg-white px-3" />
        </label>
        <button className={btn} disabled={busy || !token} onClick={start}>{busy ? 'Working…' : 'Run incident'}</button>
        <button className={btn} disabled={busy || !token} onClick={reset}>Re-inject bug</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-[#f6d4bf] p-3 text-sm">{error}</p>}
      {run && (
        <div className={`${box} grid gap-3 text-sm`}>
          <p>Status: <strong>{run.status}</strong> · Missing registrations found: {run.missing}</p>
          {run.root_cause && <p>Root cause ({run.root_cause.source}): {run.root_cause.root_cause}</p>}
          {run.patch && <pre className="overflow-x-auto rounded-lg bg-[#2d2638] p-3 text-[#f4f0fb]">{run.patch.code}</pre>}
          {run.validation && (
            <ul>
              {Object.entries(run.validation.tests).map(([name, ok]) => <li key={name}>{ok ? '✓' : '✗'} {name.split('_').join(' ')}</li>)}
              {run.validation.reason && <li>✗ {run.validation.reason}</li>}
            </ul>
          )}
          {run.plan && (
            <>
              <p>Plan: restore {run.plan.insert.length}, hold {run.plan.hold.length}</p>
              <ul>{run.plan.hold.map(h => <li key={h.payment_id}>Held {h.payment_id}: {h.reason}</li>)}</ul>
              <p className="break-all font-mono text-xs">{run.plan_hash}</p>
            </>
          )}
          {run.status === 'awaiting_approval' && <button className={`${btn} justify-self-start`} disabled={busy} onClick={approve}>Approve exactly this plan</button>}
          {run.status === 'recovered' && <p>Restored {run.inserted} registrations.</p>}
        </div>
      )}
      {audit && (
        <div className={`${box} text-sm`}>
          <p className="mb-2">Ledger chain: <strong>{audit.valid ? 'intact' : 'BROKEN'}</strong> · {audit.entries.length} entries</p>
          <ol className="max-h-72 overflow-y-auto font-mono text-xs">
            {audit.entries.map(e => <li key={e.seq}>{e.seq}. {e.actor} · {e.action} · {e.hash.slice(0, 12)}</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
