'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { gradeColor } from '@/lib/upstream-types';
import type { UpstreamTreeResponse, UpstreamSuppliersResponse, PrimeMeta } from '@/lib/upstream-types';
import { fetchUpstreamTree, fetchUpstreamSuppliers, fetchPrimes } from '@/lib/upstream-api';
import { ArgentielMark, ArgentielWordmark } from '@/components/ArgentielMark';
import PrimeSelector from '@/components/upstream/PrimeSelector';

// 사업부문별 업스트림 원자재/소재 (공개 산업 분류 기반)
const MATERIALS: Record<string, string[]> = {
  항공엔진: ['티타늄 합금', '니켈 초합금', '항공용 알루미늄', '탄소복합재'],
  지상방산: ['특수강(포신재)', '단조 소재', '장갑 세라믹', '고장력강'],
  우주: ['복합소재', 'RF·화합물 반도체', '고순도 실리콘', '희토류 자석'],
  '항공전자·시스템': ['반도체(SoC)', '적외선 검출 소자', '희토류', '인쇄회로 소재'],
  '고정익 항공기': ['티타늄 합금', '항공용 알루미늄', '탄소복합재', '고장력강'],
  '회전익 항공기': ['티타늄 합금', '복합소재', '특수강', '정밀 베어링강'],
  '무인기(UAV)': ['탄소복합재', 'RF 반도체', '경량 알루미늄', '희토류 자석'],
  '항공전자·임무': ['반도체(SoC)', '적외선 검출 소자', '희토류', '인쇄회로 소재'],
  정밀유도무기: ['특수강', '고에너지 소재', 'RF 반도체', '희토류 자석'],
  감시정찰: ['적외선 검출 소자', '반도체(SoC)', '광학 소재', '희토류'],
  '구동·항법': ['특수강', '정밀 베어링강', '희토류 자석', '반도체'],
  'C4I·통신': ['반도체(SoC)', 'RF 화합물 반도체', '인쇄회로 소재', '광섬유'],
  기동화력: ['특수강(포신재)', '단조 소재', '장갑 세라믹', '고장력강'],
  차륜형장갑차: ['고장력강', '특수 주조 소재', '단조 소재', '장갑 세라믹'],
  방산전자: ['반도체(SoC)', '적외선 검출 소자', '인쇄회로 소재', '희토류'],
  '소재·부품': ['특수강', '단조 소재', '스테인리스강', '고순도 합금'],
};

const DEFAULT_PRIME = 'hanwha_aero';

function Card({
  name, role, grade, active, dimmed, onClick, count,
}: {
  name: string; role?: string; grade?: string;
  active?: boolean; dimmed?: boolean; count?: number;
  onClick?: () => void;
}) {
  const col = grade ? gradeColor(grade) : '#6b7480';
  const clickable = !!onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!clickable}
      className="w-full text-left mb-2.5 p-[11px_13px] rounded-[12px] transition-all duration-200"
      style={{
        background: active
          ? 'linear-gradient(160deg, #302d38, #2a2731)'
          : 'var(--bg-surface)',
        border: active ? `1px solid ${col}55` : '1px solid rgba(255,255,255,0.08)',
        boxShadow: active
          ? `0 3px 12px rgba(0,0,0,.35), 0 0 0 1px ${col}18`
          : '0 1px 4px rgba(0,0,0,.25)',
        cursor: clickable ? 'pointer' : 'default',
        opacity: dimmed ? 0.32 : 1,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[12.5px] font-medium min-w-0 truncate"
          style={{ color: active ? 'var(--text-bright)' : 'var(--text-primary)' }}
          title={name}
        >
          {name}
        </span>
        <span className="flex items-center gap-[7px] flex-none">
          {typeof count === 'number' && (
            <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
              {count}개사
            </span>
          )}
          {grade && (
            <span
              className="text-[9px] font-mono px-1.5 border"
              style={{ color: col, borderColor: `${col}55`, letterSpacing: '0.5px' }}
            >
              {grade}
            </span>
          )}
          <span
            className="w-2 h-2 rounded-full flex-none"
            style={{ background: col, boxShadow: `0 0 6px ${col}` }}
          />
        </span>
      </div>
      {role && (
        <div
          className="text-[10px] mt-[3px] truncate-2"
          style={{ color: 'var(--text-muted)', wordBreak: 'keep-all', overflowWrap: 'anywhere', lineHeight: 1.35 }}
          title={role}
        >
          {role}
        </div>
      )}
    </button>
  );
}

