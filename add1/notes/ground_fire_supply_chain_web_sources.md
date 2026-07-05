# Ground Fire Supply Chain Web Sources

수집일: 2026-07-05

범위: 한화에어로스페이스 지상화력체계 공급망 후보 기업의 공개 웹 원천 조사.

사업 단위 권장값:

```text
business_unit_id=BU-GROUND-FIRE-0001
business_unit_name=Land Firepower Systems
business_slug=ground_fire
segment=LAND / 화력체계
scope_note=K9, K10, K77, K105A1, K55A1/K56, 120mm 자주박격포, K239 천무 및 Homar-K 관련 공개 공급망
```

## 1. 저장 기준

`add1/instruction.md` 기준을 그대로 따른다.

1. 원문은 `raw/ground_fire/...`에 저장한다.
2. 원천은 `processed/sources.csv`에 등록한다.
3. 원문 해시는 `processed/evidence_manifest.csv`에 등록한다.
4. 관계는 `processed/relationships.csv`에 넣는다.
5. 부품, 소재, 공정은 각각 `parts.csv`, `materials.csv`, `processes.csv`에 분리한다.
6. 공개 원천만으로 확인되지 않는 관계는 `verification_status=partial` 또는 `needs_review`로 둔다.
7. 군사 민감정보, 내부 납품자료, 비공개 계약정보는 저장하지 않는다.

권장 raw 구조:

```text
raw/ground_fire/
  hanwha_official/
  partner_profiles/
  partner_product_pages/
  filings/
  procurement/
  export_programs/
  media_secondary/
```

## 2. 우선 수집할 공통 웹 데이터

| 데이터 | 수집 원천 | 확인 목적 | 저장 대상 |
|---|---|---|---|
| 제품 포트폴리오 | 한화에어로스페이스 LAND 제품 페이지 | 지상화력 사업 범위 고정 | `business_units.csv`, `programs.csv` |
| 제품-부품 적용 모델 | 협력사 공식 제품 페이지 | K9, K10, 천무에 실제 적용되는 품목 확인 | `parts.csv`, `relationships.csv` |
| 계약/수출/현지화 | 한화 뉴스룸, 해외 국방부, 현지 파트너 뉴스룸 | 고객, 수량, 납기, 현지 생산 협력 확인 | `contracts.csv`, `risk_events.csv` |
| 공시/사업보고서 | OpenDART, KIND, SEC EDGAR | 매출 부문, 주요 사업, 생산기지, 리스크 확인 | `sources.csv`, `risk_features.csv` |
| 국방 조달 계약 | 방위사업청 D2B/data.go.kr 계약 API | 국내 계약, 납품, 입찰/계약 상태 확인 | `contracts.csv`, `risk_events.csv` |
| 방산 제품 DB | Defense-Korea, KDIA 제품 DB | 공개 방산 제품 설명과 기업 연결 보강 | `parts.csv`, `relationships.csv` |
| 인증/품질 | 기업 인증 페이지, DQMS/KOLAS/ISO 공개자료 | 품질/방산 인증 여부 확인 | `certifications.csv` |

## 3. 기업별 수집 후보

