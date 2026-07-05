# 데이터 설계 파이프라인 — Argentiel Sentinel

> raw data가 조기경보가 되기까지의 설계 정본. 값과 절단점은 확정 전이며, 여기서는 수집과 표준화, 판정의 구조를 확정한다. 산식(가중·절단점)은 다음 단계다.

## 0. 전체 데이터 지형 한눈에

레일 넷 위에 피드 열하나가 다니고, 접근 등급 넷으로 걸러진다. 데모는 공개(1·2등급)만으로 완주한다.

**레일 넷** · 방산 조달 공공(본류) · 채권 등급 공시 · 신용조회 CB(제휴 옵션) · 공공 프록시(무료)

| 피드 | 기둥 | 핵심 출처 | 접근 |
|---|---|---|---|
| F1 원자재·업스트림 | 연속성 | UN Comtrade, USGS, IEA | 공개 |
| F2 재무·계약 지속성 | 건전성 | OpenDART, 국세청, 채권 등급 3사 | 공개 |
| F3 지정학·수출통제·제재 | 적격성 | CSL, OFAC, BIS Entity List, K-SURE | 공개 |
| F4 생산·납기 역량 | 연속성 | 위성, 채용공고, 설비투자 공시 | 공개·추정 |
| F5 품질·위조부품 | 실재성 | DFARS 요건, 성적서, 리콜 | 공개·업체 제공 |
| F6 시설·재해 복원력 | 연속성 | NASA FIRMS, GDACS, USGS | 공개 |
| F7 사이버·SW 공급망 | 보안성 | CISA KEV, NVD, EPSS, SBOM | 공개 |
| F8 산업보안·내부자 | 보안성 | 유출 기사·소송, 인력 이동, 업체 로그 | 공개·업체 제공 |
| F9 노동·환경 규제 | 안정성 | RBA, EPA, 국민연금, 중대재해 공표 | 공개 |
| F10 방산 조달·적격 레일 | 적격성 | 방사청, D2B, 기품원, 무역안보관리원 | 공개·등록 |
| F11 ESG 평가·지수 | 안정성 | DJSI(S&P CSA), MSCI, Sustainalytics, KCGS | 공개·개별 조회 |
| F12 공공조달·거래 무결 | 적격성 | 조달청 부정당업자, 공정위 내부거래, sminfo, KRX KIND | 공개 |

## 1. 다섯 단계

`수집 → 표준화 → 지표 매핑 → 판정 → 집계·경보` (도식)

1. **수집.** 피드 12종에서 관측을 모은다. 주기는 피드마다 다르다(실시간부터 연간까지). 국내 공공 자동수집(중대재해, 임금체불, 공정위 처분 등)은 공공 원천에서 직접 받고, 신용평가사 자동수집 레일은 제휴 시 접속한다.
2. **표준화.** 모든 관측을 공통 레코드 하나로 바꾼다. 출처가 달라도 엔진은 같은 그릇으로 받는다.
3. **지표 매핑.** 레코드를 지표에 붙인다. `indicators.json`의 feeds가 기준이며, 한 관측이 여러 지표에 갈 수 있다.
4. **판정.** 해석 규약(존재·이력·활성)으로 심각도를 매긴다. 절단점은 산식 단계에서 확정한다.
5. **집계·경보.** 축 점수와 종합 위험, 조기경보 4단계, 조치 권고를 낸다. 검증 이력은 온체인에 고정한다(모듈 6).

## 2. 공통 관측 레코드

```json
{
  "supplier_id": "협력사 식별자",
  "indicator_id": "ACC-05",
  "observed_at": "2026-06-26",
  "source": "OpenDART",
  "source_url": "https://...",
  "value": "유동비율 82%, 매출처 1곳 집중 71%",
  "evidence": "원문 스냅샷과 문서 해시",
  "confidence": "확정 | 추정 | 업체 제공",
  "recency_weight": 0.75
}
```

- confidence: 공표 데이터는 「확정」, 위성·채용공고 유추는 「추정」, 통제 로그와 시험성적서는 「업체 제공」. 판단에 싣는 무게가 다르다.
- recency_weight: 최근성 가중. 현재 MVP의 시간 감쇠 함수를 승계한다.
- evidence의 문서 해시가 온체인 고정(모듈 6)의 대상이다.

## 3. 피드 12종 설계 · 전체 주소

### F1 원자재·업스트림 공급망 · 연속성 · RES-01, RES-02