function Stage({
  num, name, en, flow, children, highlight,
}: { num: string; name: string; en: string; flow: string; children: React.ReactNode; highlight?: boolean }) {
  return (
    <div className="px-4 relative value-stage">
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-[10px] font-mono tracking-widest" style={{ color: 'var(--text-muted)' }}>{num}</span>
        <span className="text-[14px] font-semibold" style={{ color: highlight ? 'var(--signal)' : 'var(--text-bright)', letterSpacing: '0.02em' }}>{name}</span>
      </div>
      <div className="text-[9.5px] uppercase mb-3.5" style={{ color: 'var(--text-secondary)', letterSpacing: '0.24em' }}>{en}</div>
      <div className="text-[9px] font-mono mb-4" style={{ color: 'var(--text-muted)' }}>{flow}</div>
      {children}
    </div>
  );
}

export default function ValueChainPage() {
  const [tree, setTree] = useState<UpstreamTreeResponse | null>(null);
  const [suppliers, setSuppliers] = useState<UpstreamSuppliersResponse | null>(null);
  const [primes, setPrimes] = useState<PrimeMeta[]>([]);
  const [activePrime, setActivePrime] = useState<string>(DEFAULT_PRIME);
  const [loading, setLoading] = useState(false);
  // 선택된 티어: { kind: 'division'|'weapon', key: string } — 클릭 시 관련 기업 필터
  const [selected, setSelected] = useState<{ kind: 'division' | 'weapon'; key: string } | null>(null);

  useEffect(() => {
    fetchPrimes().then((r) => setPrimes(r.primes)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setSelected(null);
    Promise.all([fetchUpstreamTree(activePrime), fetchUpstreamSuppliers(activePrime)])
      .then(([t, s]) => { setTree(t); setSuppliers(s); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activePrime]);

  const divisions = tree?.tree.divisions ?? [];
  const primeName = tree?.tree.prime.name ?? '';

  // corp_code -> {divisions:Set, weapons:Set} 매핑 (트리 기준)
  const membership = useMemo(() => {
    const m = new Map<string, { divisions: Set<string>; weapons: Set<string> }>();
    divisions.forEach((d) => {
      d.weapons.forEach((w) => {
        w.suppliers.forEach((s) => {
          if (!m.has(s.corp_code)) m.set(s.corp_code, { divisions: new Set(), weapons: new Set() });
          const e = m.get(s.corp_code)!;
          e.divisions.add(d.division);
          e.weapons.add(w.weapon);
        });
      });
    });
    return m;
  }, [divisions]);

  const allSups = useMemo(
    () => [...(suppliers?.suppliers ?? [])].sort((a, b) => b.composite_risk - a.composite_risk),
    [suppliers],
  );

  // 선택된 티어에 관련된 corp_code 집합
  const relatedCorps = useMemo(() => {
    if (!selected) return null;
    const set = new Set<string>();
    membership.forEach((e, corp) => {
      if (selected.kind === 'division' && e.divisions.has(selected.key)) set.add(corp);
      if (selected.kind === 'weapon' && e.weapons.has(selected.key)) set.add(corp);
    });
    return set;
  }, [selected, membership]);

  function toggle(kind: 'division' | 'weapon', key: string) {
    setSelected((prev) => (prev && prev.kind === kind && prev.key === key ? null : { kind, key }));
  }

  const isRelated = (corp: string) => !relatedCorps || relatedCorps.has(corp);
  const relatedCount = (kind: 'division' | 'weapon', key: string) => {
    let n = 0;
    membership.forEach((e) => {
      if (kind === 'division' && e.divisions.has(key)) n++;
      if (kind === 'weapon' && e.weapons.has(key)) n++;
    });
    return n;
  };

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <style>{`.value-stage:not(:last-child)::after{content:"";position:absolute;top:64px;right:-1px;bottom:24px;width:1px;background:linear-gradient(180deg,transparent,var(--border-muted),transparent);}`}</style>

      {/* Header */}
      <header
        className="flex items-center gap-3.5 h-[56px] px-[22px] border-b sticky top-0 z-10"
        style={{
          borderColor: 'var(--border-muted)',
          background: 'linear-gradient(160deg, #26232c, #1b1922)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
        }}
      >
        <Link
          href="/"
          aria-label="메인 대시보드로 이동"
          className="flex items-center gap-3.5 min-w-0"
          style={{ textDecoration: 'none', cursor: 'pointer' }}
        >
        <ArgentielMark size={28} live />
        <ArgentielWordmark />
        <div className="ml-2 text-[13px] font-medium" style={{ color: 'var(--text-bright)' }}>
          원자재 가치 사슬
          <span className="ml-2 text-[11px]" style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
            Raw-material Value Chain{primeName ? ` · ${primeName}` : ''}
          </span>
        </div>
        </Link>
      </header>

      {/* Prime selector */}
      <PrimeSelector primes={primes} activePrime={activePrime} onSelect={setActivePrime} loading={loading} />

      {/* Legend + 선택 상태 */}
      <div className="flex gap-3.5 items-center px-[22px] py-2.5 border-b text-[10.5px] font-mono" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
        가치 흐름: 원자재 → 부품 → 공정 → 무기체계
        {selected && (
          <span className="flex items-center gap-2 ml-3 px-2 py-0.5 rounded" style={{ background: 'rgba(245,197,24,0.08)', color: 'var(--signal)' }}>
            <span>선택: {selected.key}</span>
            <span style={{ color: 'var(--text-secondary)' }}>· 관련 기업 {relatedCorps?.size ?? 0}개</span>
            <button type="button" onClick={() => setSelected(null)} className="underline" style={{ color: 'var(--text-muted)' }}>해제</button>
          </span>
        )}
        <span className="ml-auto" />
        {(['관찰', '주의', '경고', '긴급'] as const).map((g) => (
          <span key={g} className="flex items-center gap-1.5">
            <i className="inline-block w-2 h-2 rounded-full" style={{ background: gradeColor(g) }} />{g}
          </span>
        ))}
      </div>

      {/* Value chain */}
      <div className="grid grid-cols-4 px-[22px] pt-[26px] pb-10 relative">
        <Stage num="01" name="업스트림 · 원자재/소재" en="Upstream · Raw Materials" flow="전략물자·희소금속 의존 (RES 축)">
          {divisions.map((d) => {
            const active = selected?.kind === 'division' && selected.key === d.division;
            return (
              <button
                key={d.division}
                type="button"
                onClick={() => toggle('division', d.division)}
                className="w-full text-left mb-3 rounded-[10px] p-2 transition-all"
                style={{
                  cursor: 'pointer',
                  background: active ? 'rgba(245,197,24,0.07)' : 'transparent',
                  border: active ? '1px solid rgba(245,197,24,0.30)' : '1px solid transparent',
                }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1.5" style={{ color: active ? 'var(--signal)' : 'var(--text-muted)' }}>
                  <span>{d.division}</span>
                  <span>{relatedCount('division', d.division)}개사 ▸</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(MATERIALS[d.division] ?? []).map((m) => (
                    <span key={m} className="text-[10.5px] px-2 py-[3px] border" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-muted)', background: 'rgba(255,255,255,0.04)' }}>{m}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </Stage>

        <Stage num="02" name="부품·모듈 공급사" en="Tier Suppliers · Components" flow={selected ? `관련 ${relatedCorps?.size ?? 0}개사 · ${selected.key}` : `${allSups.length}개 실 상장사 · DART/ECOS 실데이터`} highlight={!!selected}>
          {allSups.map((s) => (
            <Card
              key={s.corp_code}
              name={s.name}
              role={`${s.part ?? ''} · ${(s.divisions ?? []).join(',')}`}
              grade={s.grade}
              active={!!selected && isRelated(s.corp_code)}
              dimmed={!!selected && !isRelated(s.corp_code)}
            />
          ))}
        </Stage>

        <Stage num="03" name={`원청 공정 · ${primeName}`} en="Own Operations · Integration" flow="사업부문 통합 제조">
          {divisions.map((d) => (
            <Card
              key={d.division}
              name={d.division}
              role={`${d.label} · 공급사 ${d.weapons.reduce((n, w) => n + w.suppliers.length, 0)}개`}
              grade={d.grade}
              active={selected?.kind === 'division' && selected.key === d.division}
              count={relatedCount('division', d.division)}
              onClick={() => toggle('division', d.division)}
            />
          ))}
        </Stage>

        <Stage num="04" name="다운스트림 · 무기체계" en="Downstream · Weapon Systems" flow="완제품 → 군·수출 (적격성·수출통제)">
          {divisions.flatMap((d) => d.weapons.map((w) => (
            <Card
              key={d.division + w.weapon}
              name={w.weapon}
              role={`${d.division} → 군·수출 고객`}
              grade={d.grade}
              active={selected?.kind === 'weapon' && selected.key === w.weapon}
              count={relatedCount('weapon', w.weapon)}
              onClick={() => toggle('weapon', w.weapon)}
            />
          )))}
        </Stage>
      </div>
    </div>
  );
}
