import { useState } from 'react';
import { HELD_COUNT, READY_COUNT, records } from '../data';
import type { PageProps } from './types';
import { Badge, EmptyNote, Icon, Search, SectionTitle, button, card, primary } from '../components/ui';
import type { Tone } from '../components/ui';

const tiles: [string, number, Tone][] = [['READY', READY_COUNT, 'green'], ['HELD', HELD_COUNT, 'orange'], ['CORRECTION', 0, 'gray'], ['BLOCKED', 0, 'gray']];

export function RecoveryPlanner({ demo, go, openApproval }: PageProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState<string | null>(null);
  const { approved, tested, fixApproved, replayed } = demo;

  const visible = records.filter(r =>
    (filter === 'All' || (filter === 'HELD' ? r.held : filter === 'READY' ? !r.held : false)) &&
    `${r.id} ${r.payment} ${r.email}`.toLowerCase().includes(query.toLowerCase()));

  const preflight: [string, boolean, string, () => void][] = [
    ['Fix tested and approved', tested && fixApproved, 'Fix Verification', () => go('Fix Verification')],
    ['Isolated replay validated', replayed, 'Data Reconstruction', () => go('Data Reconstruction')],
    [`${READY_COUNT} records evidence-matched`, true, '', () => {}],
    [`${HELD_COUNT} ambiguous records excluded`, true, '', () => {}],
  ];
  const canApprove = tested && fixApproved && replayed && !approved;

  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([label, value, tone]) => (
          <button aria-pressed={filter === label} key={label} onClick={() => setFilter(filter === label ? 'All' : label)} className={`rounded-lg border bg-white p-5 text-left focus-visible:ring-2 focus-visible:ring-[#7651c7] ${filter === label ? 'border-[#6842d9] shadow-[3px_4px_0_#d6c9ec]' : 'border-[#dce1d3]'}`}>
            <Badge tone={tone}>{label}</Badge>
            <div className="mt-3 text-3xl font-medium">{label === 'READY' && approved ? 0 : value}</div>
            {label === 'READY' && approved && <div className="mt-1 text-xs text-[#537048]">{READY_COUNT} recovered</div>}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section className={`${card} min-w-0`}>
          <SectionTitle
            title={approved ? 'Recovery completed · local simulation' : 'A deliberate, evidence-backed recovery'}
            sub={`${READY_COUNT} low-risk records eligible. ${HELD_COUNT} ambiguous records excluded from recovery.`}
          />
          <div className="mb-5 flex flex-wrap gap-3">
            <Search value={query} set={setQuery} placeholder="Search payment or record ID…" />
            <button className={button} onClick={() => { setFilter('All'); setQuery(''); }}>Show all {records.length}</button>
          </div>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0">
                <tr>{['Record / payment', 'Actual → expected', 'Risk', 'Status', 'Evidence'].map(t => <th key={t} className="whitespace-nowrap px-3 py-3 text-xs font-medium">{t}</th>)}</tr>
              </thead>
              <tbody>
                {visible.map(r => (
                  <tr key={r.id} className="border-b border-[#e8ecdf] align-top">
                    <td className="px-3 py-4 font-mono text-xs">{r.id}<div className="mt-1 text-[#747d69]">{r.payment} · ${r.amount}</div></td>
                    <td className="whitespace-nowrap px-3 py-4"><span className={approved && !r.held ? 'text-[#7b8074] line-through' : 'text-[#ab603c]'}>Missing</span><span className="px-2 text-[#78856a]">→</span>{r.held ? 'Needs review' : 'Completed'}</td>
                    <td className="px-3 py-4">{r.held ? 'Medium' : 'Low'}</td>
                    <td className="px-3 py-4"><Badge tone={r.held ? 'orange' : 'green'}>{r.held ? 'HELD' : approved ? 'RECOVERED' : 'READY'}</Badge></td>
                    <td className="px-3 py-1">
                      <button className="min-h-11 text-sm text-[#5e7550] underline underline-offset-4" aria-expanded={expanded === r.id} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>{expanded === r.id ? 'Hide evidence' : 'View evidence'}</button>
                      {expanded === r.id && <div className="min-w-52 pb-4 text-xs leading-6 text-[#69775e]">{r.event} · payment SUCCESS<br />{r.email}<br />{r.held ? 'Customer reference ambiguous. Human review required; excluded from batch.' : 'Payment, amount and customer match. Idempotency key verified. No duplicate found.'}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!visible.length && <EmptyNote>No records in this selection.</EmptyNote>}
          </div>
        </section>

        <section className={`${card} h-fit`}>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8dcf5] text-[#6842d9]"><Icon name={approved ? 'check' : 'lock'} size={26} /></div>
          <h2 className="text-lg font-semibold tracking-tight">{approved ? 'Recovery approved and simulated.' : 'Recovery requires explicit approval.'}</h2>
          <p className="mt-2 text-sm leading-7 text-[#645b70]">No automated agent can cross this boundary. An authorized operator must inspect the evidence, scope and rollback plan.</p>
          <ul className="my-5 space-y-3 text-sm">
            {preflight.map(([label, ok, page, fix]) => (
              <li key={label} className="flex items-center gap-3">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ok ? 'bg-[#e0f5e9] text-[#246343]' : 'bg-[#ffeadc] text-[#a33e19]'}`}><Icon name={ok ? 'check' : 'alert'} size={14} /></span>
                <span className="flex-1">{label}</span>
                {!ok && page && <button className="text-xs font-semibold text-[#6842d9] underline" onClick={fix}>Open</button>}
              </li>
            ))}
          </ul>
          <button className={`${primary} w-full`} disabled={!canApprove} onClick={() => openApproval('recovery')}>{approved ? 'Recovery simulated' : `Review & approve ${READY_COUNT}`}<Icon name={approved ? 'check' : 'arrow'} /></button>
          {!approved && !canApprove && <p className="mt-3 text-xs leading-5 text-[#7c8173]">Complete the open checks above to unlock approval.</p>}
          {approved && <button className={`${button} mt-3 w-full`} onClick={() => go('Audit History')}>View audit trail <Icon name="arrow" /></button>}
        </section>
      </div>
    </>
  );
}
