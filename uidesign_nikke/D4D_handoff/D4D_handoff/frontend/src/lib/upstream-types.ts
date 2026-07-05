// ── Upstream supply-chain soundness types ─── NIKKE 6축 43지표 ──

export interface SixQuestion {
  id: string;
  pillar: string;
  pillar_en: string;
  question: string;
  risk: string;
  axes: string[];
  verification?: string[];
}

export interface SixScorecard {
  id: string;
  pillar: string;
  en: string;
  question: string;
  failure_type: string;
  axes: string[];
  verification: string[] | null;
  avg_risk: number;
  grade: string;
}

export interface IntegritySummary {
  verified: number;
  unverified: number;
  mismatch: number;
}

export interface UpstreamSummary {
  prime: string;
  generated: string;
  mode: string;
  fx_live: boolean;
  framework: string;
  n_suppliers: number;
  n_divisions: number;
  n_axes: number;
  n_indicators: number;
  live_indicators_per_supplier: number;
  grade_counts: Record<string, number>;
  active_compromises?: number;
  systemic_weak_axis: string;
  six_questions: SixQuestion[];
  six_scorecard?: SixScorecard[];
  integrity_summary?: IntegritySummary;
  anchor_note?: string;
  modules: Record<string, string>;
}

export interface PrimeNode {
  id: string;
  name: string;
  corp_code: string;
  stock_code: string;
  note: string;
}

export interface SupplierNodeBrief {
  name: string;
  corp_code: string;
  composite_risk: number;
  grade: string;
  weakest_axis: string;
}

export interface WeaponGroup {
  weapon: string;
  suppliers: SupplierNodeBrief[];
}

export interface Division {
  division: string;
  label: string;
  avg_risk: number;
  grade: string;
  weapons: WeaponGroup[];
}

export interface DrillTree {
  prime: PrimeNode;
  divisions: Division[];
}

export interface RollupItem {
  id: string;
  name: string;
  pillar: string;
  avg_risk: number;
  worst: number;
  n_critical: number;
  severity: string;
}

export interface UpstreamTreeResponse {
  summary: UpstreamSummary;
  tree: DrillTree;
  rollup: RollupItem[];
}

export interface ActiveSignal {
  key: string;
  name: string;
  unit: string;
  value: number;
  threshold?: number;
  fired: boolean;
  detail: string;
  ip_score?: number;
  category?: string;
}

export interface ActiveMethod {
  key: string;
  name: string;
  type: string; // 확정 | 통제 | 수집
  desc: string;
}

export interface Feed {
  id: string;
  name: string;
}

export interface IndicatorItem {
  id: string;
  name: string;
  risk: number;
  severity: string;
  value: string;
  confidence: '확정' | '추정';
  live: boolean;
  source: string;
  importance: '상' | '중' | '하';
  modules: number[];
  materiality?: string;
  assessment?: string;
  standards?: string[];
  provenance?: string[];
  pillar?: string;
  feeds?: Feed[];
  access_tier?: number;
  note?: string | null;
  // 능동 탐지(Active Defense) 계층 — CYB-01/02
  signals?: ActiveSignal[];
  methods?: ActiveMethod[];
  active_compromise?: boolean;
}

export interface Axis {
  axis: string;
  code: string;
  pillar: string;
  pillar_en: string;
  question: string;
  primary_source: string;
  assessment?: string;
  materiality_lean?: string;
  weight: number;
  risk: number;
  severity: string;
  live_count: number;
  total_count: number;
  indicators: IndicatorItem[];
}

export interface Financials {
  available: boolean;
  year: string;
  assets: number | null;
  liabilities: number | null;
  equity: number | null;
  sales: number | null;
  operating_income: number | null;
  net_income: number | null;
  debt_ratio: number | null;
  operating_margin: number | null;
  net_margin: number | null;
}

export interface IntegrityVerification {
  key: string;
  name: string;
  target: string;
  source: string;
  tier: number;
  verdict: '확인' | '미확인' | '불일치';
  risk: number;
  detail: string;
  confidence: '확정' | '추정';
  live: boolean;
}

export interface IntegrityEvidenceIndicator {
  id: string;
  name: string;
  risk: number;
  severity: string;
}

export interface SupplierIntegrity {
  pillar: string;
  question: string;
  failure_type: string;
  cross_cutting: boolean;
  risk: number;
  verdict: '확인' | '미확인' | '불일치';
  grade: string;
  verifications: IntegrityVerification[];
  evidence_indicators: IntegrityEvidenceIndicator[];
}

export interface SupplierFull extends SupplierNodeBrief {
  stock_code: string;
  part: string;
  divisions: string[];
  weapons: string[];
  financials: Financials;
  axes: Axis[];
  weakest_axis_id: string;
  live_indicator_count: number;
  active_compromise?: boolean;
  active_defense_actions?: string[];
  integrity?: SupplierIntegrity;
  notice?: string;
  approval_required?: boolean;
  mgmt?: string;
  flow?: NoticeFlow;
  approval?: { approved: boolean; approver: string; approved_at: string } | null;
}

export interface NoticeFlow {
  steps: string[];
  current: string;
  current_index: number;
  approval_required: boolean;
  approved: boolean;
}

export interface UpstreamSuppliersResponse {
  summary: UpstreamSummary;
  suppliers: SupplierFull[];
}

// ── Prime contractor metadata ─────────────────────────────────────────────

export interface PrimeMeta {
  id: string;
  name: string;
  short: string;
  stock_code: string;
  note: string;
}

export interface PrimesResponse {
  primes: PrimeMeta[];
  default: string;
}

// ── Color helpers ──────────────────────────────────────────────────────────

export function gradeColor(grade: string): string {
  switch (grade) {
    case '긴급': return '#f87171';
    case '경고': return '#f59e0b';
    case '주의': return '#facc15';
    case '관찰': return '#4ade80';
    default: return '#8b919c';
  }
}

export function riskColor(risk: number): string {
  if (risk >= 70) return '#f87171';
  if (risk >= 50) return '#f59e0b';
  if (risk >= 30) return '#facc15';
  return '#4ade80';
}

export function severityColor(severity: string): string {
  switch (severity) {
    case '직접 침해': return '#f87171';
    case '구조 결함': return '#f59e0b';
    case '절차 미비': return '#facc15';
    case '정상': return '#4ade80';
    default: return '#8b919c';
  }
}

export function severityLabel(severity: string): string {
  switch (severity) {
    case '직접 침해': return 'DIRECT';
    case '구조 결함': return 'STRUCT';
    case '절차 미비': return 'PROC';
    case '정상': return 'CLEAR';
    default: return severity;
  }
}

export function formatKRW(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000_000) {
    return `${sign}${(abs / 1_000_000_000_000).toFixed(1)}조`;
  }
  if (abs >= 100_000_000) {
    return `${sign}${Math.round(abs / 100_000_000)}억`;
  }
  if (abs >= 10_000) {
    return `${sign}${Math.round(abs / 10_000)}만`;
  }
  return `${sign}${Math.round(abs).toLocaleString()}`;
}
