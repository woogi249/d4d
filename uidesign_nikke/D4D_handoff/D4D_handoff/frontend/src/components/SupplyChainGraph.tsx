'use client';

import { useMemo, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  MarkerType,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import type { GraphResponse } from '@/lib/types';
import { RISK_TIER_META, getRiskColor } from '@/lib/types';

// ── Custom node ──────────────────────────────────────────────────────────────

type RiskNodeData = {
  id: string;
  name: string;
  tier: 0 | 1 | 2;
  risk_tier: string;
  risk_score: number;
  active_compromise: boolean;
  synthetic: boolean;
};

function RiskNode({ data, selected }: NodeProps & { data: RiskNodeData }) {
  const tier = data.risk_tier as keyof typeof RISK_TIER_META;
  const meta = RISK_TIER_META[tier] ?? RISK_TIER_META.LOW;
  const color = meta.text;
  const isActive = data.active_compromise;
  const isPrime = data.tier === 0;

  const glowClass = isActive
    ? tier === 'CRITICAL'
      ? 'node-glow-critical'
      : tier === 'HIGH'
      ? 'node-glow-high'
      : ''
    : '';

  return (
    <div
      className={glowClass}
      style={{
        width: '190px',
        background: isPrime
          ? 'linear-gradient(135deg, #332f3b 0%, #282530 100%)'
          : meta.nodeBg,
        border: `1px solid ${selected ? 'rgba(255,255,255,0.45)' : isActive ? `${color}50` : `${color}25`}`,
        borderRadius: '0px',
        padding: '8px 10px',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: selected ? '0 0 0 1px rgba(255,255,255,0.25), 0 2px 12px rgba(0,0,0,0.40)' : undefined,
      }}
    >
      {/* Prime accent bar */}
      {isPrime && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
          }}
        />
      )}

      <Handle
        type="target"
        position={Position.Left}
        style={{ opacity: 0, pointerEvents: 'none' }}
      />

      {/* Name + tier */}
      <div className="flex items-start justify-between gap-1 mb-1">
        <span
          style={{
            color: isActive ? 'var(--text-bright)' : 'var(--text-primary)',
            fontSize: '11px',
            fontWeight: isActive ? 600 : 500,
            fontFamily: 'var(--font-ibm-plex-sans)',
            lineHeight: 1.3,
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {data.name}
        </span>
        <span
          style={{
            fontSize: '9px',
            fontFamily: 'var(--font-ibm-plex-mono)',
            color: isPrime ? 'var(--text-secondary)' : 'var(--text-muted)',
            background: isPrime ? 'rgba(154,163,178,0.08)' : 'var(--bg-surface)',
            border: `1px solid ${isPrime ? 'rgba(154,163,178,0.2)' : 'var(--border-muted)'}`,
            borderRadius: '2px',
            padding: '0 4px',
            lineHeight: '16px',
            flexShrink: 0,
          }}
        >
          T{data.tier}
        </span>
      </div>

      {/* Score mini-bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div
          style={{
            flex: 1,
            height: '2px',
            background: 'var(--border-muted)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.min(data.risk_score, 100)}%`,
              background: color,
              boxShadow: data.risk_score >= 70 ? `0 0 4px ${color}80` : undefined,
            }}
          />
        </div>
        <span
          style={{
            fontSize: '10px',
            fontFamily: 'var(--font-ibm-plex-mono)',
            color,
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0,
          }}
        >
          {data.risk_score.toFixed(0)}
        </span>
      </div>

      {/* Tier + risk label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
        {isActive && (
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--risk-critical)',
              flexShrink: 0,
              boxShadow: '0 0 4px rgba(239,68,68,0.7)',
              animation: 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
            }}
          />
        )}
        <span
          style={{
            fontSize: '9px',
            fontFamily: 'var(--font-ibm-plex-mono)',
            color,
            fontWeight: 600,
            letterSpacing: '0.05em',
          }}
        >
          {meta.label}
        </span>
        {data.synthetic && (
          <span
            style={{
              fontSize: '8px',
              fontFamily: 'var(--font-ibm-plex-mono)',
              color: 'var(--border-muted)',
              border: '1px solid var(--border-muted)',
              padding: '0 3px',
              lineHeight: '14px',
            }}
          >
            가상
          </span>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ opacity: 0, pointerEvents: 'none' }}
      />
    </div>
  );
}

const nodeTypes = { riskNode: RiskNode };

// ── Layout computation ────────────────────────────────────────────────────────

const NODE_WIDTH = 190;
const NODE_HEIGHT = 84;
const TIER_COLUMN_GAP = 260;
const NODE_VERT_GAP = 18;
const STEP = NODE_HEIGHT + NODE_VERT_GAP;

function computeLayout(apiNodes: GraphResponse['nodes']): Node[] {
  const byTier: Record<number, GraphResponse['nodes']> = { 0: [], 1: [], 2: [] };
  for (const n of apiNodes) {
    byTier[n.tier]?.push(n);
  }
  // Sort each tier by risk_score desc (most dangerous at top)
  for (const g of Object.values(byTier)) {
    g.sort((a, b) => b.risk_score - a.risk_score);
  }

  const maxCount = Math.max(byTier[0].length, byTier[1].length, byTier[2].length);
  const totalHeight = maxCount * STEP - NODE_VERT_GAP;

  const result: Node[] = [];

  ([2, 1, 0] as const).forEach((tier) => {
    const col = (2 - tier) * TIER_COLUMN_GAP; // tier2→x=0, tier1→x=260, tier0→x=520
    const group = byTier[tier];
    const colHeight = group.length * STEP - NODE_VERT_GAP;
    const startY = (totalHeight - colHeight) / 2;

    group.forEach((n, i) => {
      result.push({
        id: n.id,
        type: 'riskNode',
        position: { x: col, y: startY + i * STEP },
        data: n as unknown as Record<string, unknown>,
        draggable: true,
      });
    });
  });

  return result;
}

function computeEdges(apiEdges: GraphResponse['edges']): Edge[] {
  return apiEdges.map((e, i) => ({
    id: `e-${i}-${e.source}-${e.target}`,
    source: e.source,
    target: e.target,
    animated: e.active_path,
    className: e.active_path ? 'active-path' : undefined,
    style: {
      stroke: e.active_path ? '#ef4444' : '#9aa5b4',
      strokeWidth: e.active_path ? 2 : 1.2,
      opacity: e.active_path ? 1 : 0.7,
    },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: e.active_path ? 16 : 12,
      height: e.active_path ? 16 : 12,
      color: e.active_path ? '#ef4444' : '#9aa5b4',
    },
  }));
}

// ── Tier label overlay ────────────────────────────────────────────────────────

function TierLabels() {
  const labels = [
    { x: 10, label: '2차 협력사', sub: 'TIER 2' },
    { x: 270, label: '1차 협력사', sub: 'TIER 1' },
    { x: 530, label: 'Prime / 원청', sub: 'TIER 0' },
  ];
  return (
    <div
      className="absolute top-3 left-0 right-0 pointer-events-none"
      style={{ paddingLeft: '16px' }}
    >
      <div className="flex" style={{ gap: `${TIER_COLUMN_GAP - NODE_WIDTH}px` }}>
        {labels.map((l) => (
          <div key={l.label} style={{ width: `${NODE_WIDTH}px` }}>
            <div
              className="font-mono"
              style={{ fontSize: '8px', color: 'var(--border-muted)', letterSpacing: '0.15em', textTransform: 'uppercase' }}
            >
              {l.sub}
            </div>
            <div
              style={{
                fontSize: '10px',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-pretendard)',
                fontWeight: 400,
              }}
            >
              {l.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Inner flow component ──────────────────────────────────────────────────────

interface FlowInnerProps {
  graphData: GraphResponse;
  selectedId: string | null;
  onSelectNode: (id: string) => void;
}

function FlowInner({ graphData, selectedId, onSelectNode }: FlowInnerProps) {
  const initialNodes = useMemo(() => {
    const nodes = computeLayout(graphData.nodes);
    return nodes.map((n) => ({
      ...n,
      selected: n.id === selectedId,
    }));
  }, [graphData.nodes, selectedId]);

  const initialEdges = useMemo(() => computeEdges(graphData.edges), [graphData.edges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  // Sync selection highlight when parent selectedId changes (e.g. leaderboard click)
  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => ({ ...n, selected: n.id === selectedId })),
    );
  }, [selectedId, setNodes]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onSelectNode(node.id);
    },
    [onSelectNode],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={handleNodeClick}
      fitView
      fitViewOptions={{ padding: 0.18, minZoom: 0.4, maxZoom: 1.2 }}
      minZoom={0.3}
      maxZoom={1.5}
      proOptions={{ hideAttribution: true }}
      style={{ background: 'var(--bg-base)' }}
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={24}
        size={1}
        color="rgba(255,255,255,0.07)"
      />
      <Controls
        position="bottom-right"
        showInteractive={false}
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-muted)',
        }}
      />
    </ReactFlow>
  );
}

// ── Public component ──────────────────────────────────────────────────────────

interface SupplyChainGraphProps {
  graphData: GraphResponse | null;
  selectedId: string | null;
  onSelectNode: (id: string) => void;
}

export default function SupplyChainGraph({
  graphData,
  selectedId,
  onSelectNode,
}: SupplyChainGraphProps) {
  return (
    <div className="relative flex flex-col h-full">
      {/* Section header */}
      <div
        className="flex-none flex items-center justify-between px-4 py-2.5 border-b"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
      >
        <span
          className="text-[11px] uppercase tracking-[0.15em] font-mono"
          style={{ color: 'var(--text-muted)' }}
        >
          공급망 그래프
        </span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-6" style={{ background: 'var(--risk-critical)', opacity: 0.75 }} />
            <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>활성 침해 경로</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-px w-6" style={{ background: 'var(--border-muted)' }} />
            <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>공급망 관계</span>
          </div>
        </div>
      </div>

      {/* Graph canvas */}
      <div className="flex-1 relative" style={{ minHeight: 0 }}>
        {graphData ? (
          <ReactFlowProvider>
            <FlowInner
              graphData={graphData}
              selectedId={selectedId}
              onSelectNode={onSelectNode}
            />
          </ReactFlowProvider>
        ) : (
          <div className="flex items-center justify-center h-full">
            <span className="font-mono text-[11px]" style={{ color: 'var(--border-muted)' }}>
              그래프 데이터 로딩 중...
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
