'use client';

import type { RollupItem } from '@/lib/upstream-types';
import { riskColor, severityColor, severityLabel } from '@/lib/upstream-types';

interface RollupPanelProps {
  rollup: RollupItem[];
  systemicWeakAxis?: string;
}

export default function RollupPanel({ rollup, systemicWeakAxis }: RollupPanelProps) {
  if (!rollup || rollup.length === 0) return null;

  const sorted = [...rollup].sort((a, b) => b.avg_risk - a.avg_risk);

  return (
    <div
      className="flex-none border-b"
      style={{
        padding: '10px 16px',
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-muted)',
      }}
    >
      {/* Section header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div className="h-px w-6" style={{ background: 'var(--border-muted)' }} />
          <span
            className="text-[9px] font-mono uppercase tracking-[0.22em]"
            style={{ color: 'var(--text-muted)' }}
          >
            공급망 가치사슬 · VALUE CHAIN · 6축 평균 위험도
          </span>
          <div className="h-px w-6" style={{ background: 'var(--border-muted)' }} />
        </div>
        {systemicWeakAxis && (
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 border"
            style={{
              background: 'rgba(245,158,11,0.06)',
              borderColor: 'rgba(245,158,11,0.2)',
            }}
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <polygon points="4,0.5 7.5,7.5 0.5,7.5" fill="none" stroke="var(--risk-high)" strokeWidth="1" />
            </svg>
            <span className="text-[9px] font-mono" style={{ color: 'var(--risk-high)' }}>
              임계 리스크축 {systemicWeakAxis}
            </span>
          </div>
        )}
      </div>

      {/* Bars — key 를 데이터 지문으로 묶어, 데이터 갱신/재정렬 시
          모든 행이 동시에 리마운트 → 항상 위→아래 균일 캐스케이드 */}
      <div
        className="flex flex-col gap-1.5"
        key={sorted.map((i) => `${i.id}:${i.avg_risk.toFixed(1)}`).join('|')}
      >
        {sorted.map((item, idx) => {
          const color = riskColor(item.avg_risk);
          const sevCol = severityColor(item.severity);
          const isWorst = item.name === systemicWeakAxis;
          const barWidth = (item.avg_risk / 100) * 100;
          const worstBarWidth = (item.worst / 100) * 100;

          return (
            <div key={item.id} className="flex items-center gap-2">
              {/* Rank badge */}
              <div
                className="flex-none flex items-center justify-center text-[8px] font-mono"
                style={{
                  width: '16px',
                  height: '16px',
                  background: isWorst ? `${color}18` : 'var(--bg-base)',
                  border: `1px solid ${isWorst ? color : 'var(--border-muted)'}`,
                  color: isWorst ? color : 'var(--text-muted)',
                  fontWeight: isWorst ? 700 : 400,
                }}
              >
                {idx + 1}
              </div>

              {/* Axis name + pillar chip */}
              <div
                className="flex-none flex flex-col gap-0.5"
                style={{ width: '88px' }}
              >
                <span
                  className="text-[11px] font-mono leading-tight"
                  style={{
                    color: isWorst ? 'var(--text-bright)' : 'var(--text-secondary)',
                    fontWeight: isWorst ? 600 : 400,
                  }}
                >
                  {item.name}
                </span>
                <span
                  className="text-[8px] font-mono px-1 py-0.5 self-start"
                  style={{ background: `${sevCol}12`, color: sevCol }}
                >
                  {item.pillar} · {severityLabel(item.severity)}
                </span>
              </div>

              {/* Bar track */}
              <div className="flex-1 relative" style={{ height: '16px' }}>
                {/* Worst ghost bar */}
                <div
                  className="absolute top-0 left-0 h-full"
                  style={{
                    width: `${worstBarWidth}%`,
                    background: `${color}0a`,
                    border: `1px solid ${color}18`,
                  }}
                />
                {/* Avg bar */}
                <div
                  className="absolute top-0 left-0 h-full bar-grow"
                  style={{
                    width: `${barWidth}%`,
                    background: isWorst
                      ? `linear-gradient(90deg, ${color}bb, ${color})`
                      : `linear-gradient(90deg, ${color}60, ${color}88)`,
                    boxShadow: isWorst ? `0 0 8px ${color}45` : undefined,
                    animationDuration: '0.5s',
                    animationDelay: `${idx * 130}ms`,
                  }}
                />
                {/* Worst marker */}
                <div
                  className="absolute top-0 h-full"
                  style={{ left: `${worstBarWidth}%`, width: '1px', background: `${color}45` }}
                />
              </div>

              {/* Values */}
              <div className="flex items-baseline gap-1 flex-none" style={{ width: '74px' }}>
                <span
                  className="text-[12px] font-mono font-semibold tabular-nums"
                  style={{
                    color,
                    fontWeight: 300,
                    letterSpacing: '-0.01em',
                    textShadow: isWorst ? `0 0 8px ${color}55` : undefined,
                  }}
                >
                  {item.avg_risk.toFixed(1)}
                </span>
                <span className="text-[9px] font-mono" style={{ color: 'var(--border-muted)' }}>
                  / {item.worst.toFixed(0)}
                </span>
              </div>

              {/* 1순위 위험 축 — 골드 점멸 (비활성 행도 같은 폭 확보 → 열 정렬 유지) */}
              <span
                className={`flex-none ${isWorst ? 'alert-blink' : ''}`}
                title={isWorst ? '1순위 위험 축' : undefined}
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  boxShadow: '0 0 7px var(--accent)',
                  visibility: isWorst ? 'visible' : 'hidden',
                }}
              />

              {/* Critical count */}
              {item.n_critical > 0 ? (
                <div
                  className="flex-none text-[9px] font-mono px-1.5 py-0.5 border tabular-nums"
                  style={{
                    background: 'rgba(239,68,68,0.08)',
                    borderColor: 'rgba(239,68,68,0.25)',
                    color: 'var(--risk-critical)',
                  }}
                >
                  {item.n_critical}개사
                </div>
              ) : (
                <div className="flex-none" style={{ width: '36px' }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Footnote */}
      <div className="mt-1.5 text-[9px] font-mono" style={{ color: 'var(--border-muted)' }}>
        avg = 전체 협력사 평균 위험도 · worst = 단일 협력사 최고 위험 · SYSTEMIC RISK VECTOR
      </div>
    </div>
  );
}
