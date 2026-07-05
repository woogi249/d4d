#!/usr/bin/env python3
"""Collect public web evidence for Hanwha Aerospace guided-missile supply chain.

The script follows add1/instruction.md:
- raw originals are stored under raw/guided_missile
- collected sources are registered in processed/sources.csv
- hashes are registered in processed/evidence_manifest.csv
- normalized rows are upserted into the existing processed CSV schema
"""

from __future__ import annotations

import csv
import hashlib
import os
import subprocess
import tempfile
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen


BASE = Path(__file__).resolve().parent
PROCESSED = BASE / "processed"
COLLECTED_AT = os.environ.get("COLLECTED_AT", date.today().isoformat())
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/126.0 Safari/537.36"
)


SOURCES = [
    {
        "source_id": "SRC-GM-0001",
        "source_type": "website",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha Aerospace LAND missile and ammunition product page",
        "published_date": "",
        "source_url": "https://m.hanwhaaerospace.com/kor/whatwedo/product/land.do",
        "local_path": "raw/guided_missile/hanwha_official/hanwha_land_missile_products.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official product page used to define guided-missile product scope.",
    },
    {
        "source_id": "SRC-GM-0002",
        "source_type": "press_release",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha Aerospace signs contract to produce Chunmoo missile in Poland",
        "published_date": "2025-12-30",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-signs-contract-to-produce-chunmoo-missile-in-poland.do",
        "local_path": "raw/guided_missile/export_programs/hanwha_poland_cgr080_contract.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Homar-K/CGR-080 contract and Polish local-production evidence.",
    },
    {
        "source_id": "SRC-GM-0003",
        "source_type": "press_release",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha and WB Group sign agreement for guided missile production in Poland",
        "published_date": "2025-09-03",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/hanwha-and-wb-group-sign-agreement-for-guided-missile-production-in-poland.do",
        "local_path": "raw/guided_missile/export_programs/hanwha_wb_guided_missile_jv.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Hanwha-WB joint venture evidence for CGR-080 localization.",
    },
    {
        "source_id": "SRC-GM-0004",
        "source_type": "government_press_release",
        "publisher": "Polish Ministry of National Defence",
        "title": "Poland becomes a rocket manufacturer - Homar-K contract signed",
        "published_date": "2025-12-29",
        "source_url": "https://www.gov.pl/web/national-defence/poland-becomes-a-rocket-manufacturer-the-homar-k-contract-signed",
        "local_path": "raw/guided_missile/export_programs/poland_mod_homar_k_cgr080.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Government evidence for Homar-K guided rocket production in Poland.",
    },
    {
        "source_id": "SRC-GM-0005",
        "source_type": "official_partner",
        "publisher": "WB Group",
        "title": "The establishment of Hanwha WB Advanced System",
        "published_date": "2025",
        "source_url": "https://www.wbgroup.pl/en/aktualnosci/the-establishment-of-hanwha-wb-advanced-system/",
        "local_path": "raw/guided_missile/partner_product_pages/wb_hanwha_wb_advanced_system.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Counterparty-side evidence for Hanwha WB Advanced System.",
    },
    {
        "source_id": "SRC-GM-0006",
        "source_type": "website",
        "publisher": "Hanwha Systems",
        "title": "Multi-Function Radar: L-SAM MFR and M-SAM MFR",
        "published_date": "",
        "source_url": "https://www.hanwhasystems.com/en/business/defense/isr/radar01.do",
        "local_path": "raw/guided_missile/partner_product_pages/hanwha_systems_mfr.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official Hanwha Systems radar page for L-SAM and M-SAM/Cheongung MFR.",
    },
    {
        "source_id": "SRC-GM-0007",
        "source_type": "website",
        "publisher": "LIG Defense&Aerospace",
        "title": "LIG Defense&Aerospace guided weapons product page",
        "published_date": "",
        "source_url": "https://www.ligdefenseaerospace.com/business/gddWpnList.do",
        "local_path": "raw/guided_missile/partner_product_pages/lig_guided_weapons.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official LIG guided weapons portfolio page.",
    },
    {
        "source_id": "SRC-GM-0008",
        "source_type": "news",
        "publisher": "LIG Defense&Aerospace",
        "title": "Cheongung-II export and participating companies",
        "published_date": "",
        "source_url": "https://www.ligdefenseaerospace.com/news/nex1newsView.do?bbs_no=3022",
        "local_path": "raw/guided_missile/partner_product_pages/lig_cheongung2_participating_companies.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "LIG page mentioning LIG, Hanwha, Kia, and other participants in Cheongung-II development and production.",
    },
    {
        "source_id": "SRC-GM-0009",
        "source_type": "press_release",
        "publisher": "Hanwha Group",
        "title": "Hanwha Aerospace L-SAM production contract",
        "published_date": "2025-11-28",
        "source_url": "https://www.hanwha.co.kr/newsroom/media_center/news/news_view.do?seq=15308",
        "local_path": "raw/guided_missile/hanwha_official/hanwha_lsam_contract.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Hanwha page for KRW 705.4 billion L-SAM ABM and launcher production contract.",
    },
    {
        "source_id": "SRC-GM-0010",
        "source_type": "press_release",
        "publisher": "Hanwha Group",
        "title": "From MCS to Deep Strike Capability: Hanwha showcases future-ready defense solutions at DSEI 2025",
        "published_date": "2025-09-08",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/from-mcs-to-deep-strike-capability-hanwha-showcases-future-ready-defense-solutions-at-dsei-2025.do",
        "local_path": "raw/guided_missile/hanwha_official/hanwha_dsei_deep_strike_lsam.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Hanwha page covering Deep Strike Capability, Homar-K, and L-SAM product context.",
    },
    {
        "source_id": "SRC-GM-0011",
        "source_type": "press_release",
        "publisher": "Hanwha Group",
        "title": "Hanwha Aerospace to collaborate with BAE Systems on advanced anti-jamming GPS",
        "published_date": "2025-09-12",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-to-collaborate-with-bae-systems-on-advanced-anti-jamming-gps-for-guided-missiles.do",
        "local_path": "raw/guided_missile/partner_product_pages/bae_hanwha_antijam_gps.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official anti-jamming GPS integration contract evidence.",
    },
    {
        "source_id": "SRC-GM-0012",
        "source_type": "product_page",
        "publisher": "BAE Systems",
        "title": "Integrated GPS Anti-Jam System",
        "published_date": "",
        "source_url": "https://www.baesystems.com/en-us/product/integrated-gps-anti-jam-system",
        "local_path": "raw/guided_missile/partner_product_pages/bae_igas_product.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Counterparty product capability source for missile and munition anti-jamming GPS.",
    },
    {
        "source_id": "SRC-GM-0013",
        "source_type": "press_release",
        "publisher": "Hanwha Group",
        "title": "Hanwha Aerospace Cheongeom second production contract",
        "published_date": "2025-12-03",
        "source_url": "https://www.hanwha.co.kr/newsroom/media_center/news/news_view.do?seq=15317",
        "local_path": "raw/guided_missile/hanwha_official/hanwha_cheongeom_second_production.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Hanwha page for KRW 225.4 billion Cheongeom second mass-production contract.",
    },
    {
        "source_id": "SRC-GM-0014",
        "source_type": "news_government_reference",
        "publisher": "Yonhap News",
        "title": "LAH air-to-ground missile preferred bidders",
        "published_date": "2015-10-12",
        "source_url": "https://www.yna.co.kr/view/AKR20151012159100043",
        "local_path": "raw/guided_missile/government_programs/yonhap_lah_agm_preferred_bidders.html",
        "access_level": "public",
        "reliability": "3",
        "notes": "Public report quoting DAPA briefing on Hanwha, LIG, and Poongsan roles for LAH air-to-ground guided missile.",
    },
    {
        "source_id": "SRC-GM-0015",
        "source_type": "industry_database",
        "publisher": "Defense-Korea / KDIA",
        "title": "ANTI-TANK GUIDED MISSILE TAipers",
        "published_date": "",
        "source_url": "https://defense-korea.com/web/prdct/view?CMPNY_SEQ=&PRDCT_SEQ=1081&pageIndex=1&pageUnit=10&searchCate1=53&searchCate2=54&searchCondition=ALL&searchKeyword2=&searchOrder=ASC&topSearchKeyword=",
        "local_path": "raw/guided_missile/industry_databases/defense_korea_taipers.html",
        "access_level": "public",
        "reliability": "3",
        "notes": "Public industry product database for TAipers/Cheongeom product specifications.",
    },
    {
        "source_id": "SRC-GM-0016",
        "source_type": "website",
        "publisher": "Korea Aerospace Industries",
        "title": "KAI LAH product page",
        "published_date": "",
        "source_url": "https://m.koreaaero.com/KO/Business/LAH.aspx",
        "local_path": "raw/guided_missile/partner_product_pages/kai_lah.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official LAH platform page confirming air-to-ground guided missile payload context.",
    },
    {
        "source_id": "SRC-GM-0017",
        "source_type": "website",
        "publisher": "Hanwha Systems",
        "title": "Hanwha Systems LAH avionics and TADS page",
        "published_date": "",
        "source_url": "https://www.hanwhasystems.com/kr/business/defense/space/avonics02.do",
        "local_path": "raw/guided_missile/partner_product_pages/hanwha_systems_lah_avionics_tads.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official Hanwha Systems LAH avionics, TADS, datalink, display, and RWR evidence.",
    },
    {
        "source_id": "SRC-GM-0018",
        "source_type": "press_release",
        "publisher": "Defence Industry Europe",
        "title": "Hanwha Aerospace signs MOU with Poland's WITU to boost 155mm ammunition technology cooperation",
        "published_date": "2025-09-05",
        "source_url": "https://defence-industry.eu/hanwha-aerospace-signs-mou-with-polands-witu-to-boost-155mm-ammunition-technology-cooperation/",
        "local_path": "raw/guided_missile/certification_testing/witu_hanwha_ammunition_testing.html",
        "access_level": "public",
        "reliability": "3",
        "notes": "Public source for WITU testing/certification cooperation in ammunition and propellant ecosystem.",
    },
    {
        "source_id": "SRC-GM-0019",
        "source_type": "website",
        "publisher": "Poongsan",
        "title": "Poongsan military ammunition page",
        "published_date": "",
        "source_url": "https://www.poongsan.co.kr/en/product/special/military",
        "local_path": "raw/guided_missile/partner_product_pages/poongsan_military_ammunition.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official ammunition capability source; Cheongeom warhead role is tied to the DAPA briefing source.",
    },
    {
        "source_id": "SRC-GM-0020",
        "source_type": "news",
        "publisher": "Yonhap News",
        "title": "Hanwha supplies Cheongung-II components to LIG Nex1",
        "published_date": "2025-10-27",
        "source_url": "https://www.yna.co.kr/view/AKR20251027159300003",
        "local_path": "raw/guided_missile/export_programs/yonhap_cheongung2_hanwha_lig_component_supply.html",
        "access_level": "public",
        "reliability": "3",
        "notes": "Public report on Hanwha Aerospace and Hanwha Systems Cheongung-II component supply contracts with LIG Nex1.",
    },
]


