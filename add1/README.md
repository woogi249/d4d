# Argentiel Sentinel — 방산 공급망 리스크 조기경보
## D4D 해커톤 · 트랙 1

침해가 표면화되기 전, 방산 협력사에 남는 약신호를 시간 축에서 상관해 여섯 축으로 진단하고, 업체별 위험 순위와 즉시 조치를 조기경보 네 단계로 산출하는 엔진이다.

## 조달 신뢰 6문

「국가가 이 기업을 믿고 조달을 맡겨도 되는가.」 발주처의 언어로 여섯 기둥을 세워 묻는다.

- **연속성**: 공급이 끊기지 않는가
- **보안성**: 기술이 새지 않는가
- **안정성**: 현장이 무너지지 않는가
- **적격성**: 규제에 걸리지 않는가
- **건전성**: 경영이 흔들리지 않는가
- **실재성**: 서류로 속이지 않는가

질문 여섯, 진단 축 여섯, 규범 모듈 여섯이 한 리듬을 이루고, ESG는 증거 층이다. 데모는 한화에어로스페이스 공급망 구도를 정점으로 하며, 정점 기업은 입증 대상이고 협력사 표본은 전원 가상이다. 같은 질문이 원전과 반도체, 데이터센터 등 일반 조달에도 그대로 성립한다.

## 6축 진단

거버넌스 리스크 리포트의 네 영역 결함 매트릭스에 방산 두 축을 더한다.

- **네 영역**: 책임 구조 · 인권·안전 · 규범 준수 · 자원·전략
- **방산 두 축**: 사이버 보안 · 조직문화 (내부자 위협 징후)

축마다 심각도를 네 단계(정상 · 절차 미비 · 구조 결함 · 직접 침해)로 매기고, 종합에서 조기경보 네 단계(관찰 · 주의 · 경고 · 긴급)를 낸다.

## 지표체계

6축 43지표. 각 지표를 국제 규범 6모듈(UNGP · ILO · OECD · EU CSDDD · RBA · 탈중앙 검증)에 매핑하고, 이중중대성(영향 · 재무)과 영향평가(인권 HRIA · 환경 EIA), 원산지 국가 선정 방법론(지정학 렌즈)으로 판정한다. 여섯 번째 모듈은 탈중앙 검증이다. 국제 크로스워크가 공백으로 남겨 둔 이 자리를, 위성 실재 검증과 Sumsub 법인 검증 결과를 온체인에 고정해 위변조 없이 증명하는 층으로 본 프로젝트가 채운다. 세부는 `INDICATORS.md`.

## 구성

| 파일 | 역할 |
|---|---|
| `INDICATORS.md` | 6축 세부지표 사전 (국제기준 · 이중중대성 · 영향평가 · 43지표 연결표) |
| `indicators.json` | 지표 레지스트리 (엔진 연결용, 피드 주소 포함) |
| `DATA_PIPELINE.md` | 데이터 설계 파이프라인 (피드 9종 전체 주소 · 공통 레코드 · 판정 흐름) |
| `DATA_COLLECTION_PLAN.md` | 데이터 수집·정리 실행 계획 (협력사 마스터 · 공개 피드 · 업체 제공 자료 · 품질검사) |
| `AIRCRAFT_ENGINE_COLLECTION_PLAN.md` | 항공엔진 공급망 데이터셋 개선안 (프로그램 · 계약 · 부품 · 소재 · 공정 · 리스크 관계) |
| `processed/*.csv` | 항공엔진 공급망 seed 데이터셋 (sources, companies, programs, contracts, relationships, risks, graph) |
| `raw/` | 공식 공시·뉴스룸 원문 스냅샷 |
| `notes/data_quality_report.md` | 항공엔진 seed 데이터 품질·한계·수동 검토 목록 |
| `validate_aircraft_engine_data.py` | 항공엔진 CSV 컬럼/참조 무결성 검사 |
| `APPENDIX_INDICATORS.md` | 부록, 지표 카드 43장 (레지스트리에서 자동 생성) |
| `build_appendix.py` | 부록 생성기 |
| `generate.py` | 합성 데이터 + 6축 스코어링 엔진 → `data.json` |
| `data.json` | 산출된 협력사 위험 데이터 |
| `dashboard_mockup.html` | 대시보드 화면설계 (6축 레이더 · 위험 지도) |
| `architecture.html` | 아키텍처 다이어그램 |
| `ARCHITECTURE.md` | 통합 아키텍처 문서 |

