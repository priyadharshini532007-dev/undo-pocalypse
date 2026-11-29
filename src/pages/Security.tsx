import { useState } from 'react';
import { securityControls } from '../data';
import type { PageProps } from './types';
import { Badge, Icon, button } from '../components/ui';

export function Security(_: PageProps) {
  const [selected, setSelected] = useState(0);
  const sel = securityControls[selected];
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-lg border border-[#b9d9d6] bg-[#e4f2f1] p-5">
        <Icon name="shield" size={28} className="text-[#276768]" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">Safety is part of the recovery plan.</h2>
          <p className="mt-1 text-sm text-[#486c6b]">Demonstration of platform safeguards. No real customer data or production systems are connected.</p>
        </div>
        <Badge>{securityControls.length} controls modelled</Badge>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {securityControls.map((c, i) => (
          <section key={c.title} className={`rounded-lg border border-[#dce2d3] bg-white p-6 ${selected === i ? 'ring-2 ring-[#276768]' : ''}`}>
            <button className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#276768]" aria-pressed={selected === i} onClick={() => setSelected(i)}>
              <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">{c.title}</h2><Icon name={c.icon} className="text-[#276768]" /></div>
              <p className="text-sm leading-7 text-[#6b765f]">{c.desc}</p>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e5e9de] pt-4 font-mono text-xs text-[#276768]"><span>{c.foot}</span><Badge tone={c.state === 'Simulated' || c.state === 'Designed' ? 'gray' : 'green'}>{c.state}</Badge></div>
            </button>
          </section>
        ))}
      </div>

      <section className="mt-6 grid items-center gap-5 rounded-lg border border-[#dce2d3] bg-white p-6 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <div><div className="font-mono text-xs text-[#6b765f]">SELECTED CONTROL</div><h2 className="mt-1 text-lg font-semibold">{sel.title}</h2></div>
        <div><div className="text-xs text-[#6b765f]">Last reviewed</div><div className="mt-1 text-sm font-medium">Demo data</div></div>
        <div><div className="text-xs text-[#6b765f]">Policy version</div><div className="mt-1 font-mono text-sm">SEC-{12 + selected}.4</div></div>
        <div><div className="text-xs text-[#6b765f]">Control owner</div><div className="mt-1 text-sm font-medium">Platform Security</div></div>
        <button className={button} onClick={() => setSelected((selected + 1) % securityControls.length)}>Next control <Icon name="arrow" /></button>
      </section>
    </>
  );
}
