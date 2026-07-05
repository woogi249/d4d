# Instruction: 같은 기업의 다른 사업 데이터 저장 규칙

이 문서는 이미 수집 중인 기업의 다른 사업부, 제품군, 프로그램, 지역 사업 데이터를 추가할 때 따르는 저장 규칙이다. 목표는 기존 항공엔진 데이터와 섞이지 않게 하면서도 같은 기업 아래에서 비교, 확장, 재처리가 가능하게 만드는 것이다.

## 1. 기본 원칙

1. 같은 기업이라도 사업이 다르면 `business_unit` 또는 `segment`를 반드시 분리한다.
2. 원문은 항상 `raw/`에 그대로 보존하고, 분석용 값은 `processed/`에 정규화한다.
3. 모든 정제 행은 `source_id`를 가져야 한다.
4. 모든 원문 파일은 SHA-256 해시를 계산해 `processed/evidence_manifest.csv`에 남긴다.
5. 기존 CSV를 덮어쓸 때는 같은 기본키 행만 갱신한다. 다른 사업 데이터를 기존 사업 행에 덧붙여 의미를 섞지 않는다.
6. 추정 관계와 공식 확인 관계를 분리한다. 추정만으로 `confirmed` 상태를 주지 않는다.

## 2. 사업 단위 식별 규칙

다른 사업 데이터를 추가할 때는 먼저 사업 단위를 고정한다.

필수 식별값:

| 필드 | 설명 | 예시 |
|---|---|---|
| `company_id` | 기존 회사 ID | `CMP-0001` |
| `business_unit_id` | 새 사업 단위 ID | `BU-SPACE-0001` |
| `business_unit_name` | 사업명 | `Space Launch Systems` |
| `segment` | 공시나 보고서에 쓰인 부문명 | `Aerospace`, `Defense`, `Space` |
| `scope_note` | 기존 사업과 구분되는 범위 | `항공엔진이 아니라 우주발사체 부품 공급망` |

현재 CSV에 `business_unit_id` 컬럼이 없다면, 새 사업 전용 CSV를 만들거나 기존 테이블에는 `program_id`, `part_id`, `material_id`, `notes`로 우선 분리한다. 이후 스키마 확장 시 `business_units.csv`를 추가한다.

권장 신규 파일:

```text
processed/business_units.csv
```

권장 컬럼:

```text
business_unit_id,company_id,business_unit_name,segment,description,source_id,evidence_text,confidence,verification_status
```

## 3. raw 저장 규칙

원문 파일은 사업별 하위 폴더를 만든다.

```text
raw/
  <business_slug>/
    filings/
    news_ir/
    sustainability/
    partner_profiles/
    oem_reports/
    market_data/
    external_risk/
```

예시:

```text
raw/space/
  filings/
  news_ir/
  partner_profiles/
  market_data/

raw/defense/
  filings/
  news_ir/
  partner_profiles/
  external_risk/
```

파일명 규칙:

```text
<publisher>_<topic>_<published_date>.<ext>
```

예시:

```text
raw/space/news_ir/hanwha_space_launch_mou_20260612.html
raw/defense/oem_reports/hanwha_defense_supplier_report_2025.pdf
```

## 4. source_id 발급 규칙

기존 `SRC-0001` 형식을 유지하되, 같은 기업의 다른 사업 원천도 전역에서 중복되지 않게 발급한다.

규칙:

1. `processed/sources.csv`에서 마지막 `source_id`를 확인한다.
2. 다음 번호를 부여한다.
3. `source_type`, `publisher`, `title`, `source_url`, `local_path`, `sha256`, `access_level`, `reliability`, `notes`를 채운다.
4. `notes`에 어떤 사업 단위 원천인지 명시한다.

예시:

```text
SRC-0020,news,Hanwha Aerospace,Space launch component MOU,2026-06-12,2026-07-04,https://...,raw/space/news_ir/hanwha_space_launch_mou_20260612.html,<sha256>,public,5,Official source for BU-SPACE-0001.
```

## 5. evidence_manifest 저장 규칙

모든 원문은 `processed/evidence_manifest.csv`에 기록한다.

필수 컬럼:

```text
source_id,local_path,sha256,captured_at,capture_method,notes
```

주의:

1. 동적 페이지는 HTML 원문과 수집 시점 텍스트 추출본을 함께 저장한다.
2. PDF, DOCX, CSV도 원문 그대로 저장한다.
3. 파일이 갱신되면 같은 `source_id`를 재사용하지 말고 새 `source_id`를 발급한다. 기존 원문은 과거 증거로 남긴다.