COMPANIES = [
    {
        "company_id": "CMP-0121",
        "company_name": "LIG디펜스앤에어로스페이스",
        "company_name_en": "LIG Defense&Aerospace",
        "type": "system_integrator_partner",
        "country": "KR",
        "role_summary": "Guided-weapon system integrator and partner context for Cheongung-II, L-SAM, and Cheongeom supply-chain analysis.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.ligdefenseaerospace.com",
        "source_id": "SRC-GM-0007",
        "evidence_text": "Official guided-weapons page lists Cheongung, long-range SAM, 130mm guided rocket, KGGB, Hae-gung, and other guided weapons.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0122",
        "company_name": "BAE시스템즈",
        "company_name_en": "BAE Systems",
        "type": "technology_supplier",
        "country": "US",
        "role_summary": "Anti-jamming GPS technology supplier for Hanwha guided weapon systems.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.baesystems.com",
        "source_id": "SRC-GM-0011",
        "evidence_text": "Hanwha official release states BAE Systems anti-jamming GPS technology will be integrated into Deep Strike Capability guided weapon systems.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0123",
        "company_name": "폴란드 군사기술무기연구소",
        "company_name_en": "Military Institute of Armament Technology (WITU)",
        "type": "testing_certification",
        "country": "PL",
        "role_summary": "Testing, certification, and R&D cooperation institution for ammunition and propellant ecosystem.",
        "public_private": "government",
        "business_number": "",
        "corporate_number": "",
        "website": "https://witu.mil.pl",
        "source_id": "SRC-GM-0018",
        "evidence_text": "Public WITU cooperation source describes joint qualification testing and ammunition/propellant technology cooperation.",
        "confidence": "3",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0124",
        "company_name": "기아",
        "company_name_en": "Kia",
        "type": "supplier_candidate",
        "country": "KR",
        "role_summary": "Vehicle platform participant candidate for Cheongung-II; direct role needs a primary or counterparty source.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.kia.com",
        "source_id": "SRC-GM-0008",
        "evidence_text": "LIG Cheongung-II source mentions Kia among participating companies, but exact component scope needs confirmation.",
        "confidence": "3",
        "verification_status": "needs_review",
    },
]


