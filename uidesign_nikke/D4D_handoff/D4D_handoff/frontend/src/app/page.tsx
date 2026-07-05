'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArgentielMark } from '@/components/ArgentielMark';
import { DashboardGraphToggle } from '@/components/DashboardGraphToggle';

/**
 * 메인 진입 — 카나리아 골드 스플래시 → 다크 콘솔 FLIP 전환.
 *
 * 대시보드는 처음부터 풀사이즈(fixed inset 0)로 렌더된 채 우측 슬롯에
 * 균일 스케일로 축소되어 '살아있는 프리뷰'로 보인다. 진입 시 transform 만
 * 해제되므로 리플로우 없는 부드러운 확대가 된다. (스타일: globals.css 스플래시 섹션)
 */
type Phase = 'splash' | 'entering' | 'entered';

export default function Home() {
  const [phase, setPhase] = useState<Phase>('splash');
  const slotRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<Phase>('splash');
  phaseRef.current = phase;

  /* 풀사이즈 대시보드를 우측 슬롯 rect 로 축소 배치 (왜곡 없는 균일 스케일) */
  const layout = useCallback(() => {
    if (phaseRef.current !== 'splash') return;
    const slot = slotRef.current;
    const stage = stageRef.current;
    if (!slot || !stage) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = slot.clientWidth / vw;
    slot.style.height = `${vh * s}px`; // 슬롯 비율 = 뷰포트 비율
    const r = slot.getBoundingClientRect();
    stage.style.setProperty('--tx', `${r.left}px`);
    stage.style.setProperty('--ty', `${r.top}px`);
    stage.style.setProperty('--s', `${s}`);
  }, []);

  const enter = useCallback(() => {
    if (phaseRef.current !== 'splash') return;
    setPhase('entering');
    document.body.classList.add('splash-entering');
    window.setTimeout(() => {
      setPhase('entered');
      document.body.classList.remove('splash-hold');
      document.body.classList.add('splash-entered');
      window.history.replaceState(null, '', '/?view=console');
    }, 950);
  }, []);

  const exitToSplash = useCallback(() => {
    if (phaseRef.current !== 'entered') return;
    setPhase('splash');
    document.body.classList.remove('splash-entering', 'splash-entered');
    document.body.classList.add('splash-hold');
    window.history.replaceState(null, '', '/');
    requestAnimationFrame(() => layout());
  }, [layout]);

  useEffect(() => {
    // ?view=console — 네비 '공급 계통' 등에서 스플래시 없이 콘솔로 직행
    const view = new URLSearchParams(window.location.search).get('view');
    const direct = view === 'console';
    let raf = 0;
    if (direct) {
      setPhase('entered');
      document.body.classList.add('splash-ready', 'splash-entered');
    } else {
      document.body.classList.add('splash-hold');
      layout();
      // 최초 페인트 후 입장 스태거 시작
      raf = requestAnimationFrame(() =>
        requestAnimationFrame(() => document.body.classList.add('splash-ready')),
      );
    }

    const onResize = () => layout();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') enter();
      if (e.key === 'Escape') exitToSplash();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove(
        'splash-hold',
        'splash-ready',
        'splash-entering',
        'splash-entered',
      );
    };
  }, [layout, enter, exitToSplash]);

  return (
    <>
      {/* ══ 스플래시 (골드) ══ */}
      <div className="splash-root" aria-hidden={phase === 'entered'}>
        <div className="splash-top" data-r="1">
          <span className="splash-wordmark">
            <span className="mark-chip">
              <ArgentielMark size={22} live={false} />
            </span>
            <span>
              <span className="wm-name" style={{ display: 'block' }}>
                NIKKE
              </span>
              <span className="wm-sub" style={{ display: 'block' }}>
                Supply-chain Sentinel
              </span>
            </span>
          </span>
          <span className="splash-chip">D4D SEOUL 2026</span>
        </div>

        <div className="splash-main">
          <div className="splash-copy">
            <div className="splash-eyebrow" data-r="1">
              <span className="dot" />
              Defense Supply-chain Sentinel · Hanwha Aerospace
            </div>
            <h1 className="splash-h1" data-r="2">
              <span className="thin">Defense Supply Chain</span>
              Early Warning
              <br />
              System
            </h1>
            <p className="splash-sub" data-r="3">위협은 늘 그늘에 존재한다</p>
            <div className="splash-cta-row" data-r="4">
              <button type="button" className="splash-cta" onClick={enter}>
                콘솔 진입 <small>ENTER CONSOLE</small>
                <span className="arr">→</span>
              </button>
              <span className="splash-hint">
                <kbd>ENTER</kbd> 키로도 진입
              </span>
            </div>
          </div>
          <div className="splash-slot" ref={slotRef} />
        </div>

        <div className="splash-bottom" data-r="4">
          <span>TRACK T2 · PROBLEM D12</span>
          <span>공급 계통 · 가치 사슬 · 협력사 진단 · 자격증명 조기경보</span>
        </div>
      </div>

      {/* ══ 다크 콘솔 (풀사이즈 고정 → 슬롯 축소 → 확대 진입) ══ */}
      <div
        className="dash-stage"
        ref={stageRef}
        onClick={phase === 'splash' ? enter : undefined}
      >
        <div className="dash-inner">
          <DashboardHome onBrandClick={exitToSplash} />
        </div>
      </div>

      <div className="splash-esc">
        <kbd>ESC</kbd> BACK TO SPLASH
      </div>
    </>
  );
}

