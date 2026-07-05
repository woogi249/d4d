'use client';

import type { UpstreamSummary } from '@/lib/upstream-types';
import { gradeColor } from '@/lib/upstream-types';
import type { IntegritySummary } from '@/lib/upstream-types';

interface UpstreamKpiStripProps {
  summary?: UpstreamSummary;
}

interface KpiCardProps {
  label: string;
  value: number | string;
  color?: string;
  glow?: boolean;
  pulse?: boolean;
  sublabel?: string;
  dim?: boolean;
  small?: boolean;
}

function KpiCard({ label, value, color = 'var(--text-bright)', glow, pulse, sublabel, dim, small }: KpiCardProps) {
  return (
    <div
      className="flex-1 flex flex-col justify-center px-3 border-r last:border-r-0"
      style={{ minWidth: 0, borderColor: 'var(--border-muted)' }}
    >
      <div
        className="text-[9px] uppercase tracking-[0.12em] font-mono mb-0.5"
        style={{ color: dim ? 'var(--border-muted)' : 'var(--text-muted)' }}
      >
        {label}
      </div>
      <div className="flex items-center gap-1.5">
        {pulse && (
          <span className="relative flex h-2 w-2 flex-none">
            <span
              className="absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ background: color, animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite' }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ background: color }}
            />
          </span>
        )}
        <span
          className="tabular-nums leading-none font-mono"
          style={{
            fontSize: small ? '18px' : '24px',
            fontWeight: 300,
            color: dim ? 'var(--border-muted)' : color,
            letterSpacing: '-0.02em',
            ...(glow && { textShadow: `0 0 20px ${color}70, 0 0 40px ${color}28` }),
          }}
        >
          {value}
        </span>
        {sublabel && (
          <span className="text-[9px] font-mono self-end mb-0.5" style={{ color: 'var(--text-muted)' }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

const GRADE_ORDER = ['긴급', '경고', '주의', '관찰'] as const;

function IntegritySummaryKpis({ integrity }: { integrity: IntegritySummary }) {
  return (
    <>
      {/* Vertical separator */}
      <div className="w-px self-stretch my-3" style={{ background: 'var(--border-muted)' }} />
      {/* Verified */}
      <div
        className="flex-1 flex flex-col justify-center px-3 border-r"
        style={{ minWidth: 0, borderColor: 'var(--border-muted)' }}
      >
        <div className="text-[9px] uppercase tracking-[0.10em] font-mono mb-0.5" style={{ color: 'var(--text-muted)' }}>
          실체 검증 확인
        </div>
        <span
          className="tabular-nums leading-none font-mono"
          style={{ fontSize: '22px', fontWeight: 300, color: 'var(--risk-clear)', letterSpacing: '-0.02em' }}
        >
          {integrity.verified}
        </span>
      </div>
      {/* Unverified */}
      <div
        className="flex-1 flex flex-col justify-center px-3 border-r"
        style={{ minWidth: 0, borderColor: 'var(--border-muted)' }}
      >
        <div className="text-[9px] uppercase tracking-[0.10em] font-mono mb-0.5" style={{ color: 'var(--text-muted)' }}>
          미확인
        </div>
        <span
          className="tabular-nums leading-none font-mono"
          style={{ fontSize: '22px', fontWeight: 300, color: 'var(--risk-high)', letterSpacing: '-0.02em' }}
        >
          {integrity.unverified}
        </span>
      </div>
      {/* Mismatch */}
      <div
        className="flex-1 flex flex-col justify-center px-3 border-r last:border-r-0"
        style={{ minWidth: 0, borderColor: 'var(--border-muted)' }}
      >
        <div className="text-[9px] uppercase tracking-[0.10em] font-mono mb-0.5" style={{ color: 'var(--text-muted)' }}>
          불일치
        </div>
        <span
          className="tabular-nums leading-none font-mono"
          style={{
            fontSize: '22px',
            fontWeight: 300,
            color: integrity.mismatch > 0 ? 'var(--risk-critical)' : 'var(--border-muted)',
            letterSpacing: '-0.02em',
          }}
        >
          {integrity.mismatch}
        </span>
      </div>
    </>
  );
}

export default function UpstreamKpiStrip({ summary }: UpstreamKpiStripProps) {
  const s = summary;
  const counts = s?.grade_counts ?? {};
  const integritySummary = s?.integrity_summary;

  return (
    <div
      className="flex-none border-b"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-muted)',
      }}
    >
      {/* KPI cards row */}
      <div className="flex items-stretch" style={{ height: '58px' }}>
        <KpiCard
          label="협력사 · Suppliers"
          value={s?.n_suppliers ?? '—'}
          color="var(--text-bright)"
          sublabel="개사"
        />
        <KpiCard
          label="사업부문 · Divisions"
          value={s?.n_divisions ?? '—'}
          color="var(--text-secondary)"
        />

        {/* Framework label */}
        <div
          className="flex-none flex flex-col justify-center px-3 border-r"
          style={{ minWidth: 0, borderColor: 'var(--border-muted)' }}
        >
          <div
            className="text-[9px] uppercase tracking-[0.12em] font-mono mb-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            Framework
          </div>
          <span
            className="tabular-nums leading-none text-[13px] font-mono whitespace-nowrap"
            style={{ color: 'var(--text-primary)', fontWeight: 400 }}
          >
            {s?.n_axes ?? 6}축 {s?.n_indicators ?? 43}지표
          </span>
        </div>

        <KpiCard
          label="Live 지표/협력사"
          value={s?.live_indicators_per_supplier ?? '—'}
          color="var(--signal)"
          sublabel="개"
          small
        />

        {/* Grade counts */}
        <div className="w-px self-stretch my-3" style={{ background: 'var(--border-muted)' }} />
        {GRADE_ORDER.map((grade) => {
          const count = counts[grade] ?? 0;
          const color = gradeColor(grade);
          const isCritical = grade === '긴급';
          return (
            <KpiCard
              key={grade}
              label={grade}
              value={count}
              color={color}
              glow={isCritical && count > 0}
              pulse={isCritical && count > 0}
              dim={count === 0}
            />
          );
        })}

        {/* Integrity summary KPIs */}
        {integritySummary && (
          <IntegritySummaryKpis integrity={integritySummary} />
        )}
      </div>
    </div>
  );
}
