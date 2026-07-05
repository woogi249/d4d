# Handoff: Hanwha Aerospace Supply-Chain Early Warning Work

작성일: 2026-07-05

이 문서는 현재 워크스페이스에서 진행한 한화에어로스페이스 조달/공급망 조기경보 데이터, UI, 발표 메시지, 보안 API 검토 작업을 다음 작업자가 이어받기 위한 인수인계 문서다.

## 1. 현재 목표

서비스 요약:

```text
방산 조달 리스크가 사고로 드러나기 전에 협력사 계정 유출, C2/통신, 재무 흔들림, 수출통제, 원자재 의존, 조직문화 이상 신호를 한곳에 모아 약신호를 조기 탐지한다.
```

사용자 친화적 6축:

```text
사이버 보안
자원 전략
책임구조
인권안전
규범준수
조직문화
```

보안 축의 외부 API 검토 결과:

- StealthMole `cl`: 협력사 도메인/이메일/ID/패스워드 기반 credential leak 확인에 사용 가능.
- StealthMole `cb`: `ID:Password` 조합 유출 확인에 사용 가능.
- StealthMole `cds`: stealer 감염 기기 기반 유출 데이터, 로그인 사이트, 계정, 비밀번호, 감염 IP, 국가, 컴퓨터명 확인에 사용 가능.
- StealthMole `tt`: Telegram 기반 위협 언급, 채널, 메시지, 첨부파일 탐색에 사용 가능.
- StealthMole `cdf`: 유출 파일/문서 분석, 메타데이터, IP/GPS, 압축파일 내부 분석에 사용 가능.
- StealthMole `rm`, `lm`, `gm`: 랜섬웨어, 기업 유출, 정부기관 위협 모니터링에 사용 가능.
- 해커톤 범위에서 `dt`와 `ub`는 제공되지 않는 것으로 정리했다.

주의: API 문서를 기반으로 대체 가능성을 검토했지만, 실제 API 키 기반 호출/운영 연동 코드는 아직 작성하지 않았다.

## 2. 주요 산출물

### 데이터 패키지

최신 공유 zip:

```text
/Users/hulleee/Desktop/d4d/add1_data_ingestion_share_with_ground_fire_guided_missile.zip
```

패키지 원본 폴더:

```text
/Users/hulleee/Desktop/d4d/add1/
```

핵심 파일:

```text
/Users/hulleee/Desktop/d4d/add1/instruction.md
/Users/hulleee/Desktop/d4d/add1/HANDOFF.md
/Users/hulleee/Desktop/d4d/add1/session_handoff.md
/Users/hulleee/Desktop/d4d/add1/collect_actual_data.py
/Users/hulleee/Desktop/d4d/add1/collect_ground_fire_data.py
/Users/hulleee/Desktop/d4d/add1/collect_guided_missile_data.py
/Users/hulleee/Desktop/d4d/add1/validate_aircraft_engine_data.py
```

데이터 저장 규칙:

- 원천 파일은 `raw/<business_slug>/...`에 저장한다.
- 모든 원천은 `processed/sources.csv`에 등록한다.
- 원천 파일 해시는 `processed/evidence_manifest.csv`에 SHA-256으로 기록한다.
- 정제 데이터는 `processed/*.csv`에 저장한다.
- 회사/프로그램/계약/부품/소재/공정/관계/리스크/그래프를 분리한다.
- 공개 원천에서 직접 확인되지 않은 관계는 `partial` 또는 `needs_review`로 저장한다.
- 민감한 군사 세부 제원, 비공개 하도급 자료, 내부 납품자료는 저장하지 않는다.

### UI 산출물

관계 매퍼:

```text
/Users/hulleee/Desktop/d4d/relationship_mapper.html
/Users/hulleee/Desktop/d4d/relationship_mapper_bundle.zip
```

기능:

- 왼쪽에서 `기업명` 또는 `원자재명` 기준으로 목록 선택.
- 노드를 마우스로 드래그할 수 있음.
- 기존 데이터 기반 연결선을 자동 표시.
- 배치창 확대/축소 기능 포함.

이전 흐름도/대시보드 관련 파일:

```text
/Users/hulleee/Desktop/d4d/flow_chart.html
/Users/hulleee/Desktop/d4d/dashboard_mockup.html
/Users/hulleee/Desktop/d4d/architecture.html
/Users/hulleee/Desktop/d4d/hanwha_aerospace_flow_chart_html.zip
```

게임/엔진 zip:

```text
/Users/hulleee/Desktop/d4d/hanwhaaero_space_shooter.zip
/Users/hulleee/Desktop/d4d/hanwhaaero_engine.zip
```

## 3. 데이터 수집 현황

검증 기준 최신 결과:

```text
CSV validation passed
sources.csv: 59 rows
companies.csv: 47 rows
programs.csv: 22 rows
parts.csv: 51 rows
materials.csv: 15 rows
processes.csv: 21 rows
contracts.csv: 30 rows
relationships.csv: 75 rows
risk_events.csv: 29 rows
risk_features.csv: 28 rows
graph_nodes.csv: 215 rows
graph_edges.csv: 370 rows
```

검증 명령:

```bash
cd /Users/hulleee/Desktop/d4d/add1
python3 validate_aircraft_engine_data.py
```

### 항공엔진/기존 데이터

초기 `add1`에는 항공엔진 중심의 공시, OEM, 시장, 협력사 관측 데이터가 들어 있었다. 관련 규정과 설계 문서는 다음 파일에 있다.

