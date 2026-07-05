'use client';

import type { PrimeMeta } from '@/lib/upstream-types';

interface PrimeSelectorProps {
  primes: PrimeMeta[];
  activePrime: string;
  onSelect: (id: string) => void;
  loading?: boolean;
}

export default function PrimeSelector({ primes, activePrime, onSelect, loading }: PrimeSelectorProps) {
  if (!primes.length) return null;

  return (
    <div
      className="flex-none border-b"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-muted)',
      }}
    >
      <div className="flex items-stretch" style={{ height: '44px' }}>
        {/* Label column */}
        <div
          className="flex-none flex flex-col justify-center px-4 border-r"
          style={{ borderColor: 'var(--border-muted)', minWidth: '118px' }}
        >
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '8px',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
          >
            원청 선택
          </span>
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '8px',
              letterSpacing: '0.06em',
              color: 'var(--border-muted)',
              marginTop: '2px',
            }}
          >
            Prime Contractor
          </span>
        </div>

        {/* Prime segments */}
        {primes.map((prime) => {
          const isActive = prime.id === activePrime;
          return (
            <button
              key={prime.id}
              onClick={() => !loading && onSelect(prime.id)}
              className="flex-1 flex flex-col justify-center px-4 border-r last:border-r-0 relative overflow-hidden text-left"
              style={{
                background: isActive ? 'rgba(245,197,24,0.06)' : 'transparent',
                borderColor: 'var(--border-muted)',
                cursor: loading ? 'wait' : 'pointer',
                transition: 'background 0.18s ease',
                outline: 'none',
              }}
              aria-pressed={isActive}
              disabled={loading}
            >
              {/* Top hairline accent — silver on active */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '10px',
                  right: '10px',
                  height: '1px',
                  background: isActive
                    ? 'linear-gradient(90deg, transparent, rgba(245,197,24,0.35), transparent)'
                    : 'transparent',
                  transition: 'background 0.2s ease',
                }}
              />

              {/* Loading scan line on active segment */}
              {isActive && loading && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent, rgba(245,197,24,0.45), transparent)',
                    animation: 'prime-scan 1.4s ease-in-out infinite',
                  }}
                />
              )}

              {/* Primary row: short name + stock code */}
              <div className="flex items-baseline gap-2">
                <span
                  style={{
                    fontFamily: 'var(--font-pretendard)',
                    fontSize: '12px',
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? 'var(--text-bright)' : 'var(--text-muted)',
                    letterSpacing: '0.015em',
                    transition: 'color 0.15s',
                  }}
                >
                  {prime.short}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '9px',
                    color: isActive ? 'var(--text-secondary)' : 'var(--border-muted)',
                    transition: 'color 0.15s',
                  }}
                >
                  {prime.stock_code}
                </span>
              </div>

              {/* Secondary row: note */}
              <div
                style={{
                  fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                  fontSize: '8px',
                  color: isActive ? 'var(--text-muted)' : 'var(--border-muted)',
                  letterSpacing: '0.02em',
                  marginTop: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.15s',
                }}
              >
                {prime.note}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