PROGRAMS = [
    {
        "program_id": "PRG-0201",
        "program_name": "Chunmoo / Deep Strike Capability guided missile family",
        "engine_family": "guided_missile",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "Chunmoo multiple rocket launcher / Deep Strike Capability",
        "civil_defense": "defense",
        "hanwha_role": "guided_weapon_manufacturer",
        "status": "active",
        "source_id": "SRC-GM-0010",
        "evidence_text": "Hanwha DSEI page describes Deep Strike Capability as a multi-caliber, multi-range guided rocket launch capability.",
    },
    {
        "program_id": "PRG-0202",
        "program_name": "Homar-K CGR-080 guided missile local production",
        "engine_family": "guided_missile",
        "customer_company_id": "CMP-0117",
        "aircraft_or_platform": "Polish Homar-K / Chunmoo CGR-080",
        "civil_defense": "defense",
        "hanwha_role": "localization_partner",
        "status": "active",
        "source_id": "SRC-GM-0002",
        "evidence_text": "Hanwha official release describes CGR-080 guided missiles for Poland's Homar-K program and local production through Hanwha WB Advanced System.",
    },
    {
        "program_id": "PRG-0203",
        "program_name": "M-SAM / Cheongung-II",
        "engine_family": "guided_missile",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "Medium-range surface-to-air missile system",
        "civil_defense": "defense",
        "hanwha_role": "launcher_and_component_supplier",
        "status": "active",
        "source_id": "SRC-GM-0020",
        "evidence_text": "Yonhap report describes Hanwha Aerospace launcher, durable components, and launch tube supply plus Hanwha Systems MFR supply to LIG Nex1.",
    },
    {
        "program_id": "PRG-0204",
        "program_name": "L-SAM / L-SAM ABM",
        "engine_family": "guided_missile",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "Long-range surface-to-air missile / anti-ballistic missile system",
        "civil_defense": "defense",
        "hanwha_role": "ABM_and_launcher_supplier",
        "status": "active",
        "source_id": "SRC-GM-0009",
        "evidence_text": "Hanwha official page describes KRW 705.4 billion L-SAM production contract for ABM interceptor and launcher scope.",
    },
    {
        "program_id": "PRG-0205",
        "program_name": "TAipers / Cheongeom LAH air-to-ground guided missile",
        "engine_family": "guided_missile",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "KAI LAH / air, ground, and sea platform expandable anti-tank guided missile",
        "civil_defense": "defense",
        "hanwha_role": "missile_manufacturer",
        "status": "active",
        "source_id": "SRC-GM-0013",
        "evidence_text": "Hanwha official page describes the Cheongeom second mass-production contract with DAPA.",
    },
]


PARTS = [
    ("PRT-0201", "Chunmoo CGR-080 guided rocket", "munition", "guided_rocket", "high", "limited", "SRC-GM-0002"),
    ("PRT-0202", "Deep Strike Capability guided missile family", "munition", "guided_missile", "high", "limited", "SRC-GM-0010"),
    ("PRT-0203", "Anti-jamming GPS guidance system", "guidance", "navigation", "high", "limited", "SRC-GM-0011"),
    ("PRT-0204", "M-SAM / Cheongung-II multi-function radar", "radar", "air_defense_sensor", "high", "limited", "SRC-GM-0006"),
    ("PRT-0205", "L-SAM multi-function radar", "radar", "air_defense_sensor", "high", "limited", "SRC-GM-0006"),
    ("PRT-0206", "Cheongung-II launcher, durable components, and launch tube", "launcher", "air_defense_launcher", "high", "limited", "SRC-GM-0020"),
    ("PRT-0207", "L-SAM ABM interceptor", "interceptor", "air_defense_missile", "high", "limited", "SRC-GM-0009"),
    ("PRT-0208", "L-SAM launcher", "launcher", "air_defense_launcher", "high", "limited", "SRC-GM-0009"),
    ("PRT-0209", "Cheongeom missile system, fuze, and propulsion", "munition", "air_to_ground_guided_missile", "high", "limited", "SRC-GM-0014"),
    ("PRT-0210", "Cheongeom guidance, seeker, actuator, and INS", "guidance", "seeker_and_navigation", "high", "limited", "SRC-GM-0014"),
    ("PRT-0211", "Cheongeom warhead", "warhead", "munition_payload", "high", "limited", "SRC-GM-0014"),
    ("PRT-0212", "LAH air-to-ground missile platform integration", "platform_integration", "lah_weapon_integration", "high", "limited", "SRC-GM-0016"),
    ("PRT-0213", "LAH TADS and avionics interface", "avionics", "targeting_and_datalink", "high", "limited", "SRC-GM-0017"),
    ("PRT-0214", "Cheongung-II vehicle platform candidate", "vehicle_chassis", "mobility", "high", "needs_review", "SRC-GM-0008"),
]


