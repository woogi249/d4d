'use client';

import type { VendorsSummary } from '@/lib/types';
import { RISK_TIER_META } from '@/lib/types';

interface KpiStripProps {
  summary?: VendorsSummary;
}

interface KpiCardProps {
  label: string;
  value: number | string;
  color?: string;
  glow?: boolean;
  pulse?: boolean;
  sublabel?: string;
}

function KpiCard({ label, value, color = 'var(--text-bright)', glow, pulse, sublabel }: KpiCardProps) {
  return (
    <div
      className="flex-1 flex flex-col justify-center px-5 border-r last:border-r-0"
      style={{ minWidth: 0, borderColor: 'var(--border-muted)' }}
    >
      <div
        className="text-[11px] uppercase tracking-[0.15em] font-mono mb-1"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
      </div>
      <div className="flex items-center gap-2">
        {pulse && (
          <span className="relative flex h-2.5 w-2.5 flex-none">
            <span
              className="absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{
                background: color,
                animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
              }}
            />
            <span
              className="relative inline-flex rounded-full h-2.5 w-2.5"
              style={{ background: color }}
            />
          </span>
        )}
        <span
          className="tabular-nums leading-none font-mono"
          style={{
            fontSize: '28px',
            fontWeight: 300,
            color,
            letterSpacing: '-0.02em',
            ...(glow && {
              textShadow: `0 0 20px ${color}70, 0 0 40px ${color}28`,
            }),
          }}
        >
          {value}
        </span>
        {sublabel && (
          <span className="text-[11px] font-mono self-end mb-1" style={{ color: 'var(--text-muted)' }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

export default function KpiStrip({ summary }: KpiStripProps) {
  const s = summary;

  return (
    <div
      className="flex-none flex items-stretch border-b"
      style={{ height: '76px', background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
    >
      <KpiCard
        label="모니터링 협력사"
        value={s?.monitored_suppliers ?? '—'}
        color="var(--text-bright)"
      />
      <KpiCard
        label="활성 침해 건수"
        value={s?.active_compromises ?? '—'}
        color="var(--risk-critical)"
        glow={!!s?.active_compromises && s.active_compromises > 0}
        pulse={!!s?.active_compromises && s.active_compromises > 0}
      />
      <KpiCard
        label={RISK_TIER_META.CRITICAL.label}
        value={s?.tier_counts.CRITICAL ?? '—'}
        color="var(--risk-critical)"
        glow={!!s?.tier_counts.CRITICAL && s.tier_counts.CRITICAL > 0}
      />
      <KpiCard
        label={RISK_TIER_META.HIGH.label}
        value={s?.tier_counts.HIGH ?? '—'}
        color="var(--risk-high)"
      />
      <KpiCard
        label="최근 7일 신규 노출"
        value={s?.new_last_7d ?? '—'}
        color="var(--risk-medium)"
        sublabel="건"
      />
    </div>
  );
}
