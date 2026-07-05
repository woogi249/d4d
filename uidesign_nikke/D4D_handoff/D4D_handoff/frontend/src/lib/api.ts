import type {
  VendorsResponse,
  GraphResponse,
  VendorDetail,
  AlertResponse,
  ScoreBreakdown,
  TimelineEvent,
  VendorRisk,
} from './types';

// Static fallback payloads (bundled at build time — demo never goes blank)
import vendorsSample from '../../samples/vendors.json';
import graphSample from '../../samples/graph.json';
import vendorDetailSample from '../../samples/vendor_detail.json';
import alertSample from '../../samples/alert.json';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? 'http://127.0.0.1:8077';

async function fetchWithFallback<T>(url: string, fallback: T): Promise<T> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch {
    console.warn(`[CANARY] Falling back to sample data for: ${url}`);
    return fallback;
  }
}

function fallbackVendorDetail(id: string): VendorDetail {
  const sample = vendorDetailSample as unknown as VendorDetail;
  if (sample.id === id) return sample;

  const vendor = (vendorsSample as unknown as VendorsResponse).vendors.find((item) => item.id === id);
  if (!vendor) return sample;

  return {
    ...vendor,
    score_breakdown: buildScoreBreakdown(vendor),
    inherited_from: extractInheritedSources(vendor),
    exposures: [],
    identities: [],
    recommended_actions: buildRecommendedActions(vendor),
    timeline: buildTimeline(vendor),
  };
}

function buildScoreBreakdown(vendor: VendorRisk): ScoreBreakdown[] {
  const counts = vendor.exposure_counts;
  const raw: ScoreBreakdown[] = [
    {
      label: 'Compromised Dataset · 스틸러 감염기기',
      value: counts.cds * 12,
      detail: `${counts.cds}건`,
    },
    {
      label: 'Underground Breach · 지하포럼 유출',
      value: counts.ub * 8,
      detail: `${counts.ub}건`,
    },
    {
      label: 'Credential Lookout · 유출 자격증명',
      value: counts.cl * 2.2,
      detail: `${counts.cl}건`,
    },
    {
      label: 'Combo Binder · 콤보리스트',
      value: counts.cb * 0.7,
      detail: `${counts.cb}건`,
    },
    {
      label: '활성 침해 가중',
      value: vendor.active_compromise ? 22 : 0,
      detail: vendor.active_compromise ? '활성 신호' : '없음',
    },
    {
      label: '공급망 위험 전파',
      value: hasPropagation(vendor) ? Math.max(12, vendor.risk_score * 0.45) : 0,
      detail: hasPropagation(vendor) ? '상·하위 협력사 전파' : '없음',
    },
  ].filter((item) => item.value > 0);

  if (raw.length === 0) {
    return [{
      label: '잔여 모니터링 위험',
      value: Math.max(vendor.risk_score, 0.1),
      detail: vendor.top_reasons[0] ?? '노출 없음',
    }];
  }

  const rawTotal = raw.reduce((sum, item) => sum + item.value, 0);
  const scale = vendor.risk_score > 0 && rawTotal > 0 ? vendor.risk_score / rawTotal : 1;
  return raw.map((item) => ({
    ...item,
    value: Number((item.value * scale).toFixed(1)),
  }));
}