```text
/Users/hulleee/Desktop/d4d/add1/DATA_PIPELINE.md
/Users/hulleee/Desktop/d4d/add1/DATA_COLLECTION_PLAN.md
/Users/hulleee/Desktop/d4d/add1/DATA_COLLECTION_PLAN_IMPROVED.md
/Users/hulleee/Desktop/d4d/add1/AIRCRAFT_ENGINE_COLLECTION_PLAN.md
```

### 지상화력체계 데이터

수집 스크립트:

```bash
cd /Users/hulleee/Desktop/d4d/add1
python3 collect_ground_fire_data.py
```

원천 위치:

```text
/Users/hulleee/Desktop/d4d/add1/raw/ground_fire/
```

실행 로그:

```text
/Users/hulleee/Desktop/d4d/add1/notes/ground_fire_collection_run_20260705.md
```

수집 범위:

- 공개 원천 20개.
- K9, K10, K239 천무, Homar-K, K55A1/K56, K105A1, 120mm 자주박격포.
- 한화시스템, 현대위아, STX엔진, SNT다이내믹스, 엠앤씨솔루션, 포스코, 삼양컴텍, 풍산, HD현대인프라코어/HD현대엔진, 앨리슨, KDI, WB Group, HSW, Jelcz 등.

주의:

- HD현대인프라코어의 K239 직접 공급 관계는 공식 1차 원천으로 확정하지 못해 후보/리스크로 저장했다.
- 풍산/KDI 탄약 계열은 공개 제품 역량과 산업 DB 기반이므로 직접 납품 계약 확인 전까지 확정 관계로 보지 않는다.

### 유도무기 데이터

수집 스크립트:

```bash
cd /Users/hulleee/Desktop/d4d/add1
python3 collect_guided_missile_data.py
```

원천 위치:

```text
/Users/hulleee/Desktop/d4d/add1/raw/guided_missile/
```

조사 노트와 실행 로그:

```text
/Users/hulleee/Desktop/d4d/add1/notes/guided_missile_supply_chain_web_sources.md
/Users/hulleee/Desktop/d4d/add1/notes/guided_missile_collection_run_20260705.md
```

수집 범위:

- 공개 원천 20개.
- Deep Strike Capability, Homar-K CGR-080, M-SAM/Cheongung-II, L-SAM, Cheongeom/TAipers.
- LIG디펜스앤에어로스페이스, BAE Systems, WITU, Kia 및 기존 한화에어로스페이스, 한화시스템, WB Group, Hanwha WB Advanced System, Poongsan, KAI 연계.
- CGR-080, anti-jam GPS, M-SAM/L-SAM MFR, Cheongung-II 발사대/발사관, L-SAM 요격탄/발사대, Cheongeom 유도/탐색/작동기/INS, 탄두, LAH 플랫폼 통합, TADS/항전 인터페이스.

주의:

- Kia의 Cheongung-II 관련성은 참여 기업 언급 수준이므로 `needs_review`/`partial`로 저장했다.
- LIG/Poongsan의 Cheongeom 역할은 DAPA 브리핑을 인용한 공개 기사 기반이므로 직접 계약 확인 전까지 낮은 확정도로 유지한다.
- WITU는 직접 부품 공급사가 아니라 폴란드 탄약/추진제 시험·인증 생태계 리스크 관찰 대상으로 저장했다.

## 4. 패키지 재생성 방법

최신 데이터와 문서를 다시 zip에 반영하려면:

```bash
cd /Users/hulleee/Desktop/d4d
zip -r -q add1_data_ingestion_share_with_ground_fire_guided_missile.zip add1 -x '*/.DS_Store' '*/__pycache__/*'
zip -q add1_data_ingestion_share_with_ground_fire_guided_missile.zip handoff.md
```

zip에 포함되는 주요 항목:

```text
add1/instruction.md
add1/HANDOFF.md
add1/session_handoff.md
handoff.md
add1/collect_ground_fire_data.py
add1/collect_guided_missile_data.py
add1/processed/*.csv
add1/raw/ground_fire/
add1/raw/guided_missile/
add1/notes/*collection_run_20260705.md
add1/notes/*supply_chain_web_sources.md
```

## 5. Git 상태

마지막 확인 기준 다음 항목들이 untracked 상태다.

```text
add1.zip
add1/
add1_data_ingestion_share.zip
add1_data_ingestion_share_with_ground_fire.zip
add1_data_ingestion_share_with_ground_fire_guided_missile.zip
hanwhaaero_engine.zip
hanwhaaero_space_shooter.zip
relationship_mapper.html
relationship_mapper_bundle.zip
```

즉, 최신 `add1` 데이터와 zip을 공유/배포하려면 commit 또는 별도 파일 전달 상태를 반드시 확인해야 한다.

## 6. 다음 작업 추천

1. StealthMole API 키를 받은 뒤 `cl`, `cb`, `cds` 조회를 별도 수집 스크립트로 구현한다.
2. 보안 API 결과는 원문 응답을 `raw/security/stealthmole/`에 저장하고, 정제 결과를 별도 `processed/security_observations.csv` 또는 기존 `risk_events.csv`에 연결한다.
3. 지상화력/유도무기 관계 중 `needs_review` 항목은 1차 원천이나 계약 공시를 추가 조사한다.
4. `relationship_mapper.html`이 실제 CSV를 직접 읽도록 바꾸려면 로컬 파일 제약 때문에 작은 dev server 또는 JSON export 방식을 쓰는 것이 좋다.
5. 대외 발표 자료에서는 확정/추정/후보 관계를 분리해 말한다.
