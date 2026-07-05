'use client';

import { useState } from 'react';
import type { SupplierFull, Axis, IndicatorItem, SupplierIntegrity } from '@/lib/upstream-types';
import {
  gradeColor,
  riskColor,
  severityColor,
  severityLabel,
  formatKRW,
} from '@/lib/upstream-types';
import { approveNotice, revokeNotice } from '@/lib/upstream-api';

// ── 대응 워크플로 폐루프 + 대응 통보 + 승인 게이트 ─────────────────────────────
function NoticeManagement({ supplier, prime }: { supplier: SupplierFull; prime?: string }) {
  const [local, setLocal] = useState<SupplierFull>(supplier);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const sp = local.corp_code === supplier.corp_code ? local : supplier;

  const flow = sp.flow ?? {
    steps: ['초안 생성', '승인 대기', '발송', '조치 확인', '해소'],
    current: sp.mgmt ?? '조치 확인', current_index: 3,
    approval_required: sp.approval_required ?? false, approved: false,
  };
  const canApprove = flow.approval_required && !flow.approved;
  const gradeCol = gradeColor(sp.grade);

  async function onApprove() {
    setBusy(true); setErr(null);
    try {
      const updated = await approveNotice(sp.corp_code, prime);
      setLocal(updated);
    } catch (e) {
      setErr(e instanceof Error ? e.message : '승인 실패');
    } finally { setBusy(false); }
  }
  async function onRevoke() {
    setBusy(true); setErr(null);
    try { setLocal(await revokeNotice(sp.corp_code, prime)); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-3 mt-3">
      <SectionDivider label="대응 워크플로 · Response Workflow (탐지 → 통보 → 조치 → 재평가)" />
      {/* 5단계 폐루프 */}
      <div className="flex mt-2 mb-2">
        {flow.steps.map((s, j) => {
          const done = j < flow.current_index;
          const on = j === flow.current_index;
          return (
            <div
              key={s}
              className="flex-1 text-center py-1.5 px-1 text-[9.5px] font-mono whitespace-nowrap border-r-0 last:border-r"
              style={{
                border: '1px solid var(--border-muted)',
                borderRight: j === flow.steps.length - 1 ? '1px solid var(--border-muted)' : 'none',
                color: on ? '#0a0e14' : done ? 'var(--text-secondary)' : 'var(--text-muted)',
                background: on ? 'var(--signal)' : 'transparent',
                fontWeight: on ? 700 : 400,
              }}
            >
              {s}
            </div>
          );
        })}
      </div>
      <div className="text-[10px] font-mono mb-2" style={{ color: 'var(--text-muted)' }}>
        발송은 담당자 승인 뒤 나갑니다. 협력사 조치 후 다음 스캔에서 재평가하는 폐루프입니다.
      </div>

      {/* 통보 초안 */}
      <div className="glass-hairline p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9.5px] font-mono tracking-widest" style={{ color: 'var(--text-secondary)' }}>
            ADVISORY · {flow.current}
          </span>
          <span
            className="text-[9.5px] font-mono px-2 py-0.5 border"
            style={{
              color: flow.approved ? 'var(--risk-clear)' : gradeCol,
              borderColor: flow.approved ? 'var(--risk-clear)' : gradeCol,
            }}
          >
            {flow.approved ? '승인 완료 · 발송' : canApprove ? '검토·승인 필요' : '승인 불필요'}
          </span>
        </div>
        <pre
          className="text-[10.5px] whitespace-pre-wrap font-sans leading-relaxed"
          style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-pretendard)' }}
        >
          {sp.notice ?? '(초안 없음)'}
        </pre>

        {/* 승인 게이트 버튼 */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={onApprove}
            disabled={!canApprove || busy}
            className="text-[11px] font-mono font-semibold px-4 py-1.5 border transition-colors"
            style={{
              color: canApprove ? '#0a0e14' : 'var(--text-muted)',
              background: canApprove ? gradeCol : 'transparent',
              borderColor: canApprove ? gradeCol : 'var(--border-muted)',
              cursor: canApprove && !busy ? 'pointer' : 'not-allowed',
              opacity: busy ? 0.6 : 1,
            }}
          >
            {busy ? '처리 중…' : flow.approved ? '승인됨' : canApprove ? '대응 통보 승인 · 발송' : '승인 불필요'}
          </button>
          {flow.approved && (
            <button
              onClick={onRevoke}
              disabled={busy}
              className="text-[10px] font-mono px-3 py-1.5 border"
              style={{ color: 'var(--text-muted)', borderColor: 'var(--border-muted)' }}
            >
              승인 취소
            </button>
          )}
          {sp.approval?.approved_at && (
            <span className="text-[9.5px] font-mono" style={{ color: 'var(--text-muted)' }}>
              {sp.approval.approver} · {sp.approval.approved_at.slice(0, 16).replace('T', ' ')}
            </span>
          )}
        </div>
        {err && (
          <div className="text-[10px] font-mono mt-2" style={{ color: 'var(--risk-medium)' }}>
            {err}
          </div>
        )}
        {!flow.approval_required && (
          <div className="text-[9.5px] font-mono mt-2" style={{ color: 'var(--text-muted)' }}>
            종합위험 임계(60점) 미만 — 승인 없이 대응 워크플로 조치 확인 단계로 관리됩니다.
          </div>
        )}
      </div>
    </div>
  );
}

// ── Hexagon Radar (6-axis, pure SVG) ──────────────────────────────────────

// Axis order around the hexagon, clockwise from top
const HEX_CODES = ['ACC', 'HR', 'CMP', 'RES', 'CYB', 'CUL'] as const;
const HEX_NAMES: Record<string, string> = {
  ACC: '책임 구조',
  HR: '인권·안전',
  CMP: '규범 준수',
  RES: '자원·전략',
  CYB: '사이버 보안',
  CUL: '조직문화',
};
// Compact Korean forms for the tight radar vertices
const HEX_SHORT: Record<string, string> = {
  ACC: '책임',
  HR: '인권',
  CMP: '규범',
  RES: '자원',
  CYB: '사이버',
  CUL: '조직',
};

// Regular hexagon angles in radians, starting top and going clockwise
const HEX_ANGLES: number[] = [
  -Math.PI / 2,        // ACC: top
  -Math.PI / 6,        // HR: top-right
  Math.PI / 6,         // CMP: bottom-right
  Math.PI / 2,         // RES: bottom
  (5 * Math.PI) / 6,   // CYB: bottom-left
  -(5 * Math.PI) / 6,  // CUL: top-left
];

const CX = 150;
const CY = 150;
const MAX_R = 85;

function hexPt(angle: number, r: number) {
  return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
}

function hexPolygonStr(values: number[]): string {
  return HEX_ANGLES.map((a, i) => {
    const r = (Math.min(values[i] ?? 0, 100) / 100) * MAX_R;
    const p = hexPt(a, r);
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  }).join(' ');
}

function hexRingStr(pct: number): string {
  const r = MAX_R * pct;
  return HEX_ANGLES.map((a) => {
    const p = hexPt(a, r);
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  }).join(' ');
}

// Label anchor and offset for each vertex
const HEX_LABEL_CONFIG = [
  { anchor: 'middle' as const, dx: 0, dy: -26 },
  { anchor: 'start' as const, dx: 14, dy: -4 },
  { anchor: 'start' as const, dx: 14, dy: 4 },
  { anchor: 'middle' as const, dx: 0, dy: 28 },
  { anchor: 'end' as const, dx: -14, dy: 4 },
  { anchor: 'end' as const, dx: -14, dy: -4 },
];

interface HexRadarProps {
  axes: Axis[];
  gradeCol: string;
}

function HexagonRadar({ axes, gradeCol }: HexRadarProps) {
  const ordered = HEX_CODES.map((code) => axes.find((a) => a.code === code));
  const risks = ordered.map((a) => a?.risk ?? 0);
  const severities = ordered.map((a) => a?.severity ?? '정상');

  // Find worst axis index for the sweep line (like the logo)
  const worstIdx = risks.reduce((maxI, r, i) => (r > risks[maxI] ? i : maxI), 0);
  const sweepEnd = hexPt(HEX_ANGLES[worstIdx], MAX_R);

  // Lock-on bracket corners (matches NIKKE mark proportions, scaled for 300x300)
  const BRACKET = 18;
  const PAD = 6;

  return (
    <svg
      viewBox="0 0 300 300"
      width="260"
      height="260"
      style={{ display: 'block', margin: '0 auto' }}
      aria-label="6축 헥사곤 위험 레이더"
    >
      {/* Lock-on brackets — echoes the NIKKE mark */}
      <g fill="none" strokeWidth="1.2" opacity="0.55" style={{ stroke: 'var(--signal)' }}>
        <path d={`M${PAD},${PAD + BRACKET} L${PAD},${PAD} L${PAD + BRACKET},${PAD}`} />
        <path d={`M${300 - PAD - BRACKET},${PAD} L${300 - PAD},${PAD} L${300 - PAD},${PAD + BRACKET}`} />
        <path d={`M${300 - PAD},${300 - PAD - BRACKET} L${300 - PAD},${300 - PAD} L${300 - PAD - BRACKET},${300 - PAD}`} />
        <path d={`M${PAD + BRACKET},${300 - PAD} L${PAD},${300 - PAD} L${PAD},${300 - PAD - BRACKET}`} />
      </g>

      {/* Outer hexagon ring */}
      <polygon
        points={hexRingStr(1.0)}
        fill="none"
        stroke="var(--border-muted)"
        strokeWidth="1.2"
      />

      {/* Inner grid rings — dashed hairlines */}
      {[0.25, 0.5, 0.75].map((pct) => (
        <polygon
          key={pct}
          points={hexRingStr(pct)}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="0.6"
          strokeDasharray="3,3"
        />
      ))}

      {/* Ring value labels on the ACC (top) axis */}
      {[25, 50, 75].map((v) => {
        const r = (v / 100) * MAX_R;
        const p = hexPt(-Math.PI / 2, r);
        return (
          <text
            key={v}
            x={p.x + 5}
            y={p.y + 3}
            fontSize="7"
            fill="#3a4a5c"
            fontFamily="var(--font-ibm-plex-mono)"
          >
            {v}
          </text>
        );
      })}

      {/* Axis spoke lines — silver hairlines */}
      {HEX_ANGLES.map((a, i) => {
        const end = hexPt(a, MAX_R);
        return (
          <line
            key={i}
            x1={CX}
            y1={CY}
            x2={end.x.toFixed(2)}
            y2={end.y.toFixed(2)}
            stroke="var(--border-subtle)"
            strokeWidth="0.6"
          />
        );
      })}

      {/* Data polygon fill */}
      <polygon
        points={hexPolygonStr(risks)}
        fill={`${gradeCol}12`}
        stroke="none"
      />
      {/* Data polygon stroke */}
      <polygon
        points={hexPolygonStr(risks)}
        fill="none"
        stroke={gradeCol}
        strokeWidth="1.6"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 5px ${gradeCol}44)` }}
      />

      {/* Sweep line — the single caught signal, echoing the logo */}
      <line
        x1={CX}
        y1={CY}
        x2={sweepEnd.x.toFixed(2)}
        y2={sweepEnd.y.toFixed(2)}
        strokeWidth="1.2"
        opacity="0.7"
        style={{ stroke: 'var(--signal)' }}
      />
      {/* Signal flare at sweep tip */}
      <circle
        cx={sweepEnd.x.toFixed(2)}
        cy={sweepEnd.y.toFixed(2)}
        r="8"
        opacity="0.1"
        stroke="none"
        style={{ fill: 'var(--signal)' }}
      />
      <circle
        cx={sweepEnd.x.toFixed(2)}
        cy={sweepEnd.y.toFixed(2)}
        r="3.5"
        opacity="0.75"
        style={{ fill: 'var(--signal)' }}
      />

      {/* Vertex data points */}
      {HEX_ANGLES.map((a, i) => {
        const r = (Math.min(risks[i] ?? 0, 100) / 100) * MAX_R;
        const p = hexPt(a, r);
        const c = riskColor(risks[i] ?? 0);
        const sev = severities[i];
        const isCritical = sev === '직접 침해';
        const isStruct = sev === '구조 결함';
        const glowColor = isCritical ? '#ef4444' : isStruct ? '#f59e0b' : null;

        return (
          <g key={i}>
            {glowColor && (
              <>
                <circle
                  cx={p.x.toFixed(2)}
                  cy={p.y.toFixed(2)}
                  r="10"
                  fill={`${glowColor}0c`}
                  stroke="none"
                />
                <circle
                  cx={p.x.toFixed(2)}
                  cy={p.y.toFixed(2)}
                  r="6"
                  fill="none"
                  stroke={`${glowColor}40`}
                  strokeWidth="1"
                  style={{ filter: `drop-shadow(0 0 4px ${glowColor}70)` }}
                />
              </>
            )}
            <circle
              cx={p.x.toFixed(2)}
              cy={p.y.toFixed(2)}
              r={isCritical ? '4' : '3'}
              fill={c}
              stroke="var(--bg-base)"
              strokeWidth="1"
              style={glowColor ? { filter: `drop-shadow(0 0 3px ${glowColor}bb)` } : undefined}
            />
          </g>
        );
      })}

      {/* Axis labels */}
      {HEX_ANGLES.map((a, i) => {
        const risk = risks[i] ?? 0;
        const c = riskColor(risk);
        const code = HEX_CODES[i];
        const shortName = HEX_SHORT[code];
        const cfg = HEX_LABEL_CONFIG[i];
        const vtx = hexPt(a, MAX_R);
        const lx = vtx.x + cfg.dx;
        const ly = vtx.y + cfg.dy;

        return (
          <g key={i}>
            <text
              x={lx}
              y={ly}
              textAnchor={cfg.anchor}
              fontSize="9"
              fontFamily="var(--font-ibm-plex-mono)"
              fontWeight="400"
              fill="#6b7480"
            >
              {code}
            </text>
            <text
              x={lx}
              y={ly + 13}
              textAnchor={cfg.anchor}
              fontSize="10.5"
              fontFamily="var(--font-ibm-plex-mono)"
              fontWeight="600"
              fill={c}
              style={risk >= 70 ? { filter: `drop-shadow(0 0 4px ${c}70)` } : undefined}
            >
              {shortName} {risk.toFixed(0)}
            </text>
          </g>
        );
      })}

      {/* Center dot */}
      <circle cx={CX} cy={CY} r="2.5" fill="var(--text-primary)" />
    </svg>
  );
}

// ── Section divider ────────────────────────────────────────────────────────

function SectionDivider({ label }: { label: string }) {
  return (
    <div
      className="flex items-center gap-2 px-4 py-2 border-b min-w-0"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
    >
      <div className="h-px flex-1 min-w-[18px]" style={{ background: 'var(--border-muted)' }} />
      <span
        className="text-[9px] font-mono uppercase px-1 min-w-0"
        style={{
          color: 'var(--text-muted)',
          letterSpacing: '0.12em',
          lineHeight: 1.35,
          textAlign: 'center',
          overflowWrap: 'anywhere',
          wordBreak: 'keep-all',
        }}
      >
        {label}
      </span>
      <div className="h-px flex-1 min-w-[18px]" style={{ background: 'var(--border-muted)' }} />
    </div>
  );
}

// ── Indicator card — APPENDIX form (expandable) ───────────────────────────

function IndicatorCard({ ind }: { ind: IndicatorItem }) {
  const [expanded, setExpanded] = useState(false);
  const isLive = ind.confidence === '확정' && ind.live;
  const sevColor = severityColor(ind.severity);
  const rColor = riskColor(ind.risk);
  const isCritical = ind.severity === '직접 침해';

  return (
    <div
      className="border-b last:border-0"
      style={{
        borderColor: 'var(--border-subtle)',
        background: isCritical
          ? 'rgba(239,68,68,0.025)'
          : isLive
          ? 'rgba(245,197,24,0.025)'
          : undefined,
      }}
    >
      {/* Compact header — always visible, click to expand */}
      <button
        className="w-full text-left"
        onClick={() => setExpanded((v) => !v)}
        style={{ background: 'transparent' }}
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2 py-1.5 px-2">
          {/* ID */}
          <span
            className="text-[10px] font-mono font-semibold tabular-nums flex-none"
            style={{
              color: isLive ? 'var(--signal)' : 'var(--border-muted)',
              minWidth: '52px',
            }}
          >
            {ind.id}
          </span>
          {/* Name */}
          <span
            className="text-[11px] flex-1 min-w-0 text-left"
            style={{
              color: isCritical ? 'var(--text-bright)' : 'var(--text-secondary)',
              fontWeight: isCritical ? 500 : 400,
            }}
          >
            {ind.name}
          </span>
          {/* Right badge cluster */}
          <div className="flex items-center gap-1.5 flex-none">
            <span
              className="inline-block rounded-full flex-none"
              style={{
                width: '6px',
                height: '6px',
                background: sevColor,
                boxShadow: isCritical ? `0 0 4px ${sevColor}70` : undefined,
              }}
              title={ind.severity}
            />
            <span
              className="text-[11px] font-mono tabular-nums"
              style={{ color: rColor, minWidth: '28px', textAlign: 'right', fontWeight: 300 }}
            >
              {ind.risk.toFixed(0)}
            </span>
            {isLive ? (
              <span
                className="flex items-center gap-1 text-[8px] font-mono font-semibold px-1.5 py-0.5 border flex-none"
                style={{
                  background: 'rgba(245,197,24,0.08)',
                  borderColor: 'rgba(245,197,24,0.30)',
                  color: 'var(--signal)',
                }}
              >
                <span className="h-1 w-1 rounded-full flex-none" style={{ background: 'var(--signal)' }} />
                LIVE
              </span>
            ) : (
              <span
                className="text-[8px] font-mono px-1.5 py-0.5 border flex-none"
                style={{
                  background: 'var(--bg-surface)',
                  borderColor: 'var(--border-muted)',
                  color: 'var(--text-muted)',
                }}
              >
                모델
              </span>
            )}
            <svg
              width="8"
              height="8"
              viewBox="0 0 10 10"
              fill="none"
              style={{
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.15s ease',
                flexShrink: 0,
              }}
            >
              <polyline
                points="2,3.5 5,6.5 8,3.5"
                stroke="var(--text-muted)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </button>

      {/* APPENDIX expanded view */}
      {expanded && (
        <div
          style={{
            background: 'var(--bg-base)',
            borderTop: '1px solid var(--border-subtle)',
            padding: '8px 10px 10px',
          }}
        >
          {/* Value */}
          <div className="mb-2">
            <span
              className="block text-[8px] font-mono uppercase tracking-widest mb-0.5"
              style={{ color: 'var(--border-muted)' }}
            >
              판정값
            </span>
            <span
              className="text-[10px] font-mono"
              style={{
                color: isCritical ? 'var(--risk-critical)' : isLive ? 'var(--signal)' : 'var(--text-secondary)',
              }}
            >
              {ind.value}
            </span>
          </div>

          {/* Metadata 2-col grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-2">
            {/* Source */}
            <div>
              <span className="block text-[8px] font-mono uppercase tracking-widest mb-0.5" style={{ color: 'var(--border-muted)' }}>
                데이터출처
              </span>
              <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
                {ind.source}
              </span>
            </div>

            {/* Access tier */}
            {ind.access_tier != null && (
              <div>
                <span className="block text-[8px] font-mono uppercase tracking-widest mb-0.5" style={{ color: 'var(--border-muted)' }}>
                  접근등급
                </span>
                <span
                  className="text-[9px] font-mono px-1.5 py-0.5 border inline-block"
                  style={{
                    background: 'var(--bg-base)',
                    borderColor: 'var(--border-muted)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Tier {ind.access_tier}
                </span>
              </div>
            )}

            {/* Materiality + assessment */}
            {(ind.materiality || ind.assessment) && (
              <div>
                <span className="block text-[8px] font-mono uppercase tracking-widest mb-0.5" style={{ color: 'var(--border-muted)' }}>
                  중대성 · 평가
                </span>
                <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
                  {[ind.materiality, ind.assessment].filter(Boolean).join(' · ')}
                </span>
              </div>
            )}

            {/* Importance */}
            <div>
              <span className="block text-[8px] font-mono uppercase tracking-widest mb-0.5" style={{ color: 'var(--border-muted)' }}>
                중요도
              </span>
              <span
                className="text-[9px] font-mono"
                style={{
                  color: ind.importance === '상' ? 'var(--text-secondary)' : 'var(--text-muted)',
                  fontWeight: ind.importance === '상' ? 600 : 400,
                }}
              >
                {ind.importance}
              </span>
            </div>
          </div>

          {/* Modules (국제기준) */}
          {ind.modules.length > 0 && (
            <div className="mb-2">
              <span className="block text-[8px] font-mono uppercase tracking-widest mb-1" style={{ color: 'var(--border-muted)' }}>
                국제기준
              </span>
              <div className="flex flex-wrap gap-1">
                {ind.modules.map((m) => (
                  <span
                    key={m}
                    className="text-[8px] font-mono px-1 py-0.5 border"
                    style={{
                      background: 'rgba(154,163,178,0.05)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                    title={`국제규범 모듈 ${m}`}
                  >
                    M{m}
                  </span>
                ))}
                {ind.standards?.map((s, i) => (
                  <span
                    key={i}
                    className="text-[8px] font-mono px-1 py-0.5"
                    style={{ background: 'rgba(154,163,178,0.04)', color: 'var(--text-muted)' }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Data feeds */}
          {ind.feeds && ind.feeds.length > 0 && (
            <div className="mb-2">
              <span className="block text-[8px] font-mono uppercase tracking-widest mb-1" style={{ color: 'var(--border-muted)' }}>
                데이터 피드
              </span>
              <div className="flex flex-wrap gap-1">
                {ind.feeds.map((f) => (
                  <span
                    key={f.id}
                    className="text-[8px] font-mono px-1.5 py-0.5 border"
                    style={{
                      background: 'rgba(245,197,24,0.04)',
                      borderColor: 'rgba(245,197,24,0.15)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {f.id} · {f.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Provenance (근거자산) */}
          {ind.provenance && ind.provenance.length > 0 && (
            <div className="mb-2">
              <span className="block text-[8px] font-mono uppercase tracking-widest mb-1" style={{ color: 'var(--border-muted)' }}>
                근거자산
              </span>
              <div className="flex flex-wrap gap-1">
                {ind.provenance.map((p, i) => (
                  <span
                    key={i}
                    className="text-[8px] font-mono px-1 py-0.5"
                    style={{ background: 'rgba(154,163,178,0.04)', color: 'var(--text-muted)' }}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Pillar tag */}
          {ind.pillar && (
            <div className="mb-1">
              <span
                className="text-[8px] font-mono px-1.5 py-0.5"
                style={{ background: 'rgba(154,163,178,0.06)', color: 'var(--text-muted)' }}
              >
                {ind.pillar}
              </span>
            </div>
          )}

          {/* Note */}
          {ind.note && (
            <div className="mt-1 text-[9px] font-mono" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
              {ind.note}
            </div>
          )}

          {/* Active Defense layer — CYB signals/methods */}
          {(ind.signals?.length || ind.methods?.length) ? (
            <div
              className="mt-2 border"
              style={{
                borderColor: ind.active_compromise ? 'rgba(239,68,68,0.25)' : 'var(--border-subtle)',
                background: 'var(--bg-surface)',
              }}
            >
              {ind.active_compromise && (
                <div
                  className="flex items-center gap-1.5 px-2 py-1 text-[9px] font-mono font-semibold uppercase tracking-widest border-b"
                  style={{ color: 'var(--signal)', borderColor: 'rgba(239,68,68,0.15)' }}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span
                      className="absolute inline-flex h-full w-full rounded-full opacity-75"
                      style={{ background: 'var(--signal)', animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite' }}
                    />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: 'var(--signal)' }} />
                  </span>
                  <span style={{ color: 'var(--risk-critical)' }}>위협 확정 · Active Compromise</span>
                  <span style={{ color: 'var(--text-muted)' }}>· 실시간 3지표</span>
                </div>
              )}
              {ind.signals?.length ? (
                <div className="px-2 py-1.5 flex flex-col gap-1">
                  {ind.signals.map((s) => (
                    <div key={s.key} className="flex items-center gap-2">
                      <span
                        className="inline-block rounded-full flex-none"
                        style={{
                          width: '6px', height: '6px',
                          background: s.fired ? 'var(--signal)' : 'var(--border-muted)',
                          boxShadow: s.fired ? '0 0 4px rgba(245,197,24,0.6)' : undefined,
                        }}
                      />
                      <span
                        className="text-[9px] font-mono flex-none"
                        style={{ color: s.fired ? 'var(--text-primary)' : 'var(--text-muted)', minWidth: '96px' }}
                      >
                        {s.name}
                      </span>
                      <span className="text-[9px] font-mono flex-1 min-w-0" style={{ color: s.fired ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                        {s.detail}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
              {ind.methods?.length ? (
                <div
                  className="px-2 py-1.5 flex flex-col gap-1"
                  style={{ borderTop: ind.signals?.length ? `1px solid var(--border-subtle)` : undefined }}
                >
                  {ind.methods.map((m) => (
                    <div key={m.key} className="flex items-start gap-1.5">
                      <span
                        className="text-[8px] font-mono px-1 py-0.5 border flex-none"
                        style={{
                          background: 'rgba(154,163,178,0.05)',
                          borderColor: 'var(--border-muted)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {m.type}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>{m.name}</span>
                        <span className="text-[9px] block leading-snug" style={{ color: 'var(--text-muted)' }}>{m.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ── Axis accordion card ────────────────────────────────────────────────────

function AxisCard({ axis }: { axis: Axis }) {
  const [expanded, setExpanded] = useState(false);

  const color = riskColor(axis.risk);
  const sevCol = severityColor(axis.severity);
  const sevLabel = severityLabel(axis.severity);
  const isCritical = axis.risk >= 70;

  return (
    <div
      className="mx-4 my-2 overflow-hidden"
      style={{
        background: isCritical
          ? 'linear-gradient(160deg, rgba(239,68,68,0.07), rgba(239,68,68,0.03))'
          : 'var(--bg-card)',
        border: `1px solid ${isCritical ? `${color}28` : 'rgba(255,255,255,0.08)'}`,
        borderRadius: '10px',
      }}
    >
      {/* Axis header — clickable to expand */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left transition-colors"
        style={{ background: expanded ? 'rgba(255,255,255,0.02)' : 'transparent' }}
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2 px-3 pt-2.5 pb-2">
          {/* Left: name + code + pillar chip */}
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[12px] font-semibold"
                style={{ color: isCritical ? 'var(--text-bright)' : 'var(--text-primary)' }}
              >
                {axis.axis}
              </span>
              <span
                className="text-[9px] font-mono px-1 py-0.5 border"
                style={{
                  background: 'rgba(154,163,178,0.06)',
                  borderColor: 'var(--border-muted)',
                  color: 'var(--text-secondary)',
                }}
              >
                {axis.code}
              </span>
              {/* pillar chip */}
              <span
                className="text-[9px] font-mono px-1.5 py-0.5"
                style={{ background: `${sevCol}12`, color: sevCol }}
              >
                {axis.pillar} · {axis.question}
              </span>
            </div>
            {/* primary_source + live count */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono" style={{ color: 'var(--border-muted)' }}>
                {axis.primary_source}
              </span>
              <span
                className="text-[9px] font-mono px-1 py-0.5"
                style={{
                  background: axis.live_count > 0 ? 'rgba(245,197,24,0.07)' : 'var(--bg-base)',
                  color: axis.live_count > 0 ? 'var(--signal)' : 'var(--text-muted)',
                }}
              >
                실데이터 {axis.live_count}/{axis.total_count}
              </span>
            </div>
          </div>

          {/* Right: risk + severity + expand caret */}
          <div className="flex items-center gap-2 flex-none">
            <span
              className="text-[9px] font-mono px-1.5 py-0.5"
              style={{ background: `${sevCol}15`, color: sevCol }}
            >
              {sevLabel}
            </span>
            <span
              className="text-[15px] font-mono font-semibold tabular-nums"
              style={{
                color,
                fontWeight: 300,
                letterSpacing: '-0.02em',
                textShadow: isCritical ? `0 0 8px ${color}50` : undefined,
              }}
            >
              {axis.risk.toFixed(1)}
            </span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              style={{
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                flexShrink: 0,
              }}
            >
              <polyline
                points="2,3.5 5,6.5 8,3.5"
                stroke="var(--text-muted)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </button>

      {/* Expanded indicator drill-down */}
      {expanded && (
        <div
          className="border-t"
          style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-base)' }}
        >
          {/* Table header */}
          <div
            className="flex items-center gap-2 px-2 py-1.5 border-b"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}
          >
            <span className="text-[8px] font-mono uppercase tracking-widest" style={{ color: 'var(--border-muted)', minWidth: '52px' }}>
              ID
            </span>
            <span className="text-[8px] font-mono uppercase tracking-widest flex-1" style={{ color: 'var(--border-muted)' }}>
              지표명
            </span>
            <span className="text-[8px] font-mono uppercase tracking-widest" style={{ color: 'var(--border-muted)' }}>
              위험 · 데이터
            </span>
          </div>
          {/* Indicators — APPENDIX card form */}
          <div className="px-2 py-1">
            {axis.indicators.map((ind) => (
              <IndicatorCard key={ind.id} ind={ind} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── 실재성 Integrity panel (cross-cutting) ─────────────────────────────────

function verdictColor(v: string): string {
  if (v === '확인') return 'var(--risk-clear)';
  if (v === '불일치') return 'var(--risk-critical)';
  return 'var(--risk-high)';
}

function IntegrityPanel({ integrity }: { integrity: SupplierIntegrity }) {
  const overallColor = verdictColor(integrity.verdict);

  return (
    <div
      className="mx-3 my-3 overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, #292630, #221f29)',
        border: '1px solid rgba(245,197,24,0.20)',
        borderRadius: '12px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.35)',
      }}
    >
      {/* Panel header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ borderColor: 'rgba(245,197,24,0.12)' }}
      >
        <div className="flex items-center gap-2">
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '8px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--signal)',
              padding: '2px 6px',
              border: '1px solid rgba(245,197,24,0.30)',
              background: 'rgba(245,197,24,0.07)',
              borderRadius: '2px',
              flexShrink: 0,
            }}
          >
            CROSS-CUTTING
          </span>
          <span
            style={{
              fontFamily: 'var(--font-pretendard)',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-bright)',
              letterSpacing: '0.01em',
            }}
          >
            실체 검증 · Entity Verification
          </span>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-ibm-plex-mono, monospace)',
            fontSize: '9px',
            padding: '2px 7px',
            background: `${overallColor}15`,
            color: overallColor,
            border: `1px solid ${overallColor}30`,
            borderRadius: '2px',
          }}
        >
          {integrity.verdict}
        </span>
      </div>

      {/* Question / failure type */}
      <div
        className="px-4 py-2 border-b"
        style={{ borderColor: 'var(--border-muted)' }}
      >
        <span
          style={{
            fontFamily: 'var(--font-pretendard)',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            letterSpacing: '0.01em',
          }}
        >
          {integrity.question}
        </span>
        {integrity.failure_type && (
          <span
            style={{
              fontFamily: 'var(--font-ibm-plex-mono, monospace)',
              fontSize: '9px',
              color: 'var(--text-muted)',
              marginLeft: '8px',
            }}
          >
            위험: {integrity.failure_type}
          </span>
        )}
      </div>

      {/* Verification cards */}
      <div className="flex gap-2.5 p-3">
        {integrity.verifications.map((v) => {
          const vc = verdictColor(v.verdict);
          return (
            <div
              key={v.key}
              className="flex-1"
              style={{
                background: 'var(--bg-base)',
                border: `1px solid ${vc}22`,
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span
                  style={{
                    fontFamily: 'var(--font-pretendard)',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--text-bright)',
                    lineHeight: 1.3,
                  }}
                >
                  {v.name}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '9px',
                    padding: '2px 6px',
                    background: `${vc}15`,
                    color: vc,
                    border: `1px solid ${vc}30`,
                    flexShrink: 0,
                    borderRadius: '2px',
                  }}
                >
                  {v.verdict}
                </span>
              </div>
              <div
                className="mb-1.5"
                style={{
                  fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                  fontSize: '8px',
                  color: 'var(--text-muted)',
                }}
              >
                대상: {v.target}
              </div>
              <div
                className="mb-2"
                style={{
                  fontFamily: 'var(--font-pretendard)',
                  fontSize: '10px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.4,
                }}
              >
                {v.detail}
              </div>
              <div className="flex items-center justify-between">
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '8px',
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '110px',
                  }}
                  title={v.source}
                >
                  {v.source}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '8px',
                    color: 'var(--text-muted)',
                    padding: '1px 5px',
                    border: '1px solid var(--border-muted)',
                    background: 'var(--bg-base)',
                  }}
                >
                  T{v.tier}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Evidence indicators */}
      {integrity.evidence_indicators.length > 0 && (
        <div className="px-3 pb-3 flex flex-wrap gap-2">
          <span
            className="w-full text-[8px] font-mono uppercase tracking-widest mb-0.5"
            style={{ color: 'var(--border-muted)' }}
          >
            연계 증거 지표
          </span>
          {integrity.evidence_indicators.map((ei) => {
            const eic = severityColor(ei.severity);
            const eirc = riskColor(ei.risk);
            return (
              <div
                key={ei.id}
                className="flex items-center gap-2"
                style={{
                  background: 'var(--bg-surface)',
                  border: `1px solid ${eic}20`,
                  borderRadius: '6px',
                  padding: '4px 8px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '9px',
                    color: 'var(--signal)',
                    fontWeight: 600,
                  }}
                >
                  {ei.id}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-pretendard)',
                    fontSize: '10px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {ei.name}
                </span>
                <span
                  className="inline-block rounded-full flex-none"
                  style={{ width: '6px', height: '6px', background: eic }}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-ibm-plex-mono, monospace)',
                    fontSize: '9px',
                    color: eirc,
                  }}
                >
                  {ei.risk.toFixed(0)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main panel ─────────────────────────────────────────────────────────────

interface SupplierDetailPanelProps {
  supplier: SupplierFull | null;
  loading: boolean;
  onClose: () => void;
  prime?: string;
}

export default function SupplierDetailPanel({
  supplier,
  loading,
  onClose,
  prime,
}: SupplierDetailPanelProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <div
          className="h-6 w-6 border-2"
          style={{
            borderColor: 'var(--border-muted)',
            borderTopColor: 'var(--signal)',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
          공시 데이터 로딩 중...
        </span>
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 px-8 text-center">
        {/* Hexagon placeholder echoing brand mark */}
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" opacity="0.3">
          <polygon points="20,4 35,12.5 35,27.5 20,36 5,27.5 5,12.5" fill="none" stroke="var(--border-muted)" strokeWidth="1.2" />
          <g stroke="var(--border-subtle)" strokeWidth="0.6" opacity="0.5">
            <line x1="20" y1="20" x2="20" y2="4" />
            <line x1="20" y1="20" x2="35" y2="12.5" />
            <line x1="20" y1="20" x2="35" y2="27.5" />
            <line x1="20" y1="20" x2="20" y2="36" />
            <line x1="20" y1="20" x2="5" y2="27.5" />
            <line x1="20" y1="20" x2="5" y2="12.5" />
          </g>
          <circle cx="20" cy="20" r="1.5" fill="var(--border-muted)" />
        </svg>
        <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
          협력사 선택시 건전성 진단 표시 · Supplier Integrity Assessment
        </span>
      </div>
    );
  }

  const gradeCol = gradeColor(supplier.grade);
  const isCritical = supplier.grade === '긴급';
  const fin = supplier.financials;

  // Sort axes: worst risk first
  const sortedAxes = [...supplier.axes].sort((a, b) => b.risk - a.risk);

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <div
        className="flex-none px-4 py-3 border-b"
        style={{
          background: 'linear-gradient(160deg, #292630, #221f29)',
          borderColor: 'var(--border-muted)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1 min-w-0">
            {/* Name row */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[16px] font-semibold"
                style={{ color: 'var(--text-bright)' }}
              >
                {supplier.name}
              </span>
              {isCritical && (
                <span className="relative flex h-2 w-2">
                  <span
                    className="absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{ background: 'var(--risk-critical)', animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite' }}
                  />
                  <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--risk-critical)' }} />
                </span>
              )}
              {supplier.stock_code && (
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {supplier.stock_code}
                </span>
              )}
            </div>
            {/* Part */}
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {supplier.part}
            </div>
            {/* Division / weapon chips */}
            <div className="flex flex-wrap gap-1 mt-0.5">
              {supplier.divisions.map((d) => (
                <span
                  key={d}
                  className="text-[9px] font-mono px-1.5 py-0.5 border"
                  style={{
                    background: 'rgba(154,163,178,0.06)',
                    borderColor: 'var(--border-muted)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {d}
                </span>
              ))}
              {supplier.weapons.map((w) => (
                <span
                  key={w}
                  className="text-[9px] font-mono px-1.5 py-0.5 border"
                  style={{
                    background: 'var(--bg-base)',
                    borderColor: 'var(--border-muted)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {w}
                </span>
              ))}
            </div>
          </div>

          {/* Score badge — sharp square */}
          <div className="flex flex-col items-center gap-1">
            <div
              className="flex items-center justify-center border-2 flex-none"
              style={{
                width: '54px',
                height: '54px',
                borderColor: gradeCol,
                boxShadow: isCritical
                  ? `0 0 14px ${gradeCol}40, inset 0 0 8px ${gradeCol}12`
                  : undefined,
              }}
            >
              <span
                className="tabular-nums font-mono leading-none"
                style={{ fontSize: '18px', fontWeight: 300, color: gradeCol, letterSpacing: '-0.02em' }}
              >
                {supplier.composite_risk.toFixed(0)}
              </span>
            </div>
            <span className="text-[8px] font-mono" style={{ color: gradeCol }}>
              {supplier.grade}
            </span>
            {/* Live indicator count */}
            <span
              className="text-[8px] font-mono px-1 py-0.5 border"
              style={{
                background: 'rgba(245,197,24,0.07)',
                borderColor: 'rgba(245,197,24,0.25)',
                color: 'var(--signal)',
              }}
            >
              LIVE {supplier.live_indicator_count}
            </span>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="mt-2 text-[10px] font-mono transition-colors"
          style={{ color: 'var(--text-muted)' }}
        >
          패널 닫기 ×
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* 대응 워크플로 + 대응 통보 + 승인 게이트 */}
        <NoticeManagement supplier={supplier} prime={prime} />
        {/* 활성 침해 배너 */}
        {supplier.active_compromise && supplier.active_defense_actions?.length ? (
          <div
            className="mx-3 mt-3 border"
            style={{ borderColor: 'rgba(245,197,24,0.30)', background: 'rgba(245,197,24,0.05)' }}
          >
            <div
              className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest border-b"
              style={{ borderColor: 'rgba(245,197,24,0.15)' }}
            >
              {/* Live pulse */}
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ background: 'var(--signal)', animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite' }}
                />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--signal)' }} />
              </span>
              <span style={{ color: 'var(--signal)' }}>능동 위협 탐지 · Active Threat Detection</span>
              <span style={{ color: 'var(--risk-critical)', marginLeft: 4 }}>· 즉각 조치 권고</span>
            </div>
            <ol className="px-3 py-2 flex flex-col gap-1">
              {supplier.active_defense_actions.map((a, i) => (
                <li key={i} className="text-[10px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  <span className="font-mono" style={{ color: 'var(--risk-high)' }}>{i + 1}.</span> {a}
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {/* Hexagon radar */}
        <SectionDivider label="NIKKE · 6축 위험 헥사곤 · Axis Risk Radar" />
        <div className="py-3" style={{ background: 'var(--bg-base)' }}>
          <HexagonRadar axes={supplier.axes} gradeCol={gradeCol} />
          {/* Worst axis callout */}
          {supplier.weakest_axis && (
            <div className="flex items-center justify-center gap-2 mt-1 px-4 min-w-0 text-center">
              <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                <polygon points="5,1 9,9 1,9" fill="none" stroke={gradeCol} strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              <span
                className="text-[10px] font-mono min-w-0"
                style={{ color: gradeCol, overflowWrap: 'anywhere', wordBreak: 'keep-all', lineHeight: 1.35 }}
              >
                약축: {supplier.weakest_axis}
              </span>
            </div>
          )}
        </div>

        {/* 실재성 검증 — cross-cutting integrity layer */}
        {supplier.integrity && (
          <>
            <SectionDivider label="실체 검증 · Entity Verification" />
            <IntegrityPanel integrity={supplier.integrity} />
          </>
        )}

        {/* Financials card */}
        {fin.available && (
          <>
            <SectionDivider label={`재무 지표 (DART ${fin.year}년 기준)`} />
            <div
              className="mx-4 my-3"
              style={{ background: 'var(--bg-surface)', border: `1px solid var(--border-muted)` }}
            >
              <div
                className="px-3 py-2 border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] font-mono uppercase tracking-widest"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    출처
                  </span>
                  <span
                    className="flex items-center gap-1 text-[8px] font-mono font-semibold px-1.5 py-0.5 border"
                    style={{
                      background: 'rgba(245,197,24,0.07)',
                      borderColor: 'rgba(245,197,24,0.30)',
                      color: 'var(--signal)',
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--signal)' }} />
                    LIVE · DART
                  </span>
                  <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
                    전자공시 {fin.year}년
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-0">
                {[
                  {
                    label: '부채비율',
                    value: fin.debt_ratio != null ? `${fin.debt_ratio.toFixed(1)}%` : '—',
                    color: (fin.debt_ratio ?? 0) > 500
                      ? 'var(--risk-critical)'
                      : (fin.debt_ratio ?? 0) > 200
                      ? 'var(--risk-high)'
                      : 'var(--risk-medium)',
                    glow: (fin.debt_ratio ?? 0) > 500,
                    glowColor: 'var(--risk-critical)',
                    size: 'lg',
                  },
                  {
                    label: '영업이익률',
                    value: fin.operating_margin != null ? `${fin.operating_margin.toFixed(1)}%` : '—',
                    color: (fin.operating_margin ?? 0) < -10
                      ? 'var(--risk-critical)'
                      : (fin.operating_margin ?? 0) < 0
                      ? 'var(--risk-high)'
                      : (fin.operating_margin ?? 0) < 5
                      ? 'var(--risk-medium)'
                      : 'var(--risk-clear)',
                    glow: false,
                    glowColor: '',
                    size: 'lg',
                  },
                  {
                    label: '매출액',
                    value: `${formatKRW(fin.sales)} 원`,
                    color: 'var(--text-primary)',
                    glow: false,
                    glowColor: '',
                    size: 'md',
                  },
                  {
                    label: '당기순이익',
                    value: fin.net_income !== null ? `${formatKRW(fin.net_income)} 원` : '—',
                    color: fin.net_income === null
                      ? 'var(--text-muted)'
                      : (fin.net_income ?? 0) < 0
                      ? 'var(--risk-high)'
                      : 'var(--text-primary)',
                    glow: false,
                    glowColor: '',
                    size: 'md',
                  },
                  {
                    label: '총자산',
                    value: `${formatKRW(fin.assets)} 원`,
                    color: 'var(--text-secondary)',
                    glow: false,
                    glowColor: '',
                    size: 'sm',
                  },
                  {
                    label: '총부채',
                    value: `${formatKRW(fin.liabilities)} 원`,
                    color: (fin.liabilities ?? 0) > (fin.assets ?? 0) * 0.8
                      ? 'var(--risk-high)'
                      : 'var(--text-secondary)',
                    glow: false,
                    glowColor: '',
                    size: 'sm',
                  },
                ].map((item, idx) => (
                  <div
                    key={item.label}
                    className={`px-3 py-2.5 ${idx < 4 ? 'border-b' : ''} ${idx % 2 === 0 ? 'border-r' : ''}`}
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="text-[9px] font-mono uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                      {item.label}
                    </div>
                    <div
                      className="tabular-nums font-mono"
                      style={{
                        fontSize: item.size === 'lg' ? '18px' : item.size === 'md' ? '14px' : '12px',
                        fontWeight: 300,
                        color: item.color,
                        letterSpacing: '-0.01em',
                        textShadow: item.glow ? `0 0 12px ${item.glowColor}45` : undefined,
                      }}
                    >
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Per-axis accordion breakdown */}
        <SectionDivider label="6축 위험 상세 · Axis Drill-down" />
        {sortedAxes.map((axis) => (
          <AxisCard key={axis.code} axis={axis} />
        ))}

        {/* International-norm modules legend */}
        <ModulesLegend />

        {/* Bottom padding */}
        <div className="h-8" />
      </div>
    </div>
  );
}

// ── Modules legend ─────────────────────────────────────────────────────────

const MODULE_DEFS: { n: number; short: string; full: string }[] = [
  { n: 1, short: '국제기구·시민사회', full: 'UNGP · ILO · UN 글로벌 콤팩트 · UNCAC' },
  { n: 2, short: '다자 행동강령', full: 'OECD MNE · 반뇌물 · 위험기반 실사 · 분쟁광물 가이드' },
  { n: 3, short: '지역 블록 규제', full: 'EU CSDDD · CSRD/ESRS · EU AI법' },
  { n: 4, short: '개별 국가 법규', full: 'Dodd-Frank · UFLPA · 프랑스 실사법 · 대외무역법 · 공정거래법 · 산안법' },
  { n: 5, short: '산업 자율 표준', full: 'RBA · GRI · ISSB · ISO 9001 · 14001 · 27001 · 45001 · 26000' },
  { n: 6, short: '탈중앙 검증', full: '탈중앙 프로토콜 — D4D 고유 지표' },
];

function ModulesLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-4 my-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-[9px] font-mono uppercase tracking-widest transition-colors w-full"
        style={{ color: open ? 'var(--text-muted)' : 'var(--border-muted)' }}
      >
        <div className="h-px flex-1" style={{ background: 'var(--border-muted)' }} />
        <span>국제규범 모듈 범례 {open ? '▲' : '▼'}</span>
        <div className="h-px flex-1" style={{ background: 'var(--border-muted)' }} />
      </button>
      {open && (
        <div
          className="mt-2 p-3 flex flex-col gap-1.5"
          style={{ background: 'var(--bg-surface)', border: `1px solid var(--border-muted)` }}
        >
          {MODULE_DEFS.map((m) => (
            <div key={m.n} className="flex items-start gap-2">
              <span
                className="text-[8px] font-mono px-1.5 py-0.5 border flex-none"
                style={{
                  background: 'rgba(154,163,178,0.05)',
                  borderColor: 'var(--border-muted)',
                  color: 'var(--text-muted)',
                  minWidth: '24px',
                  textAlign: 'center',
                }}
              >
                M{m.n}
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[9px] font-mono font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {m.short}
                </span>
                <span className="text-[8px] font-mono" style={{ color: 'var(--text-muted)' }}>
                  {m.full}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
