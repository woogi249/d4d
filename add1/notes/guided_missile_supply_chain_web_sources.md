# Guided Missile Supply Chain Web Source Plan

Collected-at: 2026-07-05
Business slug: `guided_missile`
Instruction basis: `add1/instruction.md`

## Scope

한화에어로스페이스 관련 유도무기 공급망을 검증하기 위한 공개 웹 데이터 조사 결과다. 기존 `ground_fire` 데이터와 섞이지 않도록 원문은 `raw/guided_missile/` 아래에 저장하고, 정제 데이터는 기존 `processed/*.csv` 마스터 테이블을 재사용한다.

대상 프로그램은 공개 근거가 있는 다음 5개 축으로 잡는다.

| program_slug | program_name | why_in_scope |
|---|---|---|
| `chunmoo_guided_missile` | Chunmoo / CGR-080 / Deep Strike Capability | 한화에어로스페이스가 천무 유도탄, CGR-080, 딥스트라이크 유도무기 체계를 공식 언급 |
| `homar_k_cgr080` | Homar-K CGR-080 local production | 한화-WB JV 및 폴란드 현지 유도탄 생산 계약으로 공급망 확인 가능 |
| `msam_cheongung` | M-SAM / Cheongung-II | LIG, 한화시스템, 한화에어로스페이스 역할 분담 및 수출 계약 근거 존재 |
| `lsam` | L-SAM / L-SAM ABM | 한화에어로스페이스, 한화시스템, LIG 관련 역할을 공개 웹에서 확인 가능 |
| `taipers_cheongeom` | TAipers / Cheongeom LAH air-to-ground guided missile | 한화, LIG, 풍산, KAI, ADD/DAPA 관계를 공개 보도와 제품 DB에서 확인 가능 |

## Recommended Raw Folder Layout

```text
raw/guided_missile/
  hanwha_official/
  partner_product_pages/
  government_programs/
  export_programs/
  industry_databases/
  certification_testing/
  risk_public/
```

## Source Candidates

