'use client';

import { useState } from 'react';
import type { VendorDetail, Exposure, Identity } from '@/lib/types';
import {
  RISK_TIER_META,
  MODULE_META,
  TIER_META,
  getRiskColor,
  formatDaysOld,
  freshnessLabel,
} from '@/lib/types';

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex items-center gap-2 px-4 py-2 border-b"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
    >
      <div className="h-px flex-1" style={{ background: 'var(--border-muted)' }} />
      <span
        className="text-[9px] font-mono uppercase tracking-[0.22em] px-2"
        style={{ color: 'var(--text-muted)', letterSpacing: '0.22em' }}
      >
        {children}
      </span>
      <div className="h-px flex-1" style={{ background: 'var(--border-muted)' }} />
    </div>
  );
}

function ScoreBreakdownBar({ breakdown }: { breakdown: VendorDetail['score_breakdown'] }) {
  const total = breakdown.reduce((s, b) => s + b.value, 0);
  if (total === 0) return null;

  const SEGMENT_COLORS: Record<string, string> = {
    'Compromised Dataset': 'var(--risk-critical)',
    'Credential Lookout': 'var(--risk-medium)',
    'Combo Binder': 'var(--text-secondary)',
    'Underground': 'var(--text-secondary)',
    '활성 침해': 'var(--risk-high)',
    '공급망': 'var(--risk-medium)',
  };

  function getColor(label: string): string {
    for (const [key, color] of Object.entries(SEGMENT_COLORS)) {
      if (label.includes(key)) return color;
    }
    return 'var(--text-muted)';
  }

  const isSpecial = (label: string) =>
    label.includes('활성 침해') || label.includes('공급망');

  return (
    <div className="px-4 py-3">
      {/* Stacked bar */}
      <div className="flex overflow-hidden mb-3" style={{ height: '6px', gap: '1px' }}>
        {breakdown.map((seg, i) => {
          const pct = (seg.value / total) * 100;
          const color = getColor(seg.label);
          return (
            <div
              key={i}
              title={`${seg.label}: ${seg.value.toFixed(1)} (${seg.detail})`}
              style={{
                width: `${pct}%`,
                minWidth: '2px',
                background: color,
                opacity: isSpecial(seg.label) ? 1 : 0.65,
              }}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-1.5">
        {breakdown.map((seg, i) => {
          const color = getColor(seg.label);
          const special = isSpecial(seg.label);
          return (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="flex-none"
                  style={{ width: '6px', height: '6px', background: color, opacity: special ? 1 : 0.65 }}
                />
                <span
                  className="text-[11px] truncate"
                  style={{
                    color: special ? 'var(--text-bright)' : 'var(--text-secondary)',
                    fontWeight: special ? 600 : 400,
                  }}
                >
                  {seg.label}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-none">
                <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                  {seg.detail}
                </span>
                <span
                  className="text-[11px] font-mono tabular-nums font-semibold"
                  style={{ color, minWidth: '36px', textAlign: 'right' }}
                >
                  {seg.value.toFixed(1)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IdentityCard({
  identity,
}: {
  identity: Identity;
  allVendorNames: Record<string, string>;
}) {
  const count = identity.vendors_affected.length;
  return (
    <div
      className="mx-4 my-3"
      style={{
        background: 'rgba(239,68,68,0.04)',
        border: '1px solid rgba(239,68,68,0.2)',
      }}
    >
      {/* Hero stat */}
      <div
        className="px-4 pt-3 pb-2 border-b"
        style={{ borderColor: 'rgba(239,68,68,0.12)' }}
      >
        <div className="flex items-baseline gap-2">
          <span
            style={{
              fontFamily: 'var(--font-pretendard)',
              fontSize: '22px',
              fontWeight: 300,
              color: 'var(--risk-critical)',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            1대
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>감염 기기</span>
          <span style={{ color: 'var(--risk-high)', fontSize: '16px', fontWeight: 400 }}>→</span>
          <span
            style={{
              fontFamily: 'var(--font-pretendard)',
              fontSize: '22px',
              fontWeight: 300,
              color: 'var(--risk-critical)',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            {count}개
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>협력사 동시 유출</span>
        </div>
        <div className="mt-1 font-mono text-[11px]" style={{ color: 'var(--risk-high)' }}>
          {identity.label}
        </div>
      </div>

      {/* Note */}
      <div className="px-4 pt-2 pb-1">
        <div className="text-[11px]" style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {identity.note}
        </div>
      </div>

      {/* Affected vendor chips */}
      <div className="px-4 pb-3 pt-1 flex flex-wrap gap-1.5">
        {identity.vendors_affected.map((vid) => (
          <span
            key={vid}
            className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono border"
            style={{
              background: 'rgba(239,68,68,0.06)',
              borderColor: 'rgba(239,68,68,0.18)',
              color: 'var(--risk-critical)',
            }}
          >
            {vid}
          </span>
        ))}
      </div>
    </div>
  );
}

const SEVERITY_LABEL: Record<string, string> = {
  critical: '긴급',
  high: '경고',
  medium: '주의',
  low: '관찰',
  clear: '정상',
};

function ExposureRow({ exp }: { exp: Exposure }) {
  const modMeta = MODULE_META[exp.module];
  const fresh = freshnessLabel(exp.freshness);
  const isActive = exp.active_compromise;

  return (
    <tr
      className={isActive ? 'row-compromised' : ''}
      style={{ borderBottom: `1px solid var(--border-muted)` }}
    >
      {/* Module */}
      <td className="py-2 px-3">
        <span
          className="inline-block px-1.5 py-0.5 text-[9px] font-mono font-semibold"
          style={{ background: modMeta.bgColor, color: modMeta.color }}
        >
          {modMeta.short} · {modMeta.label}
        </span>
      </td>

      {/* Asset */}
      <td className="py-2 px-2 max-w-[120px]">
        <div
          className="font-mono text-[10px] truncate"
          style={{ color: isActive ? 'var(--text-bright)' : 'var(--text-secondary)' }}
          title={exp.asset}
        >
          {exp.asset}
        </div>
        <div className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>
          {exp.asset_type.toUpperCase()}
        </div>
      </td>

      {/* Username */}
      <td className="py-2 px-2">
        <div className="font-mono text-[10px]" style={{ color: 'var(--text-primary)' }}>
          {exp.username}
        </div>
        {exp.password_available && exp.password_masked && (
          <div
            className="font-mono text-[9px]"
            style={{ color: 'var(--risk-high)', letterSpacing: '0.03em' }}
          >
            {exp.password_masked}
          </div>
        )}
      </td>

      {/* Malware */}
      <td className="py-2 px-2">
        {exp.malware ? (
          <span
            className="text-[9px] font-mono px-1 py-0.5"
            style={{
              background: 'rgba(239,68,68,0.1)',
              color: 'var(--risk-critical)',
              border: '1px solid rgba(239,68,68,0.2)',
            }}
          >
            {exp.malware}
          </span>
        ) : (
          <span className="text-[9px] font-mono" style={{ color: 'var(--border-muted)' }}>—</span>
        )}
      </td>

      {/* Days old */}
      <td className="py-2 px-2">
        <div className="text-[10px] font-mono" style={{ color: fresh.color }}>
          {formatDaysOld(exp.days_old, exp.freshness)}
        </div>
        <div
          className="text-[9px] font-mono px-1"
          style={{ color: fresh.color, background: `${fresh.color}12`, display: 'inline-block' }}
        >
          {fresh.label}
        </div>
      </td>

      {/* Severity */}
      <td className="py-2 px-2">
        <span
          className="text-[9px] font-mono"
          style={{
            color: exp.severity === 'critical'
              ? 'var(--risk-critical)'
              : exp.severity === 'high'
              ? 'var(--risk-high)'
              : exp.severity === 'medium'
              ? 'var(--risk-medium)'
              : 'var(--text-muted)',
          }}
        >
          {SEVERITY_LABEL[exp.severity] ?? exp.severity}
        </span>
      </td>
    </tr>
  );
}

function ActionItem({ text }: { text: string }) {
  const urgency = text.startsWith('[즉시]')
    ? { label: '즉시', color: 'var(--risk-critical)', bg: 'rgba(239,68,68,0.08)' }
    : text.startsWith('[24시간')
    ? { label: '24h', color: 'var(--risk-high)', bg: 'rgba(245,158,11,0.08)' }
    : text.startsWith('[상시')
    ? { label: '상시', color: 'var(--risk-clear)', bg: 'rgba(34,197,94,0.08)' }
    : { label: '권고', color: 'var(--text-secondary)', bg: 'rgba(154,163,178,0.08)' };

  const body = text.replace(/^\[[^\]]+\]\s*/, '');

  return (
    <div
      className="flex items-start gap-2 py-2 border-b last:border-0"
      style={{ borderColor: 'var(--border-muted)' }}
    >
      <span
        className="flex-none inline-block px-1.5 py-0.5 text-[9px] font-mono font-semibold mt-0.5 border"
        style={{ background: urgency.bg, color: urgency.color, borderColor: `${urgency.color}25` }}
      >
        {urgency.label}
      </span>
      <span className="text-[12px]" style={{ color: 'var(--text-primary)', lineHeight: 1.5 }}>
        {body}
      </span>
    </div>
  );
}

// ── 약신호 시계열 상관 — 표면화 이전 → 오늘 ──────────────────────────────────────
const SEV_KO_COLOR: Record<string, string> = {
  긴급: 'var(--risk-critical)',
  경고: 'var(--risk-high)',
  주의: 'var(--risk-medium)',
  관찰: 'var(--risk-clear)',
};

function CredentialTimeline({ timeline }: { timeline: VendorDetail['timeline'] }) {
  if (!timeline || timeline.length === 0) return null;
  return (
    <div className="px-4 py-3">
      <div className="flex items-baseline justify-between mb-3">
        <span
          className="text-[10px] font-mono uppercase tracking-[0.18em]"
          style={{ color: 'var(--accent)' }}
        >
          약신호 시계열 상관
        </span>
        <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
          표면화 이전 → 오늘
        </span>
      </div>

      <div className="relative" style={{ paddingLeft: '18px' }}>
        {/* 좌측 세로 레일 */}
        <div
          className="absolute"
          style={{
            left: '4px', top: '4px', bottom: '4px', width: '1px',
            background: 'var(--border-muted)',
          }}
        />
        {timeline.map((ev, i) => {
          const color = SEV_KO_COLOR[ev.severity] ?? 'var(--text-muted)';
          return (
            <div key={i} className="relative flex items-start gap-3 pb-3 last:pb-0">
              {/* 마커 */}
              <span
                className="absolute rounded-full"
                style={{
                  left: '-18px', top: '3px', width: '9px', height: '9px',
                  background: ev.active ? color : 'var(--bg-surface)',
                  border: `1.5px solid ${color}`,
                  boxShadow: ev.active ? `0 0 8px ${color}` : undefined,
                }}
              />
              {/* 날짜 */}
              <span
                className="flex-none font-mono text-[10.5px] tabular-nums"
                style={{ color: 'var(--text-muted)', width: '52px', paddingTop: '1px' }}
              >
                {ev.label_date}
              </span>
              {/* 신호 설명 */}
              <div className="flex-1 min-w-0">
                <div
                  className="text-[12px] leading-snug"
                  style={{
                    color: ev.active ? 'var(--text-bright)' : 'var(--text-primary)',
                    fontWeight: ev.active ? 600 : 400,
                  }}
                >
                  {ev.label}
                </div>
                <div className="text-[9px] font-mono mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {ev.source} · {ev.confidence}
                </div>
              </div>
              {/* 심각도 배지 */}
              <span
                className="flex-none inline-flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 mt-0.5"
                style={{
                  color,
                  background: `${ev.active ? color + '18' : 'transparent'}`,
                  fontWeight: ev.active ? 700 : 500,
                }}
              >
                <span
                  className="inline-block rounded-full"
                  style={{ width: '6px', height: '6px', background: color }}
                />
                {ev.severity}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main panel ────────────────────────────────────────────────────────────────

interface VendorDetailPanelProps {
  vendor: VendorDetail | null;
  loading: boolean;
  onClose: () => void;
  onGenerateAlert: (id: string) => void;
  alertLoading: boolean;
}

export default function VendorDetailPanel({
  vendor,
  loading,
  onClose,
  onGenerateAlert,
  alertLoading,
}: VendorDetailPanelProps) {
  const [exposureExpanded, setExposureExpanded] = useState(false);

  if (loading || !vendor) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2">
        <div
          className="h-6 w-6 border-2 border-t-transparent"
          style={{
            borderColor: 'var(--border-muted)',
            borderTopColor: 'var(--signal)',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
          로딩 중...
        </span>
      </div>
    );
  }

  const riskMeta = RISK_TIER_META[vendor.risk_tier];
  const color = getRiskColor(vendor.risk_tier);
  const tierMeta = TIER_META[vendor.tier];

  const displayedExposures = exposureExpanded
    ? vendor.exposures
    : vendor.exposures.slice(0, 8);

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <div
        className="flex-none px-4 py-3 border-b"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[16px] font-semibold"
                style={{ color: 'var(--text-bright)' }}
              >
                {vendor.name}
              </span>
              {vendor.active_compromise && (
                <span className="relative flex h-2 w-2">
                  <span
                    className="absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{
                      background: 'var(--risk-critical)',
                      animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
                    }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{ background: 'var(--risk-critical)' }}
                  />
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Tier */}
              <span
                className="text-[10px] font-mono px-1.5 py-0.5 border"
                style={{
                  background: 'rgba(154,163,178,0.06)',
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-muted)',
                }}
              >
                {tierMeta.short} {tierMeta.label}
              </span>

              {/* Risk tier */}
              <span
                className="text-[10px] font-mono px-1.5 py-0.5 border font-semibold"
                style={{
                  background: riskMeta.bg,
                  color: riskMeta.text,
                  borderColor: riskMeta.border,
                }}
              >
                {riskMeta.label}
              </span>

              {vendor.synthetic && (
                <span
                  className="text-[9px] font-mono px-1.5 py-0.5 border"
                  style={{
                    color: 'var(--text-muted)',
                    borderColor: 'var(--border-muted)',
                    background: 'var(--bg-surface)',
                  }}
                >
                  가상데이터
                </span>
              )}
            </div>
          </div>

          {/* Score badge — sharp square */}
          <div className="flex-none flex flex-col items-center">
            <div
              className="flex items-center justify-center border-2"
              style={{
                width: '52px',
                height: '52px',
                borderColor: color,
                boxShadow:
                  vendor.risk_score >= 70
                    ? `0 0 12px ${color}40, inset 0 0 8px ${color}12`
                    : undefined,
              }}
            >
              <span
                className="tabular-nums font-mono"
                style={{ fontSize: '18px', fontWeight: 300, color, letterSpacing: '-0.02em' }}
              >
                {vendor.risk_score.toFixed(0)}
              </span>
            </div>
            <span className="font-mono text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              /100
            </span>
          </div>
        </div>

        {/* Domain */}
        <div className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {vendor.domain}
        </div>

        {/* Programs */}
        {vendor.programs.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {vendor.programs.map((p) => (
              <span
                key={p}
                className="text-[10px] px-1.5 py-0.5 border"
                style={{
                  background: 'var(--bg-base)',
                  borderColor: 'var(--border-muted)',
                  color: 'var(--text-muted)',
                }}
              >
                {p}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* Score breakdown */}
        <SectionTitle>위험 점수 구성</SectionTitle>
        <ScoreBreakdownBar breakdown={vendor.score_breakdown} />

        {/* 약신호 시계열 상관 — 표면화 이전 → 오늘 */}
        {vendor.timeline && vendor.timeline.length > 0 && (
          <>
            <SectionTitle>약신호 시계열 상관 · 상태 이력</SectionTitle>
            <CredentialTimeline timeline={vendor.timeline} />
          </>
        )}

        {/* Identities (hero section) */}
        {vendor.identities.length > 0 && (
          <>
            <SectionTitle>동일인 해소 · 교차 침해</SectionTitle>
            {vendor.identities.map((identity) => (
              <IdentityCard key={identity.identity_key} identity={identity} allVendorNames={{}} />
            ))}
          </>
        )}

        {/* Inherited risk */}
        {vendor.inherited_from.length > 0 && (
          <>
            <SectionTitle>공급망 위험 전파 출처</SectionTitle>
            <div className="px-4 py-3">
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                다음 하위 협력사로부터 위험이 전파되어 점수에 반영됩니다:
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {vendor.inherited_from.map((vid) => (
                  <span
                    key={vid}
                    className="text-[10px] font-mono px-2 py-0.5 border"
                    style={{
                      background: 'rgba(245,158,11,0.06)',
                      borderColor: 'rgba(245,158,11,0.18)',
                      color: 'var(--risk-high)',
                    }}
                  >
                    {vid}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Exposures */}
        {vendor.exposures.length > 0 && (
          <>
            <SectionTitle>자격증명 노출 ({vendor.exposures.length}건)</SectionTitle>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px]" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr
                    className="text-[9px] font-mono uppercase tracking-widest"
                    style={{
                      color: 'var(--border-muted)',
                      borderBottom: `1px solid var(--border-muted)`,
                    }}
                  >
                    <th className="text-left py-2 px-3 font-normal">모듈</th>
                    <th className="text-left py-2 px-2 font-normal">자산</th>
                    <th className="text-left py-2 px-2 font-normal">계정</th>
                    <th className="text-left py-2 px-2 font-normal">악성코드</th>
                    <th className="text-left py-2 px-2 font-normal">유출일</th>
                    <th className="text-left py-2 px-2 font-normal">심각도</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedExposures.map((exp) => (
                    <ExposureRow key={exp.id} exp={exp} />
                  ))}
                </tbody>
              </table>

              {vendor.exposures.length > 8 && (
                <button
                  onClick={() => setExposureExpanded((v) => !v)}
                  className="w-full py-2 text-[11px] font-mono border-t"
                  style={{
                    color: 'var(--text-muted)',
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-muted)',
                  }}
                >
                  {exposureExpanded
                    ? '접기'
                    : `+${vendor.exposures.length - 8}건 더 보기`}
                </button>
              )}
            </div>
          </>
        )}

        {/* Recommended actions */}
        {vendor.recommended_actions.length > 0 && (
          <>
            <SectionTitle>권고 조치</SectionTitle>
            <div className="px-4 py-2">
              {vendor.recommended_actions.map((action, i) => (
                <ActionItem key={i} text={action} />
              ))}
            </div>
          </>
        )}

        {/* Bottom padding for scroll */}
        <div className="h-24" />
      </div>

      {/* Footer: Alert button */}
      <div
        className="flex-none p-4 border-t"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
      >
        <button
          onClick={() => onGenerateAlert(vendor.id)}
          disabled={alertLoading}
          className="w-full flex items-center justify-center gap-2 py-3 font-semibold text-[13px] transition-all duration-150 border"
          style={{
            background: alertLoading ? 'var(--bg-surface)' : 'rgba(239,68,68,0.08)',
            borderColor: alertLoading ? 'var(--border-muted)' : 'rgba(239,68,68,0.32)',
            color: alertLoading ? 'var(--text-muted)' : 'var(--risk-critical)',
            cursor: alertLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {alertLoading ? (
            <>
              <div
                className="h-4 w-4 border-2 border-t-transparent"
                style={{
                  borderColor: 'var(--border-muted)',
                  borderTopColor: 'var(--risk-critical)',
                  animation: 'spin 0.7s linear infinite',
                }}
              />
              통보 초안 생성 중...
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <polygon points="7,1 13,13 1,13" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                <line x1="7" y1="5" x2="7" y2="8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                <circle cx="7" cy="10.5" r="0.7" fill="currentColor" />
              </svg>
              통보 초안 생성
            </>
          )}
        </button>
      </div>
    </div>
  );
}
