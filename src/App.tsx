import { useEffect, useMemo, useRef, useState } from 'react';
import { descriptions, nav, pageMoods, stages, type Page } from './data';
import { useDemo } from './useDemo';
import { ApprovalModal, type ApprovalKind } from './components/ApprovalModal';
import { Badge, Icon, button } from './components/ui';
import type { PageProps } from './pages/types';
import { Overview } from './pages/Overview';
import { LiveRun } from './pages/LiveRun';
import { Incidents } from './pages/Incidents';
import { Investigation } from './pages/Investigation';
import { FixVerification } from './pages/FixVerification';
import { DataReconstruction } from './pages/DataReconstruction';
import { RecoveryPlanner } from './pages/RecoveryPlanner';
import { Security } from './pages/Security';
import { AuditHistory } from './pages/AuditHistory';

const views: Record<Page, (p: PageProps) => React.ReactNode> = {
  Overview, 'Live Run': LiveRun, Incidents, Investigation, 'Fix Verification': FixVerification,
  'Data Reconstruction': DataReconstruction, 'Recovery Planner': RecoveryPlanner, Security, 'Audit History': AuditHistory,
};

function App() {
  const demo = useDemo();
  const [page, setPage] = useState<Page>('Overview');
  const [approval, setApproval] = useState<ApprovalKind | null>(null);
  const [jump, setJump] = useState('');
  const [jumpOpen, setJumpOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const jumpInput = useRef<HTMLInputElement>(null);
  const mood = pageMoods[page];

  const matches = useMemo(() => nav.filter(n => n.title.toLowerCase().includes(jump.toLowerCase())), [jump]);

  function go(next: Page) {
    setPage(next);
    setJump(''); setJumpOpen(false); setBell(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); jumpInput.current?.focus(); }
      if (e.key === 'Escape') { setJumpOpen(false); setBell(false); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const stageDone = [true, true, demo.tested, demo.replayed, demo.approved, demo.approved, demo.approved];
  const View = views[page];
  const props: PageProps = { demo, go, openApproval: setApproval };

  return (
    <div style={{ backgroundColor: mood.paper }} className="min-h-screen overflow-x-hidden bg-[radial-gradient(#77609220_1px,transparent_1px)] bg-size-[20px_20px] font-sans text-[#30283c] antialiased transition-colors duration-500 lg:flex">
      <aside className="relative z-20 flex shrink-0 flex-col border-r border-[#76628d] bg-[#292039] bg-[radial-gradient(ellipse_at_bottom_left,#563d72,transparent_65%)] text-[#e0dcee] lg:fixed lg:inset-y-0 lg:w-[238px] lg:overflow-y-auto">
        <a href="#" onClick={e => { e.preventDefault(); go('Overview'); }} className="flex min-h-[91px] shrink-0 items-center gap-3 px-6 text-[#f5f6ed] focus-visible:ring-2 focus-visible:ring-[#d9f47b]">
          <div className="flex h-9 w-9 -rotate-6 items-center justify-center rounded-xl bg-[#d9f47b] text-[#332456]"><Icon name="recover" size={24} /></div>
          <div className="text-[21px] font-semibold leading-[.95] tracking-[-1px]">undo<span className="block">pocalyse<span className="text-[#df8868]">.</span></span></div>
        </a>
        <div className="mx-4 mb-7 flex shrink-0 items-center gap-3 rounded-xl border border-[#6d587f] bg-[#3b2f4d] px-3 py-3"><span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#efb69f] text-xs font-semibold text-[#57314b]">A</span><div className="min-w-0 flex-1"><div className="text-sm font-medium text-white">Acme Engineering</div><div className="text-xs text-[#d7c8e6]">Production workspace</div></div><span className="text-xs" aria-hidden="true">⌄</span></div>
        <div className="px-6 text-xs font-medium tracking-[.12em] text-[#d0bce2]">THE RECOVERY WORKSPACE</div>
        <nav className="mt-3 flex shrink-0 gap-1.5 overflow-x-auto px-3 pb-2 lg:flex-col lg:overflow-visible" aria-label="Main navigation">
          {nav.map(n => (
            <button key={n.title} onClick={() => go(n.title)} aria-current={page === n.title ? 'page' : undefined} className={`relative flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-left text-sm transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#d9f47b] ${page === n.title ? 'bg-[#d9f47b] font-semibold text-[#32264b] shadow-[0_4px_16px_#13101f33]' : 'text-[#d0c9e1] hover:translate-x-1 hover:bg-[#383047] motion-reduce:transform-none'}`}>
              <Icon name={n.icon} /><span className="flex-1 whitespace-nowrap">{n.title}</span>
              {n.title === 'Incidents' && !demo.approved && <span className="rounded bg-[#ed9677] px-1.5 text-xs text-[#502517]">1</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden p-4 pt-10 lg:block">
          <div className="rounded-md border border-[#414b3e] p-3"><div className="flex items-center gap-2 text-sm text-[#e3e7db]"><span className="h-1.5 w-1.5 rounded-full bg-[#a6bd83]" />All recovery systems online</div><div className="mt-2 text-xs text-[#b4c0ac]">Isolated. Auditable. Human-approved.</div></div>
          <div className="mt-5 flex items-center gap-3 px-1"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c7c9b5] text-xs font-semibold text-[#30382d]">AM</div><div><div className="text-sm text-white">Alex Morgan</div><div className="text-xs text-[#b4bfae]">Workspace admin</div></div></div>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-[238px]">
        <header className="relative z-30 flex min-h-[64px] flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#c8bad7] bg-[#fcf8f0] px-5 py-2 md:px-9">
          <div className="flex items-center gap-2 text-sm text-[#71637e]">Workspace <Icon name="chevron" size={12} /><span className="text-[#433055]">{page}</span></div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <div className="flex min-h-10 w-52 items-center gap-2 rounded-lg border border-[#d8cce8] bg-white px-3 text-[#7a6c8c] focus-within:ring-2 focus-within:ring-[#7651c7]">
                <Icon name="search" size={16} />
                <input ref={jumpInput} aria-label="Jump to a page" value={jump} onChange={e => { setJump(e.target.value); setJumpOpen(true); }} onFocus={() => setJumpOpen(true)} onBlur={() => window.setTimeout(() => setJumpOpen(false), 150)} onKeyDown={e => { if (e.key === 'Enter' && matches[0]) go(matches[0].title); }} placeholder="Jump to…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#8b7f99]" />
                <kbd className="rounded border border-[#d8cce8] px-1.5 font-mono text-[10px]">Ctrl K</kbd>
              </div>
              {jumpOpen && jump && (
                <div className="absolute top-12 right-0 left-0 rounded-lg border border-[#cfc3e4] bg-white p-1.5 shadow-lg">
                  {matches.length ? matches.map(m => <button key={m.title} onMouseDown={e => e.preventDefault()} onClick={() => go(m.title)} className="flex min-h-10 w-full items-center gap-2 rounded px-2 text-left text-sm hover:bg-[#eee5fc]"><Icon name={m.icon} size={16} />{m.title}</button>) : <p className="px-2 py-3 text-sm text-[#72796a]">No pages match “{jump}”.</p>}
                </div>
              )}
            </div>
            <div className="relative">
              <button aria-label="Notifications" aria-expanded={bell} onClick={() => setBell(b => !b)} className={`${button} relative min-h-10! w-10 px-0!`}><Icon name="bell" size={18} /><span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#d8603a]" /></button>
              {bell && (
                <div className="absolute top-12 right-0 w-[min(320px,calc(100vw-2.5rem))] rounded-lg border border-[#cfc3e4] bg-white p-3 shadow-lg">
                  <div className="flex items-center justify-between px-1 pb-2 text-sm font-semibold">Recent activity<button aria-label="Close notifications" onClick={() => setBell(false)} className="p-1"><Icon name="close" size={14} /></button></div>
                  {demo.audit.slice(0, 4).map(a => <div key={`${a.time}${a.title}`} className="border-t border-[#eee9f6] px-1 py-2.5"><div className="text-sm font-medium">{a.title}</div><div className="text-xs text-[#7b8074]">{a.detail}</div><div className="mt-0.5 font-mono text-[11px] text-[#9a90a8]">{a.time}</div></div>)}
                  <button onClick={() => go('Audit History')} className="mt-1 min-h-10 w-full text-sm font-semibold text-[#6842d9]">View full history</button>
                </div>
              )}
            </div>
            <span className="-rotate-2 rounded border border-[#bba7d1] bg-[#eee3fb] px-2 py-1 font-mono text-xs text-[#64458a]">DEMO ENVIRONMENT</span>
            <span className="hidden items-center gap-2 text-xs text-[#385e49] md:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#377c54]" />Live simulation</span>
          </div>
        </header>

        <main key={page} className="mx-auto max-w-[1600px] p-5 motion-safe:animate-[page-in_.45s_ease-out_both] md:p-9 [&_section:not([aria-labelledby])]:rounded-2xl [&_section:not([aria-labelledby])]:border-[#b8a6ca] [&_section:not([aria-labelledby])]:bg-[#fffaf0] [&_section:not([aria-labelledby])]:shadow-[4px_5px_0_#8e75ac22] [&_section:not([aria-labelledby])]:transition-shadow [&_section:not([aria-labelledby]):hover]:shadow-[5px_7px_0_#8e75ac33] [&_section:not([aria-labelledby]):nth-of-type(3n+2)]:bg-[#ecf3e3] [&_section:not([aria-labelledby]):nth-of-type(3n+3)]:bg-[#f7e9ef] [&_thead]:bg-[#e8dcf5] [&_thead_th]:text-[#59446e] [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-[#ebe0f650] [&_pre]:border-t-2 [&_pre]:border-[#bca4d6]">
          <div className="relative mb-4 overflow-hidden rounded-2xl border border-[#b7a6c7] bg-[#fffaf0] p-5 shadow-[4px_5px_0_#8e75ac22] md:p-6">
            <div aria-hidden="true" style={{ backgroundColor: mood.tint }} className="pointer-events-none absolute -top-16 -right-6 h-52 w-52 rounded-full border border-[#aa93bd]/40" />
            <div aria-hidden="true" style={{ color: mood.accent }} className="pointer-events-none absolute right-7 bottom-0 font-mono text-[76px] leading-none tracking-[-8px] opacity-15">{mood.mark}</div>
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xl">
                <div style={{ color: mood.accent }} className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[.12em]"><span className="inline-block h-2 w-2 rotate-45 bg-current" />{mood.label}</div>
                <h1 className="text-[32px] font-semibold leading-tight tracking-[-1.3px] text-[#39264f]">{page}<span style={{ color: mood.accent }}>.</span></h1>
                <p className="mt-2 text-sm leading-6 text-[#6c5e78]">{descriptions[page]}</p>
              </div>
              <div className="flex items-center gap-2">
                {page === 'Live Run' ? null : page === 'Overview'
                  ? <button className={button} onClick={demo.refreshSnapshot}><Icon name="recover" />Refresh snapshot</button>
                  : <Badge tone={demo.approved ? 'green' : 'orange'}>{demo.approved ? 'INC-024 · Recovered (simulated)' : 'INC-024 · Active incident'}</Badge>}
              </div>
            </div>
          </div>

          <ol className="mb-8 flex gap-1.5 overflow-x-auto pb-1 text-xs" aria-label="Recovery lifecycle progress" style={page === 'Live Run' ? { display: 'none' } : undefined}>
            {stages.map((s, i) => (
              <li key={s} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 ${stageDone[i] ? 'border-[#bfe4d8] bg-[#e0f3eb] text-[#24674f]' : 'border-[#d8cbf5] bg-[#f3eefc] text-[#63508d]'}`}>
                <span className="font-mono">{String(i + 1).padStart(2, '0')}</span>{s}{stageDone[i] && <Icon name="check" size={12} />}
              </li>
            ))}
          </ol>

          <View {...props} />

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bda9ce] bg-[#ded0ef] px-5 py-4 text-xs text-[#5c4274]">
            <span className="font-medium">A little less apocalypse. A lot more undo.</span>
            <span className="flex items-center gap-4"><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#695083]" />Simulated data. Real peace of mind.</span><button onClick={demo.reset} className="min-h-11 font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-[#7651c7]">Reset demo</button></span>
          </footer>
        </main>
      </div>

      {demo.toast && <div role="status" className="fixed right-5 bottom-5 z-50 max-w-sm rounded-lg bg-[#2d2340] p-4 text-sm text-white shadow-lg">{demo.toast}</div>}
      {approval && <ApprovalModal kind={approval} onClose={() => setApproval(null)} onConfirm={note => (approval === 'fix' ? demo.approveFix(note) : demo.approveRecovery(note))} />}
    </div>
  );
}

export default App;
