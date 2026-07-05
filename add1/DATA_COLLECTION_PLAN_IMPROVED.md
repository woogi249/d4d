# 데이터 수집 계획 개선안 — 항공엔진 공급망 버전

> 기준 문서: `/Users/hulleee/Desktop/d4d/add1/DATA_COLLECTION_PLAN.md`
>
> 목적: 기존 우주/발사체 공급망 수집 계획의 장점을 유지하되, 한화에어로스페이스 항공엔진 사업에 맞게 `협력사-프로그램-계약-부품-소재-공정-리스크` 관계형 데이터셋으로 개선한다.

## 1. 기존 계획의 장점

1. **협력사 마스터 우선 접근이 좋다.**
   - `supplier_id`를 먼저 고정하고 모든 관측값을 붙이는 방식은 이후 점수화, 그래프 분석, 증거 추적에 유리하다.
   - 사명 변경, alias, 사업장 좌표까지 같이 잡는 방향도 공급망 데이터 품질을 높인다.

2. **raw와 normalized 분리가 명확하다.**
   - 원자료를 보존하고, 정규화 산출물을 별도로 두는 구조라 산식이나 지표 정의가 바뀌어도 재처리할 수 있다.
   - `snapshot_path`, `sha256`, `source_url`을 남기는 증거 관리 방식은 방산/항공 데이터처럼 출처 검증이 중요한 분야에 적합하다.

3. **공개 데이터 MVP와 업체 제공 데이터를 분리했다.**
   - 공개자료만으로 먼저 돌아가는 MVP를 만들고, 시험성적서, 수율, 납기, SBOM 같은 민감 데이터는 `업체 제공`으로 분리한 점이 현실적이다.

4. **피드 범위가 넓다.**
   - 재무, 조달, 제재, 안전, 환경, 사이버, 재해를 모두 고려하므로 단순 협력사 리스트가 아니라 조기경보 엔진으로 확장 가능하다.

5. **품질검사 기준이 있다.**
   - `supplier_id` 없는 관측 제거, `source_url` 없는 공개 관측 제외, 추정값만으로 긴급 경보 금지 같은 규칙은 데이터 오판을 줄인다.

## 2. 기존 계획의 한계

1. **항공엔진 도메인에는 관계축이 부족하다.**
   - 우주/발사체는 특정 체계와 공급망을 따라가기 쉽지만, 항공엔진은 `OEM`, `RSP`, `LTA`, `면허생산`, `MRO`, `부품공급`, `소재개발`이 섞인다.
   - 현재 계획의 중심은 `supplier_id`지만, 항공엔진 분석에는 `program_id`, `contract_id`, `part_id`, `material_id`, `process_id`가 같은 수준으로 필요하다.

2. **협력사라는 단어가 너무 좁다.**
   - 항공엔진에서는 P&W, GE, Rolls-Royce가 단순 고객이면서 기술 파트너이자 일부 원재료/부품 매입처로도 나타난다.
   - `supplier`, `customer`, `OEM`, `program_partner`, `material_supplier`, `testing_partner`, `research_partner`를 분리해야 한다.

3. **국내 식별자 중심 설계가 글로벌 협력사에 약하다.**
   - 사업자번호, 법인등록번호는 국내 기업에는 유용하지만 Boeing Distribution Services, PCC, Carlton Forge Works 같은 글로벌 기업에는 맞지 않는다.
   - 글로벌 기업에는 `LEI`, `DUNS`, `CIK`, `UEI`, 공식 도메인, 본사 주소, 국가 코드가 필요하다.

4. **공개 협력사 30개 기준은 항공엔진에는 위험할 수 있다.**
   - 항공엔진 협력사 전체 명단은 보안과 계약상 비공개가 많다.
   - 숫자 목표보다 `공식 확인`, `보도자료 확인`, `간접 추정`, `업체 확인 필요`의 증거 등급을 먼저 세우는 편이 안전하다.

5. **피드가 넓지만 실행 우선순위가 흩어질 수 있다.**
   - 사이버, 재해, ESG까지 동시에 수집하면 MVP가 늦어진다.
   - 항공엔진 MVP는 먼저 `공식자료 기반 관계 그래프`를 만들고, 그 다음 위험 피드를 붙여야 한다.

6. **항공엔진 특화 인증/공정 데이터가 부족하다.**
   - 항공엔진 공급망에서는 NADCAP, AS9100, KOLAS, 특수공정 승인, OEM qualification이 중요하다.
   - 기존 계획에는 품질 항목은 있으나 항공 특수공정 인증과 OEM 승인 상태를 별도 테이블로 다루지 않는다.

