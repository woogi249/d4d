# Data Handoff: 같은 기업의 다른 사업 데이터 적재 패키지

이 패키지는 같은 기업의 다른 사업 데이터를 새로 수집하는 사람이 기존 데이터 구조와 동일한 방식으로 원문을 보존하고, 정제 CSV를 만들고, 증거 추적성을 유지하도록 하기 위한 인수인계 문서다.

## 1. 패키지 목적

수신자는 이 폴더를 기준으로 다음 작업을 반복할 수 있어야 한다.

1. 외부 공개/공식 데이터를 가져온다.
2. 원문 파일을 `raw/`에 저장한다.
3. 원천 메타데이터와 해시를 기록한다.
4. 정제 데이터를 `processed/*.csv`에 적재한다.
5. 관계와 리스크를 그래프 입력으로 연결한다.
6. 검증 스크립트로 CSV 무결성을 확인한다.

## 2. 반드시 포함해야 하는 파일

### 규정과 설계 문서

| 파일 | 용도 |
|---|---|
| `README.md` | 전체 프로젝트와 실행 방법 요약 |
| `instruction.md` | 같은 기업의 다른 사업 데이터를 저장하는 규칙 |
| `DATA_PIPELINE.md` | raw data가 조기경보 데이터가 되는 전체 파이프라인 |
| `DATA_COLLECTION_PLAN.md` | 수집 원칙, 증거 관리, 품질검사 기준 |
| `DATA_COLLECTION_PLAN_IMPROVED.md` | 개선된 수집 구조와 품질검사 기준 |
| `AIRCRAFT_ENGINE_COLLECTION_PLAN.md` | 현재 항공엔진 데이터셋의 테이블 설계와 관계 모델 |
| `INDICATORS.md` | 6축, 43지표, 국제규범 매핑 |
| `APPENDIX_INDICATORS.md` | 지표별 상세 카드 |
| `DESIGN_NOTE.md` | 개념과 용어 설명 |

### 실행 스크립트

| 파일 | 용도 |
|---|---|
| `collect_actual_data.py` | 외부 공개/공식 원천을 다운로드하고 관측 CSV를 갱신 |
| `fill_actual_data.py` | 수집된 공시 HTML에서 실제 표 데이터를 재생성 |
| `validate_aircraft_engine_data.py` | CSV 컬럼, 참조 무결성, 그래프 참조 검증 |

### 데이터 파일

| 경로 | 용도 |
|---|---|
| `raw/` | 공식 원문, HTML, PDF, DOCX, CSV 스냅샷 |
| `processed/sources.csv` | 모든 원천의 출처 레지스트리 |
| `processed/evidence_manifest.csv` | 원문 파일 경로와 SHA-256 해시 |
| `processed/companies.csv` | 회사 마스터 |
| `processed/company_aliases.csv` | 회사명, 영문명, 약칭 |
| `processed/sites.csv` | 사업장 정보 |
| `processed/programs.csv` | 프로그램 마스터 |
| `processed/contracts.csv` | 계약, MOU, 공급계약 |
| `processed/parts.csv` | 부품 마스터 |
| `processed/materials.csv` | 소재 마스터 |
| `processed/processes.csv` | 공정 마스터 |
| `processed/certifications.csv` | 인증과 시험기관 정보 |
| `processed/relationships.csv` | 회사-프로그램-계약-부품-소재-공정 관계 |
| `processed/risk_events.csv` | 사건형 리스크 DB |
| `processed/risk_features.csv` | 점수화 입력 feature |
| `processed/graph_nodes.csv` | 그래프 노드 |
| `processed/graph_edges.csv` | 그래프 엣지 |
| `processed/*_observations.csv` | 시장, 파트너, OEM 관측값 |
| `data.json` | 대시보드/시각화용 통합 데이터 |
| `indicators.json` | 지표 레지스트리 |

### 운영 기록

| 경로 | 용도 |
|---|---|
| `notes/collection_log.md` | 수집과 정제 변경 이력 |
| `notes/data_quality_report.md` | 품질검사 결과와 한계 |
| `notes/assumptions.md` | 추정과 가정 |
| `notes/unresolved_questions.md` | 수동 확인 필요 항목 |
| `notes/actual_collection_run_*.md` | 수집 실행 결과 |

