/**
 * NIKKE 브랜드 마크 — 은빛 세리프 'N' + 나침반-별(승리·파수).
 * 실제 회사 로고(메탈릭 실버 N + 8각 스파클 + 초승 링)를 벡터로 정제.
 */
export function ArgentielMark({ size = 34, live = true }: { size?: number; live?: boolean }) {
  const gid = `nk-silver-${size}`;
  const star = live ? '#eaf6f9' : '#c7cdd6';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-label="NIKKE">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef1f5" />
          <stop offset="0.5" stopColor="#c7cdd6" />
          <stop offset="1" stopColor="#9aa3b2" />
        </linearGradient>
      </defs>

      {/* 세리프 N — 얇은-두꺼운 대비의 우아한 획 */}
      <g fill={`url(#${gid})`}>
        {/* 좌측 수직 스템 + 세리프 */}
        <path d="M20 26 L31 26 L31 74 L26 74 L26 34 Z" />
        <path d="M17 26 L34 26 L34 29 L17 29 Z" opacity="0.9" />
        <path d="M22 71 L35 71 L35 74 L22 74 Z" opacity="0.9" />
        {/* 대각 획 (좌상 → 우하, 끝을 뾰족하게) */}
        <path d="M29 26 L37 26 L60 78 L52 78 Z" />
        {/* 우측 수직 스템 + 세리프 */}
        <path d="M55 40 L60 40 L60 74 L49 74 L49 71 L55 71 Z" />
        <path d="M52 26 L63 26 L63 29 L52 29 Z" opacity="0.9" />
      </g>

      {/* 나침반 링 (초승) */}
      <path d="M63 12 A16 16 0 1 1 63 44" fill="none" stroke="#9aa3b2" strokeWidth="1.1" opacity="0.75" />

      {/* 4각 스파클(별) */}
      <g fill={star}>
        <path d="M71 10 L73 26 L71 42 L69 26 Z" />
        <path d="M55 28 L71 26 L87 28 L71 30 Z" />
        <path d="M60 17 L72 25 L84 17 L72 33 Z" opacity="0.55" transform="rotate(45 71 26)" />
      </g>
      <circle cx="71" cy="26" r="2.1" fill="#ffffff" />
      <circle cx="71" cy="26" r="6" fill={star} opacity="0.12" />
    </svg>
  );
}

/** 워드마크 — 얇은 [N]IKKE + Supply-chain Sentinel 서브. */
export function ArgentielWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col leading-none">
      <span
        style={{
          fontFamily: 'var(--font-pretendard)',
          fontWeight: 400,
          letterSpacing: '0.36em',
          textIndent: '0.36em',
          fontSize: compact ? 14 : 17,
          color: 'var(--text-bright)',
        }}
      >
        NIKKE
      </span>
      {!compact && (
        <span
          style={{
            fontFamily: 'var(--font-ibm-plex-mono, monospace)',
            fontSize: 9,
            letterSpacing: '0.36em',
            textIndent: '0.36em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginTop: 3,
          }}
        >
          Supply-chain Sentinel
        </span>
      )}
    </div>
  );
}