| 항목 | 내용 |
|---|---|
| 출처 | [UN Comtrade](https://comtradeplus.un.org/TradeFlow) · [USGS Mineral Commodity Summaries](https://pubs.usgs.gov/publication/mcs2026) · [IEA Critical Minerals](https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer) |
| 접근·주기 | 공개 API·데이터 탐색기, 월간(무역)·연간(광물) |
| raw 필드 | HS코드별 수출입 흐름, 광물 생산·매장, 국가별 공급 집중도 |
| 판정 사용 | 특정국 편중과 단일 공급원(SPOF) 식별. Tier 2 이하는 공시·계약 자료로 보강 |

### F2 재무·계약 지속성 · 건전성 · ACC-01, ACC-04, ACC-05

| 항목 | 내용 |
|---|---|
| 출처 | [OpenDART](https://engopendart.fss.or.kr/intro/main.do) · [국세청 사업자 상태조회 API](https://www.data.go.kr/data/15081808/openapi.do) · 채권 등급 공시: [한국기업평가(Fitch 계열)](https://www.korearatings.com) · [한국신용평가(Moody's 계열)](https://www.kisrating.com) · [NICE신용평가](https://www.nicerating.com) |
| 접근·주기 | 공개 API(키 발급), 분기(공시)·수시(사업자 상태·등급 변동) |
| raw 필드 | 재무제표 계정, 감사 의견, 최대주주·임원 변동, 휴폐업 상태, 채권 등급·전망·워치리스트 |
| 판정 사용 | 유동성·부채 추세와 동종 대비, 매출처 집중. 휴폐업은 직접 침해. 등급 하향과 부정적 전망 전환은 후행 확정 신호(약신호의 검증 짝). 채권 등급은 정점·1차 대형만 커버하고 2~4차 중소는 공시·프록시로 |

### F3 지정학·수출통제·제재 · 적격성 · CMP-01, CMP-07, RES-07

| 항목 | 내용 |
|---|---|
| 출처 | [Consolidated Screening List API](https://www.trade.gov/consolidated-screening-list) · [OFAC Sanctions List Service](https://ofac.treasury.gov/sanctions-list-service) · [BIS Entity List (eCFR)](https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-744/appendix-Supplement%20No.%204%20to%20Part%20744) |
| 접근·주기 | 공개 API·CSV, 일일 갱신(제재)·개정 시(Entity List) |
| raw 필드 | 제재·통제 대상 명단(법인, 개인, 주소, 별칭) |
| 판정 사용 | 협력사와 거래선, 소유자를 명단에 대조. 적중은 직접 침해, 유사도 매칭은 경고 신호 |

### F4 생산 캐파·납기·제조 역량 · 연속성 · RES-01

| 항목 | 내용 |
|---|---|
| 출처 | 위성 영상, 채용공고, 설비투자 공시(OpenDART), 사고 기사 |
| 접근·주기 | 수시(위성)·주간(공고 크롤)·수시(공시) |
| raw 필드 | 부지 활동 변화, 채용 직무·수량, 설비투자 규모 |
| 판정 사용 | 수율·가동률은 비공개라 전량 「추정」 신뢰도로 받는다. 급변 추세가 신호 |

### F5 품질·위조부품·구성품 무결성 · 실재성 · CMP-06, CMP-08

| 항목 | 내용 |
|---|---|
| 출처 | [DFARS 252.246-7007](https://www.acquisition.gov/dfars/252.246-7007-contractor-counterfeit-electronic-part-detection-and-avoidance-system.) (위조 전자부품 탐지·회피 요건) · 조달 이력과 시험성적서(업체 제공) · 리콜 공표 |
| 접근·주기 | 규정은 정적, 조달 이력은 업체 제공, 리콜은 수시 |
| raw 필드 | 원제조사·공인대리점 조달 비율, 성적서 원본 대조, 적발 이력 |
| 판정 사용 | 비공인 유통선은 구조 결함, 성적서 위조와 위조부품 적발은 직접 침해 |

### F6 BCP·시설·유틸리티 복원력 · 연속성 · RES-08

| 항목 | 내용 |
|---|---|
| 출처 | [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/api/) · [GDACS](https://gdacs.org/) · [USGS Earthquake API](https://earthquake.usgs.gov/fdsnws/event/1/) |
| 접근·주기 | 공개 API(FIRMS는 키), 준실시간·실시간 |
| raw 필드 | 화재 열점 좌표, 재해 경보, 지진 규모·좌표 |
| 판정 사용 | 협력사 부지 좌표와 반경 교차. 단일 공장이면 가중, 실제 피해는 직접 침해 |

### F7 사이버·OT·SW 공급망 보안 · 보안성 · CYB-01, CYB-02, CYB-03

| 항목 | 내용 |
|---|---|
| 출처 | [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · [NVD CVE API](https://nvd.nist.gov/developers/vulnerabilities) · [FIRST EPSS](https://www.first.org/epss/) · [CISA SBOM](https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom) · 유출 자격증명과 감염 단말(OSINT, 현재 MVP) |
| 접근·주기 | 공개 API, 일일 |
| raw 필드 | 악용 확인 취약점, CVE 심각도, 악용 확률(EPSS), SBOM 구성, 유출 계정·단말 |
| 판정 사용 | 보유 자산과 대조. KEV 적중에 미패치가 겹치면 구조 결함, C2 활성은 직접 침해 |

### F8 산업보안·기술보호·내부자 · 보안성 · CYB-07, CUL-01

| 항목 | 내용 |
|---|---|
| 출처 | 기술 유출 기사·소송(크롤), 채용·퇴직 패턴, 반출 통제·출입 기록(업체 제공) |
| 접근·주기 | 일일(기사)·주간(패턴), 로그는 감사 시점 |
| raw 필드 | 유출 사건·소송 내역, 핵심 인력 이동, 통제 위반 기록 |
| 판정 사용 | OSINT는 「추정」, 로그는 「업체 제공」 신뢰도. 핵심 인력 집단 이동과 유출 소송은 구조 결함, 유출 확인은 직접 침해 |

### F9 노동·안전·환경 규제 · 안정성 · HR-04, CUL-01, CMP-04

| 항목 | 내용 |
|---|---|
| 출처 | [RBA Code of Conduct](https://www.responsiblebusiness.org/code-of-conduct/) · [EPA PFAS TSCA 8(a)(7)](https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/tsca-section-8a7-reporting-and-recordkeeping) · [USGS Mineral Commodity Summaries](https://pubs.usgs.gov/publication/mcs2026) · [IEA Critical Minerals](https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer) · [UN Comtrade](https://comtradeplus.un.org/TradeFlow) · 국내 공공 자동수집(고용노동부 중대재해, 체불 사업주 명단 등) · 국민연금 사업장 가입자 수(data.go.kr) · 한국ESG기준원(KCGS) 등급 공개 |
| 접근·주기 | 규범은 정적, 보고 데이터는 연간, 국내 공공은 수시 |
| raw 필드 | 행동강령 조항, PFAS 보고, 광물 실사 근거, 중대재해·체불 공표 |
| 판정 사용 | 중대재해 공표는 직접 침해. 이직·파업은 운영 중단 리스크로 읽는다 |

### F10 방산 조달·적격 레일 (본류) · 적격성 · CMP-01, CMP-02, CMP-06, ACC-05

| 항목 | 내용 |
|---|---|
| 출처 | [방위사업청](https://www.dapa.go.kr) 방산업체 지정 현황 · [국방전자조달 D2B](https://www.d2b.go.kr) 입찰·계약 · [국방기술품질원](https://www.dtaq.re.kr) 방산업체 경영분석·품질보증 · [무역안보관리원 Yestrade](https://www.yestrade.go.kr) 전략물자 판정 · [나라장터](https://www.g2b.go.kr) 공공 계약 |
| 접근·주기 | 공표 자료·간행물은 공개, 조달 시스템 상세는 등록. 수시(공고)·연간(경영분석) |
| raw 필드 | 방산업체 지정·취소, 입찰과 계약 이력, 부정당 제재, 품질보증 실적, 전략물자 판정 결과 |
| 판정 사용 | 질문의 주어인 조달 당국이 데이터의 주인이다. 지정 취소·부정당 제재는 직접 침해, 품질보증 이력 하락은 구조 결함 |

### F11 ESG 평가·지수 (baseline) · 안정성 · RES-03, RES-06, ACC-04

| 항목 | 내용 |
|---|---|
| 출처 | [DJSI (S&P Global CSA)](https://www.spglobal.com/esg/csa/) · [MSCI ESG Ratings](https://www.msci.com/our-solutions/esg-investing/esg-ratings) · [Sustainalytics](https://www.sustainalytics.com/esg-ratings) · [한국ESG기준원 KCGS](http://www.cgs.or.kr) |
| 접근·주기 | 등급과 지수 편입은 공개, 상세 점수는 개별 무료 조회 또는 상용. 연간 갱신 |
| raw 필드 | 종합 ESG 등급, 지수 편입·편출, 부문별 백분위 |
| 판정 사용 | 제3자 ESG 평가는 표면 점수인 baseline·peer 신호다. 우리 엔진은 이 점수가 움직이기 전의 약신호를 그 아래에서 본다. 등급 하향과 지수 편출은 후행 확정 신호로, 우리 선행 경보의 검증 짝이 된다. 기후 전용(CDP)과 사회적 가치 지수는 제외했다. 인권·강제노동 위험은 지수가 아니라 인권·안전 축이 직접 본다 |

### F12 공공조달·거래 무결 · 적격성 · CMP-09, ACC-07, ACC-05

| 항목 | 내용 |
|---|---|
| 출처 | [조달청 부정당업자 제재(나라장터)](https://www.g2b.go.kr) · [공정거래위 기업집단포털(내부거래)](https://www.egroup.go.kr) · [중소기업현황정보시스템 sminfo](https://sminfo.mss.go.kr) · [기업지배구조보고서 KRX KIND](https://kind.krx.co.kr) |
| 접근·주기 | 전부 공개. 부정당업자·내부거래는 수시, 지배구조보고서는 연간 |
| raw 필드 | 부정당업자 지정·입찰 제한 기간, 특수관계자 거래 비중, 중소기업 확인·재무 요약, 이사회·내부통제 공시 |
| 판정 사용 | 조달 도메인 고유 신호다. 부정당업자 지정은 입찰 배제라 적격성 직접 침해, 내부거래 급증은 자금 유출 정황(구조 결함). 중소기업현황이 2~4차 협력사 커버 공백을 메운다 |

## 4. 접근 등급 검증 — 무엇이 공개이고 무엇이 아닌가

출처 전수를 네 등급으로 검증했다. 설계 원칙은 하나다. **데모는 1·2등급만으로 완주하고, 3등급은 제휴 레일로, 4등급은 인증 절차의 제출물로 받는다.**

| 등급 | 성격 | 출처 |
|---|---|---|
| 1 공개·무인증 | 바로 받는다 | CISA KEV, FIRST EPSS, GDACS, USGS 지진, OFAC, BIS Entity List(eCFR), DFARS 원문, USGS 광물, RBA 행동강령 원문, RMI 적합 제련소 목록, EPA PFAS, CPI, WGI, HRMI, MIPEX, 공정위·고용노동부·환경부·조달청·개인정보보호위 처분 공표, 리콜 공표, **채권 등급 3사 등급·전망 공시**, ESG 지수 편입(DJSI 구성종목)·KCGS 등급, 방산업체 지정 현황·기품원 경영분석(공표), 부정당업자 제재 명단·공정위 내부거래·중소기업현황(sminfo)·기업지배구조보고서, 언론 |
| 2 공개·키 발급 | 무료 등록 뒤 받는다 | OpenDART, 국세청 사업자 상태(data.go.kr), CSL API, UN Comtrade, NASA FIRMS, NVD(키 권장), Sentinel-2 위성(Copernicus 등록) |
| 3 제휴·상용 | 계약이 필요하다 | **R-MIS(이크레더블, 비공개)**, Sumsub KYB, MSCI·Sustainalytics ESG 상세 점수(개별 무료 조회, 대량은 상용), 다크웹·위협 인텔 피드, 고해상 위성, 신용정보원 임금체불, 기업 리뷰 플랫폼(약관 확인), IEA 대량 데이터(라이선스 확인) |
| 4 업체 제공 | 대상 협력사가 낸다 | SAQ 자가평가, 조달 이력과 시험성적서, 반출 통제·출입 로그, 내부 감사 자료 |

### 레일은 복수다 — 이크레더블 밖의 연계 후보

| 레일 | 기관·데이터 | 우리와 닿는 곳 |
|---|---|---|
| 방산 공공 레일 (본류) | 방위사업청 방산업체 지정 현황과 국방전자조달(D2B) 입찰·계약, 국방기술품질원 방산업체 경영분석·품질보증 데이터, 무역안보관리원(옛 전략물자관리원) 전략물자 판정 | 질문의 주어가 곧 조달 당국이다. 적격성(CMP-01)과 품질(CMP-06), 건전성에 직결 |
| 채권 등급 레일 | 한국기업평가(Fitch 계열), 한국신용평가(Moody's 계열), NICE신용평가. 등급·전망·워치리스트는 공개 공시 | 정점·1차 대형 발행사의 건전성 확정 신호. 등급 하향과 부정적 전망 전환이 우리 약신호의 검증 짝 |
| 금융 레일(CB) | 금융위 산하 신용정보원(기업 신용정보 집중), 금융데이터거래소(데이터 상품 구매), 기업신용조회사(한국평가데이터 KoDATA, NICE평가정보, 이크레더블) | 2~4차 중소 협력사 커버의 복수 후보(비공개, 제휴). KoDATA는 공공 출자 배경이라 중소 커버리지가 넓다 |
| 보증 레일 | 신용보증기금, 기술보증기금(중소기업 보증 심사·기술평가 데이터, 제휴) | 중소 협력사 재무·기술 심사의 깊이. 정책 연계 서사와 결이 맞다 |
| 공공 무료 보강 | 국민연금 사업장 가입자 수(월별, data.go.kr), 조달청 나라장터 계약·입찰 API, 한국무역보험공사 국가위험 등급, 한국ESG기준원(KCGS) 상장사 ESG 등급 공개, 관세청 수출입 통계 | 즉시 붙는 1·2등급. 아래 프록시 표에 반영 |

### 3등급의 공개 프록시 — 데모가 제휴 없이 도는 길

3등급마다 1·2등급 대체 경로를 설계한다. 프록시는 1차 신호이고, 제휴가 붙으면 깊이가 더해진다.

| 제휴·상용 | 공개 프록시 (데모 경로) | 제휴가 더하는 것 |
|---|---|---|
| R-MIS | OpenDART 재무제표와 감사 의견, 국세청 휴폐업 상태 | 부실 예측 등급, 동태 일일 갱신, 600 대기업 유통 |
| Sumsub KYB | 등기 변동, OpenDART 지분·임원 공시 | 실소유 구조 검증, 국제 법인 조회 |
| MSCI·DJSI·Sustainalytics | KCGS 등급 공개, DJSI 편입 현황, 지속가능 보고서 | 상세 점수 대량 연동 |
| 위협 인텔 | HIBP 도메인 유출 조회(소유 확인 필요), 공개 유출 샘플 | 다크웹·스틸러 로그 실시간 피드 |
| 고해상 위성 | Sentinel-2(10m)로 시설 유무·활동 1차 확인 | 상세 시설 판독 |
| 신용정보원 체불 | 고용노동부 체불 사업주 명단 공개 | 금융권 연체·체불 동태 |
| 신용평가사 고용 동태 | 국민연금 사업장 가입자 수(월별) 추이로 인원·이직 곡선 산출 | 급여·복지 검증 정밀 데이터 |
| 업체 제공 조달 이력 | 나라장터·국방전자조달 계약 이력(공공 계약분) | 민간 거래분과 성적서 원본 |

공통 레코드의 confidence와 이어진다. 프록시로 받은 관측은 「추정」에 가깝게, 제휴·원본 관측은 「확정」으로 싣는다.

## 5. raw data만으로 판단이 되는가

아직 되지 않는다. 판단은 네 조각으로 완성된다.

1. 관측 정의(무엇을 받나) — 이 문서 3절
2. 공통 레코드(같은 그릇) — 이 문서 2절
3. 해석 방향(무엇이 심각도를 올리나) — `INDICATORS.md` 5절 연결표
4. 절단점과 가중(어디부터 몇 점인가) — 산식 단계, 협회 기준으로 확정

지금 셋이 섰고 넷째만 남았다. 넷째가 서기 전까지 데모는 합성 데이터로 파이프라인을 시연한다.

비공개 경계도 셋 있다. 수율과 가동률은 공개되지 않아 위성·채용공고·공시로 추정하고, 통제 로그는 업체 제공과 감사 데이터로 받으며, R-MIS 동태 등급은 제휴가 필요하다.

---
*데이터 설계 파이프라인 v1.6 · D4D · 레일 4종·피드 12종 전체 주소·전체 지형 마스터·공통 레코드·접근 등급 검증(공개/키 발급/제휴/업체 제공)·공개 프록시 설계·판정 흐름 · 절단점과 산식은 협회 기준으로 차후 확정*
