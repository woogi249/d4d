# Ground Fire Collection Run 20260705

수집일: 2026-07-05

범위: 한화에어로스페이스 지상화력체계 공급망 후보 기업과 프로그램의 공개 웹 원천 수집 및 정제 CSV 적재.

## 실행 명령

```bash
env COLLECTED_AT=2026-07-05 python3 add1/collect_ground_fire_data.py
python3 validate_aircraft_engine_data.py
```

## 저장 결과

원문 저장 위치:

```text
raw/ground_fire/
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
raw/ground_fire 파일: 20개
sources.csv 신규 지상화력 원천: SRC-GF-0001 ~ SRC-GF-0020
```

## 적재 범위

1. 기업: 한화시스템, 현대위아, STX엔진, SNT다이내믹스, 엠앤씨솔루션, 포스코, 삼양컴텍, 풍산, HD현대인프라코어/HD현대엔진, 앨리슨 트랜스미션, 코리아디펜스인더스트리, WB그룹, Hanwha WB Advanced Systems, Huta Stalowa Wola, Jelcz, 에스토니아 국방투자센터, 폴란드 국방부, 노르웨이 국방물자청.
2. 프로그램: K9, K10, K239 천무, Homar-K, K55A1/K56, K105A1, 120mm 자주박격포.
3. 부품/소재/공정: K9 무장, MT881 엔진, 자동변속기, 포/포탑 구동장치, 현수장치, 방탄강, 천무 부가장갑, CGR-080, CTM-290, Homar-K 섀시, 사격통제 전자체계, 155mm 포탄, 장갑강/복합장갑/탄약 금속 입력재, 장갑강 생산, 발사대 통합, 탄약 제조, 사격통제 통합.
4. 계약/관계: 에스토니아 천무 추가 발사대, 폴란드 Homar-K CGR-080 현지 생산, HSW-Hanwha 협력, 노르웨이 천무 계약, 주요 협력사 후보 관계.

## 검증 결과

```text
CSV validation passed
```

## 주의 사항

1. 공개 원천에서 적용 모델만 확인되는 관계는 `partial` 또는 `needs_review`로 저장했다.
2. HD현대인프라코어의 K239 직접 공급 관계는 공식 1차 원천으로 확정하지 못해 공급 후보와 리스크 이벤트만 낮은 확정도로 기록했다.
3. 풍산/KDI 탄약 계열은 공개 제품 역량과 산업 DB 기반이므로 직접 납품 계약 확인 전까지 확정 공급 관계로 보지 않는다.
4. 민감 군사 세부 제원, 비공개 납품자료, 내부 하도급 정보는 저장하지 않았다.
