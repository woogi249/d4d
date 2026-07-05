# 항공엔진 공급망 데이터 수집·정리 개선안

> 목표: 한화에어로스페이스 항공엔진 사업을 회사-프로그램-부품-계약-소재-공정-리스크 관계 데이터로 정리한다. 최종 산출물은 협력사 목록이 아니라, 각 회사가 어떤 프로그램, 부품, 소재, 계약, 리스크와 연결되는지 추적 가능한 그래프형 데이터셋이다.

## 1. 기존 계획의 장점

1. **최종 산출물 정의가 좋다.** 단순 협력사 리스트가 아니라 관계형 데이터셋을 목표로 둔 점이 맞다.
2. **공식자료 우선순위가 명확하다.** 사업보고서, 분기보고서, 공급계약 공시, 한화 뉴스룸을 1차 소스로 둔 것은 신뢰도 관리에 유리하다.
3. **테이블 분리가 합리적이다.** 회사, 관계, 계약, 프로그램, 부품·소재, 리스크 이벤트를 나눈 구조는 이후 그래프/점수화로 확장하기 좋다.
4. **confidence 기준이 있다.** 공시/공식자료와 언론/추정을 구분하려는 기준이 데이터 품질 관리의 출발점이 된다.
5. **엔진 프로그램 중심 접근이 적절하다.** P&W GTF, GE LEAP, GE9X, LM2500, F404/F414, KF-21 등 프로그램별로 연결하면 사업 의미가 살아난다.
6. **소재·공정 병목을 포함했다.** 항공엔진 공급망은 회사보다 소재, 인증, 공정 병목이 중요하므로 Waspaloy, 니켈계 초내열합금, 단조, 열처리, 코팅, NADCAP까지 보는 방향이 좋다.

## 2. 기존 계획의 약점

1. **키 설계가 약하다.** `company_name` 중심이면 사명 변경, 영문 표기, 계열사, 해외 법인, 동명이인을 안정적으로 처리하기 어렵다.
2. **원천 문서와 추출값이 섞일 위험이 있다.** `source_url`, `evidence_text`만으로는 원문 스냅샷, 해시, 수집일, 문서 버전을 재현하기 어렵다.
3. **계약과 프로그램의 경계가 흐리다.** 하나의 장기공급계약이 여러 프로그램/부품에 걸릴 수 있고, 하나의 프로그램도 여러 계약으로 나뉠 수 있다.
4. **부품과 소재·공정이 한 테이블에만 있으면 병목 분석이 약해진다.** Blade, Waspaloy, 정밀주조, NADCAP는 성격이 다르다. 최소한 `item_type`과 상하위 관계가 필요하다.
5. **리스크 이벤트가 점수 산출과 바로 연결되지 않는다.** 이벤트 유형, 영향 축, 영향 기간, 현재 활성 여부, 관련 부품/공정/계약을 분리해야 한다.
6. **해외 원천자료가 부족하다.** GE, RTX/P&W, Rolls-Royce, Boeing, Airbus의 연차보고서와 공급망/품질 이슈 공시를 별도 원천군으로 잡아야 한다.
7. **실제 공급 여부와 개발 협력 여부가 혼동될 수 있다.** “공동 개발”, “국산화 개발”, “시제품”, “양산 공급”, “현재 납품”은 다른 관계다.
8. **공장/인증 데이터가 빠져 있다.** 항공엔진은 어떤 회사가 무엇을 만든다는 사실뿐 아니라 어느 공장에서 어떤 인증으로 만들 수 있는지가 중요하다.
9. **스코어링 입력 정의가 없다.** 최종 중요도·리스크 점수를 내기 위해서는 criticality, substitutability, sole_source, certification_dependency 같은 feature가 필요하다.

## 3. 개선 방향

핵심 개선은 세 가지다.

1. **엔터티를 분리한다.** 회사, 사업장, 프로그램, 계약, 부품, 소재, 공정, 인증, 리스크 이벤트를 분리하고 관계 테이블로 연결한다.
2. **증거를 독립 테이블로 둔다.** 모든 행은 `source_id`를 참조하고, 원문 스냅샷과 해시를 `sources.csv`에서 관리한다.
3. **직접 확인과 추정을 분리한다.** 개발 협력, 납품, 현재 양산, 과거 참여, 후보 관계를 관계 유형과 confidence로 구분한다.

