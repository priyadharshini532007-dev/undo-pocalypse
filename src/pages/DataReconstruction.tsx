import { HELD_COUNT, READY_COUNT } from '../data';
import type { PageProps } from './types';
import { Badge, Icon, SectionTitle, button, card, primary } from '../components/ui';
import type { Tone } from '../components/ui';

function StateCard({ expected, validated, replaying }: { expected: boolean; validated: boolean; replaying: boolean }) {
  const completed = expected && validated;
  return (
    <div className={`rounded-md border p-5 transition-colors duration-500 ${expected ? 'border-[#cfddc2] bg-[#f1f6eb]' : 'border-[#e6d3c3] bg-[#fcf5ed]'} ${replaying ? 'motion-safe:animate-pulse' : ''}`}>
      <div className="mb-5 flex justify-between"><h3 className="text-sm font-semibold">{expected ? 'Expected state' : 'Actual state'}</h3><span className="font-mono text-xs text-[#78806c]">PAY-8041</span></div>
      <div className="flex items-center justify-between border-b border-[#dfe4d6] py-4 text-sm"><span>Payment</span><Badge>SUCCESS</Badge></div>
      <div className="flex items-center justify-between py-4 text-sm"><span>Registration</span><Badge tone={expected ? (completed ? 'green' : 'gray') : 'orange'}>{expected ? (completed ? 'COMPLETED' : 'PENDING REPLAY') : 'MISSING'}</Badge></div>
      <div className="mt-4 font-mono text-xs text-[#7c826f]">Amount: $49.00 USD · Event: evt_9201</div>
    </div>
  );
}

const checks = ['Referential integrity', 'Financial invariance', 'Replay idempotency', 'Schema compliance'];

export function DataReconstruction({ demo, go }: PageProps) {
  const { replayed, replaying } = demo;
  return (
    <>
      <div className="mb-6 grid gap-4 rounded-lg border border-[#b9dccb] bg-[#e9f6ef] p-5 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c8e7d8] text-[#296b53]"><Icon name="database" size={26} /></div>
        <div>
          <Badge>Sandbox isolated</Badge>
          <h2 className="mt-2 text-base font-semibold">Snapshot <span className="font-mono text-[#296b53]">recon-024-a7</span></h2>
          <p className="mt-1 text-sm text-[#4d6a5c]">Production write access is disabled for this operation.</p>
        </div>
        <dl className="grid grid-cols-3 gap-5 text-sm">
          {[['Events loaded', '40 / 40'], ['Production writes', '0'], ['Checksum', '9E4A…77C2']].map(([k, v]) => <div key={k}><dt className="text-xs text-[#5d7a6b]">{k}</dt><dd className="mt-1 font-mono font-medium">{v}</dd></div>)}
        </dl>
      </div>

      <section className={card}>
        <SectionTitle title="Reconstruct the missing state" sub="A recorded event is the source of truth. Not an AI-generated guess." right={<Badge tone="gray">Isolated database copy</Badge>} />
        <div className="grid gap-5 md:grid-cols-[1fr_auto_1fr]">
          <StateCard expected={false} validated={replayed} replaying={replaying} />
          <div className="flex items-center justify-center text-[#869576]"><Icon name={replayed ? 'check' : 'arrow'} size={24} className={replayed ? 'text-[#296b53]' : ''} /></div>
          <StateCard expected validated={replayed} replaying={replaying} />
        </div>
        <div className="mt-6 rounded-md border border-[#e0e5d8] bg-[#f6f8f1] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold">Replay events. Compare the result.</h3>
              <p className="mt-2 text-sm text-[#6f7866]">Event journal → isolated copy → idempotent handler → consistency validation</p>
            </div>
            <button className={replayed ? button : primary} disabled={replaying} onClick={demo.runReplay}>{replaying ? 'Replaying 40 events…' : replayed ? 'Replay again' : 'Run isolated replay'}<Icon name="play" /></button>
          </div>
          {replaying && <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#dce3d3]" role="progressbar" aria-label="Replay progress"><div className="h-full w-full origin-left rounded-full bg-[#6842d9] motion-safe:animate-[replay-bar_1.9s_ease-in-out_forwards]" /></div>}
          {replayed && !replaying && <div className="mt-5 border-t border-[#dce3d3] pt-4 text-sm text-[#547148]">Replay complete: {READY_COUNT} registrations reconstructed, {HELD_COUNT} held for ambiguous customer references. Zero production writes.</div>}
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-[#dde1d5] bg-white p-6">
        <SectionTitle title="Integrity validation" sub="Payment total, customer identity, event ordering and idempotency are checked before recovery eligibility." right={<Badge tone={(replayed ? 'green' : 'gray') as Tone}>{replayed ? 'All checks passed' : 'Awaiting replay'}</Badge>} />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {checks.map(c => (
            <div key={c} className="flex items-center gap-3 rounded border border-[#e1e5d8] p-4 text-sm">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full ${replayed ? 'bg-[#e0f5e9] text-[#246343]' : 'bg-[#eee9fc] text-[#63508d]'}`}><Icon name="check" size={14} /></span>{c}
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[['Source event', 'evt_9201 · payment.succeeded'], ['Deterministic key', 'paymentId: PAY-8041'], ['Validation', 'Amount, currency, customer match']].map(([k, v]) => <div key={k} className="rounded border border-[#e1e5d8] p-4"><div className="mb-2 text-xs text-[#747d68]">{k}</div><div className="text-sm">{v}</div></div>)}
        </div>
        <button className={`${button} mt-6`} onClick={() => go('Recovery Planner')}>Review recovery plan <Icon name="arrow" /></button>
      </section>
    </>
  );
}