## 항공엔진 데이터셋

| 경로 | 역할 |
|---|---|
| `raw/` | 공식 원문, 협력사 프로필, OEM 리포트, 시장/리스크 원자료 저장소 |
| `processed/sources.csv` | 모든 행이 참조하는 원천 증거 레지스트리 |
| `processed/companies.csv` | 고객/OEM, 매입처, 소재·공정 협력사, 시험·연구기관 마스터 |
| `processed/relationships.csv` | 회사-프로그램-계약-부품-소재-공정 관계 edge |
| `processed/programs.csv` | 항공엔진 프로그램 마스터 |
| `processed/contracts.csv` | 계약·MOU·장기공급계약 마스터 |
| `processed/contract_disclosures.csv` | 2025 사업보고서 단일판매·공급계약 실제 공시값 |
| `processed/segment_overview.csv` | 2025 연간 및 2026년 1분기 사업부문 매출 실제값 |
| `processed/sales_by_market.csv` | 항공 등 사업부문별 내수/수출 매출 시계열 |
| `processed/purchase_sources.csv` | 주요 원재료·부품 매입액과 주요 매입처 |
| `processed/order_backlog_summary.csv`, `processed/order_backlog_detail.csv` | 수주총액, 기납품액, 수주잔고 실제값 |
| `processed/parts.csv`, `processed/materials.csv`, `processed/processes.csv` | 병목 분석용 부품·소재·공정 엔터티 |
| `processed/risk_events.csv`, `processed/risk_features.csv` | 리스크 사건과 점수화 입력 |
| `processed/market_observations.csv` | USD/KRW, 니켈 가격 등 외부 시장 관측값 |
| `processed/partner_profile_observations.csv` | 협력사 공식 프로필·역량 관측값 |
| `processed/oem_risk_observations.csv` | OEM 보고서·보도자료 기반 프로그램 리스크 관측값 |
| `processed/graph_nodes.csv`, `processed/graph_edges.csv` | 공급망 그래프 입력 |
| `fill_actual_data.py` | 수집된 KIND/DART HTML 원문에서 실제 표 데이터를 재생성하는 스크립트 |
| `collect_actual_data.py` | OEM·파트너·시장·광물 공식 원천을 수집하고 관측 CSV를 갱신하는 스크립트 |
| `notes/` | 수집 로그, 가정, 미확인 질문, 사용자 seed 기록 |

## 실행

```bash
python3 generate.py          # indicators.json을 읽어 data.json 재생성
# 대시보드는 fetch를 쓰므로 정적 서버로 연다
python3 -m http.server 8765
# 브라우저: http://localhost:8765/dashboard_mockup.html
```

항공엔진 seed 데이터 검증:

```bash
python3 fill_actual_data.py              # 공식 공시 원문에서 actual CSV 재생성
python3 collect_actual_data.py           # 외부 공식/공개 원천 수집 및 관측 CSV 갱신
python3 validate_aircraft_engine_data.py
```

## 차별점

1. **시계열 약신호 상관.** 다른 팀이 유출 데이터를 단발로 매칭할 때, 표면화 이전의 미세 징후를 시간 축에서 엮어 선제 포착한다.
2. **국제 체크리스트가 비워 둔 두 축.** 사이버 보안과 조직문화(내부자 위협 징후)를 OSINT와 정서 신호 정량 분석으로 채운다. 사후 탐지가 아니라 사전 경보다.

## 다음 단계

- 세부 배점 확정과 실데이터 연동 (데이터 피드 12종, 본류는 방산 조달 레일. `DATA_PIPELINE.md`와 `INDICATORS.md`)
- 탈중앙 검증(모듈 6): 위성 실재 검증과 Sumsub KYB 결과를 온체인에 고정해 위변조 없이 증명
- 트랙 B(사업 수용성 사전 감지)로 확장

## 비공개

정량 산식과 계수는 협회 비공개다. 본 저장소는 방법론 구조와 시연 파이프라인만 공개한다.
