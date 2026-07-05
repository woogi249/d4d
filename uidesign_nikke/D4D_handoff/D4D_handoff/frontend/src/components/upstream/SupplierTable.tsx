'use client';

import type { SupplierFull } from '@/lib/upstream-types';
import { gradeColor, riskColor } from '@/lib/upstream-types';

interface SupplierTableProps {
  suppliers: SupplierFull[];
  selectedCorpCode: string | null;
  onSelect: (corpCode: string) => void;
}

// Mini 6-axis spark — 6 tiny colored bars for ACC/HR/CMP/RES/CYB/CUL
const MINI_AXIS_CODES = ['ACC', 'HR', 'CMP', 'RES', 'CYB', 'CUL'];

function MiniAxes({ axes }: { axes: SupplierFull['axes'] }) {
  const ordered = MINI_AXIS_CODES.map(
    (code) => axes.find((a) => a.code === code),
  );

  return (
    <div className="flex gap-0.5 items-center" title="책임·인권·규범·자원·사이버·조직">
      {ordered.map((axis, i) => {
        if (!axis) {
          return (
            <div
              key={i}
              style={{ width: '6px', height: '18px', background: 'var(--border-muted)' }}
            />
          );
        }
        const color = riskColor(axis.risk);
        const heightPct = Math.max(3, axis.risk);
        return (
          <div
            key={i}
            title={`${axis.axis} (${MINI_AXIS_CODES[i]}): ${axis.risk.toFixed(0)}`}
            style={{
              width: '6px',
              height: '18px',
              background: 'var(--bg-base)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: `${heightPct}%`,
                background: color,
                opacity: axis.risk >= 70 ? 0.9 : axis.risk >= 50 ? 0.7 : 0.5,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

function RiskBarCell({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 overflow-hidden"
        style={{ height: '3px', background: 'var(--bg-base)', minWidth: '40px' }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.min(value, 100)}%`,
            background: color,
            boxShadow: value >= 70 ? `0 0 4px ${color}70` : undefined,
          }}
        />
      </div>
      <span
        className="text-[11px] font-mono font-semibold tabular-nums flex-none"
        style={{ color, minWidth: '34px', textAlign: 'right' }}
      >
        {value.toFixed(1)}
      </span>
    </div>
  );
}

export default function SupplierTable({
  suppliers,
  selectedCorpCode,
  onSelect,
}: SupplierTableProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <div
        className="flex-none border-b"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
      >
        <div className="flex items-center px-3 py-1.5">
          <div className="h-px flex-1" style={{ background: 'var(--border-muted)' }} />
          <span
            className="text-[9px] font-mono uppercase tracking-[0.22em] px-2"
            style={{ color: 'var(--text-muted)' }}
          >
            협력사 건전성 진단 · SUPPLIER INTEGRITY ASSESSMENT
          </span>
          <div className="h-px flex-1" style={{ background: 'var(--border-muted)' }} />
        </div>

        <table className="w-full" style={{ tableLayout: 'fixed' }}>
          <thead>
            <tr
              className="text-[8px] font-mono uppercase tracking-[0.14em]"
              style={{ color: 'var(--border-muted)' }}
            >
              <th className="text-left pb-2 pl-3 font-normal" style={{ width: '28px' }}>#</th>
              <th className="text-left pb-2 font-normal" style={{ width: '120px' }}>협력사</th>
              <th className="text-left pb-2 font-normal" style={{ width: '72px' }}>부문</th>
              <th className="text-left pb-2 font-normal" style={{ width: '140px' }}>종합위험</th>
              <th className="text-left pb-2 font-normal" style={{ width: '44px' }}>등급</th>
              <th className="text-left pb-2 font-normal" style={{ width: '72px' }}>임계축</th>
              <th className="text-left pb-2 pr-3 font-normal" style={{ width: '52px' }}>6축</th>
            </tr>
          </thead>
        </table>
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full" style={{ tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <colgroup>
            <col style={{ width: '28px' }} />
            <col style={{ width: '120px' }} />
            <col style={{ width: '72px' }} />
            <col style={{ width: '140px' }} />
            <col style={{ width: '44px' }} />
            <col style={{ width: '72px' }} />
            <col style={{ width: '52px' }} />
          </colgroup>
          <tbody>
            {suppliers.map((s, idx) => {
              const color = gradeColor(s.grade);
              const isCritical = s.grade === '긴급';
              const isSelected = s.corp_code === selectedCorpCode;

              return (
                <tr
                  key={s.corp_code}
                  onClick={() => onSelect(s.corp_code)}
                  className="cursor-pointer transition-colors"
                  style={{
                    borderBottom: `1px solid var(--border-muted)`,
                    background: isSelected
                      ? `${color}0a`
                      : isCritical
                      ? 'rgba(239,68,68,0.02)'
                      : 'transparent',
                    outline: isSelected ? `1px solid ${color}28` : 'none',
                    outlineOffset: '-1px',
                    ...(isCritical && !isSelected
                      ? { animation: 'row-pulse 3s ease-in-out infinite' }
                      : undefined),
                  }}
                >
                  {/* Rank */}
                  <td className="py-2 pl-3">
                    <span className="text-[10px] font-mono" style={{ color: 'var(--border-muted)' }}>
                      {idx + 1}
                    </span>
                  </td>

                  {/* Name */}
                  <td className="py-2 pr-1">
                    <div
                      className="text-[12px] leading-tight"
                      style={{
                        fontWeight: isCritical ? 500 : 400,
                        color: isSelected
                          ? 'var(--text-bright)'
                          : isCritical
                          ? 'var(--risk-critical)'
                          : 'var(--text-primary)',
                      }}
                    >
                      {s.name}
                    </div>
                    {s.stock_code && (
                      <div className="font-mono text-[9px]" style={{ color: 'var(--border-muted)' }}>
                        {s.stock_code}
                      </div>
                    )}
                  </td>

                  {/* Division */}
                  <td className="py-2 pr-1">
                    <div className="text-[9px] font-mono leading-tight" style={{ color: 'var(--text-muted)' }}>
                      {s.divisions[0] ?? '—'}
                    </div>
                  </td>

                  {/* Risk bar */}
                  <td className="py-2 pr-2">
                    <RiskBarCell value={s.composite_risk} color={color} />
                  </td>

                  {/* Grade pill */}
                  <td className="py-2">
                    {isCritical ? (
                      <span className="relative flex items-center gap-1">
                        <span
                          className="absolute inline-flex h-1.5 w-1.5 rounded-full opacity-75"
                          style={{
                            background: 'var(--risk-critical)',
                            animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
                          }}
                        />
                        <span
                          className="relative inline-flex rounded-full h-1.5 w-1.5 mr-2"
                          style={{ background: 'var(--risk-critical)' }}
                        />
                        <span
                          className="text-[9px] font-mono font-semibold"
                          style={{ color: 'var(--risk-critical)' }}
                        >
                          {s.grade}
                        </span>
                      </span>
                    ) : (
                      <span
                        className="text-[9px] font-mono px-1.5 py-0.5"
                        style={{ background: `${color}15`, color }}
                      >
                        {s.grade}
                      </span>
                    )}
                  </td>

                  {/* Weakest axis */}
                  <td className="py-2 pr-1">
                    <div className="text-[9px] font-mono leading-tight" style={{ color: 'var(--text-muted)' }}>
                      {s.weakest_axis}
                    </div>
                  </td>

                  {/* Mini 6-axis */}
                  <td className="py-2 pr-3">
                    <MiniAxes axes={s.axes} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
