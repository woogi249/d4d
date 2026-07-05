'use client';

import { useState } from 'react';
import type { DrillTree, Division, WeaponGroup, SupplierNodeBrief } from '@/lib/upstream-types';
import { gradeColor } from '@/lib/upstream-types';

interface DrilldownTreeProps {
  tree: DrillTree;
  onSelectSupplier: (corpCode: string) => void;
  selectedCorpCode: string | null;
}

function RiskBar({ value, color }: { value: number; color: string }) {
  return (
    <div
      className="overflow-hidden"
      style={{ height: '2px', background: 'var(--border-muted)', width: '100%' }}
    >
      <div
        style={{
          height: '100%',
          width: `${Math.min(value, 100)}%`,
          background: color,
          boxShadow: value >= 70 ? `0 0 6px ${color}70` : undefined,
          transition: 'width 0.4s ease',
        }}
      />
    </div>
  );
}

function DivisionCard({
  div,
  isActive,
  onClick,
}: {
  div: Division;
  isActive: boolean;
  onClick: () => void;
}) {
  const color = gradeColor(div.grade);
  const supplierCount = div.weapons.flatMap((w) => w.suppliers).length;

  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-all duration-150"
      style={{
        padding: '10px 12px',
        borderBottom: `1px solid var(--border-muted)`,
        background: isActive ? 'rgba(245,197,24,0.07)' : 'transparent',
        outline: isActive ? `1px solid rgba(245,197,24,0.25)` : 'none',
        outlineOffset: '-1px',
      }}
    >
      <div
        className="text-[12px] font-semibold leading-tight mb-1"
        style={{ color: isActive ? 'var(--text-bright)' : 'var(--text-secondary)' }}
      >
        {div.division}
      </div>
      <div className="text-[9px] font-mono mb-1.5" style={{ color: 'var(--text-muted)' }}>
        {div.label}
      </div>
      <RiskBar value={div.avg_risk} color={color} />
      <div className="flex items-center justify-between mt-1">
        <span
          className="text-[9px] px-1 py-0.5 font-mono"
          style={{ background: `${color}15`, color }}
        >
          {div.grade}
        </span>
        <span className="text-[10px] font-mono tabular-nums" style={{ color }}>
          {div.avg_risk.toFixed(1)}
        </span>
        <span className="text-[9px] font-mono" style={{ color: 'var(--border-muted)' }}>
          {supplierCount}개사
        </span>
      </div>
    </button>
  );
}

function WeaponCard({
  wg,
  isActive,
  onClick,
}: {
  wg: WeaponGroup;
  isActive: boolean;
  onClick: () => void;
}) {
  const maxRisk = Math.max(...wg.suppliers.map((s) => s.composite_risk));
  const worstGrade = maxRisk >= 70 ? '긴급' : maxRisk >= 50 ? '경고' : '주의';
  const color = gradeColor(worstGrade);

  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-all duration-150"
      style={{
        padding: '10px 12px',
        borderBottom: `1px solid var(--border-muted)`,
        background: isActive ? 'rgba(245,197,24,0.06)' : 'transparent',
        outline: isActive ? `1px solid rgba(245,197,24,0.20)` : 'none',
        outlineOffset: '-1px',
      }}
    >
      <div
        className="text-[11px] leading-tight mb-1"
        style={{ color: isActive ? 'var(--text-bright)' : 'var(--text-secondary)' }}
      >
        {wg.weapon}
      </div>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="text-[9px] px-1 py-0.5 font-mono"
          style={{ background: `${color}12`, color }}
        >
          최대 {maxRisk.toFixed(0)}
        </span>
        <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
          {wg.suppliers.length}개사
        </span>
      </div>
    </button>
  );
}

function SupplierCard({
  supplier,
  isSelected,
  onClick,
}: {
  supplier: SupplierNodeBrief;
  isSelected: boolean;
  onClick: () => void;
}) {
  const color = gradeColor(supplier.grade);
  const isCritical = supplier.grade === '긴급';

  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-all duration-150"
      style={{
        padding: '8px 10px',
        borderBottom: `1px solid var(--border-muted)`,
        background: isSelected ? `${color}0c` : isCritical ? 'rgba(239,68,68,0.02)' : 'transparent',
        outline: isSelected ? `1px solid ${color}28` : 'none',
        outlineOffset: '-1px',
        ...(isCritical && !isSelected
          ? { animation: 'row-pulse 3s ease-in-out infinite' }
          : undefined),
      }}
    >
      <div className="flex items-start justify-between gap-1">
        <span
          className="text-[11px] leading-tight"
          style={{
            fontWeight: isCritical ? 500 : 400,
            color: isSelected ? 'var(--text-bright)' : isCritical ? 'var(--risk-critical)' : 'var(--text-primary)',
          }}
        >
          {supplier.name}
        </span>
        <span
          className="text-[11px] font-mono font-semibold tabular-nums flex-none"
          style={{
            color,
            fontWeight: 300,
            letterSpacing: '-0.01em',
            textShadow: isCritical ? `0 0 8px ${color}55` : undefined,
          }}
        >
          {supplier.composite_risk.toFixed(1)}
        </span>
      </div>
      <div className="flex items-center gap-1.5 mt-1">
        <span
          className="text-[8px] px-1 py-0.5 font-mono"
          style={{ background: `${color}15`, color }}
        >
          {supplier.grade}
        </span>
        <span className="text-[9px] font-mono truncate" style={{ color: 'var(--text-muted)' }}>
          {supplier.weakest_axis}
        </span>
      </div>
      <div className="mt-1.5">
        <RiskBar value={supplier.composite_risk} color={color} />
      </div>
    </button>
  );
}