| 기업 | 확인할 공급망 역할 | 1차 웹 원천 | 수집 필드 | 권장 confidence |
|---|---|---|---|---|
| Hanwha Aerospace | 지상화력 체계종합, K9/K10/천무/K77 등 제품 범위 | `https://m.hanwhaaerospace.com/kor/whatwedo/product/land.do` | 제품명, 카테고리, 사업부문, evidence_text | 5 |
| Hanwha Aerospace | 천무 수출/고객/수량/탄종 | `https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-to-supply-three-additional-chunmoo-multiple-rocket-launchers-to-estonia.do` | 고객국, 계약일, 수량, 탄종, 납기 | 5 |
| Hanwha Aerospace / WB Advanced System | Homar-K CGR-080 현지 생산 | `https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-signs-contract-to-produce-chunmoo-missile-in-poland.do` | JV, 계약금액, 탄종, 생산국, 납기 | 5 |
| Hanwha Systems | 지상 통합전장시스템, 자동 사격통제, 전자체계 | `https://www.hanwhasystems.com/kr/business/defense/land.do` | 제품군, 역할, 적용 체계 표현 | 4 |
| Hyundai WIA | K9/K55A1 자주포 무장, 포신/주퇴복좌 계열 | `https://en.hyundai-wia.com/business/defense_ground_01.asp` | 적용 모델, 구경, 포신 길이, 사거리, 발사속도 | 4 |
| STX Engine | K9/K10 엔진, MT881 | `https://m.stxengine.co.kr/mkor/html/biz/military/army_03.aspx` | 엔진 모델, 출력, 중량, 적용 장비 | 4 |
| SNT Dynamics / SNT Heavy Industries | K9 자동변속기, K6 중기관총, 120mm 자주박격포 | `https://www.sntmotiv.com/kor/prcenter/news.html?bbsData=bm89MTg5NQ%3D%3D%7C%7C&code=share_notice&mode=view&p=&page=8&search=&searchstring=` | 품목, 적용 체계, 생산량, 국산화 설명 | 4 |
| SNT Dynamics | 방산 파워트레인/화기 사업 범위 | `https://www.hisntd.com/eng/main/main.html` | 방산 사업 영역, 제품군, 본사/사업장 | 4 |
| MNC Solution | K9 포/포탑 구동장치, 유압 구동장치, 현수장치 | `https://www.mncsolution.com/kr/products/defense/turret` | 적용 체계, 부품명, 기능, 제품 설명 | 4 |
| POSCO | K9 방탄강, 차체/데크 소재 | `https://newsroom.posco.com/kr/%ED%8F%AC%EC%8A%A4%EC%BD%94%EC%97%90%EB%8F%84-bts%EA%B0%80-%EC%9E%88%EB%8B%A4/` | 소재명, 적용 부위, 적용량, 관계 설명 | 4 |
| Samyang Comtech | 수출용 천무 부가장갑, 방탄/방호 소재 | `https://samyangct.com/bulletproof-protection/` | 제품명, 적용 체계, 방호 기능 | 4 |
| Poongsan | 155mm 포탄, 각종 군용 탄약 | `https://www.poongsan.co.kr/en/product/special/military` | 탄약 범위, 155mm projectile, 생산공장, 수직통합 여부 | 4 |
| Poongsan-Hanwha 관계 보강 | K9/천무 탄약 공급 관계 | `https://www.koreaherald.com/article/10711776` | 고객 관계, 적용 체계, 인수/외부공급 맥락 | 3 |
| HD Hyundai Infracore / HD Construction Equipment Engine | DV11/DV 계열 엔진 역량, 엔진 생산 기반 | `https://www.hd-hyundaiengine.com/en/about-us/history/` | DV11 출시 이력, 엔진 사업 이력, 생산 기반 | 4 |
| HD Hyundai Infracore-Chunmoo 관계 보강 | K239 천무 DV11K 엔진 적용 | `https://armyrecognition.com/archives/archives-land-defense/land-defense-2023/first-k239-chunmoo-mlrs-rockets-missile-launcher-arrive-in-poland-from-south-korea` | 엔진 모델, 출력, 변속기, 차량 제원 | 3 |
| Allison Transmission | 한화/K9 계열 변속기 공급 관계 | `https://ir.allisontransmission.com/news-releases/news-release-details/allison-transmission-selected-australian-armored-vehicle-project` | X1100, K9 계열 적용, 한화 고객 관계 | 4 |
| Korea Defense Industry | 천무 230mm급 로켓탄 | `https://www.koreadefenseindustry.com/home/content.do?menu_cd=000046` | 탄종, 제품명, 기능, 사업분야 | 4 |
| Defense-Korea / KDIA | 천무 유도 로켓/미사일 제품 설명 | `https://defense-korea.com/web/prdct/view?CMPNY_SEQ=&PRDCT_SEQ=1080&pageIndex=1&pageUnit=10&searchCate1=53&searchCate2=54&searchCondition=ALL&searchKeyword2=rocket&searchOrder=ASC&topSearchKeyword=` | 제품명, 적용 발사대, 사거리 구분 | 3 |
| WB Group / Hanwha WB Advanced System | CGR-080 폴란드 현지 생산 JV | `https://www.gov.pl/web/national-defence/poland-becomes-a-rocket-manufacturer-the-homar-k-contract-signed` | JV, 생산국, 계약 주체, 납기 | 5 |
| Huta Stalowa Wola | Homar-K 발사대 생산/현지화, K9/Krab 협력 | `https://www.hsw.pl/en/news/huta-stalowa-wola-and-hanwha-aerospace-increase-cooperation/` | 협력 범위, 발사대, 기술이전, 정비 | 5 |
| Jelcz | Homar-K 차량/섀시 현지화 | `https://hanwha-aerospace.eu/ec3-homar-k-agreement-signing-ceremony/` | 참여 기업, 차량/섀시, 현지 생산 프로그램 | 5 |
| DAPA D2B / data.go.kr | 국내 군수품 조달 계약정보 | `https://www.data.go.kr/data/15158419/openapi.do` | 발주기관, 계약명, 계약금액, 계약기간, 업체명 | 5 |
| OpenDART | 상장사 공시/사업보고서 원문 | `https://opendart.fss.or.kr/intro/main.do` | 사업부문, 주요제품, 매출, 리스크, 사업장 | 5 |
| KIND | 상장사 수시공시/계약공시 | `https://kind.krx.co.kr/main.do?method=loadInitPage&scrnmode=1` | 단일판매/공급계약, IR, 기업지배구조 | 5 |
| SEC EDGAR | Allison 등 미국 상장사 공시 | `https://www.sec.gov/search-filings` | 10-K, 10-Q, risk, customer, segment | 5 |

