# 데이터 수집·정리 계획 — Argentiel Sentinel

> 목적: 한화에어로스페이스 우주발사체 공급망을 기준으로, 공개 데이터만으로 작동하는 MVP 데이터셋을 먼저 만들고, 이후 업체 제공·제휴 데이터를 붙일 수 있는 표준 수집 체계를 세운다.

## 1. 수집 원칙

1. **협력사 식별이 먼저다.** 모든 피드는 `supplier_id`에 붙는다. 회사명만으로 수집하지 않고 사업자번호, 법인등록번호, 도메인, 주소, 공장 좌표를 함께 확보한다.
2. **공개 데이터로 MVP를 완주한다.** OpenDART, 국세청, 조달청, 공정위, 고용노동부, 제재 목록, NVD, CISA KEV, EPSS, 재해 API를 1차 범위로 둔다.
3. **업체 제공 데이터는 별도 등급으로 둔다.** 시험성적서, SBOM, 출입·DLP 로그, 납기·수율·가동률, 품질보증 원본은 `confidence = 업체 제공`으로 분리한다.
4. **원문 증거를 남긴다.** 모든 관측값은 `source_url`, 수집일, 원문 스냅샷 경로, 문서 해시를 갖는다.
5. **판정하지 않은 원자료를 보존한다.** raw와 normalized를 분리해, 나중에 산식과 절단점이 바뀌어도 재처리할 수 있게 한다.

## 2. 우선순위

| 우선 | 범위 | 목표 | 산출물 |
|---|---|---|---|
| P0 | 협력사 마스터 | 평가 대상 확정 | `suppliers_master.csv`, `supplier_sites.csv`, `supplier_relationships.csv` |
| P1 | 공개 적격·재무·제재 | MVP 위험점수 산출 | `observations_normalized.jsonl` |
| P2 | 안전·환경·사이버 | 6축 중 안정성·보안성 보강 | 공개 피드별 raw 파일, 정규화 레코드 |
| P3 | 시설·생산 프록시 | 연속성 추정 | 공장 좌표, 재해 반경 매칭, 채용·공시 신호 |
| P4 | 품질·실재성 | 위조부품·서류 불일치 탐지 | 업체 제출 목록, 성적서 해시, 원제조사 확인 |
| P5 | 제휴·고도화 | 상용 신용·KYB·위협 인텔 연결 | R-MIS, Sumsub, 고해상 위성, 다크웹 피드 |

## 3. 데이터 디렉터리 제안

```text
data/
  00_source_registry/
    source_registry.csv
  01_master/
    suppliers_master.csv
    supplier_sites.csv
    supplier_relationships.csv
    supplier_aliases.csv
  02_raw/
    opendart/
    procurement/
    sanctions/
    labor_safety/
    cyber/
    disaster/
    osint/
  03_normalized/
    observations_normalized.jsonl
    supplier_features.csv
  04_evidence/
    snapshots/
    evidence_manifest.csv
  05_outputs/
    scoring_input.jsonl
    data_real.json
    data_quality_report.md
```

## 4. 협력사 마스터 수집

### 4-1. `suppliers_master.csv`

| 필드 | 설명 | 예시 |
|---|---|---|
| `supplier_id` | 내부 고정 ID | `SUP-0001` |
| `company_name_ko` | 국문 법인명 | `비츠로넥스텍` |
| `company_name_en` | 영문명 | `Vitzro NexTech` |
| `business_number` | 사업자등록번호 | 업체 확인 필요 |
| `corporate_number` | 법인등록번호 | 등기/DART 확인 |
| `domain` | 공식 도메인 | `example.co.kr` |
| `tier` | 공급망 단계 | `1`, `2`, `3` |
| `main_part` | 담당 부품·공정 | `연소기/가스발생기` |
| `program` | 관련 사업 | `누리호`, `차세대발사체` |
| `publicly_confirmed` | 공개자료로 역할 확인 여부 | `true/false` |
| `source_url` | 역할 근거 URL | 원문 링크 |