7. **계약과 프로그램 수명주기 반영이 약하다.**
   - 항공엔진 부품 공급은 2030년대, RSP는 2040~2060년대까지 이어질 수 있다.
   - 계약 종료일, 납기 상태, 잔여 기간, 프로그램 성장성, 기체 인도량을 같이 봐야 한다.

## 3. 개선 방향

기존 계획의 `협력사 중심 조기경보` 구조는 유지한다. 다만 항공엔진 버전에서는 첫 MVP의 목표를 아래처럼 바꾼다.

```text
기존 목표:
  협력사별 위험 관측값을 모아 6축 점수 산출

개선 목표:
  공개 근거 기반 항공엔진 공급망 그래프를 만들고,
  그래프의 각 노드와 edge에 위험 관측값을 붙여 점수화
```

핵심 산출물은 협력사 리스트가 아니라 아래 그래프다.

```text
Hanwha Aerospace
  -> program: P&W GTF RSP / GE LEAP / GE9X / LM2500 / T-50 / KF-21
  -> contract: 장기공급계약, RSP, 면허생산, MRO, 소재개발 MOU
  -> part: blade, vane, case, disk, module, fuel/hydraulic/actuation
  -> material: Waspaloy, nickel superalloy, titanium, special steel, composite
  -> process: casting, forging, machining, coating, heat treatment, NDT
  -> company: OEM, customer, supplier, institute, certification body
  -> event: 수주, 증설, 품질, 납기, 제재, 원자재, 환율, 사고
```

## 4. 개선 폴더 구조

기존 `data/` 구조를 보존하되, 항공엔진 도메인 레이어를 추가한다.

```text
data/
  00_source_registry/
    source_registry.csv
    collection_log.md

  01_master/
    entities_master.csv
    company_aliases.csv
    sites_master.csv
    programs_master.csv
    contracts_master.csv
    parts_materials_processes.csv
    certifications_master.csv

  02_raw_official/
    hanwha_filings/
    hanwha_ir/
    hanwha_newsroom/
    sustainability_reports/
    dapa_d2b/
    kai_filings/
    oem_reports/

  03_raw_partner_profiles/
    domestic_partners/
    global_oems/
    institutes/

  04_raw_external_risk/
    sanctions_export_control/
    commodity_prices/
    fx/
    aviation_demand/
    quality_events/
    cyber/
    disaster/

  05_normalized/
    observations_normalized.jsonl
    relationship_edges.csv
    risk_events.csv
    supplier_features.csv
    program_features.csv

  06_evidence/
    snapshots/
    evidence_manifest.csv

  07_outputs/
    graph_nodes.csv
    graph_edges.csv
    scoring_input.jsonl
    data_real.json
    data_quality_report.md

  08_review/
    manual_review_queue.csv
    assumptions.md
```

## 5. 핵심 테이블 개선

### 5-1. `entities_master.csv`

협력사뿐 아니라 고객, OEM, 연구기관, 시험기관을 모두 entity로 관리한다.

| 필드 | 설명 |
|---|---|
| `entity_id` | 내부 고정 ID |
| `entity_name_ko` | 국문명 |
| `entity_name_en` | 영문명 |
| `entity_type` | company, government, institute, certification_body |
| `primary_role` | OEM, customer, supplier, material_supplier, process_partner, research_partner, testing_partner |
| `country` | 국가 |
| `business_number` | 국내 사업자번호, 없으면 null |
| `corporate_number` | 국내 법인등록번호, 없으면 null |
| `global_id_type` | LEI, DUNS, CIK, UEI, other |
| `global_id` | 글로벌 식별자 |
| `domain` | 공식 도메인 |
| `publicly_confirmed` | 공개자료로 역할 확인 여부 |
| `evidence_level` | official, company_site, media_multi, media_single, inferred |
| `source_url` | 대표 근거 |
| `evidence_text` | 역할을 뒷받침하는 원문 요약 |

### 5-2. `relationship_edges.csv`

항공엔진 분석의 중심 테이블이다.

| 필드 | 설명 |
|---|---|
| `edge_id` | 관계 ID |
| `source_id` | 출발 노드 |
| `target_id` | 도착 노드 |
| `source_type` | company, program, contract, part, material, process, site |
| `target_type` | company, program, contract, part, material, process, site |
| `relationship_type` | supplies, buys_from, customer_of, program_partner, material_for, process_for, certified_by, located_at |
| `program_id` | 관련 프로그램 |
| `contract_id` | 관련 계약 |
| `part_id` | 관련 부품 |
| `material_id` | 관련 소재 |
| `direction_confidence` | 관계 방향 확신도: high, medium, low |
| `evidence_level` | official, company_site, media_multi, media_single, inferred |
| `source_url` | 근거 |
| `evidence_text` | 근거 문장 요약 |

