'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArgentielMark } from '@/components/ArgentielMark';

const NAV_LINKS = [
  // 공급 계통은 스플래시를 건너뛰고 콘솔로 직행 (?view=console)
  { href: '/?view=console', match: '/', label: '공급 계통' },
  { href: '/valuechain', match: '/valuechain', label: '가치 사슬' },
  { href: '/upstream', match: '/upstream', label: '협력사 진단' },
  { href: '/canary', match: '/canary', label: '자격증명 조기경보' },
];

/**
 * 전역 고정 네비게이션 — position: fixed top-right.
 * 클릭해도 위치가 절대 바뀌지 않음. 활성 표시는 box-shadow inset만 사용 (레이아웃 영향 없음).
 */
export default function FixedNav() {
  const pathname = usePathname();

  return (
    <nav
      id="fixed-nav"
      aria-label="전역 네비게이션"
      style={{
        position: 'fixed',
        top: '10px',
        right: '14px',
        zIndex: 9990,
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        background: 'rgba(33, 30, 40, 0.82)',
        backdropFilter: 'blur(18px) saturate(130%)',
        WebkitBackdropFilter: 'blur(18px) saturate(130%)',
        border: '1px solid rgba(255, 255, 255, 0.10)',
        borderRadius: '9px',
        boxShadow:
          '0 6px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
        padding: '3px',
      }}
    >
      {/* Brand mark — tiny */}
      <Link
        href="/"
        aria-label="메인 대시보드로 이동"
        style={{
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '8px',
          paddingRight: '6px',
          opacity: 0.8,
          textDecoration: 'none',
        }}
      >
        <ArgentielMark size={18} live={false} />
      </Link>

      {/* Divider */}
      <span
        style={{
          width: '1px',
          height: '20px',
          background: 'rgba(199, 205, 214, 0.12)',
          flexShrink: 0,
        }}
      />

      {NAV_LINKS.map(({ href, match, label }) => {
        const active = pathname === match;
        return (
          <Link
            key={href}
            href={href}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: '30px',
              padding: '0 11px',
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '10px',
              letterSpacing: '0.10em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              color: active ? 'var(--text-bright)' : 'var(--text-muted)',
              borderRadius: '6px',
              background: active ? 'rgba(245,197,24,0.10)' : 'transparent',
              /* Active indicator via inset box-shadow — does NOT change element size */
              boxShadow: active
                ? 'inset 0 -2px 0 var(--accent)'
                : 'inset 0 -2px 0 transparent',
              transition: 'color 0.15s ease, background 0.15s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
