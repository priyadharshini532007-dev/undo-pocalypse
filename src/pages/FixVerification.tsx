import { useState } from 'react';
import { originalCode, proposedCode, regressionTests } from '../data';
import type { PageProps } from './types';
import { Badge, CodeBlock, Icon, SectionTitle, button, card, primary } from '../components/ui';

export function FixVerification({ demo, go, openApproval }: PageProps) {
  const [mode, setMode] = useState('Split view');
  const { tested, testing, fixApproved } = demo;
  const split = mode === 'Split view';

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-[#cdbfe6] bg-[#f3eefc] px-4 py-3 text-sm">
        <Icon name="lock" size={16} className="text-[#6842d9]" />
        <strong className="font-mono text-xs tracking-wider">ISOLATED SANDBOX</strong>
        <span className="font-mono text-xs text-[#645b70]">fix/inc-024-ack-after-write</span>
        <span className="ml-auto"><Badge>No production access</Badge></span>
      </div>

      <section className={card}>
        <SectionTitle
          title="Acknowledge only after a successful write"
          sub="services/registration/consumer.ts"
          right={
            <div className="flex gap-1" role="tablist" aria-label="Code comparison layout">
              {['Split view', 'Proposed only'].map(t => (
                <button key={t} role="tab" aria-selected={mode === t} onClick={() => setMode(t)} className={`${button} ${mode === t ? 'bg-[#e8dcf5]! border-[#7651c7]!' : ''}`}>{t}</button>
              ))}
            </div>
          }
        />
        <div className={`grid gap-4 ${split ? 'xl:grid-cols-2' : ''}`}>
          {(split ? (['Original', 'Proposed change'] as const) : (['Proposed change'] as const)).map(t => (
            <div key={t} className="min-w-0 overflow-hidden rounded-md border border-[#dfe3d6]">
              <div className="flex justify-between border-b border-[#dfe3d6] bg-[#f5f6f0] px-4 py-3 text-xs font-medium">
                <span>{t}</span>
                <span className={t === 'Original' ? 'text-[#ad5635]' : 'text-[#537349]'}>{t === 'Original' ? '− unsafe acknowledgement' : '+ retry-safe, idempotent'}</span>
              </div>
              <CodeBlock code={t === 'Original' ? originalCode : proposedCode} mode={t === 'Original' ? 'old' : 'new'} />
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className={card}>
          <SectionTitle title="Regression suite" right={tested ? <Badge>6 / 6 passed</Badge> : testing ? <Badge tone="gray">Executing…</Badge> : <Badge tone="gray">Ready to run</Badge>} />
          {regressionTests.map(([t, ms], i) => (
            <div key={t} className="flex items-center gap-3 border-b border-[#edf0e7] py-3 text-sm">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${tested ? 'bg-[#e0f5e9] text-[#246343]' : 'bg-[#eee9fc] text-[#63508d]'}`}>
                {tested ? <Icon name="check" size={14} /> : testing ? <span className="h-3 w-3 rounded-full border-2 border-current border-t-transparent motion-safe:animate-[spin-slow_.8s_linear_infinite]" /> : i + 1}
              </span>
              <span className="flex-1">{t}</span>
              <span className="font-mono text-xs text-[#7b8074]">{tested ? `${ms} ms` : testing ? 'RUNNING' : 'WAITING'}</span>
            </div>
          ))}
        </section>

        <section className={card}>
          <SectionTitle title="Isolated sandbox" sub="A simulated test environment. No production connection." />
          <p className="mb-5 text-sm leading-7 text-[#69735f]">
            {tested
              ? 'All regression checks passed. The proposed handler safely retries failed writes and prevents duplicate registrations. The fix is ready for approval and reconstruction.'
              : 'Run the proposed change against six deterministic regression scenarios, including timeouts, duplicate delivery, and transaction rollback.'}
          </p>
          <div className="mb-5 flex flex-wrap gap-2 text-xs"><Badge>Low risk</Badge><Badge tone="gray">+4 lines · 1 service</Badge><Badge tone="gray">Fully reversible</Badge></div>
          <div className="flex flex-wrap gap-2">
            <button className={tested ? button : primary} disabled={testing} onClick={demo.runTests}>{testing ? 'Running tests…' : tested ? 'Run tests again' : 'Run regression tests'}<Icon name="play" /></button>
            <button className={tested && !fixApproved ? primary : button} disabled={!tested || fixApproved} onClick={() => openApproval('fix')}>{fixApproved ? 'Fix approved' : 'Approve fix'}<Icon name="check" /></button>
          </div>
          {!tested && <p className="mt-3 text-xs text-[#7c8173]">Approval unlocks once the regression suite passes.</p>}
          {fixApproved && <button className={`${button} mt-3`} onClick={() => go('Data Reconstruction')}>Reconstruct data <Icon name="arrow" /></button>}
        </section>
      </div>
    </>
  );
}
