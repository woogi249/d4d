import type {
  UpstreamTreeResponse,
  UpstreamSuppliersResponse,
  SupplierFull,
  PrimesResponse,
} from './upstream-types';

import hanwhaAeroSnapshot from '../../samples/upstream_cache_hanwha_aero.json';
import kaiSnapshot from '../../samples/upstream_cache_kai.json';
import lignex1Snapshot from '../../samples/upstream_cache_lignex1.json';
import hyundaiRotemSnapshot from '../../samples/upstream_cache_hyundai_rotem.json';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? 'http://127.0.0.1:8077';

async function fetchWithFallback<T>(url: string, fallback: T): Promise<T> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch {
    console.warn(`[UPSTREAM] Falling back to sample data for: ${url}`);
    return fallback;
  }
}

function primeParam(prime?: string): string {
  return prime ? `?prime=${encodeURIComponent(prime)}` : '';
}

const PRIMES_FALLBACK: PrimesResponse = {
  primes: [
    { id: 'hanwha_aero', name: '한화에어로스페이스', short: '한화에어로', stock_code: '012450', note: 'K9 자주포 · 항공기 엔진' },
    { id: 'kai', name: '한국항공우주산업(KAI)', short: 'KAI', stock_code: '047810', note: 'KF-21 · 수리온 · T-50' },
    { id: 'lignex1', name: 'LIG넥스원', short: 'LIG넥스원', stock_code: '079550', note: '유도무기 · 전자전' },
    { id: 'hyundai_rotem', name: '현대로템', short: '현대로템', stock_code: '064350', note: 'K2 전차 · 철도' },
  ],
  default: 'hanwha_aero',
};

type UpstreamSnapshot = UpstreamTreeResponse & UpstreamSuppliersResponse;

const SNAPSHOT_FALLBACKS: Record<string, UpstreamSnapshot> = {
  hanwha_aero: hanwhaAeroSnapshot as unknown as UpstreamSnapshot,
  kai: kaiSnapshot as unknown as UpstreamSnapshot,
  lignex1: lignex1Snapshot as unknown as UpstreamSnapshot,
  hyundai_rotem: hyundaiRotemSnapshot as unknown as UpstreamSnapshot,
};

function fallbackSnapshot(prime?: string): UpstreamSnapshot {
  return SNAPSHOT_FALLBACKS[prime ?? PRIMES_FALLBACK.default] ?? SNAPSHOT_FALLBACKS[PRIMES_FALLBACK.default];
}

function fallbackTree(prime?: string): UpstreamTreeResponse {
  const snap = fallbackSnapshot(prime);
  return { summary: snap.summary, tree: snap.tree, rollup: snap.rollup };
}

function fallbackSuppliers(prime?: string): UpstreamSuppliersResponse {
  const snap = fallbackSnapshot(prime);
  return { summary: snap.summary, suppliers: snap.suppliers };
}

function fallbackSupplierDetail(corpCode: string, prime?: string): SupplierFull {
  const preferred = fallbackSnapshot(prime).suppliers.find((supplier) => supplier.corp_code === corpCode);
  if (preferred) return preferred;

  const crossPrimeMatch = Object.values(SNAPSHOT_FALLBACKS)
    .flatMap((snap) => snap.suppliers)
    .find((supplier) => supplier.corp_code === corpCode);

  return crossPrimeMatch ?? fallbackSnapshot(prime).suppliers[0];
}

export async function fetchPrimes(): Promise<PrimesResponse> {
  return fetchWithFallback(`${API_BASE}/api/upstream/primes`, PRIMES_FALLBACK);
}

export async function fetchUpstreamTree(prime?: string): Promise<UpstreamTreeResponse> {
  return fetchWithFallback(
    `${API_BASE}/api/upstream/tree${primeParam(prime)}`,
    fallbackTree(prime),
  );
}

export async function fetchUpstreamSuppliers(prime?: string): Promise<UpstreamSuppliersResponse> {
  return fetchWithFallback(
    `${API_BASE}/api/upstream/suppliers${primeParam(prime)}`,
    fallbackSuppliers(prime),
  );
}

export async function fetchUpstreamSupplierDetail(corpCode: string, prime?: string): Promise<SupplierFull> {
  return fetchWithFallback(
    `${API_BASE}/api/upstream/suppliers/${corpCode}${primeParam(prime)}`,
    fallbackSupplierDetail(corpCode, prime),
  );
}

/** 대응 통보 승인 게이트 — 담당자 승인. 임계 미만이면 서버가 400 반환. */
export async function approveNotice(corpCode: string, prime?: string): Promise<SupplierFull> {
  const res = await fetch(
    `${API_BASE}/api/upstream/suppliers/${corpCode}/approve${primeParam(prime)}`,
    { method: 'POST' },
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? '승인 실패');
  }
  return res.json();
}

/** 승인 취소(초기화) — 데모 재시연용. */
export async function revokeNotice(corpCode: string, prime?: string): Promise<SupplierFull> {
  const res = await fetch(
    `${API_BASE}/api/upstream/suppliers/${corpCode}/revoke${primeParam(prime)}`,
    { method: 'POST' },
  );
  return res.json();
}