## 4. 개선 폴더 구조

```text
add1/
  raw/
    hanwha_filings/
    hanwha_news_ir/
    hanwha_sustainability/
    partner_profiles/
    partner_certifications/
    contracts/
    oem_reports/
    market_data/
    external_risk/
  processed/
    sources.csv
    companies.csv
    company_aliases.csv
    sites.csv
    programs.csv
    contracts.csv
    parts.csv
    materials.csv
    processes.csv
    certifications.csv
    relationships.csv
    risk_events.csv
    risk_features.csv
    graph_nodes.csv
    graph_edges.csv
  notes/
    collection_log.md
    assumptions.md
    unresolved_questions.md
```

## 5. 먼저 만들 3개 파일

### 5-1. `sources.csv`

`sources.csv`는 모든 데이터의 증거 레이어다. 다른 테이블은 `source_id`를 참조한다.

| 컬럼 | 설명 |
|---|---|
| `source_id` | 원천 고유 ID |
| `source_type` | filing, news, ir, website, annual_report, government, market_data, interview |
| `publisher` | 발행 주체 |
| `title` | 문서명 |
| `published_date` | 발행일 |
| `collected_at` | 수집일 |
| `source_url` | 원문 URL |
| `local_path` | raw 저장 경로 |
| `sha256` | 원문 파일 해시 |
| `access_level` | public, key_required, paid, vendor_provided |
| `reliability` | 1~5 |
| `notes` | 특이사항 |

### 5-2. `companies.csv`

| 컬럼 | 설명 |
|---|---|
| `company_id` | 내부 회사 ID |
| `company_name` | 국문명 |
| `company_name_en` | 영문명 |
| `type` | anchor, customer_oem, supplier, material_supplier, process_partner, testing_body, research_body, government |
| `country` | 본사 국가 |
| `role_summary` | 한 줄 역할 |
| `public_private` | public, private, government, institution |
| `business_number` | 사업자번호, 확인 가능 시 |
| `corporate_number` | 법인등록번호, 확인 가능 시 |
| `website` | 공식 홈페이지 |
| `source_id` | 근거 원천 |
| `evidence_text` | 짧은 근거 문장 |
| `confidence` | 1~5 |
| `verification_status` | confirmed, partial, inferred, needs_review |

### 5-3. `relationships.csv`

| 컬럼 | 설명 |
|---|---|
| `relationship_id` | 관계 ID |
| `source_company_id` | 출발 회사 |
| `target_company_id` | 대상 회사 |
| `relationship_type` | customer, supplier, material_supplier, process_partner, testing_certification, research_partner, joint_development, investment_or_jv |
| `program_id` | 연결 프로그램, 없으면 null |
| `contract_id` | 연결 계약, 없으면 null |
| `part_id` | 연결 부품, 없으면 null |
| `material_id` | 연결 소재, 없으면 null |
| `process_id` | 연결 공정, 없으면 null |
| `relationship_status` | current, historical, planned, prototype, inferred |
| `start_date` | 확인 가능 시 |
| `end_date` | 확인 가능 시 |
| `source_id` | 근거 원천 |
| `evidence_text` | 짧은 근거 문장 |
| `confidence` | 1~5 |
| `note` | 직접 납품/개발 협력/추정 구분 |

## 6. 나머지 핵심 테이블 개선

### 6-1. `programs.csv`

| 컬럼 | 설명 |
|---|---|
| `program_id` | 프로그램 ID |
| `program_name` | 예: P&W GTF RSP |
| `engine_family` | GTF, LEAP, GE9X, LM2500 등 |
| `customer_company_id` | 고객/OEM |
| `aircraft_or_platform` | A320neo, 737 MAX, KF-21 등 |
| `civil_defense` | civil, defense, dual_use |
| `hanwha_role` | RSP, module supplier, parts supplier, MRO, licensed production 등 |
| `status` | active, completed, development, unknown |
| `source_id` | 근거 |
| `evidence_text` | 근거 문장 |

### 6-2. `contracts.csv`

