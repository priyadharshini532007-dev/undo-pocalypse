import { useState } from 'react';
import { records } from '../data';
import type { PageProps } from './types';
import { Badge, Icon, SectionTitle, button, card, primary } from '../components/ui';

const events = [
  ['10:42:07.021', 'payment.succeeded', 'Payment PAY-8041 captured · $49.00', false],
  ['10:42:07.084', 'event.persisted', 'evt_9201 written to durable journal', false],
  ['10:42:08.102', 'registration.create_failed', 'DatabaseTimeout: connection pool exhausted', true],
  ['10:42:08.104', 'consumer.acknowledged', 'Event acknowledged without retry or registration', true],
] as const;

const tabs = ['Evidence', 'Recommendations', 'Alternative hypotheses'] as const;

export function Investigation({ go }: PageProps) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Evidence');
  const total = records.length;
  return (
    <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0 space-y-6">
        <section className={card}>
          <SectionTitle title="Evidence, not assumptions" sub="Recorded events for PAY-8041 · 14 May 2025" right={<Badge>Verified evidence</Badge>} />
          {events.map(([time, label, detail, error]) => (
            <div key={label} className="border-b border-[#e7e9df] py-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs text-[#79816e]">{time}</span>
                <span className={`font-mono text-sm ${error ? 'text-[#b65b35]' : 'text-[#52704a]'}`}>{label}</span>
              </div>
              <p className="mt-2 text-sm text-[#69715f]">{detail}</p>
            </div>
          ))}
          <button className={`${button} mt-5`} onClick={() => go('Data Reconstruction')}>Inspect affected records <Icon name="arrow" /></button>
        </section>

        <section className={card}>
          <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Investigation detail">
            {tabs.map(t => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`${button} ${tab === t ? 'bg-[#e8dcf5]! border-[#7651c7]!' : ''}`}>{t}</button>)}
          </div>
          <div role="tabpanel">
            {tab === 'Evidence' && (
              <div className="grid gap-4 md:grid-cols-3">
                {[['01', 'Event journal', 'evt_9201 … evt_9240 persisted', 'Direct'], ['02', 'Consumer logs', `${total} swallowed DatabaseTimeout errors`, 'Direct'], ['03', 'Deployment record', 'registration-consumer v3.1 at 10:38', 'Correlated']].map(([n, k, v, kind]) => (
                  <div key={n} className="rounded border border-[#e1e5d8] p-4"><div className="mb-2 flex items-center justify-between text-xs text-[#747d68]"><span className="font-mono">{n} · {k}</span></div><div className="mb-3 text-sm">{v}</div><Badge tone="gray">{kind}</Badge></div>
                ))}
              </div>
            )}
            {tab === 'Recommendations' && (
              <div>
                <div className="mb-2 font-mono text-xs tracking-wider text-[#68785c]">RECOMMENDED NEXT ACTION</div>
                <h3 className="text-base font-semibold">Acknowledge events only after the registration write succeeds.</h3>
                <p className="mt-2 text-sm leading-7 text-[#5c6852]">Wrap the write in a transaction keyed by the payment’s idempotency key so retries and duplicate deliveries are safe.</p>
                <button className={`${primary} mt-4`} onClick={() => go('Fix Verification')}>Open fix workspace <Icon name="arrow" /></button>
              </div>
            )}
            {tab === 'Alternative hypotheses' && (
              <div className="space-y-3">
                {[['Event broker delivery timeout', '4.1%', 'Journal shows every event delivered once.'], ['Database write contention', '1.7%', 'Pool exhaustion was a symptom, not the origin.']].map(([k, p, why]) => (
                  <div key={k} className="flex flex-wrap items-center gap-3 rounded border border-[#e1e5d8] p-4 text-sm"><div className="min-w-0 flex-1"><div className="font-medium">{k}</div><div className="text-xs text-[#747d68]">{why}</div></div><Badge tone="gray">Likelihood {p}</Badge></div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="min-w-0 space-y-6">
        <section className="rounded-lg border border-[#d7dfce] bg-[#edf1e7] p-6">
          <div className="mb-4 flex items-center justify-between gap-3 font-mono text-xs tracking-wider text-[#68785c]"><span>AI-GENERATED HYPOTHESIS</span><span>CONFIDENCE 94%</span></div>
          <h2 className="text-lg font-semibold">An acknowledged event. An unfinished registration.</h2>
          <p className="mt-4 text-sm leading-7 text-[#5c6852]">The consumer acknowledges payment events even when the registration write fails. A database timeout left {total} payments without registrations, and no retry was scheduled.</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/70"><div className="h-full w-[94%] rounded-full bg-[#6842d9]" /></div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">{['Temporal correlation', 'Journal ↔ logs', `${total}/${total} samples match`].map(t => <span key={t} className="rounded-full bg-white/70 px-2.5 py-1 text-[#4d5d42]">{t}</span>)}</div>
          <p className="mt-4 border-t border-[#d8dfcd] pt-4 text-xs leading-5 text-[#68735e]">Suggestion, not a verified conclusion. Supported by journal events and application logs. Requires engineer review.</p>
        </section>
        <section className={card}>
          <SectionTitle title="Impact boundary" />
          <div className="space-y-4 text-sm">
            <div className="flex justify-between"><span>Payments captured</span><span>1,000</span></div>
            <div className="flex justify-between"><span>Registrations missing</span><span>{total}</span></div>
            <div className="flex justify-between"><span>Journal events available</span><span>{total} / {total}</span></div>
            <div className="flex justify-between"><span>Payment data lost</span><span className="text-[#537048]">None</span></div>
          </div>
          <button className={`${primary} mt-6 w-full`} onClick={() => go('Fix Verification')}>Review the fix <Icon name="arrow" /></button>
        </section>
      </div>
    </div>
  );
}