### 4-2. `supplier_sites.csv`

| 필드 | 설명 |
|---|---|
| `site_id` | 공장/사업장 ID |
| `supplier_id` | 협력사 ID |
| `site_name` | 공장명 또는 사업장명 |
| `address` | 도로명 주소 |
| `lat`, `lon` | 위경도 |
| `site_type` | 본사, 공장, 연구소, 시험장 |
| `main_process` | 생산·시험 공정 |
| `single_site_dependency` | 단일 공장 의존 여부 |

### 4-3. `supplier_relationships.csv`

| 필드 | 설명 |
|---|---|
| `buyer_id` | 상위 고객사 ID |
| `supplier_id` | 공급사 ID |
| `tier` | 1차/2차/3차 |
| `part` | 공급 품목 |
| `criticality` | 핵심도: high/medium/low |
| `substitution` | 대체 가능성: none/limited/available |
| `evidence_url` | 공개 근거 또는 업체 제출 근거 |

## 5. 공통 관측 레코드

모든 원천 데이터는 아래 형태로 정규화한다.

```json
{
  "supplier_id": "SUP-0001",
  "indicator_id": "ACC-05",
  "observed_at": "2026-07-04",
  "source": "OpenDART",
  "source_url": "https://...",
  "value": {
    "metric": "current_ratio",
    "value": 82.0,
    "unit": "%"
  },
  "evidence": {
    "snapshot_path": "data/04_evidence/snapshots/opendart/SUP-0001_2026Q1.html",
    "sha256": "..."
  },
  "confidence": "확정",
  "recency_weight": 1.0
}
```

`confidence`는 `확정`, `추정`, `업체 제공` 세 값만 쓴다.

## 6. 피드별 수집 계획

| 피드 | 수집 데이터 | 주요 지표 | 접근 | 정리 방식 |
|---|---|---|---|---|
| F1 원자재·업스트림 | HS코드별 수입국, 핵심광물 생산·매장, 원산지 집중도 | RES-01, RES-02, RES-07 | 공개·키 | 원자재-국가-품목 테이블로 정리 |
| F2 재무·계약 지속성 | 재무제표, 감사의견, 최대주주/임원 변동, 휴폐업, 신용등급 | ACC-01~05 | 공개·키 | 연도/분기별 feature 생성 |
| F3 수출통제·제재 | OFAC, BIS, CSL, 전략물자 판정, 국가위험 | CMP-01, CMP-07, RES-07 | 공개 | 법인명·영문명·주소 alias 매칭 |
| F4 생산·납기 역량 | 설비투자 공시, 채용공고, 사고 기사, 위성 활동 변화 | RES-01 | 공개·추정 | 추정 신호로만 저장 |
| F5 품질·위조부품 | 시험성적서, 리콜, 원제조사/공인대리점 비율, 품질보증 이력 | CMP-06, CMP-08 | 업체 제공 중심 | 원본 해시와 검증 결과 분리 |
| F6 시설·재해 | 화재 열점, 재해 경보, 지진, 공장 좌표 반경 | RES-08 | 공개·키 | site_id 기준으로 반경 매칭 |
| F7 사이버 | KEV, CVE, EPSS, SBOM, 유출 계정, 감염 단말 | CYB-01~03 | 공개+업체 | 자산/SBOM 없으면 도메인 OSINT만 |
| F8 산업보안·내부자 | 기술유출 기사, 소송, 핵심인력 이동, 출입/DLP 로그 | CYB-07, CUL-01 | 공개+업체 | 공개 사건과 내부 로그 분리 |
| F9 노동·환경 | 중대재해, 임금체불, 국민연금 가입자 수, 환경처분 | HR-02~04, RES-04~06 | 공개 | 월별/사건별 관측으로 저장 |
| F10 방산 조달 | 방산업체 지정, D2B 입찰·계약, 기품원 품질보증, Yestrade | CMP-01, CMP-06, CMP-09, ACC-05 | 공개·등록 | 계약/제재/품질보증 테이블 분리 |
| F11 ESG 평가 | KCGS 등급, DJSI 편입, ESG 등급 변동 | RES-03, RES-06, ACC-04 | 공개+상용 | 후행 baseline 신호로 저장 |
| F12 공공조달·거래 | 부정당업자, 내부거래, sminfo, KRX KIND | CMP-09, ACC-07, ACC-05 | 공개 | 조달 적격·내부거래 feature 생성 |