## 6. processed 저장 규칙

사업별로 새 데이터를 넣을 때는 기존 마스터 테이블과 관계 테이블을 우선 재사용한다.

| 데이터 유형 | 저장 위치 | 원칙 |
|---|---|---|
| 회사 | `processed/companies.csv` | 같은 법인이면 기존 `company_id` 재사용 |
| 별칭 | `processed/company_aliases.csv` | 사업명, 영문명, 약칭 추가 |
| 사업 단위 | `processed/business_units.csv` | 새 사업 범위 등록 |
| 프로그램 | `processed/programs.csv` | 사업별 프로그램 분리 |
| 계약 | `processed/contracts.csv` | 계약 단위로 분리 |
| 부품 | `processed/parts.csv` | 항공엔진 부품과 다른 사업 부품을 구분 |
| 소재 | `processed/materials.csv` | 공통 소재는 재사용, 용도만 관계에서 분리 |
| 공정 | `processed/processes.csv` | 사업별 특수공정이면 신규 등록 |
| 관계 | `processed/relationships.csv` | 회사-사업-프로그램-부품-소재 관계를 edge로 저장 |
| 리스크 사건 | `processed/risk_events.csv` | 사건은 사업 단위나 프로그램에 연결 |
| 점수 입력 | `processed/risk_features.csv` | 사업별 중요도와 대체 가능성을 따로 계산 |
| 그래프 | `processed/graph_nodes.csv`, `processed/graph_edges.csv` | 시각화용 노드/엣지 재생성 |

## 7. 같은 회사 데이터가 섞이지 않게 하는 기준

다음 중 하나라도 다르면 별도 행으로 저장한다.

1. 사업 부문이 다르다.
2. 고객/OEM이 다르다.
3. 프로그램이 다르다.
4. 부품이나 소재 용도가 다르다.
5. 계약 기간이나 계약 대상이 다르다.
6. 리스크가 영향을 주는 축이 다르다.
7. 증거 원천이 다른 사건을 가리킨다.

반대로 다음 경우는 기존 행을 갱신한다.

1. 같은 원천의 오탈자 수정.
2. 같은 계약의 금액 단위 변환.
3. 같은 공시 표에서 누락된 필드 보강.
4. 같은 프로그램의 설명 보강.

## 8. 관계 저장 규칙

다른 사업 데이터를 추가할 때 핵심은 `relationships.csv`다.

관계는 최소한 다음 정보를 가져야 한다.

```text
relationship_id,source_company_id,target_company_id,relationship_type,program_id,contract_id,part_id,material_id,process_id,status,start_date,end_date,source_id,evidence_text,confidence,notes
```

권장 `relationship_type`:

| 값 | 의미 |
|---|---|
| `customer` | 고객 관계 |
| `supplier` | 공급 관계 |
| `partner` | 공동개발/협력 |
| `certifier` | 인증/시험 기관 |
| `material_supplier` | 소재 공급 |
| `process_partner` | 공정 협력 |
| `research_partner` | 연구개발 협력 |

권장 `status`:

| 값 | 의미 |
|---|---|
| `current` | 현재 확인된 관계 |
| `planned` | 계획 또는 MOU |
| `prototype` | 개발/시제품 단계 |
| `historical` | 과거 관계 |
| `inferred` | 추정 관계 |
| `needs_review` | 수동 검토 필요 |

## 9. confidence와 verification_status

`confidence`는 1~5 정수로 둔다.

| 값 | 기준 |
|---|---|
| `5` | 공식 공시, 공식 보도자료, 정부/공공 원천이 직접 명시 |
| `4` | 상대방 공식 홈페이지, 인증기관, OEM 공식 문서가 직접 명시 |
| `3` | 복수 보도 또는 간접 공식 증거 |
| `2` | 단일 기사, 협회/시장 자료 |
| `1` | 추정, 관련주 언급, 수동 검토 필요 |

`verification_status` 권장값:

| 값 | 기준 |
|---|---|
| `confirmed` | 공식 근거로 직접 확인 |
| `partial` | 일부만 확인 |
| `estimated` | 추정 기반 |
| `vendor_required` | 업체 제공 자료 필요 |
| `needs_review` | 수동 검토 필요 |

## 10. 날짜 저장 규칙

날짜는 모두 `YYYY-MM-DD`로 저장한다.

구분:

| 필드 | 설명 |
|---|---|
| `published_date` | 원천 문서 발행일 |
| `collected_at` | 데이터를 수집한 날 |
| `event_date` | 사건 발생일 |
| `disclosure_date` | 공시일 |
| `period_end` | 재무/공시 기준일 |
| `start_date` | 계약/관계 시작일 |
| `end_date` | 계약/관계 종료일 |

