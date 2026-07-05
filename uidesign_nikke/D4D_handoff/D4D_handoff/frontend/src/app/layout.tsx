import type { Metadata } from 'next';
import './globals.css';
import FixedNav from '@/components/FixedNav';

// 데이터 코드·ID·HEX·수치 정렬용 모노 (브랜드 보드의 ui-monospace 역할)
export const metadata: Metadata = {
  title: 'NIKKE — Defense Supply Chain Early Warning System',
  description: '위협은 늘 그늘에 존재한다 · 방산 공급망 보안체계 조기예방 솔루션',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="h-full">
      <head>
        {/* Pretendard — 브랜드 지정 국문/UI 서체 */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="h-full overflow-hidden">
        <FixedNav />
        {children}
      </body>
    </html>
  );
}
