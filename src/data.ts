export type Page =
  | 'Overview'
  | 'Live Run'
  | 'Incidents'
  | 'Investigation'
  | 'Fix Verification'
  | 'Data Reconstruction'
  | 'Recovery Planner'
  | 'Security'
  | 'Audit History';

export type IconName =
  | 'grid' | 'alert' | 'search' | 'code' | 'layers' | 'recover' | 'shield' | 'clock'
  | 'arrow' | 'check' | 'chevron' | 'close' | 'bell' | 'lock' | 'eye' | 'play'
  | 'terminal' | 'spark' | 'database' | 'download';

export const nav: { title: Page; icon: IconName }[] = [
  { title: 'Overview', icon: 'grid' },
  { title: 'Live Run', icon: 'play' },
  { title: 'Incidents', icon: 'alert' },
  { title: 'Investigation', icon: 'search' },
  { title: 'Fix Verification', icon: 'code' },
  { title: 'Data Reconstruction', icon: 'layers' },
  { title: 'Recovery Planner', icon: 'recover' },
  { title: 'Security', icon: 'shield' },
  { title: 'Audit History', icon: 'clock' },
];

export const descriptions: Record<Page, string> = {
  'Live Run': 'Runs the real backend pipeline against a simulated failure.',
  Overview: 'A clear picture of what happened. A safe path to what’s next.',
  Incidents: 'Detect failures. Understand their reach. Coordinate the response.',
  Investigation: 'Follow the evidence from the first event to the missing record.',
  'Fix Verification': 'Prove the fix before you repair the damage.',
  'Data Reconstruction': 'Rebuild the expected state, without touching production.',
  'Recovery Planner': 'Review the evidence. Approve the recovery. Stay in control.',
  Security: 'Recovery is powerful. Its boundaries should be explicit.',
  'Audit History': 'An accountable record of every step, from detection to recovery.',
};

export const pageMoods: Record<Page, { paper: string; accent: string; label: string; mark: string; tint: string }> = {
  'Live Run': { paper: '#e4edf7', accent: '#365c94', label: 'REAL BACKEND', mark: '00', tint: '#d1e2f5' },
  Overview: { paper: '#eee5f8', accent: '#6941ba', label: 'THE COMMAND CENTRE', mark: '01', tint: '#e5d8f7' },
  Incidents: { paper: '#f7e6db', accent: '#a9492c', label: 'KNOW WHAT BROKE', mark: '02', tint: '#f6d4bf' },
  Investigation: { paper: '#e4edf7', accent: '#365c94', label: 'FOLLOW THE EVIDENCE', mark: '03', tint: '#d1e2f5' },
  'Fix Verification': { paper: '#e9e5f7', accent: '#6941ba', label: 'PROVE THE FIX', mark: '04', tint: '#dfd5f5' },
  'Data Reconstruction': { paper: '#e0efe8', accent: '#296b53', label: 'REBUILD WITH CERTAINTY', mark: '05', tint: '#c8e7d8' },
  'Recovery Planner': { paper: '#edf0dc', accent: '#526b28', label: 'MAKE YOUR COMEBACK', mark: '06', tint: '#deebaf' },
  Security: { paper: '#e0eeee', accent: '#276768', label: 'POWER WITH BOUNDARIES', mark: '07', tint: '#c8e5e2' },
  'Audit History': { paper: '#f4e5eb', accent: '#94466a', label: 'NOTHING LOST TO HISTORY', mark: '08', tint: '#efd1df' },
};

export const records = Array.from({ length: 40 }, (_, i) => ({
  id: `REG-${1041 + i}`,
  payment: `PAY-${8041 + i}`,
  event: `evt_${9201 + i}`,
  email: `customer${i + 1}@••••.com`,
  held: i >= 35,
  amount: [49, 129, 79, 249][i % 4],
}));

export const READY_COUNT = records.filter(r => !r.held).length;
export const HELD_COUNT = records.filter(r => r.held).length;

export type Severity = 'High' | 'Medium' | 'Low';
export type IncidentStatus = 'In recovery' | 'Resolved';

