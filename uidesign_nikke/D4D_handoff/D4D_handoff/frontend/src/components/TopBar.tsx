'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArgentielMark, ArgentielWordmark } from '@/components/ArgentielMark';

interface TopBarProps {
  mode?: string;
  generatedAt?: string;
}

function LiveClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = () => {
      const now = new Date();
      return now.toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Seoul',
      });
    };
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span>{time}</span>;
}

export default function TopBar({ mode, generatedAt }: TopBarProps) {
  const isLive = mode === 'live';

  const formattedAt = generatedAt
    ? new Date(generatedAt).toLocaleString('ko-KR', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Seoul',
      })
    : null;

  return (
    <header
      className="flex-none flex items-center justify-between border-b"
      style={{
        height: '52px',
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(12px) saturate(110%)',
        WebkitBackdropFilter: 'blur(12px) saturate(110%)',
        borderColor: 'var(--border-muted)',
        boxShadow: '0 1px 0 var(--border-muted)',
      }}
    >
      {/* Left: Brand mark + wordmark */}
      <Link
        href="/"
        aria-label="메인 대시보드로 이동"
        className="flex items-center gap-3 border-r h-full px-4"
        style={{ borderColor: 'var(--border-muted)', textDecoration: 'none', cursor: 'pointer' }}
      >
        <ArgentielMark size={30} live={isLive} />
        <div className="flex flex-col gap-0">
          <ArgentielWordmark />
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: 8,
              letterSpacing: '0.28em',
              color: 'var(--text-muted)',
              marginTop: 2,
              textTransform: 'uppercase',
            }}
          >
            표면화 이전의 신호를 읽는 은빛 파수꾼
          </span>
        </div>
      </Link>


      {/* Center: Mode badge */}
      <div className="flex items-center gap-2 px-4">
        {isLive ? (
          <div
            className="flex items-center gap-2 px-3 py-1 text-[11px] font-mono font-medium tracking-widest uppercase border"
            style={{
              background: 'rgba(245,197,24,0.08)',
              borderColor: 'rgba(245,197,24,0.28)',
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
            LIVE &middot; StealthMole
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
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.2" />
              <path d="M5 3v2.5L7 7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            </svg>
            SYNTHETIC &middot; 가상데이터
          </div>
        )}
      </div>

      {/* Right: Timestamps */}
      <div
        className="flex items-center gap-4 px-4 font-mono text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        {formattedAt && (
          <span>
            <span
              className="uppercase tracking-widest mr-1"
              style={{ color: 'var(--border-muted)', fontSize: '9px' }}
            >
              최종갱신
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>{formattedAt} KST</span>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: 'var(--signal)', boxShadow: '0 0 4px rgba(245,197,24,0.5)' }}
          />
          <LiveClock />
          <span style={{ color: 'var(--border-muted)', fontSize: '9px' }}>KST</span>
        </span>
      </div>
    </header>
  );
}
