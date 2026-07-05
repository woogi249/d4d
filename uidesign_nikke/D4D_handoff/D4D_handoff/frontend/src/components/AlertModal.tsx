'use client';

import { useState, useEffect, useRef } from 'react';
import type { AlertResponse } from '@/lib/types';

interface AlertModalProps {
  data: AlertResponse | null;
  loading: boolean;
  onClose: () => void;
}

type Tab = 'email' | 'authority';

export default function AlertModal({ data, loading, onClose }: AlertModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>('email');
  const [emailCopied, setEmailCopied] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  async function handleCopy(text: string, which: Tab) {
    await navigator.clipboard.writeText(text).catch(() => {});
    if (which === 'email') {
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } else {
      setReportCopied(true);
      setTimeout(() => setReportCopied(false), 2000);
    }
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        className="relative flex flex-col w-full max-w-2xl"
        style={{
          background: 'var(--bg-surface)',
          border: `1px solid var(--border-muted)`,
          maxHeight: '80vh',
          boxShadow: '0 8px 48px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.35)',
        }}
      >
        {/* Modal header */}
        <div
          className="flex-none flex items-center justify-between px-5 py-3 border-b"
          style={{ background: 'var(--bg-base)', borderColor: 'var(--border-muted)' }}
        >
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <polygon points="7,1 13,13 1,13" fill="none" stroke="var(--risk-critical)" strokeWidth="1.3" strokeLinejoin="round" />
              <line x1="7" y1="5" x2="7" y2="8.5" stroke="var(--risk-critical)" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx="7" cy="10.5" r="0.7" fill="var(--risk-critical)" />
            </svg>
            <span
              className="text-[13px] font-semibold"
              style={{ color: 'var(--text-bright)' }}
            >
              통보 초안
            </span>
            {data && (
              <span
                className="text-[10px] font-mono px-1.5 py-0.5 border"
                style={{
                  background: 'rgba(239,68,68,0.08)',
                  color: 'var(--risk-critical)',
                  borderColor: 'rgba(239,68,68,0.2)',
                }}
              >
                {data.vendor_name}
              </span>
            )}
            {data?.generated_by === 'claude' && (
              <span
                className="text-[9px] font-mono px-1.5 py-0.5 border"
                style={{
                  background: 'rgba(154,163,178,0.06)',
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-muted)',
                }}
              >
                Claude 생성
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="flex items-center justify-center w-6 h-6 border"
            style={{
              color: 'var(--text-muted)',
              background: 'var(--bg-base)',
              borderColor: 'var(--border-muted)',
            }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div
              className="h-8 w-8 border-2 border-t-transparent"
              style={{
                borderColor: 'var(--border-muted)',
                borderTopColor: 'var(--risk-critical)',
                animation: 'spin 0.7s linear infinite',
              }}
            />
            <span className="font-mono text-[12px]" style={{ color: 'var(--text-muted)' }}>
              통보 초안 생성 중...
            </span>
          </div>
        ) : data ? (
          <>
            {/* Tabs */}
            <div
              className="flex-none flex border-b"
              style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
            >
              {[
                { key: 'email' as Tab, label: 'CISO 이메일' },
                { key: 'authority' as Tab, label: '기관 보고서' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="px-5 py-3 text-[11px] font-mono uppercase tracking-widest transition-all duration-150 border-b-2"
                  style={{
                    color: activeTab === tab.key ? 'var(--text-bright)' : 'var(--text-muted)',
                    borderBottomColor: activeTab === tab.key ? 'var(--risk-critical)' : 'transparent',
                    background: activeTab === tab.key ? 'rgba(239,68,68,0.03)' : 'transparent',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'email' && (
                <div className="p-5">
                  {/* Subject */}
                  <div
                    className="px-4 py-2.5 mb-4 border"
                    style={{ background: 'var(--bg-base)', borderColor: 'var(--border-muted)' }}
                  >
                    <div
                      className="text-[9px] font-mono uppercase tracking-widest mb-1"
                      style={{ color: 'var(--border-muted)' }}
                    >
                      제목
                    </div>
                    <div className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)', lineHeight: 1.4 }}>
                      {data.ciso_email_subject}
                    </div>
                  </div>

                  {/* Body */}
                  <div
                    className="relative border"
                    style={{ background: 'var(--bg-base)', borderColor: 'var(--border-muted)' }}
                  >
                    <div
                      className="flex items-center justify-between px-4 py-2 border-b"
                      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
                    >
                      <span
                        className="text-[9px] font-mono uppercase tracking-widest"
                        style={{ color: 'var(--border-muted)' }}
                      >
                        본문
                      </span>
                      <button
                        onClick={() => handleCopy(
                          `${data.ciso_email_subject}\n\n${data.ciso_email_body}`,
                          'email'
                        )}
                        className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-mono transition-all duration-150 border"
                        style={{
                          background: emailCopied ? 'rgba(34,197,94,0.08)' : 'var(--bg-base)',
                          color: emailCopied ? 'var(--risk-clear)' : 'var(--text-secondary)',
                          borderColor: emailCopied ? 'rgba(34,197,94,0.25)' : 'var(--border-muted)',
                        }}
                      >
                        {emailCopied ? (
                          <>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <polyline points="1,5 4,8 9,2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            복사 완료
                          </>
                        ) : (
                          <>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <rect x="3" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1" />
                              <path d="M3 3V2a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                            </svg>
                            복사
                          </>
                        )}
                      </button>
                    </div>
                    <pre
                      className="p-4 text-[11px] whitespace-pre-wrap overflow-x-auto leading-relaxed"
                      style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-ibm-plex-mono)',
                        maxHeight: '360px',
                        overflowY: 'auto',
                      }}
                    >
                      {data.ciso_email_body}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'authority' && (
                <div className="p-5">
                  {/* Title */}
                  <div
                    className="px-4 py-2.5 mb-4 border"
                    style={{ background: 'var(--bg-base)', borderColor: 'var(--border-muted)' }}
                  >
                    <div
                      className="text-[9px] font-mono uppercase tracking-widest mb-1"
                      style={{ color: 'var(--border-muted)' }}
                    >
                      보고서 제목
                    </div>
                    <div className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)', lineHeight: 1.4 }}>
                      {data.authority_report_title}
                    </div>
                  </div>

                  {/* Body */}
                  <div
                    className="relative border"
                    style={{ background: 'var(--bg-base)', borderColor: 'var(--border-muted)' }}
                  >
                    <div
                      className="flex items-center justify-between px-4 py-2 border-b"
                      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-muted)' }}
                    >
                      <span
                        className="text-[9px] font-mono uppercase tracking-widest"
                        style={{ color: 'var(--border-muted)' }}
                      >
                        보고 내용
                      </span>
                      <button
                        onClick={() => handleCopy(
                          `${data.authority_report_title}\n\n${data.authority_report_body}`,
                          'authority'
                        )}
                        className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-mono transition-all duration-150 border"
                        style={{
                          background: reportCopied ? 'rgba(34,197,94,0.08)' : 'var(--bg-base)',
                          color: reportCopied ? 'var(--risk-clear)' : 'var(--text-secondary)',
                          borderColor: reportCopied ? 'rgba(34,197,94,0.25)' : 'var(--border-muted)',
                        }}
                      >
                        {reportCopied ? (
                          <>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <polyline points="1,5 4,8 9,2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            복사 완료
                          </>
                        ) : (
                          <>
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <rect x="3" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1" />
                              <path d="M3 3V2a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                            </svg>
                            복사
                          </>
                        )}
                      </button>
                    </div>
                    <pre
                      className="p-4 text-[11px] whitespace-pre-wrap leading-relaxed"
                      style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-ibm-plex-mono)',
                        maxHeight: '360px',
                        overflowY: 'auto',
                      }}
                    >
                      {data.authority_report_body}
                    </pre>
                  </div>

                  {/* Checklist */}
                  {data.checklist.length > 0 && (
                    <div className="mt-4">
                      <div
                        className="text-[9px] font-mono uppercase tracking-widest mb-2"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        조치 체크리스트
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {data.checklist.map((item, i) => {
                          const urgency = item.startsWith('[즉시]')
                            ? 'var(--risk-critical)'
                            : item.startsWith('[24시간')
                            ? 'var(--risk-high)'
                            : 'var(--risk-clear)';
                          return (
                            <div key={i} className="flex items-start gap-2">
                              <div
                                className="flex-none mt-1 w-1.5 h-1.5 rounded-full"
                                style={{ background: urgency }}
                              />
                              <span className="text-[11px]" style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                {item}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