| candidate_source_id | source_type | publisher | title_or_page | source_url | recommended_local_path | reliability | tables_to_update | evidence_use |
|---|---|---|---|---|---|---:|---|---|
| SRC-GM-0001 | website | Hanwha Aerospace | LAND product page: Missile & Ammunition products | https://m.hanwhaaerospace.com/kor/whatwedo/product/land.do | raw/guided_missile/hanwha_official/hanwha_land_missile_products.html | 5 | programs, parts, sources | Defines Hanwha guided-missile product scope: Chunmoo guided missile, tactical surface-to-surface, Cheongeom, L-SAM ABM, propulsion motor. |
| SRC-GM-0002 | press_release | Hanwha Aerospace | Hanwha Aerospace signs contract to produce Chunmoo missile in Poland | https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-signs-contract-to-produce-chunmoo-missile-in-poland.do | raw/guided_missile/export_programs/hanwha_poland_cgr080_contract.html | 5 | contracts, relationships, risk_events | Confirms CGR-080 supply, Polish Armament Agency contract, Hanwha WB Advanced System, WB Group, production in Poland. |
| SRC-GM-0003 | press_release | Hanwha Aerospace | Hanwha and WB Group sign agreement for guided missile production in Poland | https://www.hanwha.com/newsroom/news/press-releases/hanwha-and-wb-group-sign-agreement-for-guided-missile-production-in-poland.do | raw/guided_missile/export_programs/hanwha_wb_guided_missile_jv.html | 5 | companies, contracts, relationships, processes | Confirms CGR-080 localization, technology transfer, training, Polish jobs, new rocket roadmap. |
| SRC-GM-0004 | government_press_release | Polish Ministry of National Defence | Poland becomes a rocket manufacturer - Homar-K contract signed | https://www.gov.pl/web/national-defence/poland-becomes-a-rocket-manufacturer-the-homar-k-contract-signed | raw/guided_missile/export_programs/poland_mod_homar_k_cgr080.html | 5 | contracts, relationships, sources | Government-side confirmation of Homar-K guided rocket production. |
| SRC-GM-0005 | official_partner | WB Group | The establishment of Hanwha WB Advanced System | https://www.wbgroup.pl/en/aktualnosci/the-establishment-of-hanwha-wb-advanced-system/ | raw/guided_missile/partner_product_pages/wb_hanwha_wb_advanced_system.html | 4 | companies, relationships | Counterparty-side JV confirmation for Polish guided missile production. |
| SRC-GM-0006 | website | Hanwha Systems | Multi-Function Radar: L-SAM MFR and M-SAM MFR | https://www.hanwhasystems.com/en/business/defense/isr/radar01.do | raw/guided_missile/partner_product_pages/hanwha_systems_mfr.html | 4 | companies, parts, relationships | Confirms Hanwha Systems radar roles for L-SAM and M-SAM/Cheongung. |
| SRC-GM-0007 | website | LIG Defense&Aerospace | Precision Guided Munitions / guided weapons | https://www.ligdefenseaerospace.com/business/gddWpnList.do | raw/guided_missile/partner_product_pages/lig_guided_weapons.html | 4 | companies, programs, relationships | Confirms LIG's guided weapon portfolio, including Cheongung, long-range SAM, 130mm guided rocket, KGGB, Hae-gung, Hae-sung. |
| SRC-GM-0008 | news | LIG Defense&Aerospace | Cheongung-II export and participating companies | https://www.ligdefenseaerospace.com/news/nex1newsView.do?bbs_no=3022 | raw/guided_missile/partner_product_pages/lig_cheongung2_participating_companies.html | 4 | relationships, risk_events | Mentions LIG, Hanwha, Kia, and other companies participating in Cheongung-II development/production. |
| SRC-GM-0009 | press_release | Hanwha Group | Hanwha Aerospace L-SAM production contract | https://www.hanwha.co.kr/newsroom/media_center/news/news_view.do?seq=15308 | raw/guided_missile/hanwha_official/hanwha_lsam_contract.html | 5 | contracts, relationships, parts | Official Hanwha page for KRW 705.4 billion L-SAM ABM and launcher production contract. |
| SRC-GM-0010 | press_release | Hanwha Group | From MCS to Deep Strike Capability: DSEI 2025 | https://www.hanwha.com/newsroom/news/press-releases/from-mcs-to-deep-strike-capability-hanwha-showcases-future-ready-defense-solutions-at-dsei-2025.do | raw/guided_missile/hanwha_official/hanwha_dsei_deep_strike_lsam.html | 5 | programs, parts, relationships | Provides Deep Strike Capability, Homar-K, L-SAM product context. |
| SRC-GM-0011 | press_release | Hanwha Group | Hanwha Aerospace to collaborate with BAE Systems on anti-jamming GPS | https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-to-collaborate-with-bae-systems-on-advanced-anti-jamming-gps-for-guided-missiles.do | raw/guided_missile/partner_product_pages/bae_hanwha_antijam_gps.html | 5 | companies, parts, relationships, risk_features | Confirms BAE Systems anti-jamming GPS integration into Hanwha precision-guided weapon system. |
| SRC-GM-0012 | product_page | BAE Systems | Integrated GPS Anti-Jam System | https://www.baesystems.com/en-us/product/integrated-gps-anti-jam-system | raw/guided_missile/partner_product_pages/bae_igas_product.html | 4 | parts, risk_features | Counterparty product capability source for GPS anti-jamming dependency. |
| SRC-GM-0013 | press_release | Hanwha Group | Hanwha Aerospace 225.4B KRW Cheongeom second production contract | https://www.hanwha.co.kr/newsroom/media_center/news/news_view.do?seq=15317 | raw/guided_missile/hanwha_official/hanwha_cheongeom_second_production.html | 5 | contracts, relationships, programs | Confirms Hanwha's Cheongeom mass production contract with DAPA. |
| SRC-GM-0014 | news_government_reference | Yonhap News | LAH air-to-ground missile preferred bidders | https://www.yna.co.kr/view/AKR20151012159100043 | raw/guided_missile/government_programs/yonhap_lah_agm_preferred_bidders.html | 3 | companies, parts, relationships | Cites DAPA briefing: Hanwha for missile system/fuze/propulsion, LIG for guidance/seeker/actuator/INS, Poongsan for warhead. |
| SRC-GM-0015 | industry_database | Defense-Korea / KDIA | ANTI-TANK GUIDED MISSILE TAipers | https://defense-korea.com/web/prdct/view?CMPNY_SEQ=&PRDCT_SEQ=1081&pageIndex=1&pageUnit=10&searchCate1=53&searchCate2=54&searchCondition=ALL&searchKeyword2=&searchOrder=ASC&topSearchKeyword= | raw/guided_missile/industry_databases/defense_korea_taipers.html | 3 | programs, parts, relationships | Product spec and Hanwha Aerospace supplier page for TAipers. |
| SRC-GM-0016 | website | Korea Aerospace Industries | LAH product page | https://m.koreaaero.com/KO/Business/LAH.aspx | raw/guided_missile/partner_product_pages/kai_lah.html | 4 | companies, programs, relationships | Confirms LAH platform and air-to-ground guided missile payload context. |
| SRC-GM-0017 | website | Hanwha Systems | LAH avionics and TADS product page | https://www.hanwhasystems.com/kr/business/defense/space/avonics02.do | raw/guided_missile/partner_product_pages/hanwha_systems_lah_avionics_tads.html | 4 | companies, parts, relationships | Confirms Hanwha Systems LAH TADS, datalink, display, RWR equipment; relevant to Cheongeom platform integration. |
| SRC-GM-0018 | press_release | Defence Industry Europe / WITU context | Hanwha-WITU ammunition technology cooperation | https://defence-industry.eu/hanwha-aerospace-signs-mou-with-polands-witu-to-boost-155mm-ammunition-technology-cooperation/ | raw/guided_missile/certification_testing/witu_hanwha_ammunition_testing.html | 3 | companies, relationships, risk_features | WITU testing/certification source for ammunition/propellant ecosystem; not a direct guided missile supplier. |
| SRC-GM-0019 | website | Poongsan | Military ammunition page | https://www.poongsan.co.kr/en/product/special/military | raw/guided_missile/partner_product_pages/poongsan_military_ammunition.html | 4 | companies, materials, parts | Capability source for ammunition/warhead/metals; direct Cheongeom role should be tied to SRC-GM-0014. |
| SRC-GM-0020 | news | Yonhap News | Hanwha supplies Cheongung-II components to LIG Nex1 | https://www.yna.co.kr/view/AKR20251027159300003 | raw/guided_missile/export_programs/yonhap_cheongung2_hanwha_lig_component_supply.html | 3 | contracts, relationships, parts | Public report on Hanwha Aerospace and Hanwha Systems Cheongung-II component supply contracts with LIG Nex1. |