export default function DrilldownTree({
  tree,
  onSelectSupplier,
  selectedCorpCode,
}: DrilldownTreeProps) {
  const [selectedDivision, setSelectedDivision] = useState<string>(
    tree.divisions[0]?.division ?? '',
  );
  const [selectedWeapon, setSelectedWeapon] = useState<string | null>(null);

  const activeDivision = tree.divisions.find((d) => d.division === selectedDivision);
  const activeWeapons = activeDivision?.weapons ?? [];
  const activeWeaponGroup = selectedWeapon
    ? activeWeapons.find((w) => w.weapon === selectedWeapon)
    : null;
  const displayedSuppliers = activeWeaponGroup
    ? activeWeaponGroup.suppliers
    : activeWeapons.flatMap((w) => w.suppliers);

  function handleDivisionClick(div: string) {
    setSelectedDivision(div);
    setSelectedWeapon(null);
  }

  function handleWeaponClick(weapon: string) {
    setSelectedWeapon((prev) => (prev === weapon ? null : weapon));
  }

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-base)' }}>
      {/* Prime node header */}
      <div
        className="flex-none px-3 py-2.5 border-b"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
      >
        <div className="flex items-center gap-2">
          {/* Small hexagon echoing brand mark */}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <polygon points="7,1 13,4 13,10 7,13 1,10 1,4" fill="none" stroke="var(--text-secondary)" strokeWidth="1" />
            <line x1="7" y1="7" x2="13" y2="4" stroke="var(--signal)" strokeWidth="0.8" />
            <circle cx="13" cy="4" r="1.5" fill="var(--signal)" />
            <circle cx="7" cy="7" r="1" fill="var(--text-primary)" />
          </svg>
          <span
            className="text-[13px] font-semibold tracking-wide"
            style={{ color: 'var(--text-bright)' }}
          >
            {tree.prime.name}
          </span>
          <span className="font-mono text-[9px]" style={{ color: 'var(--border-muted)' }}>
            {tree.prime.stock_code}
          </span>
        </div>
        <div className="text-[9px] font-mono mt-0.5" style={{ color: 'var(--border-muted)' }}>
          {(() => {
            const divCount = tree.divisions.length;
            const supplierSet = new Set(
              tree.divisions.flatMap((d) =>
                d.weapons.flatMap((w) => w.suppliers.map((s) => s.corp_code))
              )
            );
            return `Prime Contractor · ${divCount}개 사업부문 · ${supplierSet.size}개 협력사`;
          })()}
        </div>
      </div>

      {/* 3-column drill-down */}
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        {/* Col 1: Divisions */}
        <div
          className="flex-none overflow-y-auto border-r"
          style={{ width: '148px', borderColor: 'var(--border-muted)' }}
        >
          <div
            className="px-3 py-1.5 text-[8px] font-mono uppercase tracking-[0.22em] border-b sticky top-0"
            style={{ color: 'var(--text-muted)', background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
          >
            사업부문 · DIVISION
          </div>
          {tree.divisions.map((div) => (
            <DivisionCard
              key={div.division}
              div={div}
              isActive={div.division === selectedDivision}
              onClick={() => handleDivisionClick(div.division)}
            />
          ))}
        </div>

        {/* Col 2: Weapons */}
        <div
          className="flex-none overflow-y-auto border-r"
          style={{ width: '148px', borderColor: 'var(--border-muted)' }}
        >
          <div
            className="px-3 py-1.5 text-[8px] font-mono uppercase tracking-[0.22em] border-b sticky top-0"
            style={{ color: 'var(--text-muted)', background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
          >
            무기체계 · WEAPON SYSTEM
          </div>
          {activeWeapons.length === 0 ? (
            <div className="p-4 text-[10px] font-mono" style={{ color: 'var(--border-muted)' }}>
              사업부문 선택
            </div>
          ) : (
            <>
              {/* "전체" option */}
              <button
                onClick={() => setSelectedWeapon(null)}
                className="w-full text-left transition-all duration-150"
                style={{
                  padding: '8px 12px',
                  borderBottom: `1px solid var(--border-muted)`,
                  outline: !selectedWeapon ? `1px solid rgba(245,197,24,0.25)` : 'none',
                  outlineOffset: '-1px',
                  background: !selectedWeapon ? 'rgba(245,197,24,0.07)' : 'transparent',
                }}
              >
                <span
                  className="text-[10px] font-mono"
                  style={{ color: !selectedWeapon ? 'var(--text-primary)' : 'var(--text-muted)' }}
                >
                  전체 보기
                </span>
              </button>
              {activeWeapons.map((wg) => (
                <WeaponCard
                  key={wg.weapon}
                  wg={wg}
                  isActive={wg.weapon === selectedWeapon}
                  onClick={() => handleWeaponClick(wg.weapon)}
                />
              ))}
            </>
          )}
        </div>

        {/* Col 3: Suppliers */}
        <div className="flex-1 overflow-y-auto" style={{ minWidth: 0 }}>
          <div
            className="px-3 py-1.5 text-[8px] font-mono uppercase tracking-[0.22em] border-b sticky top-0"
            style={{ color: 'var(--text-muted)', background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
          >
            협력사 ({displayedSuppliers.length})
          </div>
          {displayedSuppliers.length === 0 ? (
            <div className="p-4 text-[10px] font-mono" style={{ color: 'var(--border-muted)' }}>
              무기체계 선택
            </div>
          ) : (
            displayedSuppliers
              .slice()
              .sort((a, b) => b.composite_risk - a.composite_risk)
              .map((supplier) => (
                <SupplierCard
                  key={supplier.corp_code}
                  supplier={supplier}
                  isSelected={supplier.corp_code === selectedCorpCode}
                  onClick={() => onSelectSupplier(supplier.corp_code)}
                />
              ))
          )}
        </div>
      </div>
    </div>
  );
}