## 3. 폴더 구조 원칙

```text
add1/
  raw/
    <business_slug>/
      filings/
      news_ir/
      sustainability/
      partner_profiles/
      partner_certifications/
      oem_reports/
      market_data/
      external_risk/
  processed/
    sources.csv
    evidence_manifest.csv
    companies.csv
    relationships.csv
    risk_events.csv
    risk_features.csv
    graph_nodes.csv
    graph_edges.csv
  notes/
    collection_log.md
    data_quality_report.md
```

기존 항공엔진 원천은 `raw/hanwha_filings/`, `raw/oem_reports/`, `raw/market_data/`처럼 저장돼 있다. 새 사업은 `raw/space/`, `raw/defense/`, `raw/naval/`처럼 사업별 하위 폴더를 두는 방식을 권장한다.

## 4. 새 사업 데이터 적재 절차

### 4-1. 사업 범위 고정

먼저 아래 값을 정한다.

```text
company_id
business_unit_id
business_unit_name
business_slug
segment
scope_note
```

예시:

```text
company_id=CMP-0001
business_unit_id=BU-SPACE-0001
business_unit_name=Space Launch Systems
business_slug=space
segment=Space
scope_note=항공엔진이 아닌 우주발사체 부품과 소재 공급망
```

### 4-2. 원천 수집

1. 공식 공시, 공식 보도자료, 정부/공공 원천을 우선한다.
2. 상대방 공식 홈페이지와 인증기관 원천은 2순위로 쓴다.
3. 언론이나 시장 자료는 보조 증거로만 쓴다.
4. 원문 파일은 `raw/<business_slug>/...` 아래에 저장한다.
5. 파일명은 `<publisher>_<topic>_<published_date>.<ext>` 형식으로 둔다.

### 4-3. 원천 등록

새 원문마다 `processed/sources.csv`에 행을 추가한다.

필수 필드:

```text
source_id,source_type,publisher,title,published_date,collected_at,source_url,local_path,sha256,access_level,reliability,notes
```

규칙:

1. `source_id`는 기존 마지막 번호 다음 번호를 쓴다.
2. 같은 원천이라도 파일 내용이 바뀌면 새 `source_id`를 발급한다.
3. `notes`에 사업 단위 ID를 남긴다.

### 4-4. 증거 등록

새 원문마다 `processed/evidence_manifest.csv`에 행을 추가한다.

필수 필드:

```text
source_id,local_path,sha256,captured_at,capture_method,notes
```

규칙:

1. SHA-256은 실제 저장된 원문 bytes 기준으로 계산한다.
2. 동적 웹페이지는 가능하면 HTML 원문과 텍스트 추출본을 모두 보존한다.
3. 정제 CSV만 만들고 원문을 생략하지 않는다.

### 4-5. 정제 CSV 적재

새 사업 데이터는 아래 순서로 적재한다.

1. 이미 존재하는 회사는 `companies.csv`의 기존 `company_id`를 재사용한다.
2. 사업명이 별도로 필요하면 `business_units.csv`를 만든다.
3. 새 프로그램은 `programs.csv`에 추가한다.
4. 새 계약/MOU는 `contracts.csv`에 추가한다.
5. 부품, 소재, 공정은 각각 `parts.csv`, `materials.csv`, `processes.csv`에 분리한다.
6. 실제 연결 관계는 `relationships.csv`에 edge로 저장한다.
7. 사건형 리스크는 `risk_events.csv`에 저장한다.
8. 점수화 입력은 `risk_features.csv`에 저장한다.
9. 시각화가 필요하면 `graph_nodes.csv`, `graph_edges.csv`를 재생성한다.

## 5. 최소 필수 컬럼 규칙

정제 데이터에는 가능한 한 아래 필드를 포함한다.

```text
source_id
evidence_text
confidence
verification_status
notes
```

관계 데이터에는 아래 필드를 포함한다.

