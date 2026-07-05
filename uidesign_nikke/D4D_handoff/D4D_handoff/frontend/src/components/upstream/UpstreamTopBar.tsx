'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { UpstreamSummary } from '@/lib/upstream-types';
import { gradeColor } from '@/lib/upstream-types';
import { ArgentielMark, ArgentielWordmark } from '@/components/ArgentielMark';

interface UpstreamTopBarProps {
  summary?: UpstreamSummary;
}

function LiveClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Seoul',
      });
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span>{time}</span>;
}

export default function UpstreamTopBar({ summary }: UpstreamTopBarProps) {
  const isLive = summary?.mode === 'live';

  const formattedAt = summary?.generated
    ? new Date(summary.generated).toLocaleString('ko-KR', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Seoul',
      })
    : null;

  const weakAxis = summary?.systemic_weak_axis;
  const weakColor = gradeColor('경고');

  return (
    <header
      className="flex-none flex items-center gap-0 border-b"
      style={{
        height: '52px',
        background: 'linear-gradient(160deg, #26232c, #1b1922)',
        borderColor: 'var(--border-muted)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
      }}
    >
      {/* Brand mark + wordmark */}
      <Link
        href="/"
        aria-label="메인 대시보드로 이동"
        className="flex-none flex items-center gap-3 border-r h-full px-4"
        style={{ borderColor: 'var(--border-muted)', textDecoration: 'none', cursor: 'pointer' }}
      >
        <ArgentielMark size={28} live={isLive} />
        <div className="flex flex-col gap-0">
          <ArgentielWordmark compact />
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: 8,
              letterSpacing: '0.22em',
              color: 'var(--text-muted)',
              marginTop: 2,
              textTransform: 'uppercase',
            }}
          >
            Supply-chain Intelligence
          </span>
        </div>
      </Link>


      {/* Prime name */}
      <div
        className="flex items-center gap-3 px-5 border-r h-full"
        style={{ borderColor: 'var(--border-muted)' }}
      >
        <div className="flex flex-col gap-0">
          <span
            className="leading-none text-[13px] font-semibold tracking-[0.04em]"
            style={{ fontFamily: 'var(--font-pretendard)', color: 'var(--text-bright)' }}
          >
            {summary?.prime ?? '한화에어로스페이스'}
          </span>
          <span
            className="leading-none text-[9px] font-mono uppercase tracking-[0.12em] mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            {summary?.framework ?? 'NIKKE · 6-Axis 43-Indicator'}
          </span>
        </div>
      </div>

      {/* Mode badge */}
      <div
        className="flex items-center px-4 h-full border-r"
        style={{ borderColor: 'var(--border-muted)' }}
      >
        {isLive ? (
          <div
            className="flex items-center gap-2 px-3 py-1 text-[11px] font-mono font-medium tracking-widest uppercase border"
            style={{
              background: 'rgba(245,197,24,0.07)',
              borderColor: 'rgba(245,197,24,0.30)',
              color: 'var(--signal)',
            }}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{
                  background: 'var(--signal)',
                  animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
                }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ background: 'var(--signal)' }}
              />
            </span>
            LIVE &middot; DART/ECOS
          </div>
        ) : (
          <div
            className="flex items-center gap-2 px-3 py-1 text-[11px] font-mono font-medium tracking-widest uppercase border"
            style={{
              background: 'rgba(107,116,128,0.07)',
              borderColor: 'var(--border-muted)',
              color: 'var(--text-muted)',
            }}
          >
            SAMPLE &middot; 공시 샘플
          </div>
        )}
      </div>

      {/* Systemic weak axis */}
      {weakAxis && (
        <div
          className="flex items-center gap-2 px-4 h-full border-r"
          style={{ borderColor: 'var(--border-muted)' }}
        >
          <span
            className="text-[9px] font-mono uppercase tracking-widest"
            style={{ color: 'var(--text-muted)' }}
          >
            임계 리스크축 · SYSTEMIC RISK VECTOR
          </span>
          <span
            className="text-[12px] font-semibold font-mono"
            style={{
              color: weakColor,
              textShadow: `0 0 10px ${weakColor}50`,
              fontFamily: 'var(--font-pretendard)',
            }}
          >
            {weakAxis}
          </span>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <polygon
              points="5,1 9,9 1,9"
              fill="none"
              stroke={weakColor}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <line x1="5" y1="4" x2="5" y2="6.5" stroke={weakColor} strokeWidth="1" strokeLinecap="round" />
            <circle cx="5" cy="7.8" r="0.6" fill={weakColor} />
          </svg>
        </div>
      )}

      {/* Timestamps */}
      <div
        className="flex items-center gap-4 px-4 ml-auto font-mono text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        {formattedAt && (
          <span>
            <span
              className="uppercase tracking-widest mr-1"
              style={{ color: 'var(--border-muted)', fontSize: '9px' }}
            >
              UPDATED
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>{formattedAt} KST</span>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: 'var(--signal)', boxShadow: '0 0 4px rgba(245,197,24,0.4)' }}
          />
          <LiveClock />
          <span style={{ color: 'var(--border-muted)', fontSize: '9px' }}>KST</span>
        </span>
      </div>
    </header>
  );
}
