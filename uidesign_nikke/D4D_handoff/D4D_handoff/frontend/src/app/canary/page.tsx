'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import TopBar from '@/components/TopBar';
import KpiStrip from '@/components/KpiStrip';
import VendorLeaderboard from '@/components/VendorLeaderboard';
import VendorDetailPanel from '@/components/VendorDetailPanel';
import AlertModal from '@/components/AlertModal';
import { fetchVendors, fetchGraph, fetchVendorDetail, postAlert } from '@/lib/api';
import type {
  VendorsResponse,
  GraphResponse,
  VendorDetail,
  AlertResponse,
} from '@/lib/types';

// React Flow uses browser APIs — must be loaded client-side only
const SupplyChainGraph = dynamic(
  () => import('@/components/SupplyChainGraph'),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center h-full gap-2">
        <div
          className="h-5 w-5 rounded-full border-2 border-t-transparent"
          style={{
            borderColor: 'var(--border-subtle)',
            borderTopColor: 'var(--signal)',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span
          className="font-mono text-[11px] uppercase tracking-widest"
          style={{ color: 'var(--text-muted)' }}
        >
          GRAPH LOADING
        </span>
      </div>
    ),
  },
);

export default function Dashboard() {
  // Data state
  const [vendorsData, setVendorsData] = useState<VendorsResponse | null>(null);
  const [graphData, setGraphData] = useState<GraphResponse | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  // Selection state
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [vendorDetail, setVendorDetail] = useState<VendorDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Alert state
  const [alertData, setAlertData] = useState<AlertResponse | null>(null);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertLoading, setAlertLoading] = useState(false);

  // Load vendors + graph in parallel on mount
  useEffect(() => {
    Promise.all([fetchVendors(), fetchGraph()])
      .then(([v, g]) => {
        setVendorsData(v);
        setGraphData(g);
      })
      .finally(() => setDataLoading(false));
  }, []);

  // Load vendor detail when selection changes
  useEffect(() => {
    if (!selectedVendorId) {
      setVendorDetail(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    fetchVendorDetail(selectedVendorId).then((d) => {
      if (!cancelled) {
        setVendorDetail(d);
        setDetailLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedVendorId]);

  function handleSelectVendor(id: string) {
    // Toggle selection: clicking same vendor closes panel
    setSelectedVendorId((prev) => (prev === id ? null : id));
  }

  async function handleGenerateAlert(vendorId: string) {
    setAlertLoading(true);
    setAlertModalOpen(true);
    setAlertData(null);
    const data = await postAlert(vendorId);
    setAlertData(data);
    setAlertLoading(false);
  }

  const hasDetail = !!selectedVendorId;
  const LEADERBOARD_WIDTH = hasDetail ? 360 : 440;
  const DETAIL_WIDTH = 440;

  return (
    <div
      className="flex flex-col"
      style={{ height: '100dvh', background: 'var(--bg-base)', overflow: 'hidden' }}
    >
      {/* Top bar */}
      <TopBar
        mode={vendorsData?.mode}
        generatedAt={vendorsData?.generated_at}
      />

      {/* KPI strip */}
      <KpiStrip summary={vendorsData?.summary} />

      {/* Main content: leaderboard | graph | detail */}
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        {/* Left: Leaderboard */}
        <div
          className="flex-none border-r overflow-y-auto transition-all duration-300"
          style={{
            width: `${LEADERBOARD_WIDTH}px`,
            minWidth: 0,
            borderColor: 'var(--border-muted)',
          }}
        >
          {dataLoading ? (
            <div className="flex items-center justify-center h-32">
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                로딩 중...
              </span>
            </div>
          ) : (
            <VendorLeaderboard
              vendors={vendorsData?.vendors ?? []}
              selectedId={selectedVendorId}
              onSelect={handleSelectVendor}
            />
          )}
        </div>

        {/* Center: Graph */}
        <div className="flex-1 overflow-hidden" style={{ minWidth: 0 }}>
          <SupplyChainGraph
            graphData={graphData}
            selectedId={selectedVendorId}
            onSelectNode={handleSelectVendor}
          />
        </div>

        {/* Right: Detail panel (slides in) */}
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
            <VendorDetailPanel
              vendor={vendorDetail}
              loading={detailLoading}
              onClose={() => setSelectedVendorId(null)}
              onGenerateAlert={handleGenerateAlert}
              alertLoading={alertLoading}
            />
          </div>
        </div>
      </div>

      {/* Alert modal */}
      {alertModalOpen && (
        <AlertModal
          data={alertData}
          loading={alertLoading}
          onClose={() => {
            setAlertModalOpen(false);
            setAlertData(null);
          }}
        />
      )}
    </div>
  );
}
