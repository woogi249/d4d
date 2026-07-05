'use client';

import { useState, useEffect } from 'react';
import UpstreamTopBar from '@/components/upstream/UpstreamTopBar';
import UpstreamKpiStrip from '@/components/upstream/UpstreamKpiStrip';
import SixScorecardStrip from '@/components/upstream/SixScorecardStrip';
import DrilldownTree from '@/components/upstream/DrilldownTree';
import RollupPanel from '@/components/upstream/RollupPanel';
import SupplierTable from '@/components/upstream/SupplierTable';
import SupplierDetailPanel from '@/components/upstream/SupplierDetailPanel';
import PrimeSelector from '@/components/upstream/PrimeSelector';
import {
  fetchUpstreamTree,
  fetchUpstreamSuppliers,
  fetchUpstreamSupplierDetail,
  fetchPrimes,
} from '@/lib/upstream-api';
import type {
  UpstreamTreeResponse,
  UpstreamSuppliersResponse,
  SupplierFull,
  PrimeMeta,
} from '@/lib/upstream-types';

const TREE_WIDTH = 460;
const DETAIL_WIDTH = 420;

const DEFAULT_PRIMES: PrimeMeta[] = [
  { id: 'hanwha_aero', name: '한화에어로스페이스', short: '한화에어로', stock_code: '012450', note: 'K9 자주포 · 항공기 엔진' },
  { id: 'kai', name: '한국항공우주산업(KAI)', short: 'KAI', stock_code: '047810', note: 'KF-21 · 수리온 · T-50' },
  { id: 'lignex1', name: 'LIG넥스원', short: 'LIG넥스원', stock_code: '079550', note: '유도무기 · 전자전' },
  { id: 'hyundai_rotem', name: '현대로템', short: '현대로템', stock_code: '064350', note: 'K2 전차 · 철도' },
];

export default function UpstreamPage() {
  // Prime state — initialised with client-side fallback for instant render
  const [primes, setPrimes] = useState<PrimeMeta[]>(DEFAULT_PRIMES);
  const [activePrime, setActivePrime] = useState<string>('hanwha_aero');

  // Data state
  const [treeData, setTreeData] = useState<UpstreamTreeResponse | null>(null);
  const [suppliersData, setSuppliersData] = useState<UpstreamSuppliersResponse | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  // Selection + detail state
  const [selectedCorpCode, setSelectedCorpCode] = useState<string | null>(null);
  const [supplierDetail, setSupplierDetail] = useState<SupplierFull | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Hydrate prime list from backend (UI shows default immediately)
  useEffect(() => {
    fetchPrimes().then((r) => setPrimes(r.primes));
  }, []);

  // Reload tree + suppliers whenever activePrime changes (also covers initial load)
  useEffect(() => {
    let cancelled = false;
    setDataLoading(true);
    setSelectedCorpCode(null);
    setSupplierDetail(null);
    Promise.all([fetchUpstreamTree(activePrime), fetchUpstreamSuppliers(activePrime)])
      .then(([t, s]) => {
        if (!cancelled) {
          setTreeData(t);
          setSuppliersData(s);
        }
      })
      .finally(() => {
        if (!cancelled) setDataLoading(false);
      });
    return () => { cancelled = true; };
  }, [activePrime]);

  // Load detail when selection changes
  useEffect(() => {
    if (!selectedCorpCode) {
      setSupplierDetail(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    setSupplierDetail(null);
    fetchUpstreamSupplierDetail(selectedCorpCode, activePrime).then((d) => {
      if (!cancelled) {
        setSupplierDetail(d);
        setDetailLoading(false);
      }
    });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCorpCode]);

  function handleSelectSupplier(corpCode: string) {
    setSelectedCorpCode((prev) => (prev === corpCode ? null : corpCode));
  }

  function handlePrimeChange(primeId: string) {
    if (primeId !== activePrime) setActivePrime(primeId);
  }

  const hasDetail = !!selectedCorpCode;

  // Full-page loader only on initial data fetch (no treeData yet)
  if (dataLoading && !treeData) {
    return (
      <div
        className="flex flex-col items-center justify-center"
        style={{ height: '100dvh', background: 'var(--bg-base)' }}
      >
        <div
          className="h-8 w-8 rounded-full border-2 mb-4"
          style={{
            borderColor: 'var(--border-muted)',
            borderTopColor: 'var(--text-secondary)',
            animation: 'spin 0.9s linear infinite',
          }}
        />
        <span className="font-mono text-[11px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          DART · ECOS 데이터 로딩 중
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col"
      style={{ height: '100dvh', background: 'var(--bg-base)', overflow: 'hidden', position: 'relative' }}
    >
      {/* Metallic orb backgrounds — very subtle depth, behind all content */}
      <div
        className="metal-orb"
        style={{
          width: '340px',
          height: '340px',
          top: '-80px',
          left: '-60px',
          opacity: 0.07,
          filter: 'blur(60px)',
        }}
      />
      <div
        className="metal-orb"
        style={{
          width: '260px',
          height: '260px',
          bottom: '20%',
          right: '-40px',
          opacity: 0.05,
          filter: 'blur(70px)',
        }}
      />

      {/* Top bar */}
      <UpstreamTopBar summary={treeData?.summary} />

      {/* Prime selector — segmented control below topbar */}
      <PrimeSelector
        primes={primes}
        activePrime={activePrime}
        onSelect={handlePrimeChange}
        loading={dataLoading}
      />

      {/* 조달 신뢰성 프레임워크 — prominent framing scorecard */}
      <SixScorecardStrip summary={treeData?.summary} />

      {/* KPI strip */}
      <UpstreamKpiStrip summary={treeData?.summary} />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>

        {/* Left: Drill-down tree */}
        <div
          className="flex-none border-r overflow-hidden"
          style={{ width: `${TREE_WIDTH}px`, borderColor: 'var(--border-muted)' }}
        >
          {treeData ? (
            <DrilldownTree
              key={activePrime}
              tree={treeData.tree}
              onSelectSupplier={handleSelectSupplier}
              selectedCorpCode={selectedCorpCode}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                트리 로드 실패
              </span>
            </div>
          )}
        </div>

        {/* Center: Rollup + Supplier table */}
        <div
          className="flex flex-col overflow-hidden transition-all duration-300"
          style={{ flex: 1, minWidth: 0, minHeight: 0, opacity: dataLoading ? 0.55 : 1, transition: 'opacity 0.25s ease' }}
        >
          {/* Rollup panel */}
          {treeData?.rollup && (
            <RollupPanel
              rollup={treeData.rollup}
              systemicWeakAxis={treeData.summary.systemic_weak_axis}
            />
          )}

          {/* Supplier ranking table */}
          <div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
            {suppliersData ? (
              <SupplierTable
                suppliers={suppliersData.suppliers}
                selectedCorpCode={selectedCorpCode}
                onSelect={handleSelectSupplier}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  공급기업 목록 로드 실패
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Supplier detail panel (slides in) */}
        <div
          className="flex-none border-l overflow-hidden transition-all duration-300"
          style={{
            borderColor: 'var(--border-muted)',
            width: hasDetail ? `${DETAIL_WIDTH}px` : '0px',
            opacity: hasDetail ? 1 : 0,
          }}
        >
          <div
            className="overflow-y-auto"
            style={{ width: `${DETAIL_WIDTH}px`, height: '100%' }}
          >
            <SupplierDetailPanel
              supplier={supplierDetail}
              loading={detailLoading}
              onClose={() => setSelectedCorpCode(null)}
              prime={activePrime}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
