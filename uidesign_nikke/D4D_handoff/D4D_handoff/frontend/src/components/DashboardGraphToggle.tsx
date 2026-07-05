'use client';

import { useState } from 'react';

type Tab = 'flow' | 'mapper';

const TABS: { id: Tab; label: string }[] = [
  { id: 'flow', label: '공급 계통도' },
  { id: 'mapper', label: '관계 매퍼' },
];

/**
 * Section 01 — segmented graph-view toggle with dual-iframe opacity swap.
 * Both iframes stay mounted so the switch is instant (no reload, no layout shift).
 * Default view: 공급 계통도 (/flow_chart.html).
 */
export function DashboardGraphToggle() {
  const [activeTab, setActiveTab] = useState<Tab>('flow');

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow:
          '0 4px 24px rgba(0,0,0,0.30), 0 1px 3px rgba(0,0,0,0.20)',
        overflow: 'hidden',
      }}
    >
      {/* ── Toolbar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          gap: 12,
          flexWrap: 'wrap',
          minHeight: 40,
        }}
      >
        {/* Section label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: 9,
              letterSpacing: '0.4em',
              textTransform: 'uppercase',
              color: 'var(--accent)',
              fontWeight: 700,
            }}
          >
            01
          </span>
          <span
            style={{
              display: 'inline-block',
              width: 1,
              height: 14,
              background: 'rgba(255,255,255,0.10)',
              flexShrink: 0,
              verticalAlign: 'middle',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-pretendard)',
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--text-bright)',
              letterSpacing: '0.01em',
            }}
          >
            공급 계통
          </span>
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: 9,
              color: 'var(--text-muted)',
              letterSpacing: '0.04em',
            }}
          >
            한화에어로스페이스 4대 사업군
          </span>
        </div>

        {/* Segmented toggle */}
        <div
          role="tablist"
          aria-label="그래프 뷰 선택"
          style={{
            display: 'flex',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: 8,
            padding: 3,
            border: '1px solid rgba(255,255,255,0.08)',
            gap: 2,
            flexShrink: 0,
          }}
        >
          {TABS.map(({ id, label }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(id)}
                style={{
                  padding: '5px 14px',
                  fontSize: 11,
                  fontFamily: 'var(--font-pretendard)',
                  fontWeight: isActive ? 700 : 400,
                  letterSpacing: '0.01em',
                  color: isActive ? '#141414' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent)' : 'transparent',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  transition:
                    'background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease',
                  boxShadow: isActive
                    ? '0 1px 8px rgba(245,197,24,0.30)'
                    : 'none',
                  whiteSpace: 'nowrap',
                  outline: 'none',
                  lineHeight: '1.4',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Dual iframe canvas — both stay mounted, opacity swap ── */}
      <div
        style={{
          position: 'relative',
          /* 100vh minus: header(52) + hero(40) + main-pad(20) + card-border(1) + toolbar(40) + 3 buffer */
          height: 'calc(100vh - 156px)',
          background: 'var(--bg-base)',
        }}
      >
        <iframe
          src="/flow_chart.html"
          title="공급 계통도"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            opacity: activeTab === 'flow' ? 1 : 0,
            pointerEvents: activeTab === 'flow' ? 'auto' : 'none',
            transition: 'opacity 0.22s ease',
          }}
        />
        <iframe
          src="/relationship_mapper.html"
          title="관계 매퍼"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            opacity: activeTab === 'mapper' ? 1 : 0,
            pointerEvents: activeTab === 'mapper' ? 'auto' : 'none',
            transition: 'opacity 0.22s ease',
          }}
        />
      </div>
    </div>
  );
}
