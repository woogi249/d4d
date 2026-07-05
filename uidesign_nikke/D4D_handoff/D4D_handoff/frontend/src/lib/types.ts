export type RiskTier = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'CLEAR';
export type Module = 'cds' | 'ub' | 'cl' | 'cb';
export type Freshness = 'active' | 'recent' | 'aged' | 'stale';

export interface ExposureCounts {
  cds: number;
  ub: number;
  cl: number;
  cb: number;
}

export interface VendorRisk {
  id: string;
  name: string;
  domain: string;
  tier: 0 | 1 | 2;
  synthetic: boolean;
  programs: string[];
  supplies_to: string[];
  criticality: string;
  risk_score: number;
  risk_tier: RiskTier;
  active_compromise: boolean;
  exposure_counts: ExposureCounts;
  top_reasons: string[];
  first_seen: string | null;
  last_seen: string | null;
}

export interface ScoreBreakdown {
  label: string;
  value: number;
  detail: string;
}

export interface Exposure {
  id: string;
  vendor_id: string;
  module: Module;
  module_label: string;
  kind: string;
  asset: string;
  asset_type: string;
  asset_criticality: string;
  username: string;
  password_available: boolean;
  password_masked: string;
  malware: string | null;
  device_id: string | null;
  ip: string | null;
  country: string;
  leaked_date: string;
  days_old: number;
  freshness: Freshness;
  active_compromise: boolean;
  severity: string;
  score_contribution: number;
  source_confidence: string;
}

export interface Identity {
  identity_key: string;
  kind: string;
  label: string;
  vendors_affected: string[];
  exposure_ids: string[];
  note: string;
}

export interface TimelineEvent {
  date: string;
  label_date: string;   // MM.DD
  label: string;
  severity: string;     // 관찰 | 주의 | 경고 | 긴급
  source: string;
  confidence: string;   // 확정 | 추정 | 공공
  active: boolean;
  verdict?: string | null;
}

export interface VendorDetail extends VendorRisk {
  score_breakdown: ScoreBreakdown[];
  inherited_from: string[];
  exposures: Exposure[];
  identities: Identity[];
  recommended_actions: string[];
  timeline: TimelineEvent[];
}

export interface TierCounts {
  CRITICAL: number;
  HIGH: number;
  MEDIUM: number;
  LOW: number;
  CLEAR: number;
}

export interface VendorsSummary {
  total_vendors: number;
  monitored_suppliers: number;
  total_exposures: number;
  active_compromises: number;
  new_last_7d: number;
  tier_counts: TierCounts;
}

export interface VendorsResponse {
  generated_at: string;
  mode: string;
  summary: VendorsSummary;
  vendors: VendorRisk[];
}

export interface GraphNode {
  id: string;
  name: string;
  tier: 0 | 1 | 2;
  risk_tier: RiskTier;
  risk_score: number;
  active_compromise: boolean;
  synthetic: boolean;
}

export interface GraphEdge {
  source: string;
  target: string;
  risk_flow: number;
  active_path: boolean;
}

export interface GraphResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AlertResponse {
  vendor_id: string;
  vendor_name: string;
  generated_by: string;
  ciso_email_subject: string;
  ciso_email_body: string;
  authority_report_title: string;
  authority_report_body: string;
  checklist: string[];
}

// ---- UI helpers --------------------------------------------------------

export const RISK_TIER_META: Record<RiskTier, {
  text: string;
  bg: string;
  border: string;
  nodeBg: string;
  label: string;
}> = {
  CRITICAL: {
    text: '#f87171',
    bg: 'rgba(239,68,68,0.10)',
    border: 'rgba(239,68,68,0.35)',
    nodeBg: '#331f24',
    label: '긴급',
  },
  HIGH: {
    text: '#fb923c',
    bg: 'rgba(245,158,11,0.12)',
    border: 'rgba(245,158,11,0.35)',
    nodeBg: '#332a1c',
    label: '경고',
  },
  MEDIUM: {
    text: '#facc15',
    bg: 'rgba(202,138,4,0.12)',
    border: 'rgba(202,138,4,0.32)',
    nodeBg: '#312b1a',
    label: '주의',
  },
  LOW: {
    text: '#8b919c',
    bg: 'rgba(107,116,128,0.08)',
    border: 'rgba(107,116,128,0.2)',
    nodeBg: '#2b2833',
    label: '관찰',
  },
  CLEAR: {
    text: '#4ade80',
    bg: 'rgba(34,197,94,0.09)',
    border: 'rgba(34,197,94,0.25)',
    nodeBg: '#1f2f26',
    label: '정상',
  },
};

export const MODULE_META: Record<Module, {
  short: string;
  color: string;
  bgColor: string;
  label: string;
}> = {
  cds: { short: 'CDS', color: '#f87171', bgColor: 'rgba(239,68,68,0.14)', label: '스틸러 감염기기' },
  ub: { short: 'UB', color: '#8e97b3', bgColor: 'rgba(93,101,128,0.12)', label: '언더그라운드' },
  cl: { short: 'CL', color: '#facc15', bgColor: 'rgba(202,138,4,0.14)', label: '유출 자격증명' },
  cb: { short: 'CB', color: '#9aa1ac', bgColor: 'rgba(88,94,105,0.12)', label: '콤보리스트' },
};

export const TIER_META: Record<0 | 1 | 2, { short: string; label: string }> = {
  0: { short: 'T0', label: 'Prime' },
  1: { short: 'T1', label: '1차 협력사' },
  2: { short: 'T2', label: '2차 협력사' },
};

export function getRiskColor(tier: RiskTier): string {
  return RISK_TIER_META[tier]?.text ?? '#7a8fa6';
}

export function formatDaysOld(days: number, freshness: Freshness): string {
  if (days === 0) return '오늘';
  if (days === 1) return '1일 전';
  if (days < 7) return `${days}일 전`;
  if (days < 30) return `${Math.round(days / 7)}주 전`;
  if (days < 365) return `${Math.round(days / 30)}개월 전`;
  return `${Math.round(days / 365)}년 전`;
}

export function freshnessLabel(f: Freshness): { label: string; color: string } {
  const map: Record<Freshness, { label: string; color: string }> = {
    active: { label: '활성', color: '#f87171' },
    recent: { label: '최근', color: '#fb923c' },
    aged: { label: '경과', color: '#facc15' },
    stale: { label: '오래됨', color: '#8b919c' },
  };
  return map[f];
}
