'use client';

import type { UpstreamSummary } from '@/lib/upstream-types';
import { gradeColor } from '@/lib/upstream-types';

interface SixScorecardStripProps {
  summary?: UpstreamSummary;
}

/**
 * 조달 신뢰 6문 — 상위 프레임 질문 스코어카드.
 * 「국가가 한화에어로스페이스를 믿고 조달을 맡겨도 되는가」를 6개 기둥으로 답한다.
 */
export default function SixScorecardStrip({ summary }: SixScorecardStripProps) {
  const cards = summary?.six_scorecard;
  if (!cards || cards.length === 0) return null;

  return (
    <div
      className="flex-none border-b"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-muted)',
      }}
    >
      {/* Headline row */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b"
        style={{ borderColor: 'var(--border-muted)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '8px',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          >
            조달 신뢰성 프레임워크 · PROCUREMENT TRUST FRAMEWORK
          </span>
          <span
            style={{
              fontFamily: 'var(--font-pretendard)',
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--text-bright)',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            「국가가 {summary?.prime ?? '한화에어로스페이스'}를 믿고 조달을 맡겨도 되는가」
          </span>
        </div>
        {summary?.anchor_note && (
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '8px',
              color: 'var(--text-muted)',
              letterSpacing: '0.04em',
              maxWidth: '300px',
              textAlign: 'right',
              opacity: 0.65,
              flexShrink: 0,
              marginLeft: '12px',
            }}
          >
            {summary.anchor_note}
          </span>
        )}
      </div>

      {/* 6 pillar cards */}
      <div className="flex items-stretch" style={{ minHeight: '82px' }}>
        {cards.map((card) => {
          const color = gradeColor(card.grade);
          const isIntegrity = card.id === 'integrity';
          const subText = card.verification
            ? card.verification.join(' · ')
            : card.axes.join(' · ');

          return (
            <div
              key={card.id}
              className="flex-1 flex flex-col justify-between px-3 py-2 border-r last:border-r-0 relative overflow-hidden"
              style={{
                borderColor: 'var(--border-muted)',
                background: isIntegrity
                  ? 'rgba(245,197,24,0.04)'
                  : 'transparent',
              }}
            >
              {/* Top accent line — grade color */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '10px',
                  right: '10px',
                  height: '1px',
                  background: `linear-gradient(90deg, transparent, ${color}55, transparent)`,
                }}
              />

              {/* Pillar name + EN badge */}
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  style={{
                    fontFamily: 'var(--font-pretendard)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--text-bright)',
                    letterSpacing: '0.01em',
                  }}
                >
                  {card.pillar}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '8px',
                    color: 'var(--text-muted)',
                    letterSpacing: '0.05em',
                  }}
                >
                  {card.en}
                </span>
                {isIntegrity && (
                  <span
                    style={{
                      fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                      fontSize: '7px',
                      letterSpacing: '0.10em',
                      textTransform: 'uppercase',
                      color: 'var(--signal)',
                      padding: '1px 4px',
                      border: '1px solid rgba(245,197,24,0.30)',
                      background: 'rgba(245,197,24,0.06)',
                      flexShrink: 0,
                      borderRadius: '2px',
                    }}
                  >
                    CROSS
                  </span>
                )}
              </div>

              {/* Question line */}
              <div
                style={{
                  fontFamily: 'var(--font-pretendard)',
                  fontSize: '10px',
                  color: 'var(--text-secondary)',
                  marginBottom: '5px',
                  letterSpacing: '0.01em',
                  lineHeight: 1.35,
                }}
              >
                {card.question}
              </div>

              {/* Axes / verification sub-label */}
              <div
                style={{
                  fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                  fontSize: '8px',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.03em',
                  marginBottom: '5px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={subText}
              >
                {subText || '—'}
              </div>

              {/* Bottom: grade pill + avg risk */}
              <div className="flex items-center justify-between">
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '8px',
                    padding: '2px 5px',
                    background: `${color}18`,
                    color,
                    border: `1px solid ${color}30`,
                    borderRadius: '2px',
                  }}
                >
                  {card.grade}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '12px',
                    fontWeight: 300,
                    color,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {card.avg_risk.toFixed(1)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