### 5-3. `programs_master.csv`

| 필드 | 설명 |
|---|---|
| `program_id` | 프로그램 ID |
| `program_name` | P&W GTF, GE LEAP, GE9X, LM2500, T-50, KF-21 등 |
| `engine_family` | 엔진군 |
| `platform` | 적용 항공기/함정/체계 |
| `civil_defense` | civil, defense, dual_use |
| `oem` | 주요 OEM |
| `hanwha_role` | RSP, parts_supplier, license_production, MRO, module_supplier |
| `life_cycle_stage` | development, production, aftermarket, mature |
| `source_url` | 근거 |

### 5-4. `contracts_master.csv`

| 필드 | 설명 |
|---|---|
| `contract_id` | 계약 ID |
| `contract_name` | 계약명 |
| `counterparty_id` | 계약상대 entity_id |
| `program_id` | 관련 프로그램 |
| `contract_type` | RSP, LTA, supply, MRO, license, MOU |
| `part_scope` | 공급 품목 |
| `start_date` | 시작일 |
| `end_date` | 종료일 |
| `value_krw` | 금액, 미공개면 null |
| `delivery_status` | normal, delayed, extended, unknown |
| `payment_terms` | 공개된 경우 |
| `source_url` | 근거 |

### 5-5. `parts_materials_processes.csv`

| 필드 | 설명 |
|---|---|
| `item_id` | 품목/소재/공정 ID |
| `item_type` | part, material, process |
| `item_name` | blade, vane, case, Waspaloy, precision casting 등 |
| `engine_zone` | fan, compressor, combustor, turbine, accessory, system |
| `criticality` | high, medium, low |
| `substitutability` | none, limited, available, unknown |
| `required_certification` | NADCAP, AS9100, KOLAS, OEM approval 등 |
| `related_program_id` | 관련 프로그램 |
| `related_entity_id` | 관련 회사/기관 |
| `source_url` | 근거 |

### 5-6. `risk_events.csv`

| 필드 | 설명 |
|---|---|
| `event_id` | 이벤트 ID |
| `event_date` | 사건 발생일 |
| `published_at` | 공개일 |
| `collected_at` | 수집일 |
| `event_type` | quality, delivery, capacity, sanction, export_control, commodity, fx, safety, cyber, disaster |
| `entity_id` | 관련 entity |
| `program_id` | 관련 프로그램 |
| `part_id` | 관련 부품 |
| `severity` | 1~5 |
| `impact_scope` | company, site, program, material, sector |
| `summary` | 요약 |
| `source_url` | 근거 |
| `confidence` | confirmed, estimated, vendor_provided |

## 6. 수집 우선순위 재설계

| 우선 | 범위 | 목적 | 산출물 |
|---|---|---|---|
| P0 | 출처 레지스트리와 증거 규칙 | 출처 신뢰도와 재현성 확보 | `source_registry.csv`, `evidence_manifest.csv` |
| P1 | 한화 공식자료 | 항공엔진 사업 기준선 확정 | 항공사업 문장, 고객, 매입처, 계약, 투자, MOU 추출 |
| P2 | 공개 확인 entity | 협력사/고객/기관 마스터 구축 | `entities_master.csv`, `company_aliases.csv` |
| P3 | 프로그램·계약·부품 관계 | 공급망 그래프의 뼈대 구축 | `programs_master.csv`, `contracts_master.csv`, `relationship_edges.csv` |
| P4 | 파트너 프로필 보강 | 역할, 인증, 공장, 제품군 확인 | `sites_master.csv`, `certifications_master.csv` |
| P5 | 외부 리스크 피드 | 점수화와 조기경보 연결 | `risk_events.csv`, `observations_normalized.jsonl` |
| P6 | 업체 제공 요청 | 공개 공백 보완 | 업체 요청 목록, 수동 검토 큐 |

## 7. 1차로 반드시 받을 데이터

### 7-1. 한화 공식자료

| 자료 | 받을 내용 |
|---|---|
| 사업보고서/분기보고서 | 항공사업 매출, 내수/수출 비중, 주요 고객, 주요 매입처, 원재료 매입액, 계약, 수주, 설비투자 |
| IR 자료 | 항공엔진 전략, RSP, 수익성, 글로벌 고객, 생산능력 확대 |
| 지속가능경영보고서 | 공급망 관리, 협력사 구매액, 동반성장, ESG/품질/안전 지표 |
| 뉴스룸 | MOU, 국산화, 협력사 공개 언급, 신규 투자, 수주 |

