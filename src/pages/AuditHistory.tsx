import { useMemo, useState } from 'react';
import { stages, type Stage } from '../data';
import type { PageProps } from './types';
import { Badge, EmptyNote, Icon, Search, SectionTitle, card } from '../components/ui';

// Demo-only FNV-1a hash to illustrate chaining. Not cryptographically secure.
function fnv(input: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) { h ^= input.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

export function AuditHistory({ demo }: PageProps) {
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<Stage | null>(null);
  const { audit, tested, replayed, approved } = demo;

  const done: Record<Stage, boolean> = { Detection: true, Investigation: true, 'Fix Testing': tested, Reconstruction: replayed, Approval: approved, Recovery: approved, Verification: approved };

  const chained = useMemo(() => {
    let prev = '00000000';
    const out = [...audit].reverse().map(e => { const hash = fnv(prev + e.time + e.title + e.detail); const row = { ...e, hash, prev }; prev = hash; return row; });
    return out.reverse();
  }, [audit]);

  const shown = chained.filter(a => (!stage || a.stage === stage) && `${a.title} ${a.detail} ${a.actor}`.toLowerCase().includes(query.toLowerCase()));
  const proof = shown[0];

  return (
    <>
      <section className={`${card} mb-6`}>
        <div className="mb-5 flex flex-wrap items-center gap-3 text-xs">
          <Badge tone="gray">Local demo log</Badge>
          <span className="font-mono text-[#7b8074]">DEMO HASH CHAIN · {audit.length} EVENTS</span>
          {stage && <button className="ml-auto text-xs font-semibold text-[#6842d9] underline" onClick={() => setStage(null)}>Clear stage filter</button>}
        </div>
        <ol className="flex gap-2 overflow-x-auto pb-1" aria-label="Recovery stages">
          {stages.map((s, i) => (
            <li key={s} className="flex min-w-[112px] flex-1 items-center gap-2">
              <button aria-pressed={stage === s} onClick={() => setStage(stage === s ? null : s)} className={`min-h-11 w-full rounded-lg border px-3 py-2 text-left transition focus-visible:ring-2 focus-visible:ring-[#7651c7] ${stage === s ? 'border-[#94466a] bg-[#f9e8f0]' : 'border-[#e6dde0] bg-[#fffdf8] hover:bg-[#f9f1f4]'}`}>
                <span className={`mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${done[s] ? 'bg-[#e0f5e9] text-[#246343]' : 'bg-[#eee9fc] text-[#63508d]'}`}>{done[s] ? <Icon name="check" size={12} /> : i + 1}</span>
                <span className="block text-xs font-semibold">{s}</span>
                <span className="block text-[11px] text-[#7b8074]">{done[s] ? 'Complete' : 'Pending'}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section className={`${card} min-w-0`}>
          <SectionTitle title="Every action leaves a trail" sub={`Incident INC-024 · Latest activity first${stage ? ` · ${stage}` : ''}`} />
          <Search value={query} set={setQuery} placeholder="Search audit events…" />
          <div className="mt-6">
            {shown.map(a => (
              <div key={`${a.time}${a.title}${a.hash}`} className="flex gap-4 border-b border-[#e6eadf] py-5 md:gap-6">
                <span className="pt-1 font-mono text-xs text-[#7e8772]">{a.time}</span>
                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eef2e7] text-[#6e815a]"><Icon name="check" size={16} /></div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">{a.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#737d66]">{a.detail}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><Badge tone="gray">{a.stage}</Badge><code className="font-mono text-[#8a8f80]">#{a.hash}</code></div>
                </div>
                <span className="hidden text-xs text-[#7a856c] md:block">{a.actor}</span>
              </div>
            ))}
            {!shown.length && <EmptyNote>No matching audit events.</EmptyNote>}
          </div>
        </section>

        <section className={`${card} h-fit`}>
          <SectionTitle title="Chain proof" sub="Each entry hashes the one before it, so edits are detectable." />
          {proof ? (
            <div className="space-y-4 text-sm">
              <div><div className="mb-1 text-xs text-[#7b8074]">Event</div><div className="font-medium">{proof.title}</div></div>
              <div><div className="mb-1 text-xs text-[#7b8074]">Event hash</div><code className="font-mono text-xs">{proof.hash}</code></div>
              <div><div className="mb-1 text-xs text-[#7b8074]">Previous hash</div><code className="font-mono text-xs">{proof.prev}</code></div>
              <div className="flex items-center gap-3 rounded-md bg-[#f3eefc] p-3 text-xs leading-5 text-[#63508d]"><Icon name="shield" size={20} className="shrink-0" />Demo illustration only. Entries live in this browser, not in an immutable server log.</div>
            </div>
          ) : <EmptyNote>No event selected.</EmptyNote>}
        </section>
      </div>
    </>
  );
}
