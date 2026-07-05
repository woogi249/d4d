'use client';

import type { VendorRisk } from '@/lib/types';
import { RISK_TIER_META, MODULE_META, TIER_META, getRiskColor } from '@/lib/types';

interface VendorLeaderboardProps {
  vendors: VendorRisk[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function RiskPill({ tier }: { tier: VendorRisk['risk_tier'] }) {
  const meta = RISK_TIER_META[tier];
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold tracking-wider border whitespace-nowrap"
      style={{
        background: meta.bg,
        color: meta.text,
        borderColor: meta.border,
      }}
    >
      {meta.label}
    </span>
  );
}

function TierBadge({ tier }: { tier: VendorRisk['tier'] }) {
  const meta = TIER_META[tier];
  return (
    <span
      className="inline-flex items-center px-1 py-0.5 text-[9px] font-mono border"
      style={{
        background: 'rgba(154,163,178,0.06)',
        color: 'var(--text-secondary)',
        borderColor: 'var(--border-muted)',
        fontWeight: 600,
      }}
    >
      {meta.short}
    </span>
  );
}

function ModuleBadge({ mod, count }: { mod: keyof typeof MODULE_META; count: number }) {
  if (count === 0) return null;
  const meta = MODULE_META[mod];
  return (
    <span
      className="inline-flex items-center gap-0.5 px-1 py-0.5 text-[9px] font-mono font-medium"
      style={{
        background: meta.bgColor,
        color: meta.color,
      }}
      title={meta.label}
    >
      {meta.short} · {meta.label}
      <span style={{ opacity: 0.7 }}>{count}</span>
    </span>
  );
}

function ScoreBar({
  score,
  tier,
  delayMs = 0,
}: {
  score: number;
  tier: VendorRisk['risk_tier'];
  delayMs?: number;
}) {
  const color = getRiskColor(tier);
  const isCritical = tier === 'CRITICAL';
  return (
    <div className="flex items-center gap-2" style={{ minWidth: 0 }}>
      <div
        className="relative flex-1 overflow-hidden"
        style={{ height: '3px', background: 'var(--border-subtle)', maxWidth: '80px' }}
      >
        <div
          className="absolute inset-y-0 left-0 bar-grow"
          style={{
            width: `${Math.min(score, 100)}%`,
            background: color,
            boxShadow: score >= 70 ? `0 0 6px ${color}70` : undefined,
            animationDuration: '0.5s',
            animationDelay: `${delayMs}ms`,
          }}
        />
      </div>
      <span
        className="font-mono tabular-nums text-[11px] flex-none"
        style={{ color, fontWeight: 600, minWidth: '28px' }}
      >
        {score.toFixed(0)}
      </span>
      {/* 1순위 위험 점멸 — 비활성 행도 같은 폭 확보 (열 정렬 유지) */}
      <span
        className={`flex-none ${isCritical ? 'alert-blink' : ''}`}
        title={isCritical ? '1순위 위험' : undefined}
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: 'var(--accent)',
          boxShadow: '0 0 7px var(--accent)',
          visibility: isCritical ? 'visible' : 'hidden',
        }}
      />
    </div>
  );
}

export default function VendorLeaderboard({
  vendors,
  selectedId,
  onSelect,
}: VendorLeaderboardProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex-none px-4 py-2.5 border-b flex items-center justify-between"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
      >
        <span
          className="text-[11px] uppercase tracking-[0.15em] font-mono"
          style={{ color: 'var(--text-muted)' }}
        >
          위험 순위 리더보드
        </span>
        <span className="text-[10px] font-mono" style={{ color: 'var(--border-muted)' }}>
          {vendors.length}개 업체
        </span>
      </div>

      {/* Column headers */}
      <div
        className="flex-none grid px-3 py-2 border-b text-[9px] font-mono uppercase tracking-widest"
        style={{
          color: 'var(--border-muted)',
          gridTemplateColumns: '20px 1fr 68px 90px',
          gap: '8px',
          borderColor: 'var(--border-muted)',
        }}
      >
        <span>#</span>
        <span>업체명</span>
        <span>등급</span>
        <span>점수</span>
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto hover-dim">
        {vendors.map((vendor, idx) => {
          const isSelected = selectedId === vendor.id;
          const isCompromised = vendor.active_compromise;
          const riskColor = getRiskColor(vendor.risk_tier);

          return (
            <button
              key={vendor.id}
              onClick={() => onSelect(vendor.id)}
              className={[
                'w-full text-left flex flex-col gap-1 px-3 py-2.5 border-b transition-all duration-150',
                isCompromised ? 'row-compromised' : '',
              ].join(' ')}
              style={{
                borderColor: 'var(--border-muted)',
                background: isSelected
                  ? 'rgba(255,255,255,0.05)'
                  : isCompromised
                  ? undefined
                  : undefined,
                outline: isSelected
                  ? `1px solid rgba(255,255,255,0.20)`
                  : isCompromised
                  ? `1px solid ${riskColor}25`
                  : 'none',
                outlineOffset: '-1px',
              }}
            >
              {/* Main row */}
              <div
                className="grid items-center"
                style={{
                  gridTemplateColumns: '20px 1fr 68px 90px',
                  gap: '8px',
                }}
              >
                {/* Rank */}
                <span
                  className="font-mono text-[11px] tabular-nums"
                  style={{
                    color: idx < 3 ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: idx < 3 ? 600 : 400,
                  }}
                >
                  {idx + 1}
                </span>

                {/* Name + badges */}
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="truncate text-[12px] font-medium"
                      style={{
                        color: isCompromised ? 'var(--text-bright)' : 'var(--text-primary)',
                      }}
                    >
                      {vendor.name}
                    </span>
                    {isCompromised && (
                      <span className="relative flex h-1.5 w-1.5 flex-none">
                        <span
                          className="absolute inline-flex h-full w-full rounded-full opacity-75"
                          style={{
                            background: 'var(--risk-critical)',
                            animation: 'ping 1.8s cubic-bezier(0,0,0.2,1) infinite',
                          }}
                        />
                        <span
                          className="relative inline-flex rounded-full h-1.5 w-1.5"
                          style={{ background: 'var(--risk-critical)' }}
                        />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    <TierBadge tier={vendor.tier} />
                    {vendor.synthetic && (
                      <span
                        className="text-[8px] font-mono px-1 border"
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

                {/* Risk tier pill */}
                <div>
                  <RiskPill tier={vendor.risk_tier} />
                </div>

                {/* Score bar */}
                <ScoreBar
                  score={vendor.risk_score}
                  tier={vendor.risk_tier}
                  delayMs={idx * 60}
                />
              </div>

              {/* Module badges + top reason */}
              <div className="flex items-start justify-between gap-2 pl-7">
                <div className="flex flex-wrap gap-1">
                  {(['cds', 'ub', 'cl', 'cb'] as const).map((mod) => (
                    <ModuleBadge
                      key={mod}
                      mod={mod}
                      count={vendor.exposure_counts[mod]}
                    />
                  ))}
                </div>
              </div>

              {/* Top reason */}
              {vendor.top_reasons[0] && (
                <div
                  className="pl-7 text-[11px] truncate"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {vendor.top_reasons[0]}
                </div>
              )}
            </button>
          );
        })}

        {vendors.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <span className="font-mono text-[11px]" style={{ color: 'var(--border-muted)' }}>
              데이터 로딩 중...
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
