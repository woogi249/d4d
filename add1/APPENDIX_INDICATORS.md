# 부록 · 지표 카드 — Argentiel Sentinel

> `indicators.json` v1.9에서 자동 생성한다(`python3 build_appendix.py`). 수정은 레지스트리에서만 한다. 총 43지표.

## 책임 구조 · 기둥 건전성 · 7지표

### ACC-01 지배구조 투명성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OpenDART, 등기 변동, Sumsub KYB |
| 국제기준 | OECD MNE, 상법 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 거버넌스 실사 · 상 |
| 근거 자산 | K-ESG G부록5, 이크레더블 최대주주, governance SPC |
| 데이터 피드 | F2 재무·계약 지속성: [OpenDART](https://engopendart.fss.or.kr/intro/main.do), [국세청 사업자 상태조회 API](https://www.data.go.kr/data/15081808/openapi.do), [한국기업평가(Fitch 계열) 등급 공시](https://www.korearatings.com), [한국신용평가(Moody's 계열) 등급 공시](https://www.kisrating.com), [NICE신용평가 등급 공시](https://www.nicerating.com) |

### ACC-02 감사 추적 가능성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OpenDART, 공시 |
| 국제기준 | OECD 실사, RBA E11 (② ⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 거버넌스 실사 · 상 |
| 근거 자산 | RBA E9·E11, K-ESG 내부감사, governance Audit Trail |
| 비고 | FAI 추적 코어와 직결 |

### ACC-03 책임 소재 정합

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 공시, 계약 자료 |
| 국제기준 | UNGP, OECD MNE (① ②) |
| 중대성 · 평가 · 중요도 | 재무 · 거버넌스 실사 · 상 |
| 근거 자산 | RBA E1·E2, governance 책임소재 불명확 |

### ACC-04 정보공시 투명성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집, 제출 |
| 국제기준 | GRI, ISSB, CSRD (③ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 거버넌스 실사 · 중 |
| 근거 자산 | K-ESG P공시·G정보공개, RBA D3 |
| 데이터 피드 | F11 ESG 평가·지수 (baseline): [DJSI (S&P Global CSA)](https://www.spglobal.com/esg/csa/), [MSCI ESG Ratings](https://www.msci.com/our-solutions/esg-investing/esg-ratings), [Sustainalytics ESG Risk Rating](https://www.sustainalytics.com/esg-ratings), [한국ESG기준원 KCGS](http://www.cgs.or.kr) |

### ACC-05 재무 건전성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OpenDART, 국세청 사업자 상태, 채권 등급 공시(대형) |
| 국제기준 | ISSB, 상법 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 거버넌스 실사 · 중 |
| 근거 자산 | 이크레더블 재무안정성·우발채무·특수관계자 |
| 데이터 피드 | F2 재무·계약 지속성: [OpenDART](https://engopendart.fss.or.kr/intro/main.do), [국세청 사업자 상태조회 API](https://www.data.go.kr/data/15081808/openapi.do), [한국기업평가(Fitch 계열) 등급 공시](https://www.korearatings.com), [한국신용평가(Moody's 계열) 등급 공시](https://www.kisrating.com), [NICE신용평가 등급 공시](https://www.nicerating.com) / F10 방산 조달·적격 레일: [방위사업청](https://www.dapa.go.kr), [국방전자조달(D2B)](https://www.d2b.go.kr), [국방기술품질원(방산업체 경영분석)](https://www.dtaq.re.kr), [무역안보관리원 Yestrade](https://www.yestrade.go.kr), [나라장터(공공 계약)](https://www.g2b.go.kr) / F12 공공조달·거래 무결: [조달청 부정당업자 제재(나라장터)](https://www.g2b.go.kr), [공정거래위 기업집단포털(내부거래)](https://www.egroup.go.kr), [중소기업현황정보시스템(sminfo)](https://sminfo.mss.go.kr), [기업지배구조보고서(KRX KIND)](https://kind.krx.co.kr) |

### ACC-06 리스크 관리 체계

| 항목 | 내용 |
|---|---|
| 데이터 출처 | SAQ, 공시 |
| 국제기준 | UNGP 17-24, OECD 위험기반 실사 (① ②) |
| 중대성 · 평가 · 중요도 | 이중 · 거버넌스 실사 · 상 |
| 근거 자산 | RBA E4·E10, governance 리스크 관리 부재 |

### ACC-07 내부거래·일감 몰아주기

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 공정위 기업집단포털, DART 특수관계자 주석, 기업지배구조보고서 |
| 국제기준 | 공정거래법(사익편취), 상법 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 거버넌스 실사 · 상 |
| 근거 자산 | governance 특수관계자 거래, 조달 무결 피드 |
| 데이터 피드 | F12 공공조달·거래 무결: [조달청 부정당업자 제재(나라장터)](https://www.g2b.go.kr), [공정거래위 기업집단포털(내부거래)](https://www.egroup.go.kr), [중소기업현황정보시스템(sminfo)](https://sminfo.mss.go.kr), [기업지배구조보고서(KRX KIND)](https://kind.krx.co.kr) |
| 비고 | 특수관계자 거래 비중 급증은 부실 계열사 지원과 자금 유출 정황. 공개(기업집단포털) |

## 인권·안전 · 기둥 안정성 · 6지표

### HR-01 강제·아동노동 금지

| 항목 | 내용 |
|---|---|
| 데이터 출처 | HRMI, SAQ |
| 국제기준 | ILO 29·105·138·182, UNGP (① ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 상 |
| 근거 자산 | K-ESG S-2-2·2-3, RBA A1·A2, 글로벌 10 |

### HR-02 근로시간·임금 정당성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | HRMI, 자동수집(임금체불) |
| 국제기준 | ILO 100, ILO 노동기준 (① ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 상 |
| 근거 자산 | K-ESG S-2-4·2-5, RBA A3·A4, 이크레더블 급여 |

### HR-03 차별·다양성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | HRMI, 자동수집(장애인 고용) |
| 국제기준 | ILO 100·111, UNGP (① ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 중 |
| 근거 자산 | K-ESG S-3, RBA A5, 글로벌 13 |

### HR-04 산업안전보건

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집(중대재해), 인증 |
| 국제기준 | ILO 155·187, ISO 45001 (① ⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 인권 영향평가 · 상 |
| 근거 자산 | K-ESG S-4·5·6, RBA B1-B8, 이크레더블 안전경영 |
| 데이터 피드 | F9 노동·안전·환경 규제: [RBA Code of Conduct](https://www.responsiblebusiness.org/code-of-conduct/), [EPA PFAS TSCA 8(a)(7)](https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/tsca-section-8a7-reporting-and-recordkeeping), [USGS Mineral Commodity Summaries](https://pubs.usgs.gov/publication/mcs2026), [IEA Critical Minerals](https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer), [UN Comtrade](https://comtradeplus.un.org/TradeFlow), [국민연금 사업장 가입자 수(월별)](https://www.data.go.kr), [한국ESG기준원 KCGS 등급 공개](http://www.cgs.or.kr) |

### HR-05 결사의 자유·단체교섭

| 항목 | 내용 |
|---|---|
| 데이터 출처 | HRMI, SAQ |
| 국제기준 | ILO 87·98 (① ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 중 |
| 근거 자산 | K-ESG S-1-2·1-3, RBA A6, EcoVadis Social Dialogue |

### HR-06 재하청·최종사용자 인권

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, HRMI, MIPEX |
| 국제기준 | UNGP, OECD 실사, CSDDD (① ② ③) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 상 |
| 근거 자산 | 글로벌 23, EcoVadis 외부 이해관계자, governance H레이어 |
| 비고 | 방산 diversion 연결 |

## 규범 준수 · 기둥 적격성 · 9지표

### CMP-01 수출통제·전략물자

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, 무역안보관리원 판정, D2B 조달 이력 |
| 국제기준 | 바세나르 협정, 미 ITAR·EAR, 대외무역법 (④) |
| 중대성 · 평가 · 중요도 | 재무 · 컴플라이언스 실사 · 상 |
| 근거 자산 | 방산 신규 축, governance C레이어 |
| 데이터 피드 | F3 지정학·수출통제·제재: [Consolidated Screening List API](https://www.trade.gov/consolidated-screening-list), [OFAC Sanctions List Service](https://ofac.treasury.gov/sanctions-list-service), [BIS Entity List (eCFR)](https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-744/appendix-Supplement%20No.%204%20to%20Part%20744), [한국무역보험공사 국가위험 등급](https://www.ksure.or.kr), [국가신용등급 공표(Fitch 등)](https://www.fitchratings.com) / F10 방산 조달·적격 레일: [방위사업청](https://www.dapa.go.kr), [국방전자조달(D2B)](https://www.d2b.go.kr), [국방기술품질원(방산업체 경영분석)](https://www.dtaq.re.kr), [무역안보관리원 Yestrade](https://www.yestrade.go.kr), [나라장터(공공 계약)](https://www.g2b.go.kr) |
| 비고 | 방산 핵심 |

### CMP-02 반부패·청렴

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집(제재이력), SAQ |
| 국제기준 | UNCAC, OECD 반뇌물, 미 FCPA (① ② ④) |
| 중대성 · 평가 · 중요도 | 이중 · 컴플라이언스 실사 · 상 |
| 근거 자산 | K-ESG G-1-2, RBA D1·D2, 글로벌 28 |
| 데이터 피드 | F10 방산 조달·적격 레일: [방위사업청](https://www.dapa.go.kr), [국방전자조달(D2B)](https://www.d2b.go.kr), [국방기술품질원(방산업체 경영분석)](https://www.dtaq.re.kr), [무역안보관리원 Yestrade](https://www.yestrade.go.kr), [나라장터(공공 계약)](https://www.g2b.go.kr) |

### CMP-03 공정거래

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집(공정위) |
| 국제기준 | OECD MNE, 공정거래법 (② ④) |
| 중대성 · 평가 · 중요도 | 재무 · 컴플라이언스 실사 · 중 |
| 근거 자산 | K-ESG G-1-3·S-10-2, RBA D5, 글로벌 29 |

### CMP-04 분쟁광물 실사

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, SAQ |
| 국제기준 | OECD 분쟁광물 가이드, RBA D7 (②) |
| 중대성 · 평가 · 중요도 | 이중 · 컴플라이언스 실사 · 상 |
| 근거 자산 | RBA D7·VAP E3, 글로벌 22, 3TG와 코발트 |
| 데이터 피드 | F9 노동·안전·환경 규제: [RBA Code of Conduct](https://www.responsiblebusiness.org/code-of-conduct/), [EPA PFAS TSCA 8(a)(7)](https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/tsca-section-8a7-reporting-and-recordkeeping), [USGS Mineral Commodity Summaries](https://pubs.usgs.gov/publication/mcs2026), [IEA Critical Minerals](https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer), [UN Comtrade](https://comtradeplus.un.org/TradeFlow), [국민연금 사업장 가입자 수(월별)](https://www.data.go.kr), [한국ESG기준원 KCGS 등급 공개](http://www.cgs.or.kr) |

### CMP-05 공급망 실사 체계

| 항목 | 내용 |
|---|---|
| 데이터 출처 | SAQ, 공시 |
| 국제기준 | OECD 위험기반 실사, CSDDD, RBA E12 (② ③ ⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 컴플라이언스 실사 · 상 |
| 근거 자산 | 글로벌 19·20·21·23, EcoVadis 공급사 실사 |

### CMP-06 품질·제품안전

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 인증, 자동수집(리콜) |
| 국제기준 | ISO 9001, AS9100, 제조물책임법 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 컴플라이언스 실사 · 중 |
| 근거 자산 | 이크레더블 품질경영, 글로벌 26, K-ESG S-10 |
| 데이터 피드 | F5 품질·위조부품·구성품 무결성: [DFARS 252.246-7007 (위조 전자부품 탐지·회피 요건)](https://www.acquisition.gov/dfars/252.246-7007-contractor-counterfeit-electronic-part-detection-and-avoidance-system.) / F10 방산 조달·적격 레일: [방위사업청](https://www.dapa.go.kr), [국방전자조달(D2B)](https://www.d2b.go.kr), [국방기술품질원(방산업체 경영분석)](https://www.dtaq.re.kr), [무역안보관리원 Yestrade](https://www.yestrade.go.kr), [나라장터(공공 계약)](https://www.g2b.go.kr) |
| 비고 | 방산 품질 결함은 임무 실패라 규범 준수로 흡수 |

### CMP-07 규제·제재 이력

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집(공공데이터) |
| 국제기준 | GRI 2-27, 각국 제재 (④) |
| 중대성 · 평가 · 중요도 | 재무 · 컴플라이언스 실사 · 중 |
| 근거 자산 | 이크레더블 환경·사회 법률위반, 글로벌 31 |
| 데이터 피드 | F3 지정학·수출통제·제재: [Consolidated Screening List API](https://www.trade.gov/consolidated-screening-list), [OFAC Sanctions List Service](https://ofac.treasury.gov/sanctions-list-service), [BIS Entity List (eCFR)](https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-744/appendix-Supplement%20No.%204%20to%20Part%20744), [한국무역보험공사 국가위험 등급](https://www.ksure.or.kr), [국가신용등급 공표(Fitch 등)](https://www.fitchratings.com) |

### CMP-08 위조부품·구성품 무결성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 조달 이력(원제조사·공인대리점), 시험성적서, 자동수집(리콜) |
| 국제기준 | DFARS 252.246-7007, AS9100 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 컴플라이언스 실사 · 상 |
| 근거 자산 | 데이터 피드 5(품질·위조부품) |
| 데이터 피드 | F5 품질·위조부품·구성품 무결성: [DFARS 252.246-7007 (위조 전자부품 탐지·회피 요건)](https://www.acquisition.gov/dfars/252.246-7007-contractor-counterfeit-electronic-part-detection-and-avoidance-system.) |
| 비고 | 실재성(Q6) 기둥의 증거 지표. 시험성적서 위조는 방산의 실재 사고 유형 |

### CMP-09 조달 적격·부정당 제재

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 조달청 부정당업자 명단(나라장터), 방위사업청 제재, 국방전자조달 D2B |
| 국제기준 | 국가계약법, 방위사업법 (④) |
| 중대성 · 평가 · 중요도 | 재무 · 컴플라이언스 실사 · 상 |
| 근거 자산 | 조달 무결 피드, F10 방산 조달 레일 |
| 데이터 피드 | F12 공공조달·거래 무결: [조달청 부정당업자 제재(나라장터)](https://www.g2b.go.kr), [공정거래위 기업집단포털(내부거래)](https://www.egroup.go.kr), [중소기업현황정보시스템(sminfo)](https://sminfo.mss.go.kr), [기업지배구조보고서(KRX KIND)](https://kind.krx.co.kr) |
| 비고 | 부정당업자 지정은 공공 입찰 배제라 적격성 직접 침해. 조달 도메인 고유의 killer 신호. 공개(나라장터) |

## 자원·전략 · 기둥 연속성 · 8지표

### RES-01 전략물자·희소금속 의존

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, UN Comtrade, 공시 |
| 국제기준 | OECD, 자원안보 (② ④) |
| 중대성 · 평가 · 중요도 | 재무 · 환경 영향평가 · 상 |
| 근거 자산 | 방산 신규 축, governance S레이어 |
| 데이터 피드 | F1 원자재·업스트림 공급망 / F4 생산 캐파·납기·제조 역량 |
| 비고 | 방산 핵심 |

### RES-02 원산지·최종사용자 추적

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, Sumsub |
| 국제기준 | OECD 실사, UFLPA (② ④) |
| 중대성 · 평가 · 중요도 | 이중 · 환경 영향평가 · 상 |
| 근거 자산 | governance S레이어(diversion), 글로벌 22, RBA D7 |
| 데이터 피드 | F1 원자재·업스트림 공급망 |

### RES-03 온실가스·에너지

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 배출량 공시, 인증 |
| 국제기준 | ISSB S2, GRI 305 (⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 환경 영향평가 · 중 |
| 근거 자산 | K-ESG E-3, RBA C8, 글로벌 2·3 |
| 데이터 피드 | F11 ESG 평가·지수 (baseline): [DJSI (S&P Global CSA)](https://www.spglobal.com/esg/csa/), [MSCI ESG Ratings](https://www.msci.com/our-solutions/esg-investing/esg-ratings), [Sustainalytics ESG Risk Rating](https://www.sustainalytics.com/esg-ratings), [한국ESG기준원 KCGS](http://www.cgs.or.kr) |

### RES-04 유해물질·폐기물

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집, SAQ |
| 국제기준 | ISO 14001, 바젤 협약 (② ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 환경 영향평가 · 중 |
| 근거 자산 | K-ESG E-4·2, RBA C3·C4, 글로벌 7 |

### RES-05 용수·오염 관리

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집, SAQ |
| 국제기준 | ISO 14001, GRI 303 (② ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 환경 영향평가 · 하 |
| 근거 자산 | K-ESG E-5·6, RBA C5·C7, 글로벌 4·6 |

### RES-06 환경경영·인허가

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 인증, 자동수집 |
| 국제기준 | ISO 14001, 환경법 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 환경 영향평가 · 중 |
| 근거 자산 | K-ESG E-1, 이크레더블 친환경, 글로벌 1 |
| 데이터 피드 | F11 ESG 평가·지수 (baseline): [DJSI (S&P Global CSA)](https://www.spglobal.com/esg/csa/), [MSCI ESG Ratings](https://www.msci.com/our-solutions/esg-investing/esg-ratings), [Sustainalytics ESG Risk Rating](https://www.sustainalytics.com/esg-ratings), [한국ESG기준원 KCGS](http://www.cgs.or.kr) |

### RES-07 원산지 국가 지정학 리스크

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, CPI, WGI, PSCI, HRMI |
| 국제기준 | OECD 분쟁광물 가이드, 국가 선정 방법론(협회) (② ④) |
| 중대성 · 평가 · 중요도 | 이중 · 컴플라이언스 실사 · 상 |
| 근거 자산 | KITA §23 우선 검토 후보국, KITA §24 국가 선정 방법론, 콩고민주공화국 3TG 실사 |
| 데이터 피드 | F3 지정학·수출통제·제재: [Consolidated Screening List API](https://www.trade.gov/consolidated-screening-list), [OFAC Sanctions List Service](https://ofac.treasury.gov/sanctions-list-service), [BIS Entity List (eCFR)](https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-744/appendix-Supplement%20No.%204%20to%20Part%20744), [한국무역보험공사 국가위험 등급](https://www.ksure.or.kr), [국가신용등급 공표(Fitch 등)](https://www.fitchratings.com) |
| 비고 | 희토류·분쟁광물 원산지 국가를 선정 축 여섯(기회성·한국 접점·공식성 혼동·책임 구조 복잡성·외부 거버넌스 지표·현장 신호)으로 선별. 표적 제재는 거래 상대방 개별 확인. 위험 지도 국가 히트맵의 채점 방법론 |

### RES-08 시설·재해 복원력

| 항목 | 내용 |
|---|---|
| 데이터 출처 | NASA FIRMS, GDACS, USGS 지진, 위성 |
| 국제기준 | ISO 22301(사업연속성) (⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 환경 영향평가 · 중 |
| 근거 자산 | 데이터 피드 6(BCP·시설) |
| 데이터 피드 | F6 BCP·시설·유틸리티 복원력: [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/api/), [GDACS](https://gdacs.org/), [USGS Earthquake API](https://earthquake.usgs.gov/fdsnws/event/1/) |
| 비고 | 복수 공장, 전력·용수, 생산 이관 능력. 화재·재해·지진 공개 피드로 노출을 감시 |

## 사이버 보안 · 기둥 보안성 · 7지표

### CYB-01 유출 자격증명 노출

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT(다크웹·유출채널) |
| 국제기준 | ISO 27001, 개인정보보호법 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 정보보안 실사 · 상 |
| 근거 자산 | 현재 MVP 엔진, 글로벌 30 |
| 데이터 피드 | F7 사이버·OT·SW 공급망 보안: [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), [NVD CVE API](https://nvd.nist.gov/developers/vulnerabilities), [FIRST EPSS](https://www.first.org/epss/), [CISA SBOM](https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom) |
| 비고 | 현재 MVP 첫 신호 |

### CYB-02 감염 단말·C2 활성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT(위협 인텔) |
| 국제기준 | ISO 27001 (⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 정보보안 실사 · 상 |
| 근거 자산 | 현재 MVP 엔진 |
| 데이터 피드 | F7 사이버·OT·SW 공급망 보안: [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), [NVD CVE API](https://nvd.nist.gov/developers/vulnerabilities), [FIRST EPSS](https://www.first.org/epss/), [CISA SBOM](https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom) |

### CYB-03 정보보호 체계

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 인증(ISMS-P), SAQ |
| 국제기준 | ISMS-P, ISO 27001 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 정보보안 실사 · 중 |
| 근거 자산 | K-ESG S-9-1, 이크레더블 ISMS, 글로벌 30 |
| 데이터 피드 | F7 사이버·OT·SW 공급망 보안: [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), [NVD CVE API](https://nvd.nist.gov/developers/vulnerabilities), [FIRST EPSS](https://www.first.org/epss/), [CISA SBOM](https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom) |

### CYB-04 개인정보·데이터 보호

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 자동수집, SAQ |
| 국제기준 | GDPR, 개인정보보호법, RBA D8 (④ ⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 정보보안 실사 · 중 |
| 근거 자산 | K-ESG S-9-2, RBA D8, 글로벌 30 |

### CYB-05 책임 있는 AI·데이터

| 항목 | 내용 |
|---|---|
| 데이터 출처 | SAQ, 공시 |
| 국제기준 | EU AI법, CSA (③ ⑤) |
| 중대성 · 평가 · 중요도 | 재무 · 정보보안 실사 · 하 |
| 근거 자산 | 글로벌 35, RBA D4 |

### CYB-06 탈중앙 무결성 검증

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 온체인, 암호 증명 |
| 국제기준 | 탈중앙 프로토콜 (⑥) |
| 중대성 · 평가 · 중요도 | 재무 · 정보보안 실사 · 상 |
| 근거 자산 | 6모듈 6번(D4D가 채움) |
| 비고 | D4D 핵심 |

### CYB-07 산업보안·기술보호

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT(유출 기사·소송·채용과 퇴직 패턴), 업체 제공(반출 통제·출입 기록) |
| 국제기준 | 방위산업기술 보호법, 산업기술보호법 (④) |
| 중대성 · 평가 · 중요도 | 재무 · 정보보안 실사 · 상 |
| 근거 자산 | 데이터 피드 8(산업보안·내부자) |
| 데이터 피드 | F8 산업보안·기술보호·내부자 |
| 비고 | 사이버와 별개인 물리·인적 보안. 핵심 인력 이동과 기술 유출 징후. 통제 로그는 OSINT가 아니라 업체 제공 데이터 |

## 조직문화 · 기둥 안정성 · 6지표

### CUL-01 이직·근속 안정성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 국민연금 사업장 가입자 수, 채용 공고 패턴, OSINT |
| 국제기준 | 정서 약신호, ILO (⑤) |
| 중대성 · 평가 · 중요도 | 이중 · 인권 영향평가 · 상 |
| 근거 자산 | 이크레더블 근속·고용유지 |
| 데이터 피드 | F8 산업보안·기술보호·내부자 / F9 노동·안전·환경 규제: [RBA Code of Conduct](https://www.responsiblebusiness.org/code-of-conduct/), [EPA PFAS TSCA 8(a)(7)](https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/tsca-section-8a7-reporting-and-recordkeeping), [USGS Mineral Commodity Summaries](https://pubs.usgs.gov/publication/mcs2026), [IEA Critical Minerals](https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer), [UN Comtrade](https://comtradeplus.un.org/TradeFlow), [국민연금 사업장 가입자 수(월별)](https://www.data.go.kr), [한국ESG기준원 KCGS 등급 공개](http://www.cgs.or.kr) |

### CUL-02 안전문화·의사소통

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, SAQ |
| 국제기준 | RBA B8, ILO 155 (⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 중 |
| 근거 자산 | K-ESG S-6-5, RBA B8, EcoVadis |

### CUL-03 내부고발·구제 접근성

| 항목 | 내용 |
|---|---|
| 데이터 출처 | OSINT, SAQ |
| 국제기준 | UNGP 29-31, UNCAC 33, RBA D6·E8 (① ⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 상 |
| 근거 자산 | K-ESG S-2-6·G-1-4, 글로벌 14 |

### CUL-04 냉소·억압 정서 신호

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 쿠론버스 정서 엔진(HSCF) |
| 국제기준 | 정서 약신호 정량화 (⑥) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 상 |
| 근거 자산 | 쿠론버스 HSCF, 감정 리듬 |
| 비고 | 차별점 엔진 |

### CUL-05 교육훈련·역량

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 공시(교육·복리후생비), SAQ |
| 국제기준 | ILO, ISO 26000 (⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 하 |
| 근거 자산 | RBA E6, 이크레더블 복지·교육, EcoVadis Career |

### CUL-06 조직문화 진단

| 항목 | 내용 |
|---|---|
| 데이터 출처 | 인증(가족친화 등), SAQ |
| 국제기준 | RBA, ISO 26000 (⑤) |
| 중대성 · 평가 · 중요도 | 영향 · 인권 영향평가 · 중 |
| 근거 자산 | 이크레더블 조직문화(성과공유·가족친화·RBA 가입) |