MATERIALS = [
    ("MAT-0201", "Solid propellant and energetic materials", "energetic_material", "medium", "high", "SRC-GM-0018"),
    ("MAT-0202", "Warhead explosive and munition metals", "warhead_material", "medium", "high", "SRC-GM-0019"),
    ("MAT-0203", "Guidance electronics and GPS components", "electronics", "medium", "high", "SRC-GM-0011"),
]


PROCESSES = [
    ("PCS-0201", "Guided missile final integration and acceptance", "defense_acceptance", "high", "SRC-GM-0001"),
    ("PCS-0202", "Air-defense radar production and integration", "defense_software_and_system_acceptance", "high", "SRC-GM-0006"),
    ("PCS-0203", "Guidance, seeker, and avionics integration", "defense_quality_approval", "high", "SRC-GM-0014"),
    ("PCS-0204", "Warhead manufacturing and qualification", "defense_quality_approval", "high", "SRC-GM-0014"),
    ("PCS-0205", "Polish guided missile local production and technology transfer", "government_export_control_and_quality_system", "high", "SRC-GM-0003"),
    ("PCS-0206", "Anti-jam GPS integration and NATO interoperability", "defense_software_and_system_acceptance", "high", "SRC-GM-0011"),
    ("PCS-0207", "Guided missile quality certification and firing validation", "defense_acceptance", "high", "SRC-GM-0013"),
]