## Company Relationship Candidates

| company | role_type | linked_programs | likely_processed_relationship | current_status | best_source_ids | note |
|---|---|---|---|---|---|---|
| Hanwha Aerospace | prime / manufacturer | Chunmoo, CGR-080, L-SAM ABM, Cheongeom | self / program owner | confirmed | SRC-GM-0001, 0002, 0003, 0009, 0013 | Existing `CMP-0001` should be reused. |
| Hanwha Systems | affiliate_supplier | M-SAM, L-SAM, LAH | radar_supplier / avionics_supplier | confirmed | SRC-GM-0006, 0017 | M-SAM/L-SAM MFR and LAH avionics/TADS can be separate part rows. |
| LIG Defense&Aerospace | system_integrator / missile partner | M-SAM, L-SAM, Cheongeom | partner / supplier_candidate depending evidence | partial-confirmed | SRC-GM-0007, 0008, 0014 | Cheongeom role from DAPA briefing via Yonhap; direct contract should be checked. |
| Poongsan | warhead / ammunition materials | Cheongeom, ammunition ecosystem | supplier_candidate / material_supplier | partial-confirmed | SRC-GM-0014, 0019 | Cheongeom warhead role from DAPA briefing; product page is capability evidence. |
| Korea Aerospace Industries | platform integrator / customer platform | Cheongeom / LAH | platform_partner | confirmed for platform, not supplier | SRC-GM-0016 | Use as program/platform relation, not as component supplier to Hanwha. |
| WB Group / WB Electronics | JV partner | Homar-K CGR-080 | joint_venture / partner | confirmed | SRC-GM-0002, 0003, 0005 | Already present in ground-fire data; can reuse company row if present. |
| Hanwha WB Advanced System | JV production entity | Homar-K CGR-080 | joint_venture / manufacturer | confirmed | SRC-GM-0002, 0003, 0004 | Use separate company row if not already present. |
| BAE Systems | guidance technology supplier | Deep Strike Capability / Chunmoo guided missile | technology_supplier | confirmed | SRC-GM-0011, 0012 | Store as high criticality electronic-navigation dependency. |
| WITU | testing/certification institution | ammunition / propellant ecosystem | testing_certification | partial | SRC-GM-0018 | Relevant to munitions QA and European localization, not direct missile component supply. |
| Huta Stalowa Wola | launcher/localization partner | Homar-K | partner | confirmed in existing ground_fire | existing SRC-GF-0019 plus GM sources | Can reuse existing ground-fire relationship or cross-link to guided_missile. |
| Jelcz | chassis partner | Homar-K | partner / vehicle_platform | confirmed in existing ground_fire | existing SRC-GF-0018 plus GM sources | Ground-fire source already contains this; add guided_missile note if needed. |
| Kia | vehicle platform candidate | M-SAM / Cheongung | supplier_candidate | needs_review | SRC-GM-0008 | Do not mark confirmed until primary/counterparty source is found. |
| Korea Defense Industry | rocket capability | Chunmoo / 230mm rocket | supplier_candidate | needs_review | existing SRC-GF-0015 | Product capability only; direct supply to Hanwha not public in current evidence. |