| 컬럼 | 설명 |
|---|---|
| `contract_id` | 계약 ID |
| `contract_name` | 공시/보도자료 계약명 |
| `counterparty_company_id` | 상대방 |
| `program_id` | 연결 프로그램 |
| `start_date` | 시작일 |
| `end_date` | 종료일 |
| `value_krw` | 원화 금액 |
| `value_original` | 원문 금액 |
| `currency` | 통화 |
| `part_scope` | 부품 범위 |
| `delivery_status` | active, completed, delayed, unknown |
| `source_id` | 근거 |
| `evidence_text` | 근거 문장 |
| `confidence` | 1~5 |

### 6-3. 부품·소재·공정 분리

`parts.csv`

| 컬럼 | 설명 |
|---|---|
| `part_id` | 부품 ID |
| `part_name` | Blade, Vane, Case, Disk 등 |
| `part_category` | rotating, hot_section, structural, fuel, hydraulic, actuation 등 |
| `engine_zone` | fan, compressor, combustor, turbine, accessory 등 |
| `criticality` | high, medium, low |
| `substitutability` | none, limited, available, unknown |
| `source_id` | 근거 |

`materials.csv`

| 컬럼 | 설명 |
|---|---|
| `material_id` | 소재 ID |
| `material_name` | Waspaloy, nickel superalloy, titanium 등 |
| `material_group` | nickel, titanium, special_steel, composite 등 |
| `price_risk` | high, medium, low |
| `export_control_risk` | high, medium, low |
| `source_id` | 근거 |

`processes.csv`

| 컬럼 | 설명 |
|---|---|
| `process_id` | 공정 ID |
| `process_name` | precision casting, forging, heat treatment, coating, machining, NDT |
| `certification_required` | NADCAP, AS9100, KOLAS 등 |
| `bottleneck_risk` | high, medium, low |
| `source_id` | 근거 |

`certifications.csv`

| 컬럼 | 설명 |
|---|---|
| `cert_id` | 인증 ID |
| `company_id` | 회사 |
| `site_id` | 사업장, 확인 가능 시 |
| `certification_name` | AS9100, NADCAP, KOLAS 등 |
| `scope` | 인증 범위 |
| `valid_from` | 시작일 |
| `valid_to` | 만료일 |
| `source_id` | 근거 |
| `confidence` | 1~5 |

## 7. 리스크 이벤트 개선

`risk_events.csv`는 사건 DB이고, `risk_features.csv`는 점수화 입력이다.

### 7-1. `risk_events.csv`

| 컬럼 | 설명 |
|---|---|
| `event_id` | 이벤트 ID |
| `event_date` | 사건일 |
| `published_date` | 보도/공시일 |
| `event_type` | customer_concentration, sole_source, material_price, quality_issue, export_control, fx, certification, geopolitical, capex_delay |
| `company_id` | 관련 회사 |
| `program_id` | 관련 프로그램 |
| `part_id` | 관련 부품 |
| `material_id` | 관련 소재 |
| `process_id` | 관련 공정 |
| `impact_axis` | continuity, security, stability, compliance, solvency, integrity |
| `impact_score` | 1~5 |
| `active_status` | active, resolved, monitoring, historical |
| `summary` | 요약 |
| `source_id` | 근거 |
| `evidence_text` | 근거 문장 |
| `confidence` | 1~5 |

### 7-2. `risk_features.csv`

| 컬럼 | 설명 |
|---|---|
| `company_id` | 회사 |
| `program_id` | 프로그램 |
| `part_id` | 부품 |
| `material_id` | 소재 |
| `criticality_score` | 중요도 1~5 |
| `substitutability_score` | 대체 난이도 1~5 |
| `customer_concentration_score` | 고객 집중도 1~5 |
| `material_volatility_score` | 소재 변동성 1~5 |
| `certification_dependency_score` | 인증 의존도 1~5 |
| `geo_exposure_score` | 지정학 노출 1~5 |
| `evidence_coverage_score` | 근거 충실도 1~5 |
| `overall_priority` | 우선순위 1~5 |

## 8. 수집 순서 개선

### 1주차: 원천과 마스터

- KIND/DART 사업보고서, 분기보고서, 공급계약 공시를 다운로드한다.
- 한화에어로스페이스 뉴스룸, IR, 지속가능경영보고서, 사업부 소개를 저장한다.
- RTX/P&W, GE Aerospace, Rolls-Royce, Boeing, Airbus, KAI의 연차보고서와 관련 보도자료를 저장한다.
- `sources.csv`, `companies.csv`, `company_aliases.csv`를 먼저 만든다.

