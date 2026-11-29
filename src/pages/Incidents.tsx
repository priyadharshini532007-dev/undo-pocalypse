import { Fragment, useState } from 'react';
import { incidentRows, type Severity } from '../data';
import type { PageProps } from './types';
import { Badge, EmptyNote, Icon, Search, SectionTitle, button, card } from '../components/ui';

const severities: ('All' | Severity)[] = ['All', 'High', 'Medium', 'Low'];

function exportCsv(rows: typeof incidentRows) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [['id', 'title', 'service', 'severity', 'detected', 'status', 'affected_records'].join(',')]
    .concat(rows.map(r => [r.id, r.title, r.service, r.severity, r.time, r.status, r.affected].map(esc).join(',')));
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'incident-register.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function Incidents({ demo, go }: PageProps) {
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState<'All' | Severity>('All');
  const [status, setStatus] = useState('All');
  const [expanded, setExpanded] = useState<string | null>('INC-024');

  const rows = incidentRows.filter(r =>
    `${r.title} ${r.service} ${r.id}`.toLowerCase().includes(query.toLowerCase()) &&
    (severity === 'All' || r.severity === severity) &&
    (status === 'All' || r.status === status));
  const active = (id: string) => (id === 'INC-024' && demo.approved ? 'Resolved' : incidentRows.find(r => r.id === id)!.status);
  const logs = [
    ['10:42:08.112', 'payment.commit', '200 OK', false],
    ['10:42:08.201', 'event.publish', 'accepted', false],
    ['10:42:08.244', 'registration.consume', 'DB_TIMEOUT', true],
    ['10:42:08.250', 'integrity.alert', 'drift_detected', true],
  ] as const;
  const steps = [['10:42:08', 'Payment committed', true], ['10:42:08', 'Registration write failed', false], ['10:42:11', 'Integrity monitor alerted', true], ['10:44:19', 'Root cause identified', true]] as const;

  return (
    <section className={card}>
      <SectionTitle
        title="Incident register"
        sub="One active incident. Every failure accounted for."
        right={<button className={button} onClick={() => exportCsv(incidentRows)}><Icon name="download" />Export report</button>}
      />
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter by severity">
        {severities.map(s => {
          const count = s === 'All' ? incidentRows.length : incidentRows.filter(r => r.severity === s).length;
          return <button key={s} aria-pressed={severity === s} onClick={() => setSeverity(s)} className={`${button} min-h-9! px-3! ${severity === s ? 'bg-[#e8dcf5]! border-[#7651c7]!' : ''}`}>{s}<span className="rounded bg-black/10 px-1.5 text-xs">{count}</span></button>;
        })}
      </div>
      <div className="mb-5 flex flex-wrap gap-3">
        <Search value={query} set={setQuery} placeholder="Search incidents or services…" />
        <select aria-label="Filter incident status" value={status} onChange={e => setStatus(e.target.value)} className={button}>
          <option>All</option><option>In recovery</option><option>Resolved</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-y border-[#e7e9df] text-xs">
              {['Incident / description', 'Severity', 'Service', 'Detected', 'Status', 'Records', ''].map(t => <th className="px-3 py-3 font-medium" key={t}>{t}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => {
              const open = expanded === r.id;
              const st = active(r.id);
              return (
                <Fragment key={r.id}>
                  <tr className="border-b border-[#edf0e7]">
                    <td className="min-w-64 px-3 py-5"><div className="mb-1 font-mono text-xs text-[#828777]">{r.id}</div>{r.title}</td>
                    <td className="px-3"><Badge tone={r.severity === 'High' ? 'orange' : 'gray'}>{r.severity}</Badge></td>
                    <td className="px-3">{r.service}</td>
                    <td className="px-3 font-mono text-xs">{r.time}</td>
                    <td className="px-3"><Badge tone={st === 'Resolved' ? 'green' : 'orange'}>{st}</Badge></td>
                    <td className="px-3 font-medium">{r.affected}</td>
                    <td className="px-3"><button aria-label={`${open ? 'Hide' : 'Show'} details for ${r.id}`} aria-expanded={open} className={button} onClick={() => setExpanded(open ? null : r.id)}><Icon name="chevron" className={`transition-transform ${open ? 'rotate-90' : ''}`} /></button></td>
                  </tr>
                  {open && (
                    <tr className="border-b border-[#edf0e7] bg-[#faf7ff]">
                      <td colSpan={7} className="px-3 py-5">
                        <p className="max-w-3xl text-sm leading-7 text-[#645b70]">{r.summary}</p>
                        {r.id === 'INC-024' ? (
                          <div className="mt-5 grid gap-5 lg:grid-cols-2">
                            <div>
                              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Icon name="terminal" size={16} />Live event logs</h3>
                              <div className="space-y-1 rounded-md bg-[#2d2340] p-4 font-mono text-xs leading-6 text-[#e0dcee]">
                                {logs.map(([t, ev, res, bad]) => <p key={t}><span className="text-[#9a8db5]">{t}</span> {ev} <b className={bad ? 'text-[#ff9c82]' : 'text-[#def58b]'}>{res}</b></p>)}
                              </div>
                            </div>
                            <div>
                              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Icon name="clock" size={16} />Incident timeline</h3>
                              <ol className="space-y-3 text-sm">
                                {steps.map(([t, label, ok]) => <li key={label} className="flex items-center gap-3"><span className={`h-2 w-2 rounded-full ${ok ? 'bg-[#6b9d88]' : 'bg-[#c8754e]'}`} /><span className="font-mono text-xs text-[#7b8074]">{t}</span>{label}</li>)}
                              </ol>
                            </div>
                          </div>
                        ) : null}
                        {r.id === 'INC-024' && <button className={`${button} mt-5`} onClick={() => go('Investigation')}>Open investigation <Icon name="arrow" /></button>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <EmptyNote>No incidents match your filters.</EmptyNote>}
      </div>
    </section>
  );
}