/* ── 기존 메인 대시보드 (다크) — 헤더 + 공급 계통 그래프 토글 ── */
function DashboardHome({ onBrandClick }: { onBrandClick: () => void }) {
  return (
    <div
      style={{
        background: 'var(--bg-base)',
        color: 'var(--text-primary)',
        height: '100vh',
        overflowY: 'auto',
        scrollBehavior: 'smooth',
        position: 'relative',
      }}
    >
      {/* ── Sticky dark header ── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '0 24px',
          background: 'rgba(28,26,34,0.88)',
          backdropFilter: 'blur(20px) saturate(120%)',
          WebkitBackdropFilter: 'blur(20px) saturate(120%)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {/* Brand — dark chip with hairline · 클릭 시 스플래시 복귀 */}
        <button
          type="button"
          onClick={onBrandClick}
          aria-label="스플래시로 돌아가기"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            font: 'inherit',
            textAlign: 'left',
          }}
        >
          <span
            style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(255,255,255,0.10)',
              borderRadius: 7,
              padding: '4px 5px',
              display: 'flex',
              alignItems: 'center',
              lineHeight: 0,
              flexShrink: 0,
            }}
          >
            <ArgentielMark size={22} live={false} />
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span
              style={{
                fontFamily: 'var(--font-pretendard)',
                fontWeight: 400,
                letterSpacing: '0.36em',
                textIndent: '0.36em',
                fontSize: 16,
                color: 'var(--text-bright)',
                lineHeight: 1,
              }}
            >
              NIKKE
            </span>
            <span
              style={{
                fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                fontSize: 8,
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                lineHeight: 1,
              }}
            >
              Supply-chain Sentinel
            </span>
          </span>
        </button>

        {/* Hairline divider */}
        <span
          style={{
            display: 'inline-block',
            width: 1,
            height: 20,
            background: 'rgba(255,255,255,0.09)',
            flexShrink: 0,
          }}
        />

        {/* Tagline */}
        <span
          style={{
            fontFamily: 'var(--font-ibm-plex-mono, monospace)',
            fontSize: 9,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          방산 공급망 리스크 · 한화에어로스페이스
        </span>
      </header>

      {/* ── Subtle hero wash (gold on dark) ── */}
      <div
        style={{
          height: 40,
          background:
            'linear-gradient(135deg, rgba(245,197,24,0.10) 0%, rgba(245,197,24,0.03) 55%, rgba(255,255,255,0.03) 100%)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 28px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-ibm-plex-mono, monospace)',
            fontSize: 9,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: 'var(--accent)',
            fontWeight: 600,
          }}
        >
          방산 공급망 인텔리전스 대시보드
        </span>
      </div>

      {/* ── Main content ── */}
      <main
        style={{
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Section 01 — graph view toggle + iframes (client component) */}
        <DashboardGraphToggle />

        {/* Bottom spacer */}
        <div style={{ height: 24 }} />
      </main>
    </div>
  );
}