### 2주차: 프로그램·계약·관계

- P&W GTF RSP, GE LEAP, GE9X, LM2500, F404/F414, T-50/FA-50, KF-21, KUH, KT-1을 `programs.csv`에 등록한다.
- 공시/뉴스룸에 나온 장기공급계약을 `contracts.csv`에 등록한다.
- 한화-고객/OEM, 한화-소재사, 한화-공정파트너, 한화-시험기관 관계를 `relationships.csv`에 입력한다.

### 3주차: 부품·소재·공정·인증

- 부품을 `parts.csv`, 소재를 `materials.csv`, 공정을 `processes.csv`로 분리한다.
- 협력사별 인증(AS9100, NADCAP, KOLAS 등)을 `certifications.csv`에 입력한다.
- 각 관계가 부품/소재/공정 중 무엇에 걸리는지 `relationships.csv`에 다시 연결한다.

### 4주차: 리스크와 그래프

- 니켈, 티타늄, 코발트 가격과 USD/KRW 환율을 `market_data` raw로 저장한다.
- RTX/P&W GTF 품질 이슈, GE/Rolls-Royce 공급망 리스크, Boeing/Airbus 인도량·백로그 신호를 `risk_events.csv`에 등록한다.
- `graph_nodes.csv`, `graph_edges.csv`를 생성한다.
- 협력사별 중요도와 리스크 점수를 `risk_features.csv`로 산출한다.

## 9. confidence 기준 보강

| 점수 | 기준 |
|---|---|
| 5 | 공시, 한화 공식자료, 계약 공시, 정부/공공기관 자료에 직접 명시 |
| 4 | 상대 회사 공식 홈페이지, 인증기관, OEM 공식자료에 직접 명시 |
| 3 | 언론 2개 이상 교차 확인 또는 공식자료 간접 연결 |
| 2 | 단일 언론보도 또는 협회/시장자료 |
| 1 | 추정, 산업 일반론, 현재 납품 여부 미확인 |

`confidence = 1~3`인 행은 `verification_status = needs_review` 또는 `partial`로 둔다.

## 10. 직접값과 추정값 분리 규칙

| 상황 | relationship_status | confidence 처리 |
|---|---|---|
| 현재 양산 납품이 공식 확인 | current | 5 |
| 장기공급계약 공시에 부품 범위 확인 | current | 5 |
| 공동 개발 또는 국산화 개발만 확인 | prototype 또는 planned | 3~5 |
| 과거 참여만 확인 | historical | 3~5 |
| 소재 개발은 확인됐으나 현재 납품 불명 | inferred 또는 planned | 2~3 |
| 언론상 관련주/수혜주 언급뿐 | inferred | 1~2 |

## 11. 최종 산출물

1. `companies.csv`: 회사 마스터
2. `relationships.csv`: 한화-협력사-프로그램-부품-소재-공정 관계
3. `programs.csv`: 엔진 프로그램 마스터
4. `contracts.csv`: 장기공급계약·공시 계약 DB
5. `parts.csv`, `materials.csv`, `processes.csv`, `certifications.csv`: 병목 분석용 엔터티
6. `risk_events.csv`: 사건형 리스크 DB
7. `risk_features.csv`: 점수화 입력
8. `graph_nodes.csv`, `graph_edges.csv`: 공급망 그래프 입력
9. `assumptions.md`, `unresolved_questions.md`: 추정과 미확인 사항

## 12. 즉시 보완할 질문

- 공시상 주요 매입처는 “항공엔진 사업”만의 매입처인가, 전사/방산/항공 전체 매입처인가?
- 국내 협력사는 현재 양산 공급사인가, 개발 협력사인가, 과거 참여사인가?
- P&W GTF RSP와 GTF 소재/부품 공급 관계가 같은 계약 범위인가?
- GE, P&W, Rolls-Royce가 고객이면서 매입처로도 등장하는 이유가 부품 구매, 라이선스, RSP 정산 중 무엇인가?
- 엔진 부품 단위에서 한화가 직접 제조하는 것과 외주/협력사가 담당하는 것을 어디까지 공개자료로 구분할 수 있는가?

---
*v1.0 · 항공엔진 공급망 데이터셋 개선안 · `/Users/hulleee/Desktop/d4d/add1` 기준*