export const incidentRows: {
  id: string; title: string; service: string; severity: Severity; time: string;
  status: IncidentStatus; affected: number; summary: string;
}[] = [
  { id: 'INC-024', title: 'Payment completed, registration not created', service: 'Registration Service', severity: 'High', time: '10:42:08', status: 'In recovery', affected: 40, summary: '40 payments lack registrations. The consumer acknowledged events after a database timeout and never retried.' },
  { id: 'INC-023', title: 'Elevated webhook delivery latency', service: 'Event Journal', severity: 'Medium', time: '09:18:32', status: 'Resolved', affected: 12, summary: 'Transient latency contained; all 12 delayed events were delivered and no records require recovery.' },
  { id: 'INC-022', title: 'Payment retry threshold exceeded', service: 'Payment Service', severity: 'Low', time: '08:06:14', status: 'Resolved', affected: 3, summary: 'Retry threshold tripped by a single merchant. Service is healthy and no records require recovery.' },
  { id: 'INC-021', title: 'Registration validation timeout', service: 'Data Validation', severity: 'Medium', time: '07:32:51', status: 'Resolved', affected: 8, summary: 'Validation queue drained after a scheduled scale-up. No customer-visible impact remained.' },
];

export const stages = ['Detection', 'Investigation', 'Fix Testing', 'Reconstruction', 'Approval', 'Recovery', 'Verification'] as const;
export type Stage = (typeof stages)[number];

export interface AuditEntry {
  time: string;
  title: string;
  detail: string;
  actor: string;
  stage: Stage;
}

export const initialAudit: AuditEntry[] = [
  { time: '10:44:19', title: 'Root cause identified', detail: 'Missing retry handling in registration event consumer', actor: 'Alex Morgan', stage: 'Investigation' },
  { time: '10:42:08', title: 'Inconsistency detected', detail: '40 successful payments without a corresponding registration', actor: 'Data validation', stage: 'Detection' },
];

export const services = [
  { title: 'Payment Service', detail: '1,000 payments captured', status: 'Healthy', tone: 'green', symbol: '▤', latency: '42 ms', epm: '2,418' },
  { title: 'Event Journal', detail: '1,000 events recorded', status: 'Healthy', tone: 'green', symbol: '≡', latency: '18 ms', epm: '2,418' },
  { title: 'Registration Service', detail: '40 registrations missing', status: 'Failure detected', tone: 'orange', symbol: '⌘', latency: '842 ms', epm: '2,378' },
  { title: 'Data Validation', detail: '40 inconsistencies found', status: 'Complete', tone: 'green', symbol: '✓', latency: '67 ms', epm: '960' },
  { title: 'Recovery', detail: `${READY_COUNT} ready · ${HELD_COUNT} held`, status: 'Awaiting approval', tone: 'gray', symbol: '↶', latency: '—', epm: '0' },
] as const;

export const integrityBars = [42, 55, 47, 68, 62, 75, 79, 72, 90, 84, 93, 88, 95, 91, 97, 62, 41, 78, 90, 94];
export const faultBars = new Set([15, 16]);

export const regressionTests: [string, number][] = [
  ['Successful payment creates registration', 18],
  ['Database timeout retries the event', 31],
  ['Duplicate event creates no duplicate record', 21],
  ['Failed transaction never acknowledges', 12],
  ['Replay preserves payment references', 27],
  ['Held records remain untouched', 9],
];

export const originalCode = `async function onPayment(event) {
  try {
    await createRegistration(event);
  } catch (error) {
    logger.error(error);
  }
  await event.ack();
}`;

export const proposedCode = `async function onPayment(event) {
  await db.transaction(async (tx) => {
    await upsertRegistration(tx, {
      paymentId: event.paymentId,
      idempotencyKey: event.id,
    });
  });
  await event.ack(); // retry on failure
}`;

export const securityControls = [
  { title: 'Data masking', desc: 'Customer identifiers are masked before appearing in logs or AI context.', foot: 'customer1@••••.com', icon: 'eye', state: 'Active' },
  { title: 'Access permissions', desc: 'Only workspace admins can approve a recovery. Every approval is attributed.', foot: 'Alex Morgan · Workspace admin', icon: 'shield', state: 'Enforced' },
  { title: 'Encryption', desc: 'Designed for encrypted transport and encrypted storage in a production deployment.', foot: 'TLS in transit · AES-256 at rest', icon: 'lock', state: 'Designed' },
  { title: 'Isolated recovery', desc: 'Replay runs against a database copy. Production writes require explicit human approval.', foot: 'Sandbox boundary enforced in demo', icon: 'database', state: 'Active' },
  { title: 'Secure AI processing', desc: 'AI proposes hypotheses, not data. Recorded events remain the reconstruction source of truth.', foot: 'No external AI calls in this prototype', icon: 'spark', state: 'Isolated' },
  { title: 'Audit protection', desc: 'Actions are timestamped and attributed. This demo stores approvals locally, not in an immutable server log.', foot: 'Local simulation · browser storage', icon: 'clock', state: 'Simulated' },
] as const satisfies readonly { title: string; desc: string; foot: string; icon: IconName; state: string }[];