## 7. MVP 수집 순서

### 1일차: 협력사 마스터 고정

- 공개자료에서 한화에어로스페이스 발사체 협력사 후보를 추출한다.
- 회사명 alias를 정리한다. 예: `현대중공업`, `HD현대중공업`.
- 담당 품목, tier, 근거 URL을 붙인다.
- 사업자번호와 법인등록번호를 확보 가능한 범위에서 보강한다.

### 2일차: 재무·법인·조달 공개 피드

- OpenDART에서 상장/외감 대상 기업 공시를 수집한다.
- 국세청 사업자 상태로 휴폐업 여부를 확인한다.
- 조달청 부정당업자, 나라장터, D2B 공개 계약·공고 이력을 수집한다.
- 공정위 내부거래와 KRX KIND 지배구조보고서를 가능한 기업에 붙인다.

### 3일차: 제재·수출통제·안전 피드

- OFAC, BIS Entity List, CSL과 회사명/영문명/주소를 대조한다.
- Yestrade 전략물자 판정은 품목 단위로 정리하되, 공개 확인 불가 항목은 `업체 확인 필요`로 둔다.
- 고용노동부 중대재해, 임금체불 공표, 국민연금 사업장 가입자 수를 수집한다.

### 4일차: 사이버·시설·재해 피드

- 공식 도메인 기준으로 공개 유출·보안 사고 기사, 취약 자산 노출 신호를 수집한다.
- NVD, CISA KEV, EPSS는 SBOM 또는 공개 자산이 있는 경우에만 매칭한다.
- 공장 좌표를 기준으로 NASA FIRMS, GDACS, USGS 지진을 반경 매칭한다.

### 5일차: 정규화·품질검사·데모 데이터 생성

- raw 파일을 공통 관측 레코드로 변환한다.
- 중복 회사명, 중복 사건, 오래된 사건의 최근성 가중을 정리한다.
- `observations_normalized.jsonl`을 만들고, `data_real.json` 또는 데모용 `data.json` 갱신 입력으로 사용한다.
- `data_quality_report.md`에 누락률, 출처별 커버리지, 업체 제공 필요 항목을 남긴다.

## 8. 정리 규칙

### 8-1. 회사명 정규화

- 원문 회사명은 보존한다.
- 정규 회사명은 `company_name_ko_normalized`에 저장한다.
- 사명 변경, 계열명, 영문명은 `supplier_aliases.csv`에 둔다.
- 제재 목록 매칭은 정확일치와 유사도 매칭을 분리한다. 유사도 매칭은 `confidence = 추정`이다.

### 8-2. 시간 기준

- 모든 날짜는 `YYYY-MM-DD`.
- 공시는 `period_end`, `disclosed_at`을 분리한다.
- 사건 데이터는 `event_date`, `published_at`, `collected_at`을 분리한다.

### 8-3. 증거 관리

- HTML, PDF, CSV 원본은 `data/04_evidence/snapshots/`에 저장한다.
- 각 파일은 SHA-256 해시를 계산해 `evidence_manifest.csv`에 기록한다.
- 원문이 동적으로 바뀌는 페이지는 수집 시점의 텍스트 추출본도 함께 저장한다.

### 8-4. 누락값 처리

| 상태 | 표기 |
|---|---|
| 공개자료 없음 | `null` |
| 수집 대상이나 아직 미수집 | `pending` |
| 업체 제공 필요 | `vendor_required` |
| 해당 없음 | `not_applicable` |
| 접근권한 필요 | `restricted` |