CONTRACTS = [
    {
        "contract_id": "CTR-0201",
        "contract_name": "Poland Homar-K CGR-080 guided missile production contract",
        "counterparty_company_id": "CMP-0117",
        "program_id": "PRG-0202",
        "start_date": "2025-12-29",
        "end_date": "2030",
        "value_krw": "",
        "value_original": "approximately 4 billion",
        "currency": "USD",
        "part_scope": "CGR-080 guided missile local production and supply for Homar-K",
        "delivery_status": "planned",
        "source_id": "SRC-GM-0002",
        "evidence_text": "Hanwha official release states the contract is worth approximately $4 billion for CGR-080 guided missiles and deliveries are scheduled to commence in 2030.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0202",
        "contract_name": "Hanwha-WB guided missile joint venture agreement",
        "counterparty_company_id": "CMP-0112",
        "program_id": "PRG-0202",
        "start_date": "2025-09-03",
        "end_date": "",
        "value_krw": "",
        "value_original": "",
        "currency": "",
        "part_scope": "CGR-080 local production, technology transfer, and workforce training",
        "delivery_status": "active",
        "source_id": "SRC-GM-0003",
        "evidence_text": "Hanwha official release says Hanwha and WB Group signed a JV agreement for CGR-080 local production in Poland.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0203",
        "contract_name": "BAE anti-jamming GPS integration contract",
        "counterparty_company_id": "CMP-0122",
        "program_id": "PRG-0201",
        "start_date": "2025-09-12",
        "end_date": "",
        "value_krw": "",
        "value_original": "",
        "currency": "",
        "part_scope": "Next-generation anti-jamming GPS integration into Deep Strike Capability guided weapon system",
        "delivery_status": "active",
        "source_id": "SRC-GM-0011",
        "evidence_text": "Hanwha official release states BAE Systems anti-jamming GPS will be integrated into Hanwha's guided weapon system.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0204",
        "contract_name": "Cheongeom second mass-production contract",
        "counterparty_company_id": "CMP-0006",
        "program_id": "PRG-0205",
        "start_date": "2025-12-03",
        "end_date": "2028",
        "value_krw": "225400000000",
        "value_original": "225.4 billion",
        "currency": "KRW",
        "part_scope": "LAH air-to-ground guided missile Cheongeom second production",
        "delivery_status": "active",
        "source_id": "SRC-GM-0013",
        "evidence_text": "Hanwha official page says Hanwha Aerospace signed a KRW 225.4 billion Cheongeom second production contract with DAPA.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0205",
        "contract_name": "Cheongung-II Iraq export component supply contract",
        "counterparty_company_id": "CMP-0121",
        "program_id": "PRG-0203",
        "start_date": "2025-10-27",
        "end_date": "",
        "value_krw": "1477000000000",
        "value_original": "total 1.477 trillion; Hanwha Aerospace 617 billion; Hanwha Systems 860 billion",
        "currency": "KRW",
        "part_scope": "Hanwha Systems MFR and Hanwha Aerospace launchers, durable components, and launch tubes for Cheongung-II",
        "delivery_status": "active",
        "source_id": "SRC-GM-0020",
        "evidence_text": "Yonhap report says Hanwha Systems and Hanwha Aerospace signed Cheongung-II component supply contracts with LIG Nex1.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "contract_id": "CTR-0206",
        "contract_name": "L-SAM production contract",
        "counterparty_company_id": "CMP-0006",
        "program_id": "PRG-0204",
        "start_date": "2025-11-27",
        "end_date": "2030",
        "value_krw": "705400000000",
        "value_original": "705.4 billion",
        "currency": "KRW",
        "part_scope": "L-SAM ABM interceptor and launchers",
        "delivery_status": "active",
        "source_id": "SRC-GM-0009",
        "evidence_text": "Hanwha official page says Hanwha Aerospace signed a KRW 705.4 billion L-SAM production contract with DAPA.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
]


RELATIONSHIPS = [
    ("REL-0201", "CMP-0001", "CMP-0122", "technology_supplier", "PRG-0201", "CTR-0203", "PRT-0203", "MAT-0203", "PCS-0206", "current", "2025-09-12", "", "SRC-GM-0011", "Hanwha official release states BAE Systems anti-jamming GPS technology will be integrated into Deep Strike Capability guided weapons.", "5", "Confirmed guidance technology dependency."),
    ("REL-0202", "CMP-0001", "CMP-0112", "partner", "PRG-0202", "CTR-0202", "PRT-0201", "", "PCS-0205", "current", "2025-09-03", "", "SRC-GM-0003", "Hanwha and WB Group signed a JV agreement to localize CGR-080 production in Poland.", "5", "Confirmed Polish localization partner."),
    ("REL-0203", "CMP-0001", "CMP-0113", "joint_venture", "PRG-0202", "CTR-0201", "PRT-0201", "", "PCS-0205", "current", "2025-12-29", "2030", "SRC-GM-0002", "Hanwha official release identifies Hanwha WB Advanced System as the Polish production facility operator.", "5", "Confirmed production vehicle for CGR-080."),
    ("REL-0204", "CMP-0001", "CMP-0117", "customer", "PRG-0202", "CTR-0201", "PRT-0201", "", "", "current", "2025-12-29", "2030", "SRC-GM-0004", "Polish government release confirms Homar-K rocket manufacturing contract.", "5", "Confirmed government customer/source."),
    ("REL-0205", "CMP-0001", "CMP-0101", "affiliate_supplier", "PRG-0203", "CTR-0205", "PRT-0204", "", "PCS-0202", "current", "2025-10-27", "", "SRC-GM-0020", "Yonhap report says Hanwha Systems supplies Cheongung-II MFR under the component supply contract.", "4", "Media report based on company announcement; keep partial."),
    ("REL-0206", "CMP-0001", "CMP-0121", "system_integrator_partner", "PRG-0203", "CTR-0205", "PRT-0206", "", "PCS-0201", "current", "2025-10-27", "", "SRC-GM-0020", "Yonhap report says Hanwha Aerospace supplies launchers, durable components, and launch tubes to LIG Nex1.", "4", "Component supply to LIG for Cheongung-II Iraq export."),
    ("REL-0207", "CMP-0001", "CMP-0124", "supplier_candidate", "PRG-0203", "", "PRT-0214", "", "PCS-0201", "needs_review", "", "", "SRC-GM-0008", "LIG Cheongung-II source mentions Kia among participating companies; exact vehicle role needs a primary source.", "3", "Do not treat as confirmed supplier."),
    ("REL-0208", "CMP-0001", "CMP-0101", "affiliate_supplier", "PRG-0204", "", "PRT-0205", "", "PCS-0202", "current", "", "", "SRC-GM-0006", "Hanwha Systems official page describes L-SAM MFR as the key sensor for L-SAM weapon systems.", "4", "Affiliate radar partner evidence."),
    ("REL-0209", "CMP-0001", "CMP-0006", "customer", "PRG-0204", "CTR-0206", "PRT-0207", "", "PCS-0207", "current", "2025-11-27", "2030", "SRC-GM-0009", "Hanwha official page says DAPA awarded the L-SAM production contract for ABM and launchers.", "5", "Confirmed government customer."),
    ("REL-0210", "CMP-0001", "CMP-0121", "supplier_candidate", "PRG-0205", "", "PRT-0210", "", "PCS-0203", "needs_review", "", "", "SRC-GM-0014", "Yonhap report quoting DAPA says LIG was selected for guidance, seeker, actuator, and INS in LAH air-to-ground missile development.", "3", "Historical preferred-bidder evidence; current production split needs newer primary source."),
    ("REL-0211", "CMP-0001", "CMP-0108", "supplier_candidate", "PRG-0205", "", "PRT-0211", "MAT-0202", "PCS-0204", "needs_review", "", "", "SRC-GM-0014", "Yonhap report quoting DAPA says Poongsan was selected for the warhead in LAH air-to-ground missile development.", "3", "Historical preferred-bidder evidence; current production split needs newer primary source."),
    ("REL-0212", "CMP-0001", "CMP-0005", "platform_partner", "PRG-0205", "", "PRT-0212", "", "PCS-0201", "current", "", "", "SRC-GM-0016", "KAI official page describes LAH as a platform with air-to-ground guided missile payload capability.", "4", "Platform relation, not component supplier to Hanwha."),
    ("REL-0213", "CMP-0001", "CMP-0101", "affiliate_supplier", "PRG-0205", "", "PRT-0213", "", "PCS-0203", "current", "", "", "SRC-GM-0017", "Hanwha Systems official page lists LAH TADS, datalink, displays, and RWR equipment.", "4", "LAH avionics and targeting interface context."),
    ("REL-0214", "CMP-0001", "CMP-0006", "customer", "PRG-0205", "CTR-0204", "PRT-0209", "", "PCS-0207", "current", "2025-12-03", "2028", "SRC-GM-0013", "Hanwha official page says Cheongeom second mass-production contract was signed with DAPA.", "5", "Confirmed Cheongeom government contract."),
    ("REL-0215", "CMP-0001", "CMP-0123", "testing_certification", "PRG-0201", "", "PRT-0202", "MAT-0201", "PCS-0207", "planned", "2025-09-05", "", "SRC-GM-0018", "WITU cooperation source describes qualification testing and ammunition/propellant technology cooperation.", "3", "Munitions ecosystem testing relation, not direct guided missile component supply."),
    ("REL-0216", "CMP-0001", "CMP-0024", "research_partner", "PRG-0205", "", "PRT-0209", "", "PCS-0207", "historical", "2015-10-12", "", "SRC-GM-0014", "Yonhap report says ADD led the LAH air-to-ground guided missile bidder evaluation.", "3", "R&D governance evidence."),
]


RISK_EVENTS = [
    ("EVT-0201", COLLECTED_AT, "", "business_scope", "CMP-0001", "PRG-0201", "PRT-0202", "", "", "continuity", "3", "monitoring", "Guided missile scope includes Chunmoo/CGR-080, Deep Strike Capability, Cheongung-II, L-SAM, and Cheongeom.", "SRC-GM-0001", "Hanwha LAND product page lists missile and ammunition products, and Hanwha DSEI source describes Deep Strike Capability.", "5", "confirmed"),
    ("EVT-0202", COLLECTED_AT, "2025-09-12", "technology_dependency", "CMP-0122", "PRG-0201", "PRT-0203", "MAT-0203", "PCS-0206", "continuity", "4", "active", "BAE anti-jamming GPS is a high-value guidance dependency for Hanwha guided weapons.", "SRC-GM-0011", "Hanwha official release says BAE anti-jamming GPS will be integrated into Deep Strike Capability.", "5", "confirmed"),
    ("EVT-0203", COLLECTED_AT, "2025-12-30", "localization_program", "CMP-0113", "PRG-0202", "PRT-0201", "", "PCS-0205", "continuity", "4", "active", "CGR-080 production is localized in Poland through Hanwha WB Advanced System with technology transfer and workforce training.", "SRC-GM-0002", "Hanwha official release describes Hanwha WB Advanced System operating the dedicated Polish CGR-080 production facility.", "5", "confirmed"),
    ("EVT-0204", COLLECTED_AT, "", "radar_dependency", "CMP-0101", "PRG-0204", "PRT-0205", "", "PCS-0202", "continuity", "4", "monitoring", "M-SAM and L-SAM MFR are critical sensor dependencies for air-defense guided missile systems.", "SRC-GM-0006", "Hanwha Systems official page describes L-SAM and M-SAM MFR as key sensors.", "4", "confirmed"),
    ("EVT-0205", COLLECTED_AT, "2015-10-12", "guidance_dependency", "CMP-0121", "PRG-0205", "PRT-0210", "", "PCS-0203", "integrity", "3", "monitoring", "Cheongeom guidance, seeker, actuator, and INS dependency is identified from historical preferred-bidder evidence; current production split needs confirmation.", "SRC-GM-0014", "Yonhap report quoting DAPA identifies LIG's preferred-bidder areas.", "3", "needs_review"),
    ("EVT-0206", COLLECTED_AT, "2015-10-12", "warhead_dependency", "CMP-0108", "PRG-0205", "PRT-0211", "MAT-0202", "PCS-0204", "continuity", "3", "monitoring", "Cheongeom warhead dependency is identified from historical preferred-bidder evidence; current production split needs confirmation.", "SRC-GM-0014", "Yonhap report quoting DAPA identifies Poongsan for the warhead.", "3", "needs_review"),
    ("EVT-0207", COLLECTED_AT, "", "evidence_gap", "CMP-0124", "PRG-0203", "PRT-0214", "", "PCS-0201", "integrity", "2", "monitoring", "Kia is mentioned in Cheongung-II participation context, but exact vehicle/component role needs a primary source.", "SRC-GM-0008", "LIG Cheongung-II source mentions Kia among participating companies.", "3", "needs_review"),
    ("EVT-0208", COLLECTED_AT, "2025-09-05", "certification_dependency", "CMP-0123", "PRG-0201", "PRT-0202", "MAT-0201", "PCS-0207", "compliance", "3", "monitoring", "WITU cooperation indicates local ammunition/propellant qualification and testing dependency for European munitions expansion.", "SRC-GM-0018", "WITU cooperation source describes joint qualification testing and life-cycle research.", "3", "partial"),
    ("EVT-0209", COLLECTED_AT, "2025-11-28", "large_contract_exposure", "CMP-0006", "PRG-0204", "PRT-0207", "", "PCS-0207", "continuity", "4", "active", "L-SAM KRW 705.4 billion production contract creates DAPA schedule, acceptance, and production continuity exposure through 2030.", "SRC-GM-0009", "Hanwha official L-SAM page describes KRW 705.4 billion ABM and launcher contract with DAPA.", "5", "confirmed"),
]


RISK_FEATURES = [
    ("CMP-0122", "PRG-0201", "PRT-0203", "MAT-0203", "5", "5", "3", "3", "5", "4", "5", "5", "SRC-GM-0011", "Anti-jamming GPS is a high-criticality guidance dependency for Deep Strike Capability."),
    ("CMP-0113", "PRG-0202", "PRT-0201", "", "5", "5", "4", "3", "5", "4", "5", "5", "SRC-GM-0002", "Hanwha WB Advanced System is the confirmed Polish CGR-080 production vehicle."),
    ("CMP-0101", "PRG-0204", "PRT-0205", "", "5", "5", "3", "2", "5", "2", "4", "5", "SRC-GM-0006", "Hanwha Systems MFR is a critical sensor dependency for L-SAM/M-SAM."),
    ("CMP-0121", "PRG-0205", "PRT-0210", "", "5", "5", "3", "3", "5", "2", "3", "4", "SRC-GM-0014", "LIG guidance/seeker role for Cheongeom is based on historical preferred-bidder evidence and needs current confirmation."),
    ("CMP-0108", "PRG-0205", "PRT-0211", "MAT-0202", "4", "4", "2", "4", "4", "2", "3", "4", "SRC-GM-0014", "Poongsan warhead role for Cheongeom is based on historical preferred-bidder evidence and needs current confirmation."),
    ("CMP-0123", "PRG-0201", "PRT-0202", "MAT-0201", "3", "3", "3", "4", "5", "4", "3", "4", "SRC-GM-0018", "WITU is a certification/testing dependency for local ammunition and propellant ecosystem."),
    ("CMP-0124", "PRG-0203", "PRT-0214", "", "4", "4", "2", "3", "4", "2", "2", "3", "SRC-GM-0008", "Kia vehicle platform relationship is an evidence gap and should not be treated as confirmed."),
]


PARTNER_OBSERVATIONS = [
    ("PPO-GM-0201", "CMP-0122", "technology_dependency", "BAE anti-jamming GPS for Hanwha Deep Strike Capability", "SRC-GM-0011", "Hanwha official release says BAE anti-jamming GPS will be integrated into guided weapons.", "5", "confirmed"),
    ("PPO-GM-0202", "CMP-0112", "localization_partner", "CGR-080 guided missile JV and technology transfer in Poland", "SRC-GM-0003", "Hanwha official release says Hanwha and WB Group signed a JV agreement for CGR-080 local production.", "5", "confirmed"),
    ("PPO-GM-0203", "CMP-0121", "guided_weapon_portfolio", "Cheongung, long-range SAM, 130mm guided rocket, KGGB, Hae-gung and Hae-sung", "SRC-GM-0007", "LIG official guided weapons page lists multiple guided weapon products.", "4", "partial"),
    ("PPO-GM-0204", "CMP-0101", "radar_dependency", "L-SAM and M-SAM multi-function radar", "SRC-GM-0006", "Hanwha Systems official page describes L-SAM MFR and M-SAM MFR.", "4", "confirmed"),
    ("PPO-GM-0205", "CMP-0108", "warhead_candidate", "Cheongeom warhead preferred-bidder evidence", "SRC-GM-0014", "Yonhap report quoting DAPA identifies Poongsan for the LAH air-to-ground missile warhead.", "3", "needs_review"),
    ("PPO-GM-0206", "CMP-0005", "platform_context", "LAH platform has air-to-ground guided missile payload capability", "SRC-GM-0016", "KAI official LAH page lists air-to-ground guided missile armament capability.", "4", "confirmed"),
    ("PPO-GM-0207", "CMP-0123", "testing_certification", "WITU joint qualification testing for ammunition and propellants", "SRC-GM-0018", "WITU cooperation source describes joint qualification testing and life-cycle research.", "3", "partial"),
]


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def download(url: str, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.stat().st_size > 0:
        return

    tmp = Path(tempfile.mkstemp(prefix=path.name, suffix=".tmp")[1])
    try:
        request = Request(url, headers={"User-Agent": USER_AGENT})
        with urlopen(request, timeout=20) as response:
            tmp.write_bytes(response.read())
    except Exception:
        tmp.unlink(missing_ok=True)
        tmp = Path(tempfile.mkstemp(prefix=path.name, suffix=".tmp")[1])
        try:
            subprocess.run(
                [
                    "curl",
                    "--http1.1",
                    "--retry",
                    "2",
                    "--retry-delay",
                    "1",
                    "--connect-timeout",
                    "10",
                    "--max-time",
                    "30",
                    "-fsSL",
                    "--compressed",
                    "-A",
                    USER_AGENT,
                    "-o",
                    str(tmp),
                    url,
                ],
                check=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
            )
        except Exception:
            tmp.unlink(missing_ok=True)
            raise

    if tmp.stat().st_size == 0:
        tmp.unlink(missing_ok=True)
        raise RuntimeError(f"empty download: {url}")
    tmp.replace(path)


def read_csv(filename: str) -> tuple[list[str], list[dict[str, str]]]:
    path = PROCESSED / filename
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        return list(reader.fieldnames or []), list(reader)


def write_csv(filename: str, fieldnames: list[str], rows: list[dict[str, str]]) -> None:
    path = PROCESSED / filename
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow({field: row.get(field, "") for field in fieldnames})


def upsert(filename: str, key: str, new_rows: list[dict[str, str]]) -> None:
    fieldnames, rows = read_csv(filename)
    by_key = {row[key]: row for row in rows}
    order = [row[key] for row in rows]

    for row in new_rows:
        normalized = {field: row.get(field, "") for field in fieldnames}
        row_key = normalized[key]
        if row_key not in by_key:
            order.append(row_key)
        by_key[row_key] = normalized

    write_csv(filename, fieldnames, [by_key[row_key] for row_key in order])


def upsert_composite(filename: str, keys: list[str], new_rows: list[dict[str, str]]) -> None:
    fieldnames, rows = read_csv(filename)

    def key_for(row: dict[str, str]) -> tuple[str, ...]:
        return tuple(row.get(key, "") for key in keys)

    by_key = {key_for(row): row for row in rows}
    order = [key_for(row) for row in rows]

    for row in new_rows:
        normalized = {field: row.get(field, "") for field in fieldnames}
        row_key = key_for(normalized)
        if row_key not in by_key:
            order.append(row_key)
        by_key[row_key] = normalized

    write_csv(filename, fieldnames, [by_key[row_key] for row_key in order])


def tuple_rows(headers: list[str], values: list[tuple[str, ...]]) -> list[dict[str, str]]:
    return [dict(zip(headers, row, strict=True)) for row in values]


def collect_sources() -> tuple[list[dict[str, str]], list[dict[str, str]]]:
    source_rows: list[dict[str, str]] = []
    manifest_rows: list[dict[str, str]] = []
    for source in SOURCES:
        local_path = source["local_path"]
        absolute_path = BASE / local_path
        print(f"collecting {source['source_id']} {source['publisher']}")
        download(source["source_url"], absolute_path)
        digest = sha256(absolute_path)
        source_rows.append(
            {
                **source,
                "collected_at": COLLECTED_AT,
                "sha256": digest,
            }
        )
        manifest_rows.append(
            {
                "source_id": source["source_id"],
                "local_path": local_path,
                "sha256": digest,
                "captured_at": COLLECTED_AT,
                "capture_method": "scripted_http_download",
                "notes": source["notes"],
            }
        )
    return source_rows, manifest_rows


def build_graph_nodes() -> list[dict[str, str]]:
    nodes: list[dict[str, str]] = []
    for row in COMPANIES:
        nodes.append(
            {
                "node_id": row["company_id"],
                "node_type": "company",
                "label": row["company_name_en"],
                "source_id": row["source_id"],
                "confidence": row["confidence"],
                "verification_status": row["verification_status"],
            }
        )
    for row in PROGRAMS:
        nodes.append(
            {
                "node_id": row["program_id"],
                "node_type": "program",
                "label": row["program_name"],
                "source_id": row["source_id"],
                "confidence": "5" if row["source_id"].startswith("SRC-GM-000") else "4",
                "verification_status": row["status"],
            }
        )
    for part in PARTS:
        nodes.append(
            {
                "node_id": part[0],
                "node_type": "part",
                "label": part[1],
                "source_id": part[6],
                "confidence": "4",
                "verification_status": "partial",
            }
        )
    for material in MATERIALS:
        nodes.append(
            {
                "node_id": material[0],
                "node_type": "material",
                "label": material[1],
                "source_id": material[5],
                "confidence": "4",
                "verification_status": "partial",
            }
        )
    for process in PROCESSES:
        nodes.append(
            {
                "node_id": process[0],
                "node_type": "process",
                "label": process[1],
                "source_id": process[4],
                "confidence": "4",
                "verification_status": "partial",
            }
        )
    for contract in CONTRACTS:
        nodes.append(
            {
                "node_id": contract["contract_id"],
                "node_type": "contract",
                "label": contract["contract_name"],
                "source_id": contract["source_id"],
                "confidence": contract["confidence"],
                "verification_status": contract["verification_status"],
            }
        )
    for event in RISK_EVENTS:
        nodes.append(
            {
                "node_id": event[0],
                "node_type": "risk_event",
                "label": event[12],
                "source_id": event[13],
                "confidence": event[15],
                "verification_status": event[16],
            }
        )
    return nodes


def build_graph_edges() -> list[dict[str, str]]:
    edges: list[dict[str, str]] = []
    for rel in RELATIONSHIPS:
        (
            rel_id,
            source_company,
            target_company,
            rel_type,
            program,
            contract,
            part,
            material,
            process,
            _status,
            _start,
            _end,
            source_id,
            _evidence,
            confidence,
            _note,
        ) = rel
        verification = "confirmed" if confidence == "5" else "partial"
        edges.append(
            {
                "edge_id": rel_id,
                "source_node_id": source_company,
                "target_node_id": target_company,
                "edge_type": rel_type,
                "source_id": source_id,
                "confidence": confidence,
                "verification_status": verification,
            }
        )
        if program:
            edges.append(
                {
                    "edge_id": f"{rel_id}-PROGRAM",
                    "source_node_id": source_company,
                    "target_node_id": program,
                    "edge_type": "participates_in",
                    "source_id": source_id,
                    "confidence": confidence,
                    "verification_status": verification,
                }
            )
        if contract:
            edges.append(
                {
                    "edge_id": f"{rel_id}-CONTRACT",
                    "source_node_id": source_company,
                    "target_node_id": contract,
                    "edge_type": "has_contract",
                    "source_id": source_id,
                    "confidence": confidence,
                    "verification_status": verification,
                }
            )
        if part:
            edges.append(
                {
                    "edge_id": f"{rel_id}-PART",
                    "source_node_id": target_company,
                    "target_node_id": part,
                    "edge_type": "linked_part",
                    "source_id": source_id,
                    "confidence": confidence,
                    "verification_status": verification,
                }
            )
        if material:
            edges.append(
                {
                    "edge_id": f"{rel_id}-MATERIAL",
                    "source_node_id": target_company,
                    "target_node_id": material,
                    "edge_type": "linked_material",
                    "source_id": source_id,
                    "confidence": confidence,
                    "verification_status": verification,
                }
            )
        if process:
            edges.append(
                {
                    "edge_id": f"{rel_id}-PROCESS",
                    "source_node_id": target_company,
                    "target_node_id": process,
                    "edge_type": "linked_process",
                    "source_id": source_id,
                    "confidence": confidence,
                    "verification_status": verification,
                }
            )

    for contract in CONTRACTS:
        if contract["counterparty_company_id"]:
            edges.append(
                {
                    "edge_id": f"CTR-EDGE-{contract['contract_id']}-COUNTERPARTY",
                    "source_node_id": contract["contract_id"],
                    "target_node_id": contract["counterparty_company_id"],
                    "edge_type": "counterparty",
                    "source_id": contract["source_id"],
                    "confidence": contract["confidence"],
                    "verification_status": contract["verification_status"],
                }
            )
        if contract["program_id"]:
            edges.append(
                {
                    "edge_id": f"CTR-EDGE-{contract['contract_id']}-PROGRAM",
                    "source_node_id": contract["contract_id"],
                    "target_node_id": contract["program_id"],
                    "edge_type": "covers_program",
                    "source_id": contract["source_id"],
                    "confidence": contract["confidence"],
                    "verification_status": contract["verification_status"],
                }
            )
    return edges


def main() -> int:
    source_rows, manifest_rows = collect_sources()

    upsert("sources.csv", "source_id", source_rows)
    upsert("evidence_manifest.csv", "source_id", manifest_rows)
    upsert("companies.csv", "company_id", COMPANIES)
    upsert("programs.csv", "program_id", PROGRAMS)
    upsert(
        "parts.csv",
        "part_id",
        tuple_rows(
            ["part_id", "part_name", "part_category", "engine_zone", "criticality", "substitutability", "source_id"],
            PARTS,
        ),
    )
    upsert(
        "materials.csv",
        "material_id",
        tuple_rows(
            ["material_id", "material_name", "material_group", "price_risk", "export_control_risk", "source_id"],
            MATERIALS,
        ),
    )
    upsert(
        "processes.csv",
        "process_id",
        tuple_rows(
            ["process_id", "process_name", "certification_required", "bottleneck_risk", "source_id"],
            PROCESSES,
        ),
    )
    upsert("contracts.csv", "contract_id", CONTRACTS)
    upsert(
        "relationships.csv",
        "relationship_id",
        tuple_rows(
            [
                "relationship_id",
                "source_company_id",
                "target_company_id",
                "relationship_type",
                "program_id",
                "contract_id",
                "part_id",
                "material_id",
                "process_id",
                "relationship_status",
                "start_date",
                "end_date",
                "source_id",
                "evidence_text",
                "confidence",
                "note",
            ],
            RELATIONSHIPS,
        ),
    )
    upsert(
        "risk_events.csv",
        "event_id",
        tuple_rows(
            [
                "event_id",
                "event_date",
                "published_date",
                "event_type",
                "company_id",
                "program_id",
                "part_id",
                "material_id",
                "process_id",
                "impact_axis",
                "impact_score",
                "active_status",
                "summary",
                "source_id",
                "evidence_text",
                "confidence",
                "verification_status",
            ],
            RISK_EVENTS,
        ),
    )
    upsert_composite(
        "risk_features.csv",
        ["company_id", "program_id", "part_id", "material_id"],
        tuple_rows(
            [
                "company_id",
                "program_id",
                "part_id",
                "material_id",
                "criticality_score",
                "substitutability_score",
                "customer_concentration_score",
                "material_volatility_score",
                "certification_dependency_score",
                "geo_exposure_score",
                "evidence_coverage_score",
                "overall_priority",
                "source_id",
                "notes",
            ],
            RISK_FEATURES,
        ),
    )
    upsert(
        "partner_profile_observations.csv",
        "observation_id",
        tuple_rows(
            [
                "observation_id",
                "company_id",
                "observation_type",
                "value",
                "source_id",
                "evidence_text",
                "confidence",
                "verification_status",
            ],
            PARTNER_OBSERVATIONS,
        ),
    )
    upsert("graph_nodes.csv", "node_id", build_graph_nodes())
    upsert("graph_edges.csv", "edge_id", build_graph_edges())

    print(f"Collected {len(source_rows)} web sources into raw/guided_missile")
    print("Updated processed CSV tables for guided-missile supply chain data")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