function buildTimeline(vendor: VendorRisk): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  if (vendor.first_seen) {
    events.push({
      date: vendor.first_seen,
      label_date: formatTimelineDate(vendor.first_seen),
      label: `${vendor.name} 최초 약신호 관측`,
      severity: '관찰',
      source: 'CANARY exposure index',
      confidence: '추정',
      active: false,
      verdict: vendor.top_reasons[0] ?? null,
    });
  }

  const exposureTotal =
    vendor.exposure_counts.cds +
    vendor.exposure_counts.ub +
    vendor.exposure_counts.cl +
    vendor.exposure_counts.cb;

  if (exposureTotal > 0 && vendor.last_seen && vendor.last_seen !== vendor.first_seen) {
    events.push({
      date: vendor.last_seen,
      label_date: formatTimelineDate(vendor.last_seen),
      label: `누적 자격증명 노출 ${exposureTotal}건으로 위험점수 재산정`,
      severity: vendor.risk_score >= 50 ? '경고' : '주의',
      source: 'Credential correlation',
      confidence: '확정',
      active: false,
      verdict: `CDS ${vendor.exposure_counts.cds} · CL ${vendor.exposure_counts.cl} · CB ${vendor.exposure_counts.cb}`,
    });
  }

  if (hasPropagation(vendor)) {
    events.push({
      date: vendor.last_seen ?? vendor.first_seen ?? '2026-07-04',
      label_date: '전파',
      label: vendor.top_reasons.find((reason) => reason.includes('위험 전파')) ?? '공급망 위험 전파 감지',
      severity: vendor.risk_score >= 50 ? '긴급' : '경고',
      source: 'Supply-chain propagation',
      confidence: '확정',
      active: vendor.active_compromise,
      verdict: '점수 가중 반영',
    });
  }

  if (vendor.active_compromise) {
    events.push({
      date: vendor.last_seen ?? '2026-07-04',
      label_date: formatTimelineDate(vendor.last_seen) || '활성',
      label: vendor.top_reasons.find((reason) => reason.includes('활성 침해')) ?? '활성 침해 신호 유지',
      severity: '긴급',
      source: 'Compromised Dataset',
      confidence: '확정',
      active: true,
      verdict: '즉시 조치 필요',
    });
  }

  if (events.length === 0) {
    events.push({
      date: '2026-07-04',
      label_date: '현재',
      label: '관측 가능한 자격증명 노출 없음',
      severity: '관찰',
      source: 'CANARY baseline',
      confidence: '추정',
      active: false,
      verdict: '정상 모니터링',
    });
  }

  return events;
}

function buildRecommendedActions(vendor: VendorRisk): string[] {
  if (vendor.active_compromise) {
    return [
      '[즉시] 노출 계정 비밀번호 강제 초기화 및 세션 무효화',
      '[즉시] 감염 의심 단말 격리 및 로그인·VPN 접속 로그 소급 점검',
      '[24시간 내] MFA 적용 여부 점검 및 미적용 계정 차단',
      '[상시] 해당 도메인 신규 노출 지속 모니터링',
    ];
  }

  if (vendor.risk_score >= 30 || hasPropagation(vendor)) {
    return [
      '[24시간 내] 노출 계정 소유자 확인 및 비밀번호 재설정',
      '[24시간 내] 공급망 전파 경로 확인',
      '[상시] 신규 유출 자격증명 알림 구독',
    ];
  }

  return [
    '[상시] 공개 유출 자격증명 모니터링 유지',
    '[정기] 주요 계정 MFA 적용 상태 점검',
  ];
}

function extractInheritedSources(vendor: VendorRisk): string[] {
  return vendor.top_reasons.flatMap((reason) => {
    const marker = '위험 전파:';
    if (!reason.includes(marker)) return [];
    return reason
      .split(marker)[1]
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  });
}

function hasPropagation(vendor: VendorRisk): boolean {
  return vendor.top_reasons.some((reason) => reason.includes('위험 전파'));
}

function formatTimelineDate(date: string | null): string {
  if (!date) return '';
  const [, month, day] = date.split('-');
  return month && day ? `${month}.${day}` : date;
}

export async function fetchVendors(): Promise<VendorsResponse> {
  return fetchWithFallback(
    `${API_BASE}/api/vendors`,
    vendorsSample as unknown as VendorsResponse,
  );
}

export async function fetchGraph(): Promise<GraphResponse> {
  return fetchWithFallback(
    `${API_BASE}/api/graph`,
    graphSample as unknown as GraphResponse,
  );
}

export async function fetchVendorDetail(id: string): Promise<VendorDetail> {
  return fetchWithFallback(
    `${API_BASE}/api/vendors/${id}`,
    fallbackVendorDetail(id),
  );
}

export async function postAlert(id: string): Promise<AlertResponse> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${API_BASE}/api/vendors/${id}/alert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as AlertResponse;
  } catch {
    console.warn('[CANARY] Alert API failed, using sample alert data');
    return alertSample as unknown as AlertResponse;
  }
}
