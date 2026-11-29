import { useState } from 'react';
import { HELD_COUNT, READY_COUNT, faultBars, integrityBars, records, services } from '../data';
import type { PageProps } from './types';
import { Badge, Icon, Meter, SectionTitle, card } from '../components/ui';

export function Overview({ demo, go }: PageProps) {
  const [node, setNode] = useState<number>(2);
  const recovered = demo.approved;
  const total = records.length;
  const kpis = [
    ['Transactions', '1,000', 'Processed in this window', 100],
    ['Successful payments', '1,000', '100% payment success', 100],
    ['Registrations', `${recovered ? 1000 - HELD_COUNT : 1000 - total}`, recovered ? '99.5% completion rate' : '96% completion rate', recovered ? 99.5 : 96],
    ['Inconsistent records', `${recovered ? HELD_COUNT : total}`, recovered ? '0.5% need review' : '4% need attention', recovered ? 12.5 : 100],
    [recovered ? 'Recovered' : 'Ready for recovery', `${READY_COUNT}`, recovered ? 'Simulated, verified' : 'Evidence verified', (READY_COUNT / total) * 100],
    ['Requires review', `${HELD_COUNT}`, 'Human decision needed', (HELD_COUNT / total) * 100],
  ] as const;
  const kpiBox = ['border-[#d8cbf5] bg-[#eee7fc]', 'border-[#bfe4d8] bg-[#e0f3eb]', 'border-[#c6daf3] bg-[#e7f0fc]', 'border-[#f0c8b1] bg-[#ffecdf]', 'border-[#d0dfaa] bg-[#edf5d9]', 'border-[#eddbab] bg-[#fff4d5]'];
  const kpiText = ['text-[#6941be]', 'text-[#24674f]', 'text-[#325f9f]', 'text-[#ac4b26]', 'text-[#536c2b]', 'text-[#84611f]'];
  const kpiBar = ['bg-[#6941be]', 'bg-[#24674f]', 'bg-[#325f9f]', 'bg-[#ac4b26]', 'bg-[#536c2b]', 'bg-[#84611f]'];
  const svc = services[node];
  const timeline = demo.audit.slice(0, 4);
  const nodeBox = ['border-[#cfc1ed] bg-[#f3eefc]', 'border-[#b8d8ee] bg-[#edf6fc]', 'border-[#e5b392] bg-[#fff0e5]', 'border-[#b5ddcc] bg-[#ecf8f0]', 'border-[#d1dcaa] bg-[#f2f6e6]'];
  const nextStep = !demo.tested ? 'The fix is awaiting verification.' : !demo.fixApproved ? 'The fix is verified and awaiting approval.' : !demo.replayed ? 'The fix is approved. Run the isolated replay next.' : !recovered ? 'Recovery is ready for review.' : 'Recovery is complete in this simulation.';

  return (
    <>
      <section aria-labelledby="hero-title" className="relative mb-7 overflow-hidden rounded-2xl border border-[#5933a3] bg-[#6743ce] text-white shadow-[5px_6px_0_#bfa4df]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff18_1px,transparent_1px)] bg-size-[22px_22px]" />
        <div className="relative grid items-center gap-8 p-7 md:p-9 xl:grid-cols-[1.15fr_1fr]">
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-2 font-mono text-xs tracking-[.12em] text-[#f0e9ff]">
              <span className="relative flex h-2 w-2"><span className="absolute h-full w-full rounded-full bg-[#ddf790] motion-safe:animate-ping" /><span className="relative h-2 w-2 rounded-full bg-[#ddf790]" /></span>
              YOUR COMEBACK STARTS HERE
            </div>
            <h2 id="hero-title" className="max-w-lg text-[36px] font-semibold leading-[1.09] tracking-[-1.7px] md:text-[44px]">Bad deploy?<br /><span className="text-[#def58b]">Better comeback.</span></h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#f0e9ff]">Fix the bug. Undo the damage. Turn incident evidence into a safe, human-approved recovery — one record at a time.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => go('Recovery Planner')} className="inline-flex min-h-11 items-center gap-3 rounded-lg bg-[#def58b] px-5 text-sm font-semibold text-[#342450] transition hover:-translate-y-1 hover:bg-[#eafaad] focus-visible:ring-2 focus-visible:ring-white motion-reduce:transform-none">Plan your recovery <Icon name="arrow" /></button>
              <button onClick={() => go('Investigation')} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#c5b2f4] px-4 text-sm font-medium text-white transition hover:bg-[#7955dc] focus-visible:ring-2 focus-visible:ring-white">Explore the incident <Icon name="chevron" size={16} /></button>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#f0e9ff]">
              <span className="flex items-center gap-1.5"><Icon name="shield" size={14} />Isolated by design</span>
              <span className="flex items-center gap-1.5"><Icon name="check" size={14} />You stay in control</span>
            </div>
          </div>
          <div className="relative mx-auto flex h-[275px] w-full max-w-[390px] items-center justify-center" aria-hidden="true">
            <div className="absolute h-[245px] w-[245px] rounded-full border border-[#bda6fa]" />
            <div className="absolute h-[185px] w-[185px] rounded-full border border-dashed border-[#c8b5ff] motion-safe:animate-[orbit_50s_linear_infinite]" />
            <div className="absolute h-[310px] w-[310px] rounded-full border border-[#9876e4]" />
            <div className="absolute h-[245px] w-[245px] motion-safe:animate-[orbit_18s_linear_infinite]"><span className="absolute top-0 left-1/2 h-3 w-3 rounded-full bg-[#e2f997]" /><span className="absolute bottom-6 left-4 h-2.5 w-2.5 rounded-full bg-[#ffb69d]" /></div>
            <div className="relative flex h-[112px] w-[112px] -rotate-12 items-center justify-center rounded-[30px] border-4 border-[#a991eb] bg-[#def58b] text-[#5738a2] shadow-[8px_10px_0_#493092] motion-safe:animate-[buoy_6s_ease-in-out_infinite]"><Icon name="recover" size={64} /></div>
            <div className="absolute top-2 left-0 -rotate-6 rounded-lg border border-[#f8c1ad] bg-[#ffcfb9] px-4 py-3 text-[#773e2b] shadow-[4px_4px_0_#4c329a] motion-safe:animate-[buoy_6s_ease-in-out_infinite]"><div className="mb-1 flex items-center gap-2 font-mono text-xs"><Icon name="alert" size={14} />FAILURE DETECTED</div><div className="text-sm font-semibold">{total} records need a comeback</div></div>
            <div className="absolute right-0 bottom-1 rotate-3 rounded-lg border border-[#ceefaf] bg-[#e1f5c5] px-4 py-3 text-[#375726] shadow-[4px_4px_0_#4c329a] motion-safe:animate-[buoy_7s_ease-in-out_infinite_reverse]"><div className="mb-1 flex items-center gap-2 font-mono text-xs"><Icon name="check" size={14} />RECOVERY PLAN</div><div className="text-sm font-semibold">{READY_COUNT} {recovered ? 'recovered in simulation' : 'ready for a fresh start'}</div></div>
            <span className="absolute right-3 top-14 text-3xl text-[#e0f58e]">✳</span>
          </div>
        </div>
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-[#9f80e6] bg-[#5835bb] px-7 py-3 text-xs text-[#f0e9ff] md:px-9"><span className="font-mono tracking-wide">DETECT → INVESTIGATE → VERIFY → RECOVER</span><span>Simulated environment. Real engineering discipline.</span></div>
      </section>

      <div className="mb-7 flex flex-wrap items-center gap-4 rounded-xl border border-[#d69d7c] bg-[#ffddc7] p-4 shadow-[3px_4px_0_#d6af962e]">
        <div className="flex h-10 w-10 -rotate-6 items-center justify-center rounded-lg border border-[#d28c65] bg-[#fac29e] text-[#914322]"><Icon name="alert" /></div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-[#673c29]">The payment went through. The registration didn’t.</div>
          <p className="mt-1 text-sm text-[#795039]">{total} records affected by a registration event failure. {nextStep}</p>
        </div>
        <button className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#963d21]" onClick={() => go('Investigation')}>View incident <Icon name="arrow" /></button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map(([label, value, caption, pct], i) => (
          <div key={label} className={`rounded-xl border p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transform-none ${kpiBox[i]}`}>
            <div className="text-xs font-medium text-[#514c60]">{label}</div>
            <div className={`my-3 text-[31px] font-semibold leading-none tracking-[-1px] ${kpiText[i]}`}>{value}</div>
            <div className="mb-2 text-xs text-[#625f6b]">{caption}</div>
            <div className="h-1 overflow-hidden rounded-full bg-black/10"><div className={`h-full rounded-full transition-[width] duration-700 ${kpiBar[i]}`} style={{ width: `${pct}%` }} /></div>
          </div>
        ))}
      </div>

      <section className="mb-6 rounded-lg border border-[#dee2d6] bg-white p-6">
        <SectionTitle title="From payment to recovery" sub="The complete path of a transaction — and where it broke. Select a stage to inspect it." right={<span className="font-mono text-xs text-[#747a6d]">INC-024 / SERVICE MAP</span>} />
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-[750px] items-center py-5">
            {services.map((s, i) => (
              <div key={s.title} className="contents">
                <button onClick={() => setNode(i)} aria-pressed={node === i} className={`relative min-w-0 flex-1 rounded-xl border p-4 text-left transition duration-300 hover:-translate-y-1 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#7651c7] motion-reduce:transform-none ${nodeBox[i]} ${node === i ? 'ring-2 ring-[#6842d9]' : ''}`}>
                  <div className={`mb-4 flex h-8 w-8 items-center justify-center rounded-lg border text-lg ${i === 2 ? 'border-[#e9c6ae] text-[#a54b27]' : 'border-[#c9c1df] text-[#675188]'}`}>{s.symbol}</div>
                  <div className="text-sm font-semibold">{s.title}</div>
                  <div className="mb-4 mt-1 whitespace-nowrap text-xs text-[#606753]">{i === 4 && recovered ? `${READY_COUNT} recovered · ${HELD_COUNT} held` : s.detail}</div>
                  <Badge tone={i === 4 && recovered ? 'green' : s.tone}>{i === 4 && recovered ? 'Recovered (simulated)' : s.status}</Badge>
                  {i === 2 && <span className="absolute -top-3 right-3 rounded bg-[#b64d29] px-2 py-1 font-mono text-xs text-white">FAILURE POINT</span>}
                </button>
                {i < services.length - 1 && <Icon name="arrow" className={`mx-2 motion-safe:animate-[flow_2s_ease-in-out_infinite] ${i === 1 || i === 2 ? 'text-[#b35731]' : 'text-[#7960ad]'}`} />}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 items-center gap-4 rounded-md border border-[#e3e0ee] bg-[#f8f5fd] px-4 py-3 text-sm md:grid-cols-[1.4fr_1fr_1fr_auto]">
          <div><div className="font-mono text-xs text-[#6f6580]">SELECTED STAGE</div><div className="mt-1 font-medium">{svc.title}</div></div>
          <div><div className="font-mono text-xs text-[#6f6580]">LATENCY</div><div className="mt-1 font-medium">{svc.latency}</div></div>
          <div><div className="font-mono text-xs text-[#6f6580]">EVENTS / MIN</div><div className="mt-1 font-medium">{svc.epm}</div></div>
          <button className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#6842d9]" onClick={() => go(node === 4 ? 'Recovery Planner' : 'Investigation')}>{node === 4 ? 'Open planner' : 'Inspect evidence'} <Icon name="arrow" size={16} /></button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e9ebe3] pt-4 text-xs text-[#6d7664]"><Icon name="shield" size={16} />Recovery runs on an isolated database copy. Nothing reaches production without your approval.</div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className={card}>
          <SectionTitle title="Incident timeline" right={<button onClick={() => go('Audit History')} className="flex min-h-11 items-center gap-1 text-xs font-medium text-[#717b61]">Full history <Icon name="arrow" size={16} /></button>} />
          <div className="space-y-5">
            {timeline.map((a, i) => (
              <div key={`${a.time}${a.title}`} className="flex items-start gap-4">
                <div className="pt-1.5"><span className={`block h-2 w-2 rounded-full ${i === 0 ? 'bg-[#c86a43]' : 'bg-[#8b9b77]'}`} /></div>
                <span className="font-mono text-xs leading-5 text-[#7b8074]">{a.time}</span>
                <div className="flex-1 text-sm">{a.title}</div>
                {i === 0 && <Badge tone="orange">Latest</Badge>}
              </div>
            ))}
          </div>
        </section>
        <div className="space-y-6">
          <section className={card}>
            <SectionTitle title="System health" right={<Badge>Operational</Badge>} />
            {[['Payment processing', '100%', 100], ['Event durability', '100%', 100], ['Registration consistency', recovered ? '99.5%' : '96%', recovered ? 99.5 : 96]].map(([label, value, width]) => (
              <div className="mb-5" key={label}>
                <div className="mb-2 flex justify-between text-sm"><span className="text-[#626c59]">{label}</span><span className="font-mono text-xs">{value}</span></div>
                <Meter value={Number(width)} tone={Number(width) < 100 ? 'orange' : 'green'} />
              </div>
            ))}
            <p className="text-xs text-[#7c8173]">Based on 1,000 transactions in the current incident window.</p>
          </section>
          <section className={card}>
            <SectionTitle title="Transaction integrity" right={<span className="font-mono text-xs text-[#747a6d]">LAST 12H</span>} />
            <div className="flex h-24 items-end gap-1" role="img" aria-label="Transaction integrity over the last 12 hours, with a dip when the incident began">
              {integrityBars.map((h, i) => <i key={i} className={`block flex-1 rounded-t-sm ${faultBars.has(i) ? 'bg-[#c8754e]' : 'bg-[#a995d6]'}`} style={{ height: `${h}%` }} />)}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#7c8173]"><span>00:00</span><Badge tone="orange">{total} inconsistencies detected</Badge><span>NOW</span></div>
          </section>
        </div>
      </div>
    </>
  );
}