### 7-2. 협력사/관계 후보

초기 seed는 공개자료에 이름이 직접 나온 곳만 넣고, 나머지는 후보로 둔다.

| 구분 | 초기 entity |
|---|---|
| 글로벌 OEM/고객 | P&W, GE, Rolls-Royce, KAI, 방위사업청 |
| 공시상 주요 매입처 | Boeing Distribution Services, PCC, Carlton Forge Works, Schlosser |
| 국내 소재·부품 협력사 | 한국카본, KPCM, 한국로스트왁스, 테스코, 성일터빈, 천지산업, 써머텍코리아, 세아창원특수강 |
| 시험·연구·인증 기관 | 한국산업기술시험원, 한국화학융합시험연구원, 한국기술교육대, 한국재료연구원, 공군 항공자원관리단, 국방과학연구소, 경상국립대 |

### 7-3. 항공엔진 프로그램

| 프로그램 | 확인할 내용 |
|---|---|
| P&W GTF RSP | 한화 역할, RSP 기간, 초기 투자비, 관련 소재/부품 |
| GE LEAP | 부품 범위, 계약 기간, 납품 상태 |
| GE9X | 신규부품 범위, 계약 기간, 납품 상태 |
| LM2500 | 모듈/부품 범위, 방산/해양 연결성 |
| T-50/FA-50 | 엔진 공급 계약, KAI 연결 |
| KF-21 | 엔진부품 제조설비 투자, 국산화/정책 중요도 |
| KUH/KT-1 | 군용 플랫폼 연결, MRO/부품 공급 여부 |

## 8. 항공엔진 특화 점수화 보강

기존 6축 지표는 유지하되, 항공엔진용 feature를 추가한다.

### 8-1. 관계 신뢰도 점수

```text
relationship_confidence =
  5: 공시/한화 공식자료 직접 명시
  4: 상대 회사 공식자료 직접 명시
  3: 정부/공공기관 자료 또는 복수 언론 교차
  2: 단일 언론 또는 간접 공식자료
  1: 추정, 수동 검토 필요
```

### 8-2. 항공엔진 공급망 중요도

```text
criticality_score =
  0.25 * engine_hot_section_relevance
  0.20 * program_revenue_or_contract_value
  0.20 * substitutability_risk
  0.15 * certification_dependency
  0.10 * contract_remaining_years
  0.10 * defense_policy_importance
```

### 8-3. 항공엔진 공급망 리스크

```text
risk_score =
  0.20 * single_source_or_concentration
  0.15 * delivery_or_quality_event
  0.15 * export_control_or_sanction
  0.15 * material_price_or_origin_risk
  0.10 * financial_health
  0.10 * site_disaster_or_capacity
  0.10 * certification_gap
  0.05 * cyber_or_internal_security
```

### 8-4. 공개자료 한계 표기

| 상태 | 의미 |
|---|---|
| `confirmed_public` | 공개자료로 관계와 역할 확인 |
| `confirmed_but_limited_scope` | 관계는 확인되나 품목/범위 일부 비공개 |
| `candidate_public` | 공개자료상 후보이나 직접 관계 미확정 |
| `vendor_required` | 한화 또는 협력사 자료 없이는 확인 불가 |
| `restricted` | 방산/계약 보안상 공개 확인 불가 |

## 9. 실행 일정 개선안

### 1주차: 항공엔진 기준선 확정

- 한화 사업보고서, 분기보고서, IR, 지속가능경영보고서, 뉴스룸을 수집한다.
- `source_registry.csv`와 `evidence_manifest.csv`를 먼저 만든다.
- 공식자료에서 항공엔진 관련 문장만 추출해 `hanwha_aero_engine_evidence.jsonl`로 저장한다.
- 문장을 `customer`, `supplier`, `contract`, `program`, `part`, `material`, `site`, `risk`로 태깅한다.

### 2주차: entity와 관계 그래프 구축

- 공개 확인 entity를 `entities_master.csv`에 등록한다.
- 국내외 회사 alias와 식별자를 보강한다.
- 한화-entity 관계를 `relationship_edges.csv`에 입력한다.
- 고객/OEM/매입처/소재협력사/연구기관/시험기관을 구분한다.

### 3주차: 프로그램·계약·부품 레이어 연결