```text
relationship_id
source_company_id
target_company_id
relationship_type
program_id
contract_id
part_id
material_id
process_id
status
start_date
end_date
source_id
evidence_text
confidence
notes
```

리스크 이벤트에는 아래 필드를 포함한다.

```text
event_id
event_date
published_date
event_type
company_id
program_id
part_id
material_id
process_id
impact_axis
impact_score
active_status
summary
source_id
evidence_text
confidence
```

## 6. confidence 기준

| 값 | 기준 |
|---|---|
| `5` | 공식 공시, 공식 보도자료, 정부/공공 원천이 직접 명시 |
| `4` | 상대방 공식 홈페이지, 인증기관, OEM 공식 문서가 직접 명시 |
| `3` | 복수 보도 또는 간접 공식 증거 |
| `2` | 단일 기사, 협회/시장 자료 |
| `1` | 추정, 관련주 언급, 수동 검토 필요 |

추정 관계는 `confirmed`로 저장하지 않는다.

## 7. 검증 절차

패키지를 받은 사람은 먼저 현재 데이터가 정상인지 확인한다.

```bash
cd /path/to/add1
python3 validate_aircraft_engine_data.py
```

새 데이터를 적재한 뒤에도 같은 명령을 실행한다.

`business_units.csv`처럼 새 CSV를 추가하고 검증 대상에 포함하려면 `validate_aircraft_engine_data.py`에 필수 컬럼과 참조 규칙을 추가한다.

## 8. 수집 스크립트 확장 방법

`collect_actual_data.py`를 확장할 때는 다음 흐름을 따른다.

1. `SourceSpec`에 새 원천을 추가한다.
2. `local_path`를 `raw/<business_slug>/...` 아래로 지정한다.
3. 다운로드 후 `sources.csv`와 `evidence_manifest.csv`에 자동 등록되도록 한다.
4. 새 원천에서 뽑을 관측값을 별도 `*_observations.csv`로 저장한다.
5. 기존 `upsert_rows()`를 사용해 같은 기본키의 중복 적재를 막는다.

수동 정제가 필요한 PDF나 HTML은 먼저 원문만 저장하고, 정제 행에는 `verification_status=partial` 또는 `needs_review`를 둔다.

## 9. 공유 전 체크리스트

- [ ] `raw/` 원문 파일이 포함돼 있다.
- [ ] `processed/sources.csv`가 포함돼 있다.
- [ ] `processed/evidence_manifest.csv`가 포함돼 있다.
- [ ] `processed/*.csv` 정제 데이터가 포함돼 있다.
- [ ] `collect_actual_data.py`, `fill_actual_data.py`, `validate_aircraft_engine_data.py`가 포함돼 있다.
- [ ] `instruction.md`와 이 `HANDOFF.md`가 포함돼 있다.
- [ ] `notes/collection_log.md`와 `notes/data_quality_report.md`가 포함돼 있다.
- [ ] `__pycache__`, `.DS_Store`, 임시 파일은 제외했다.
- [ ] 민감정보 원문이 포함돼 있지 않은지 확인했다.

## 10. 민감정보 주의

현재 패키지는 공개/공식 원천 기반 데이터셋 공유를 전제로 한다. 유출 계정, 스틸러 로그, 비밀번호, 내부 로그, 개인정보가 포함된 데이터는 이 패키지 규칙만으로 공유하지 않는다.

민감정보를 다루려면 별도 규칙이 필요하다.

1. 원문 저장 금지 또는 별도 암호화 저장.
2. 이메일과 계정 ID 마스킹 또는 해시화.
3. 평문 비밀번호 저장 금지.
4. API 응답 원본 접근권한 제한.
5. CSV export 최소화.
6. 공유 전 비식별화 검증.

## 11. 빠른 시작

```bash
unzip add1_data_ingestion_share.zip
cd add1
python3 validate_aircraft_engine_data.py
python3 collect_actual_data.py
python3 fill_actual_data.py
python3 validate_aircraft_engine_data.py
```

새 사업 데이터를 추가할 때는 `instruction.md`의 규칙을 먼저 읽고, 이 문서의 4장 절차대로 `raw/`, `processed/`, `notes/`를 갱신한다.
