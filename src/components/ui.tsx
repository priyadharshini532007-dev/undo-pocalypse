import type { ReactNode } from 'react';
import type { IconName } from '../data';

const paths: Record<IconName, string> = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  alert: 'M12 3 2 21h20L12 3Z M12 9v5 M12 17h.01',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  code: 'm8 5-7 7 7 7 M16 5l7 7-7 7 M14 3l-4 18',
  layers: 'm12 2 10 5-10 5L2 7l10-5Z M2 12l10 5 10-5 M2 17l10 5 10-5',
  recover: 'M3 10a9 9 0 1 1 1 8 M3 3v7h7 M12 7v5l3 2',
  shield: 'm12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z m-4 10 3 3 5-6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2',
  arrow: 'M4 12h16 m-6-6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
  chevron: 'm9 5 7 7-7 7',
  close: 'm6 6 12 12 M6 18 18 6',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  play: 'M8 5l11 7-11 7V5Z',
  terminal: 'm5 7 4 4-4 4 M11 17h7 M3 4h18v16H3z',
  spark: 'm12 3-1.5 5.5L5 10l5.5 1.5L12 17l1.5-5.5L19 10l-5.5-1.5L12 3Z',
  database: 'M4 5c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Z M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5 M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  download: 'M12 3v12 m-5-5 5 5 5-5 M4 21h16',
};

export function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export type Tone = 'green' | 'orange' | 'gray';

export function Badge({ children, tone = 'green' }: { children: ReactNode; tone?: Tone }) {
  const color = tone === 'green' ? 'bg-[#e0f5e9] text-[#246343]' : tone === 'orange' ? 'bg-[#ffeadc] text-[#a33e19]' : 'bg-[#eee9fc] text-[#63508d]';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${color}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export const button =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#cfc3e4] bg-[#fffdf8] px-4 text-sm font-medium transition duration-200 hover:bg-[#eee5fc] hover:shadow-[2px_3px_0_#d6c9ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7651c7] disabled:cursor-not-allowed disabled:opacity-60';
export const primary = `${button} border-transparent bg-[#6842d9]! text-white hover:-translate-y-0.5 hover:bg-[#5330b9]! hover:shadow-md active:translate-y-0 motion-reduce:transform-none disabled:hover:translate-y-0`;
export const card = 'rounded-lg border border-[#dde1d5] bg-white p-6';

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-[#bcb0ce]/50 pb-5">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-6 rounded-full bg-[#7953c4]" />
          <span className="h-1.5 w-2 rounded-full bg-[#d88e72]" />
          <span className="h-1.5 w-2 rounded-full bg-[#6b9d88]" />
        </div>
        <h2 className="text-[18px] font-semibold tracking-[-.03em] text-[#37284f]">{title}</h2>
        {sub && <p className="mt-1.5 text-sm leading-6 text-[#645b70]">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Search({ value, set, placeholder }: { value: string; set: (v: string) => void; placeholder: string }) {
  return (
    <div className="flex min-h-11 w-full max-w-md items-center gap-3 rounded-md border border-[#dde2d3] bg-white px-3 text-[#7a846d] focus-within:ring-2 focus-within:ring-[#a4b38f]">
      <Icon name="search" />
      <input aria-label={placeholder} value={value} onChange={e => set(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-sm text-[#38452f] outline-none placeholder:text-[#7a846d]" />
    </div>
  );
}

export function Meter({ value, tone = 'green' }: { value: number; tone?: 'green' | 'orange' }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-[#efeee7]" role="presentation">
      <div className={`h-full rounded-full transition-[width] duration-700 ${tone === 'orange' ? 'bg-[#c8754e]' : 'bg-[#879772]'}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="py-10 text-center text-sm text-[#72796a]">{children}</p>;
}

export function CodeBlock({ code, mode }: { code: string; mode: 'old' | 'new' }) {
  return (
    <pre className={`overflow-x-auto py-4 font-mono text-sm leading-8 ${mode === 'old' ? 'bg-[#fcf4ed] text-[#86583f]' : 'bg-[#f0f5ea] text-[#4c6640]'}`}>
      {code.split('\n').map((line, i) => (
        <div key={i} className="flex px-4">
          <span className="w-8 shrink-0 select-none text-[#a39aa8]">{String(i + 1).padStart(2, '0')}</span>
          <code className="whitespace-pre">{line || ' '}</code>
        </div>
      ))}
    </pre>
  );
}