- P&W GTF, GE LEAP, GE9X, LM2500, T-50, KF-21을 `programs_master.csv`에 등록한다.
- 공개 계약을 `contracts_master.csv`에 넣는다.
- 부품/소재/공정을 `parts_materials_processes.csv`에 연결한다.
- 계약 기간, 잔여 기간, 납품 상태, 품목 범위를 정리한다.

### 4주차: 외부 리스크와 점수화

- 제재/수출통제, 원자재, 환율, 품질/납기 뉴스, 재해, 사이버 공개 피드를 붙인다.
- `risk_events.csv`와 `observations_normalized.jsonl`을 만든다.
- entity별, program별, part/material별 risk score와 criticality score를 산출한다.
- `graph_nodes.csv`, `graph_edges.csv`, `data_quality_report.md`를 생성한다.

## 10. 수집 품질검사 개선

1. `source_url`과 `evidence_text` 없는 관계 edge는 그래프에 넣지 않는다.
2. 고객인지 공급사인지 방향이 불명확한 edge는 `direction_confidence = low`로 둔다.
3. 글로벌 기업은 국내 사업자번호가 없어도 entity 등록을 허용하되, 공식 도메인과 국가를 필수로 둔다.
4. 동일 회사의 계열사와 사업부는 별도 entity로 둘 수 있으나, `parent_entity_id`를 연결한다.
5. 계약 금액이 비공개인 경우 `null`로 두고 임의 추정하지 않는다.
6. 보도자료 MOU는 실제 양산 공급계약과 구분한다.
7. 업체 제공 전까지 수율, 가동률, 불량률, 납기 지연률은 공개 프록시로만 저장한다.
8. `candidate_public`과 `confirmed_public`을 혼합해 점수화하지 않는다. 후보는 별도 시나리오 분석에만 쓴다.
9. RSP, LTA, MRO, 면허생산은 contract_type을 분리한다.
10. 엔진 hot section 관련 품목은 criticality 기본값을 높게 주되, 반드시 근거를 남긴다.

## 11. 업체 제공 요청 목록 보강

| 요청 자료 | 필요한 이유 |
|---|---|
| 협력사별 실제 납품 품목과 tier | 공개자료의 관계 방향 검증 |
| 품목별 납기 이력과 지연 사유 | 연속성 점수 보정 |
| 생산능력, 수율, 병목 공정 | 캐파 리스크 검증 |
| NADCAP/AS9100/KOLAS/OEM approval 증빙 | 품질·인증 리스크 검증 |
| 원소재 원산지와 대체 공급선 | 소재 집중도와 수출통제 리스크 |
| BCP와 대체 생산지 | 단일 공장 의존도 판단 |
| 시험성적서 원본과 해시 | 실재성·위조 리스크 검증 |
| 사이버/OT 자산 목록과 SBOM | 공개 CVE/KEV 매칭 |
| 기술자료 접근·반출 로그 | 산업보안/내부자 리스크 |

## 12. MVP 완료 기준 개선

기존의 "협력사 30개 이상" 기준을 아래로 바꾼다.

| 완료 기준 | 기준값 |
|---|---|
| 공식 확인 entity | 15개 이상 |
| 관계 edge | 30개 이상 |
| 프로그램 | 6개 이상 |
| 계약/투자/MOU | 10건 이상 |
| 부품·소재·공정 item | 25개 이상 |
| 모든 edge의 근거 | `source_url`, `evidence_text`, `evidence_level` 보유 |
| 주요 entity 리스크 피드 | 상위 10개 entity에 대해 3개 이상 피드 매칭 |
| 품질 보고서 | 공개자료 한계, 후보 관계, 업체 제공 필요 항목 포함 |

## 13. 결론

기존 계획은 "방산 협력사 리스크 조기경보"의 기본 구조로는 충분히 강하다. 다만 항공엔진 공급망을 분석하려면 협력사 단일 축만으로 부족하고, 프로그램·계약·부품·소재·공정이 같은 수준의 데이터 객체가 되어야 한다.

따라서 개선안의 핵심은 다음 세 가지다.

1. `supplier_id` 중심에서 `entity + program + contract + part/material/process` 그래프로 확장한다.
2. 공개자료 기반 관계는 증거 등급과 방향 확신도를 반드시 붙인다.
3. 리스크 점수는 협력사별뿐 아니라 프로그램별, 품목별, 소재별로도 산출한다.

이 구조로 가면 한화에어로스페이스 항공엔진 사업의 공개 공급망을 먼저 설명할 수 있고, 이후 한화 내부자료나 협력사 제출자료를 받았을 때 같은 스키마에 그대로 흡수할 수 있다.