날짜가 없으면 빈 문자열로 두고, 추정 날짜를 임의로 만들지 않는다.

## 11. 누락값 저장 규칙

누락값은 아래 값 중 하나로 표기한다.

| 값 | 의미 |
|---|---|
| `null` | 공개자료 없음 |
| `pending` | 수집 대상이나 아직 미수집 |
| `vendor_required` | 업체 제공 필요 |
| `not_applicable` | 해당 없음 |
| `restricted` | 접근권한 필요 |

CSV에서는 실제 JSON null 대신 빈 문자열 또는 위 문자열을 사용한다. 어떤 값을 썼는지는 `notes`에 설명한다.

## 12. 실행 절차

다른 사업 데이터를 추가할 때는 아래 순서로 진행한다.

1. 사업 범위를 정한다.
2. `business_unit_id` 또는 대체 식별 방식을 정한다.
3. 원천 URL과 원천 유형을 정리한다.
4. 원문을 `raw/<business_slug>/...`에 저장한다.
5. SHA-256을 계산한다.
6. `processed/sources.csv`에 원천을 등록한다.
7. `processed/evidence_manifest.csv`에 원문 증거를 등록한다.
8. 필요한 마스터 CSV를 갱신한다.
9. `relationships.csv`, `risk_events.csv`, `risk_features.csv`를 갱신한다.
10. `graph_nodes.csv`, `graph_edges.csv`를 재생성한다.
11. `notes/collection_log.md`에 수집 내역을 남긴다.
12. `python3 validate_aircraft_engine_data.py`를 실행해 무결성을 확인한다.

## 13. 파일 추가 전 체크리스트

- [ ] 같은 법인인지, 별도 법인인지 확인했다.
- [ ] 기존 `company_id`를 재사용할지 신규 발급할지 결정했다.
- [ ] 기존 사업 데이터와 섞이지 않도록 `program_id`, `part_id`, `material_id`, `relationship_id`를 분리했다.
- [ ] 모든 정제 행에 `source_id`가 있다.
- [ ] 모든 원문 파일이 `raw/`에 있다.
- [ ] 모든 원문 파일의 SHA-256이 기록됐다.
- [ ] 추정 관계는 `confidence <= 3` 또는 `verification_status=estimated/needs_review`로 표시했다.
- [ ] 공개 원천만으로 확인되지 않는 값은 `vendor_required`로 표시했다.
- [ ] `notes/collection_log.md`에 변경 내용을 남겼다.
- [ ] 검증 스크립트를 통과했다.

## 14. 금지 사항

1. 기존 항공엔진 행에 다른 사업 설명을 덧붙이지 않는다.
2. 원문 없이 정제 CSV만 만들지 않는다.
3. 출처 URL 없이 공개 관측을 점수화하지 않는다.
4. 추정 관계를 `confirmed`로 저장하지 않는다.
5. 같은 파일을 갱신한 것처럼 보이게 기존 `source_id`의 해시만 바꾸지 않는다.
6. 민감정보가 포함된 원문을 일반 `raw/`에 저장하지 않는다. 유출 계정, 스틸러 로그, 개인정보, 내부 로그는 별도 민감정보 저장 규칙을 먼저 만든 뒤 저장한다.

## 15. 예시: 한화에어로스페이스 우주 사업 추가

1. `business_unit_id`: `BU-SPACE-0001`
2. raw 저장:

```text
raw/space/news_ir/hanwha_space_launch_mou_20260612.html
raw/space/partner_profiles/space_supplier_profile_20260613.html
```

3. 원천 등록:

```text
processed/sources.csv
processed/evidence_manifest.csv
```

4. 정제 저장:

```text
processed/business_units.csv
processed/programs.csv
processed/contracts.csv
processed/parts.csv
processed/materials.csv
processed/relationships.csv
processed/risk_events.csv
processed/risk_features.csv
processed/graph_nodes.csv
processed/graph_edges.csv
```

5. 검증:

```bash
cd /Users/hulleee/Desktop/d4d/add1
python3 validate_aircraft_engine_data.py
```

## 16. 한 줄 요약

같은 기업의 다른 사업 데이터는 같은 `company_id` 아래에 두되, 사업 단위·프로그램·관계·증거를 분리해 저장한다. 원문은 `raw/`, 출처와 해시는 `processed/sources.csv`와 `processed/evidence_manifest.csv`, 분석 데이터는 `processed/*.csv`에 둔다.
