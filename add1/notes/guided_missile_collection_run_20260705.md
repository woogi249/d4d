# Guided Missile Collection Run 20260705

수집일: 2026-07-05

범위: 한화에어로스페이스 유도무기 관련 공급망 후보 기업, 프로그램, 부품, 계약, 위험 신호의 공개 웹 원천 수집 및 정제 CSV 적재.

## 실행 명령

```bash
python3 collect_guided_missile_data.py
python3 validate_aircraft_engine_data.py
```

## 저장 결과

원문 저장 위치:

```text
raw/guided_missile/
```

정제 저장 위치:

```text
processed/sources.csv
processed/evidence_manifest.csv
processed/companies.csv
processed/programs.csv
processed/parts.csv
processed/materials.csv
processed/processes.csv
processed/contracts.csv
processed/relationships.csv
processed/risk_events.csv
processed/risk_features.csv
processed/partner_profile_observations.csv
processed/graph_nodes.csv
processed/graph_edges.csv
```

## 수집 원천 수

```text
raw/guided_missile 파일: 20개
sources.csv 신규 유도무기 원천: SRC-GM-0001 ~ SRC-GM-0020
```

## 적재 범위

1. 신규/보강 기업: LIG디펜스앤에어로스페이스, BAE Systems, WITU, Kia 및 기존 한화에어로스페이스, 한화시스템, WB Group, Hanwha WB Advanced System, Poongsan, KAI 연계.
2. 프로그램: Deep Strike Capability, Homar-K CGR-080, M-SAM/Cheongung-II, L-SAM, Cheongeom/TAipers.
3. 부품/소재/공정: CGR-080 유도로켓, anti-jam GPS, M-SAM/L-SAM MFR, Cheongung-II 발사대/발사관, L-SAM 요격탄/발사대, Cheongeom 유도/탐색/작동기/INS, 탄두, LAH 플랫폼 통합, TADS/항전 인터페이스, 추진제/탄두 소재/전자부품, 현지화·기술이전·품질 인증 공정.
4. 계약/관계: 폴란드 Homar-K CGR-080 현지 생산, Hanwha-WB JV, BAE anti-jam GPS 통합, Cheongeom 2차 양산, Cheongung-II 이라크 수출 부품 공급, L-SAM 양산 계약.

## 검증 결과

```text
CSV validation passed
```

## 주의 사항

1. 공개 원천에서 직접 공급 계약이 확인되지 않은 관계는 `partial` 또는 `needs_review`로 저장했다.
2. Kia의 Cheongung-II 관련성은 참여 기업 언급 수준이므로 공급 후보로만 저장했고, 확정 공급 관계로 처리하지 않았다.
3. LIG/Poongsan의 Cheongeom 역할은 DAPA 브리핑을 인용한 공개 기사 기반이므로 직접 계약 확인 전까지 낮은 확정도로 유지했다.
4. WITU는 유도무기 직접 부품 공급사가 아니라 폴란드 탄약/추진제 시험·인증 생태계 리스크 관찰 대상으로 저장했다.
5. 민감 군사 세부 제원, 비공개 하도급 정보, 내부 납품자료는 저장하지 않았다.