## Data To Extract

| data_category | fields | processed_target | why_needed |
|---|---|---|---|
| Company master | company_name, country, website, role_summary, source_id, confidence | `processed/companies.csv` | Distinguish real supplier/partner/customer from verification-only source. |
| Program master | program_name, platform, civil_defense, Hanwha role, status | `processed/programs.csv` | Separate Cheongeom, L-SAM, M-SAM, Chunmoo, Homar-K. |
| Part/component | part_name, category, criticality, substitutability | `processed/parts.csv` | Capture radar, launcher, launch tube, interceptor, seeker, guidance, warhead, anti-jam GPS, propulsion motor. |
| Contract/event | contract value, counterparty, start/end, delivery, scope | `processed/contracts.csv`, `processed/risk_events.csv` | Supports supplier dependency and export/localization exposure. |
| Relationship edge | source_company, target_company, relationship_type, program_id, part_id, status, confidence | `processed/relationships.csv` | Core supply-chain graph data. |
| Evidence | source_id, URL, local_path, sha256, captured_at | `processed/sources.csv`, `processed/evidence_manifest.csv` | Required by instruction for repeatability and audit. |
| Risk features | criticality, substitutability, certification_dependency, geo_exposure | `processed/risk_features.csv` | Converts evidence into scoring inputs for dashboard. |

## Initial Risk Interpretation

| risk_axis | high-risk signal | source basis | suggested_score_treatment |
|---|---|---|---|
| certification_dependency | WITU / government qualification required for local ammunition or munition components | SRC-GM-0018 | Raise certification dependency where export/local production depends on local qualification. |
| geo_exposure | Polish localization and European/NATO interoperability requirements | SRC-GM-0002, 0003, 0011 | Add country exposure for Poland, UK/US BAE dependency, export-control constraints. |
| technology_dependency | Anti-jam GPS, seeker/guidance, radar, DACS, propulsion motor | SRC-GM-0006, 0011, 0014 | Mark electronics/guidance as hard-to-substitute until alternative suppliers are found. |
| supply_confirmation_gap | Kia, KDI, some ammunition/rocket producers only have indirect/product capability evidence | SRC-GM-0008, existing SRC-GF-0015 | Store as `needs_review`; do not use as confirmed supplier edge. |
| customer_concentration | Homar-K, M-SAM, L-SAM contracts are government/export-program driven | SRC-GM-0002, 0004, 0009, 0013 | Link large contract events to customer/geopolitical risk, not only supplier risk. |

## Next Collection Procedure

1. Create `raw/guided_missile/` subfolders listed above.
2. Download each `Source Candidates` URL as raw HTML/PDF.
3. Calculate SHA-256 for every raw file.
4. Append source rows using `SRC-GM-0001` onward in `processed/sources.csv`.
5. Append raw evidence rows in `processed/evidence_manifest.csv`.
6. Upsert companies using existing IDs when already present from `ground_fire`; otherwise create new `CMP-GM-*` or next available `CMP-*`.
7. Upsert program rows for `chunmoo_guided_missile`, `homar_k_cgr080`, `msam_cheongung`, `lsam`, `taipers_cheongeom`.
8. Add parts for radar, launcher, launch tube, interceptor, seeker, guidance, warhead, anti-jam GPS, propulsion motor, datalink/TADS where evidence exists.
9. Add only official or counterparty-confirmed edges as `current`/`planned`; indirect capability evidence must be `needs_review`.
10. Regenerate `graph_nodes.csv` and `graph_edges.csv` after relationship updates.

## Open Questions

1. Kia's exact Cheongung vehicle role needs a primary or counterparty source before a confirmed relationship edge.
2. Korea Defense Industry's direct Chunmoo/rocket supply relationship needs a primary source; current evidence supports capability only.
3. LIG's exact current production split for Cheongeom beyond the 2015 DAPA preferred-bidder briefing needs a newer official source if the relationship is used for current supplier scoring.
4. Whether BAE anti-jam GPS applies to CGR-080, CTM-290, or a broader Deep Strike Capability family should be stored conservatively as `Deep Strike Capability guided weapon system` unless a document names a specific munition.