## 4. 관계 후보로 만들 수 있는 edge

| source_company | target_company | relationship_type | item | status | evidence 기준 |
|---|---|---|---|---|---|
| Hanwha Aerospace | Hyundai WIA | supplier | K9/K55A1 자주포 무장 | partial | 현대위아 공식 적용 모델 페이지 |
| Hanwha Aerospace | STX Engine | supplier | MT881 엔진, K9/K10 | confirmed | STX 공식 적용 장비 페이지 |
| Hanwha Aerospace | SNT Dynamics | supplier | K9 자동변속기 | partial | SNT 공식 뉴스 |
| Hanwha Aerospace | MNC Solution | supplier | K9 포/포탑 구동장치, 현수장치 | partial | MNC 공식 제품 페이지 |
| Hanwha Aerospace | POSCO | material_supplier | K9 방탄강 | partial | POSCO 공식 뉴스룸 |
| Hanwha Aerospace | Samyang Comtech | supplier | 수출용 천무 부가장갑 | partial | 삼양컴텍 공식 제품 페이지 |
| Hanwha Aerospace | Poongsan | supplier | 155mm 포탄, 천무 탄약 | partial | 풍산 공식 탄약 페이지 + 공개 보도 |
| Hanwha Aerospace | HD Hyundai Infracore | supplier | K239 천무 DV11K 엔진 | needs_review | 공식 엔진 이력 + 제3자 제원 출처 |
| Hanwha Aerospace | Allison Transmission | supplier | K9 계열 변속기 | partial | Allison 공식 보도자료 |
| Hanwha Aerospace | Korea Defense Industry | supplier | 천무 230mm급 로켓탄 | partial | KDI 공식 제품 페이지 + 공개 보도 |
| Hanwha Aerospace | Hanwha Systems | affiliate_supplier | 통합전장/사격통제 전자체계 | partial | 한화시스템 공식 제품 페이지 |
| Hanwha Aerospace | WB Group | partner | CGR-080 현지 생산 JV | confirmed | 한화/폴란드 정부 공식 발표 |
| Hanwha Aerospace | Huta Stalowa Wola | partner | Homar-K 발사대 현지화, K9/Krab 협력 | confirmed | HSW 공식 발표 |
| Hanwha Aerospace | Jelcz | partner | Homar-K 차량/섀시 | confirmed | Hanwha Aerospace Europe 발표 |

## 5. 수집 후 저장할 필드

### `processed/parts.csv`

새로 확인할 지상화력 부품 후보:

```text
K9 155mm howitzer armament
K9/K10 MT881 engine
K9 automatic transmission
K9 gun/turret drive system
K9 hydropneumatic suspension
K9 armor steel plate
Chunmoo add-on armor
Chunmoo 230mm rocket
Chunmoo CGR-080 guided rocket
Chunmoo CTM-290 tactical missile
Homar-K Jelcz chassis
Homar-K Topaz/fire-control integration
```

### `processed/materials.csv`

새로 확인할 소재 후보:

```text
MIL-12560H armor steel
ballistic ceramic / polymer composite armor
copper alloy / ammunition metal inputs
propellant / explosives category
```

### `processed/contracts.csv`

계약성 데이터에서 뽑을 필드:

```text
contract_id
contract_name
counterparty_company_id
program_id
contract_date
end_date
amount
currency
status
source_id
evidence_text
confidence
verification_status
```

### `processed/relationships.csv`

관계 데이터에서 뽑을 필드:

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

## 6. 수집 우선순위

1. 한화에어로스페이스 LAND 제품 페이지와 뉴스룸을 먼저 저장한다.
2. 협력사 공식 제품 페이지를 저장한다.
3. OpenDART/KIND에서 각 상장사의 사업보고서와 공급계약 공시를 저장한다.
4. DAPA D2B/data.go.kr 계약 API에서 공개 계약 데이터를 수집한다.
5. Homar-K는 폴란드 정부, HSW, Hanwha Aerospace Europe 순서로 저장한다.
6. 제3자 보도는 공식 원천이 없을 때 보조 증거로만 사용하고 `confidence <= 3`으로 둔다.

## 7. 주의 사항

1. 공개 제품 페이지가 "적용 모델"만 보여주면 실제 납품 계약까지 확정하지 않는다.
2. 제3자 기사만으로 `confirmed`를 주지 않는다.
3. 한화 계열사 내부 거래와 외부 협력사를 구분한다.
4. 해외 현지화 파트너는 국내 공급망과 별도 `program_id`로 분리한다.
5. 군사상세 제원, 내부 납기, 비공개 하도급 정보는 수집하지 않는다.
6. StealthMole, 유출 계정, 내부 로그 등 민감정보는 이 데이터셋에 섞지 않는다.
