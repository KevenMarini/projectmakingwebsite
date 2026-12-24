export interface StageMeta {
  key: string;
  label: string;
  shortLabel: string;
  description: string;
  defaultProgress: number;
  badgeClass: string;
}

export const PROJECT_STAGES: StageMeta[] = [
  {
    key: 'submitted',
    label: 'Enquiry Received',
    shortLabel: 'Received',
    description: 'Your brief is saved and queued for review.',
    defaultProgress: 5,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  {
    key: 'under_review',
    label: 'Feasibility Check',
    shortLabel: 'Reviewing',
    description: 'Checking parts, deadline, and technical feasibility.',
    defaultProgress: 15,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    key: 'approved',
    label: 'Project Approved',
    shortLabel: 'Approved',
    description: 'Scope & estimate confirmed — ready to begin build.',
    defaultProgress: 30,
    badgeClass: 'bg-brand-50 text-brand-700 border-brand-200',
  },
  {
    key: 'in_progress',
    label: 'Making / Building',
    shortLabel: 'Building',
    description: 'Assembly, wiring, coding, and integration underway.',
    defaultProgress: 55,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    key: 'testing',
    label: 'Testing & Checks',
    shortLabel: 'Testing',
    description: 'Verifying circuits, firmware, or web responsiveness.',
    defaultProgress: 80,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    key: 'ready',
    label: 'Ready for Handover',
    shortLabel: 'Ready',
    description: 'Project is finished and ready for pickup/delivery.',
    defaultProgress: 95,
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  {
    key: 'delivered',
    label: 'Delivered / Completed',
    shortLabel: 'Delivered',
    description: 'Completed project handed over successfully.',
    defaultProgress: 100,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

export const EXTRA_STAGES: StageMeta[] = [
  {
    key: 'on_hold',
    label: 'On Hold',
    shortLabel: 'On Hold',
    description: 'Temporarily paused pending parts or confirmation.',
    defaultProgress: 30,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    key: 'rejected',
    label: 'Not Feasible / Closed',
    shortLabel: 'Closed',
    description: 'Unable to proceed with this brief at the moment.',
    defaultProgress: 0,
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
];

export const ALL_STAGES: StageMeta[] = [...PROJECT_STAGES, ...EXTRA_STAGES];

export function getStageMeta(key: string): StageMeta {
  return ALL_STAGES.find((s) => s.key === key) || PROJECT_STAGES[0];
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}