## 9. 품질검사 체크리스트

- `supplier_id`가 없는 관측 레코드는 버린다.
- `indicator_id`는 [indicators.json](/Users/hulleee/Desktop/d4d/add1/indicators.json:1)의 43개 ID 중 하나여야 한다.
- `source_url` 없는 공개 관측은 데모 점수에 쓰지 않는다.
- 같은 사건이 여러 기사에 반복되면 대표 원문 1개와 보조 원문 여러 개로 묶는다.
- 제재·부정당업자·휴폐업·중대재해는 직접 침해 후보라 수동 검토 플래그를 붙인다.
- `confidence = 추정` 관측만으로 긴급 경보를 내지 않는다. 긴급은 확정 또는 업체 제공 증거가 필요하다.

## 10. 산출물 정의

| 파일 | 내용 |
|---|---|
| `source_registry.csv` | 출처명, URL, 접근등급, 갱신주기, 수집 담당 |
| `suppliers_master.csv` | 협력사 기준정보 |
| `supplier_sites.csv` | 공장·사업장 좌표 |
| `supplier_relationships.csv` | 정점-협력사-품목 관계 |
| `observations_normalized.jsonl` | 지표별 표준 관측 레코드 |
| `supplier_features.csv` | 점수 산출 전 feature 테이블 |
| `evidence_manifest.csv` | 원문 스냅샷과 해시 |
| `data_quality_report.md` | 커버리지, 누락률, 수동 검토 목록 |
| `data_real.json` | 실제 수집 데이터 기반 대시보드 입력 |

## 11. 업체 제공 요청 목록

공개 데이터로 채울 수 없는 항목은 협력사 실사 또는 한화 내부 조달 자료로 요청한다.

| 요청 자료 | 연결 지표 |
|---|---|
| 품목별 납품 계약·납기 이력 | RES-01, ACC-05 |
| 생산능력, 수율, 가동률, 병목 공정 | RES-01 |
| 대체 생산지와 BCP 문서 | RES-08 |
| 시험성적서 원본, 품질보증 이력 | CMP-06, CMP-08 |
| 원제조사/공인대리점 조달 증빙 | CMP-08 |
| SBOM, 주요 SW/OT 자산 목록 | CYB-02, CYB-03 |
| ISMS-P/ISO 27001/망분리 증빙 | CYB-03 |
| 출입·반출·DLP 통제 로그 | CYB-07 |
| SAQ, 내부고발·구제 절차, 교육훈련 이력 | ACC-06, CUL-03, CUL-05 |
| 분쟁광물·원산지 실사 문서 | CMP-04, RES-02 |

## 12. MVP 완료 기준

- 공개 확인 협력사 30개 이상 또는 후보 협력사 전부를 `suppliers_master.csv`에 등록한다.
- 각 협력사에 최소 1개 이상 근거 URL을 붙인다.
- 주요 협력사 10개 이상에 대해 재무/법인/제재/안전/조달 중 3개 이상 피드를 매칭한다.
- 모든 관측 레코드는 `supplier_id`, `indicator_id`, `observed_at`, `source`, `source_url`, `confidence`를 가진다.
- `data_quality_report.md`에 공개자료 한계와 업체 제공 필요 목록을 남긴다.

## 13. 운영 리듬

| 주기 | 작업 |
|---|---|
| 매일 | 제재, CISA KEV, EPSS, 뉴스/소송, 재해 API |
| 매주 | 채용공고, 국민연금 가입자 수 가능분, 조달 공고 |
| 매월 | 원자재 무역, 부정당업자, 안전·환경 처분 |
| 분기 | OpenDART 재무, 감사의견, 등급 변동 |
| 연간 | ESG 등급, 지속가능보고서, 공급망 SAQ 갱신 |

---
*v1.0 · `/Users/hulleee/Desktop/d4d/add1` 기준 · DATA_PIPELINE.md와 INDICATORS.md를 실행 작업표로 변환*
