import type { ApprovalKind } from '../components/ApprovalModal';
import type { Page } from '../data';
import type { Demo } from '../useDemo';

export interface PageProps {
  demo: Demo;
  go: (page: Page) => void;
  openApproval: (kind: ApprovalKind) => void;
}
