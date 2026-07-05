#!/usr/bin/env python3
"""Collect public web evidence for Hanwha Aerospace ground-fire supply chain.

The script follows add1/instruction.md:
- raw originals are stored under raw/ground_fire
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
        "source_id": "SRC-GF-0001",
        "source_type": "website",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha Aerospace LAND product page",
        "published_date": "",
        "source_url": "https://m.hanwhaaerospace.com/kor/whatwedo/product/land.do",
        "local_path": "raw/ground_fire/hanwha_official/hanwha_land_products.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official product page used to define ground-fire system scope.",
    },
    {
        "source_id": "SRC-GF-0002",
        "source_type": "press_release",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha Aerospace expands Chunmoo partnership with Estonia",
        "published_date": "",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-to-supply-three-additional-chunmoo-multiple-rocket-launchers-to-estonia.do",
        "local_path": "raw/ground_fire/export_programs/hanwha_estonia_chunmoo_additional_launchers.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Chunmoo export contract evidence for Estonia.",
    },
    {
        "source_id": "SRC-GF-0003",
        "source_type": "press_release",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha Aerospace signs contract to produce Chunmoo missile in Poland",
        "published_date": "",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-signs-contract-to-produce-chunmoo-missile-in-poland.do",
        "local_path": "raw/ground_fire/export_programs/hanwha_poland_cgr080_production.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Homar-K/CGR-080 local production evidence.",
    },
    {
        "source_id": "SRC-GF-0004",
        "source_type": "website",
        "publisher": "Hanwha Systems",
        "title": "Hanwha Systems land defense business page",
        "published_date": "",
        "source_url": "https://www.hanwhasystems.com/kr/business/defense/land.do",
        "local_path": "raw/ground_fire/partner_product_pages/hanwha_systems_land.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official land battlefield system and fire-control context.",
    },
    {
        "source_id": "SRC-GF-0005",
        "source_type": "website",
        "publisher": "Hyundai WIA",
        "title": "Hyundai WIA defense ground weapons page",
        "published_date": "",
        "source_url": "https://en.hyundai-wia.com/business/defense_ground_01.asp",
        "local_path": "raw/ground_fire/partner_product_pages/hyundai_wia_defense_ground.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official artillery armament page with K9 and K55A1 references.",
    },
    {
        "source_id": "SRC-GF-0006",
        "source_type": "website",
        "publisher": "STX Engine",
        "title": "STX Engine MT881 military engine page",
        "published_date": "",
        "source_url": "https://m.stxengine.co.kr/mkor/html/biz/military/army_03.aspx",
        "local_path": "raw/ground_fire/partner_product_pages/stx_engine_mt881.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official MT881 engine page showing K-9 and K-10 applied equipment.",
    },
    {
        "source_id": "SRC-GF-0007",
        "source_type": "press_release",
        "publisher": "SNT Motiv",
        "title": "SNT defense business press release mentioning K9 transmission and 120mm self-propelled mortar",
        "published_date": "",
        "source_url": "https://www.sntmotiv.com/kor/prcenter/news.html?bbsData=bm89MTg5NQ%3D%3D%7C%7C&code=share_notice&mode=view&p=&page=8&search=&searchstring=",
        "local_path": "raw/ground_fire/partner_product_pages/snt_k9_transmission_120mm_mortar.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official group press release used for SNT K9 transmission and mortar context.",
    },
    {
        "source_id": "SRC-GF-0008",
        "source_type": "website",
        "publisher": "SNT Dynamics",
        "title": "SNT Dynamics main defense business page",
        "published_date": "",
        "source_url": "https://www.hisntd.com/eng/main/main.html",
        "local_path": "raw/ground_fire/partner_product_pages/snt_dynamics_main.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official defense products and powerpack business context.",
    },
    {
        "source_id": "SRC-GF-0009",
        "source_type": "website",
        "publisher": "MNC Solution",
        "title": "MNC Solution defense turret products",
        "published_date": "",
        "source_url": "https://www.mncsolution.com/kr/products/defense/turret",
        "local_path": "raw/ground_fire/partner_product_pages/mnc_solution_turret.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official page for K9 gun/turret drive and suspension references.",
    },
    {
        "source_id": "SRC-GF-0010",
        "source_type": "newsroom",
        "publisher": "POSCO",
        "title": "POSCO newsroom article mentioning K9 armor steel",
        "published_date": "",
        "source_url": "https://newsroom.posco.com/kr/%ED%8F%AC%EC%8A%A4%EC%BD%94%EC%97%90%EB%8F%84-bts%EA%B0%80-%EC%9E%88%EB%8B%A4/",
        "local_path": "raw/ground_fire/partner_product_pages/posco_k9_armor_steel.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official newsroom article used for K9 armor steel material evidence.",
    },
    {
        "source_id": "SRC-GF-0011",
        "source_type": "website",
        "publisher": "Samyang Comtech",
        "title": "Samyang Comtech bulletproof protection page",
        "published_date": "",
        "source_url": "https://samyangct.com/bulletproof-protection/",
        "local_path": "raw/ground_fire/partner_product_pages/samyang_comtech_bulletproof.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official page used for Chunmoo add-on armor evidence.",
    },
    {
        "source_id": "SRC-GF-0012",
        "source_type": "website",
        "publisher": "Poongsan",
        "title": "Poongsan military ammunition page",
        "published_date": "",
        "source_url": "https://www.poongsan.co.kr/en/product/special/military",
        "local_path": "raw/ground_fire/partner_product_pages/poongsan_military_ammunition.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official ammunition page used for 155mm projectile and ammunition metal context.",
    },
    {
        "source_id": "SRC-GF-0013",
        "source_type": "website",
        "publisher": "HD Hyundai Engine",
        "title": "HD Hyundai Engine history page",
        "published_date": "",
        "source_url": "https://www.hd-hyundaiengine.com/en/about-us/history/",
        "local_path": "raw/ground_fire/partner_product_pages/hd_hyundai_engine_history.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official engine history page; supports engine capability only, not direct Hanwha supply confirmation.",
    },
    {
        "source_id": "SRC-GF-0014",
        "source_type": "press_release",
        "publisher": "Allison Transmission",
        "title": "Allison Transmission selected for Hanwha armored vehicle project",
        "published_date": "",
        "source_url": "https://www.allisontransmission.com/newsroom/article/2023/10/18/allison-transmission-selected-for-australian-armored-vehicle-project-as-part-of-hanwha-s-redback",
        "local_path": "raw/ground_fire/partner_product_pages/allison_hanwha_k9_family.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official Allison release mentioning Hanwha and K9 family transmission history.",
    },
    {
        "source_id": "SRC-GF-0015",
        "source_type": "website",
        "publisher": "Korea Defense Industry",
        "title": "Korea Defense Industry 230mm rocket page",
        "published_date": "",
        "source_url": "https://www.koreadefenseindustry.com/home/content.do?menu_cd=000046",
        "local_path": "raw/ground_fire/partner_product_pages/kdi_230mm_rocket.html",
        "access_level": "public",
        "reliability": "4",
        "notes": "Official 230mm rocket product evidence.",
    },
    {
        "source_id": "SRC-GF-0016",
        "source_type": "industry_database",
        "publisher": "Defense-Korea / KDIA",
        "title": "Chunmoo guided rocket and missiles product database page",
        "published_date": "",
        "source_url": "https://defense-korea.com/web/prdct/view?CMPNY_SEQ=&PRDCT_SEQ=1080&pageIndex=1&pageUnit=10&searchCate1=53&searchCate2=54&searchCondition=ALL&searchKeyword2=rocket&searchOrder=ASC&topSearchKeyword=",
        "local_path": "raw/ground_fire/partner_product_pages/defense_korea_chunmoo_guided_rocket.html",
        "access_level": "public",
        "reliability": "3",
        "notes": "Public industry product database; used as secondary product evidence.",
    },
    {
        "source_id": "SRC-GF-0017",
        "source_type": "government_press_release",
        "publisher": "Polish Ministry of National Defence",
        "title": "Poland becomes a rocket manufacturer - Homar-K contract",
        "published_date": "",
        "source_url": "https://www.gov.pl/web/national-defence/poland-becomes-a-rocket-manufacturer-the-homar-k-contract-signed",
        "local_path": "raw/ground_fire/export_programs/poland_mod_homar_k_contract.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Government evidence for Hanwha WB Advanced Systems and CGR-080 production.",
    },
    {
        "source_id": "SRC-GF-0018",
        "source_type": "website",
        "publisher": "Hanwha Aerospace Europe",
        "title": "EC3 Homar-K agreement signing ceremony",
        "published_date": "",
        "source_url": "https://hanwha-aerospace.eu/ec3-homar-k-agreement-signing-ceremony/",
        "local_path": "raw/ground_fire/export_programs/hanwha_aerospace_europe_homar_k_ec3.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official Hanwha Europe page naming HSW, Jelcz, and WB Group in Homar-K context.",
    },
    {
        "source_id": "SRC-GF-0019",
        "source_type": "press_release",
        "publisher": "Huta Stalowa Wola",
        "title": "Huta Stalowa Wola and Hanwha Aerospace increase cooperation",
        "published_date": "",
        "source_url": "https://www.hsw.pl/en/news/huta-stalowa-wola-and-hanwha-aerospace-increase-cooperation/",
        "local_path": "raw/ground_fire/export_programs/hsw_hanwha_cooperation.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official HSW evidence for Homar-K launcher production/localization and K9/Krab cooperation.",
    },
    {
        "source_id": "SRC-GF-0020",
        "source_type": "press_release",
        "publisher": "Hanwha Aerospace",
        "title": "Hanwha Aerospace secures first contract to supply Chunmoo MRLS to Norway",
        "published_date": "",
        "source_url": "https://www.hanwha.com/newsroom/news/press-releases/hanwha-aerospace-secures-first-contract-to-supply-chunmoo-mrls-to-norway.do",
        "local_path": "raw/ground_fire/export_programs/hanwha_norway_chunmoo_contract.html",
        "access_level": "public",
        "reliability": "5",
        "notes": "Official 2026 Norway Chunmoo contract evidence.",
    },
]


COMPANIES = [
    {
        "company_id": "CMP-0101",
        "company_name": "한화시스템",
        "company_name_en": "Hanwha Systems",
        "type": "affiliate_supplier",
        "country": "KR",
        "role_summary": "Land battlefield system, fire-control, and electronics context for Hanwha land weapon systems.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.hanwhasystems.com",
        "source_id": "SRC-GF-0004",
        "evidence_text": "Official land defense page describes integrated battlefield systems and land weapon system electronics.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0102",
        "company_name": "현대위아",
        "company_name_en": "Hyundai WIA",
        "type": "supplier",
        "country": "KR",
        "role_summary": "Artillery armament supplier candidate for K9/K55A1 ground systems.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://en.hyundai-wia.com",
        "source_id": "SRC-GF-0005",
        "evidence_text": "Official defense ground page lists K9 and K55A1 howitzer armament products.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0103",
        "company_name": "STX엔진",
        "company_name_en": "STX Engine",
        "type": "supplier",
        "country": "KR",
        "role_summary": "MT881 engine supplier candidate for K9 and K10 platforms.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.stxengine.co.kr",
        "source_id": "SRC-GF-0006",
        "evidence_text": "Official MT881 page identifies applied equipment as K-9 and K-10.",
        "confidence": "4",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0104",
        "company_name": "SNT다이내믹스",
        "company_name_en": "SNT Dynamics",
        "type": "supplier",
        "country": "KR",
        "role_summary": "Powertrain and weapons supplier candidate, including K9 transmission and 120mm self-propelled mortar context.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.hisntd.com",
        "source_id": "SRC-GF-0007",
        "evidence_text": "SNT official press material mentions K9 automatic transmission and 120mm self-propelled mortar.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0105",
        "company_name": "엠앤씨솔루션",
        "company_name_en": "MNC Solution",
        "type": "supplier",
        "country": "KR",
        "role_summary": "K9 gun/turret drive system and suspension supplier candidate.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.mncsolution.com",
        "source_id": "SRC-GF-0009",
        "evidence_text": "Official defense turret page lists K9 gun/turret drive systems and suspension products.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0106",
        "company_name": "포스코",
        "company_name_en": "POSCO",
        "type": "material_supplier",
        "country": "KR",
        "role_summary": "Armor steel material supplier candidate for K9.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.posco.co.kr",
        "source_id": "SRC-GF-0010",
        "evidence_text": "POSCO newsroom describes K9 armor steel application.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0107",
        "company_name": "삼양컴텍",
        "company_name_en": "Samyang Comtech",
        "type": "supplier",
        "country": "KR",
        "role_summary": "Ballistic and add-on armor supplier candidate for export Chunmoo.",
        "public_private": "private",
        "business_number": "",
        "corporate_number": "",
        "website": "https://samyangct.com",
        "source_id": "SRC-GF-0011",
        "evidence_text": "Official bulletproof protection page lists add-on plates for export Chunmoo.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0108",
        "company_name": "풍산",
        "company_name_en": "Poongsan",
        "type": "supplier",
        "country": "KR",
        "role_summary": "Ammunition and 155mm projectile supplier candidate.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.poongsan.co.kr",
        "source_id": "SRC-GF-0012",
        "evidence_text": "Official military ammunition page describes ammunition from small caliber to 155mm howitzer projectiles.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0109",
        "company_name": "HD현대인프라코어",
        "company_name_en": "HD Hyundai Infracore / HD Hyundai Engine",
        "type": "supplier_candidate",
        "country": "KR",
        "role_summary": "Engine capability candidate; direct K239/Hanwha supply edge still needs primary confirmation.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.hd-hyundaiengine.com",
        "source_id": "SRC-GF-0013",
        "evidence_text": "Official history page supports DV11 engine capability context.",
        "confidence": "4",
        "verification_status": "needs_review",
    },
    {
        "company_id": "CMP-0110",
        "company_name": "앨리슨 트랜스미션",
        "company_name_en": "Allison Transmission",
        "type": "supplier",
        "country": "US",
        "role_summary": "Transmission supplier for Hanwha/K9 family context.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.allisontransmission.com",
        "source_id": "SRC-GF-0014",
        "evidence_text": "Official Allison release states it has supplied transmissions for Hanwha's K9 family.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0111",
        "company_name": "코리아디펜스인더스트리",
        "company_name_en": "Korea Defense Industry",
        "type": "supplier_candidate",
        "country": "KR",
        "role_summary": "230mm rocket manufacturer candidate for Chunmoo ammunition layer.",
        "public_private": "private",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.koreadefenseindustry.com",
        "source_id": "SRC-GF-0015",
        "evidence_text": "Official page describes 230mm rocket product capabilities.",
        "confidence": "4",
        "verification_status": "partial",
    },
    {
        "company_id": "CMP-0112",
        "company_name": "WB그룹",
        "company_name_en": "WB Group / WB Electronics",
        "type": "partner",
        "country": "PL",
        "role_summary": "Polish partner in Homar-K and CGR-080 local production ecosystem.",
        "public_private": "private",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.wbgroup.pl",
        "source_id": "SRC-GF-0017",
        "evidence_text": "Polish government page identifies Hanwha WB Advanced Systems and WB Electronics in the Homar-K contract context.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0113",
        "company_name": "한화 WB 어드밴스드 시스템",
        "company_name_en": "Hanwha WB Advanced Systems",
        "type": "joint_venture",
        "country": "PL",
        "role_summary": "Hanwha/WB joint venture for Polish CGR-080 production.",
        "public_private": "private",
        "business_number": "",
        "corporate_number": "",
        "website": "",
        "source_id": "SRC-GF-0017",
        "evidence_text": "Polish government page names Hanwha WB Advanced Systems LLC as a Homar-K contract party.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0114",
        "company_name": "후타 스탈로바 볼라",
        "company_name_en": "Huta Stalowa Wola",
        "type": "partner",
        "country": "PL",
        "role_summary": "Homar-K launcher and localization partner; K9/Krab cooperation context.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.hsw.pl",
        "source_id": "SRC-GF-0019",
        "evidence_text": "HSW official release describes increased cooperation with Hanwha Aerospace.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0115",
        "company_name": "옐치",
        "company_name_en": "Jelcz",
        "type": "partner",
        "country": "PL",
        "role_summary": "Homar-K vehicle/chassis partner candidate in Polish localization ecosystem.",
        "public_private": "public",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.jelcz.com.pl",
        "source_id": "SRC-GF-0018",
        "evidence_text": "Hanwha Aerospace Europe page names Jelcz in the Homar-K EC3 agreement context.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0116",
        "company_name": "에스토니아 국방투자센터",
        "company_name_en": "Estonian Centre for Defence Investments",
        "type": "government_customer",
        "country": "EE",
        "role_summary": "Chunmoo export customer/procurement authority.",
        "public_private": "government",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.kaitseinvesteeringud.ee",
        "source_id": "SRC-GF-0002",
        "evidence_text": "Hanwha official release identifies ECDI in the Estonia Chunmoo G2G contract context.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0117",
        "company_name": "폴란드 국방부",
        "company_name_en": "Polish Ministry of National Defence",
        "type": "government_customer",
        "country": "PL",
        "role_summary": "Homar-K customer and public contract source.",
        "public_private": "government",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.gov.pl/web/national-defence",
        "source_id": "SRC-GF-0017",
        "evidence_text": "Polish Ministry of National Defence published Homar-K contract details.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "company_id": "CMP-0118",
        "company_name": "노르웨이 국방물자청",
        "company_name_en": "Norwegian Defence Materiel Agency",
        "type": "government_customer",
        "country": "NO",
        "role_summary": "2026 Chunmoo export customer/procurement authority.",
        "public_private": "government",
        "business_number": "",
        "corporate_number": "",
        "website": "https://www.fma.no",
        "source_id": "SRC-GF-0020",
        "evidence_text": "Hanwha official release identifies NDMA as the Chunmoo contract counterparty.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
]


PROGRAMS = [
    {
        "program_id": "PRG-0101",
        "program_name": "K9 Self-Propelled Howitzer",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "K9 tracked 155mm self-propelled howitzer",
        "civil_defense": "defense",
        "hanwha_role": "system_integrator",
        "status": "active",
        "source_id": "SRC-GF-0001",
        "evidence_text": "Hanwha Aerospace LAND product page lists K9 self-propelled howitzer.",
    },
    {
        "program_id": "PRG-0102",
        "program_name": "K10 Ammunition Resupply Vehicle",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "K10 ammunition resupply vehicle",
        "civil_defense": "defense",
        "hanwha_role": "system_integrator",
        "status": "active",
        "source_id": "SRC-GF-0001",
        "evidence_text": "Hanwha Aerospace LAND product page lists K10 ammunition resupply vehicle.",
    },
    {
        "program_id": "PRG-0103",
        "program_name": "K239 Chunmoo Multiple Rocket Launcher",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "Chunmoo multiple rocket launcher system",
        "civil_defense": "defense",
        "hanwha_role": "system_integrator",
        "status": "active",
        "source_id": "SRC-GF-0001",
        "evidence_text": "Hanwha Aerospace LAND product page and export releases identify Chunmoo as a Hanwha multiple rocket launcher system.",
    },
    {
        "program_id": "PRG-0104",
        "program_name": "Homar-K Polish Chunmoo Localization",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0117",
        "aircraft_or_platform": "Homar-K / Chunmoo localized launcher and CGR-080 production",
        "civil_defense": "defense",
        "hanwha_role": "localization_partner",
        "status": "active",
        "source_id": "SRC-GF-0017",
        "evidence_text": "Polish government page describes CGR-080 production in Poland through Hanwha WB Advanced Systems.",
    },
    {
        "program_id": "PRG-0105",
        "program_name": "K55A1/K56 Self-Propelled Artillery Family",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "K55A1 self-propelled howitzer and K56 ammunition vehicle",
        "civil_defense": "defense",
        "hanwha_role": "system_or_upgrade_provider",
        "status": "active",
        "source_id": "SRC-GF-0001",
        "evidence_text": "Hanwha Aerospace LAND product page lists K55A1 and K56.",
    },
    {
        "program_id": "PRG-0106",
        "program_name": "K105A1 Wheeled Self-Propelled Howitzer",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "K105A1 wheeled self-propelled howitzer",
        "civil_defense": "defense",
        "hanwha_role": "system_integrator",
        "status": "active",
        "source_id": "SRC-GF-0001",
        "evidence_text": "Hanwha Aerospace LAND product page lists K105A1.",
    },
    {
        "program_id": "PRG-0107",
        "program_name": "120mm Self-Propelled Mortar",
        "engine_family": "ground_fire",
        "customer_company_id": "CMP-0006",
        "aircraft_or_platform": "120mm self-propelled mortar",
        "civil_defense": "defense",
        "hanwha_role": "system_or_component_context",
        "status": "active",
        "source_id": "SRC-GF-0001",
        "evidence_text": "Hanwha Aerospace LAND product page lists 120mm self-propelled mortar.",
    },
]


PARTS = [
    ("PRT-0101", "K9 155mm howitzer armament", "weapon_system", "artillery", "high", "limited", "SRC-GF-0005"),
    ("PRT-0102", "K9/K10 MT881 engine", "engine", "powerpack", "high", "limited", "SRC-GF-0006"),
    ("PRT-0103", "K9 automatic transmission", "transmission", "powerpack", "high", "limited", "SRC-GF-0007"),
    ("PRT-0104", "K9 gun and turret drive system", "drive_system", "turret", "high", "limited", "SRC-GF-0009"),
    ("PRT-0105", "K9 hydropneumatic suspension", "suspension", "mobility", "high", "limited", "SRC-GF-0009"),
    ("PRT-0106", "K9 armor steel plate", "armor", "hull", "high", "limited", "SRC-GF-0010"),
    ("PRT-0107", "Chunmoo add-on armor", "armor", "cab", "medium", "limited", "SRC-GF-0011"),
    ("PRT-0108", "Chunmoo 230mm rocket", "munition", "rocket", "high", "limited", "SRC-GF-0015"),
    ("PRT-0109", "Chunmoo CGR-080 guided rocket", "munition", "guided_rocket", "high", "limited", "SRC-GF-0002"),
    ("PRT-0110", "Chunmoo CTM-290 tactical missile", "munition", "missile", "high", "limited", "SRC-GF-0002"),
    ("PRT-0111", "Homar-K Jelcz chassis and launcher carrier", "vehicle_chassis", "mobility", "high", "limited", "SRC-GF-0018"),
    ("PRT-0112", "Land fire-control and battlefield electronics", "electronics", "fire_control", "high", "limited", "SRC-GF-0004"),
    ("PRT-0113", "DV11 diesel engine", "engine", "powerpack", "high", "needs_review", "SRC-GF-0013"),
    ("PRT-0114", "Allison K9 family transmission", "transmission", "powerpack", "high", "limited", "SRC-GF-0014"),
    ("PRT-0115", "120mm self-propelled mortar weapon component", "weapon_system", "mortar", "high", "limited", "SRC-GF-0007"),
    ("PRT-0116", "155mm howitzer projectile", "munition", "ammunition", "high", "limited", "SRC-GF-0012"),
]


MATERIALS = [
    ("MAT-0101", "Armor steel plate", "armor_steel", "medium", "medium", "SRC-GF-0010"),
    ("MAT-0102", "Ballistic ceramic and polymer composite armor", "composite_armor", "medium", "medium", "SRC-GF-0011"),
    ("MAT-0103", "Ammunition metal inputs", "munition_metals", "medium", "medium", "SRC-GF-0012"),
]


PROCESSES = [
    ("PCS-0101", "Armor steel production and plate processing", "defense_quality_approval", "medium", "SRC-GF-0010"),
    ("PCS-0102", "Launcher and vehicle final integration", "defense_acceptance", "high", "SRC-GF-0001"),
    ("PCS-0103", "Ammunition manufacturing", "defense_quality_approval", "high", "SRC-GF-0012"),
    ("PCS-0104", "Fire-control and battlefield system integration", "defense_software_and_system_acceptance", "high", "SRC-GF-0004"),
    ("PCS-0105", "Hydraulic drive and suspension manufacturing", "defense_quality_approval", "high", "SRC-GF-0009"),
]


CONTRACTS = [
    {
        "contract_id": "CTR-0101",
        "contract_name": "Estonia additional Chunmoo launchers",
        "counterparty_company_id": "CMP-0116",
        "program_id": "PRG-0103",
        "start_date": "",
        "end_date": "",
        "value_krw": "",
        "value_original": "",
        "currency": "",
        "part_scope": "Three additional Chunmoo launchers and referenced guided rocket/missile package context",
        "delivery_status": "planned",
        "source_id": "SRC-GF-0002",
        "evidence_text": "Hanwha official release says it will supply three additional Chunmoo launchers to Estonia after a G2G contract.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0102",
        "contract_name": "Poland Homar-K CGR-080 production contract",
        "counterparty_company_id": "CMP-0117",
        "program_id": "PRG-0104",
        "start_date": "",
        "end_date": "2029",
        "value_krw": "",
        "value_original": "approximately 4 billion",
        "currency": "USD",
        "part_scope": "CGR-080 guided rocket local production through Hanwha WB Advanced Systems",
        "delivery_status": "active",
        "source_id": "SRC-GF-0017",
        "evidence_text": "Polish government release says the Homar-K contract supports Polish rocket production and names Hanwha WB Advanced Systems.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0103",
        "contract_name": "HSW-Hanwha Homar-K and K9/Krab cooperation",
        "counterparty_company_id": "CMP-0114",
        "program_id": "PRG-0104",
        "start_date": "",
        "end_date": "",
        "value_krw": "",
        "value_original": "",
        "currency": "",
        "part_scope": "Homar-K launcher production/localization and K9/Krab component cooperation",
        "delivery_status": "active",
        "source_id": "SRC-GF-0019",
        "evidence_text": "HSW official release describes increased cooperation with Hanwha Aerospace.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
    {
        "contract_id": "CTR-0104",
        "contract_name": "Norway Chunmoo MRLS contract",
        "counterparty_company_id": "CMP-0118",
        "program_id": "PRG-0103",
        "start_date": "2026-01-30",
        "end_date": "",
        "value_krw": "",
        "value_original": "approximately 922 million",
        "currency": "USD",
        "part_scope": "16 Chunmoo launchers and guided missile package",
        "delivery_status": "planned",
        "source_id": "SRC-GF-0020",
        "evidence_text": "Hanwha official release says the Norway contract covers 16 Chunmoo launchers and a guided missile package valued at approximately $922 million.",
        "confidence": "5",
        "verification_status": "confirmed",
    },
]


RELATIONSHIPS = [
    ("REL-0101", "CMP-0001", "CMP-0102", "supplier", "PRG-0101", "", "PRT-0101", "", "", "current", "", "", "SRC-GF-0005", "Hyundai WIA official page lists K9/K55A1 howitzer armament products.", "4", "Applied-model evidence; direct Hanwha procurement contract not public."),
    ("REL-0102", "CMP-0001", "CMP-0103", "supplier", "PRG-0101", "", "PRT-0102", "", "", "current", "", "", "SRC-GF-0006", "STX official MT881 page lists K-9 and K-10 as applied equipment.", "4", "Official applied-equipment evidence."),
    ("REL-0103", "CMP-0001", "CMP-0103", "supplier", "PRG-0102", "", "PRT-0102", "", "", "current", "", "", "SRC-GF-0006", "STX official MT881 page lists K-10 as applied equipment.", "4", "Official applied-equipment evidence."),
    ("REL-0104", "CMP-0001", "CMP-0104", "supplier", "PRG-0101", "", "PRT-0103", "", "", "current", "", "", "SRC-GF-0007", "SNT official press material mentions K9 automatic transmission.", "4", "Group press evidence; exact contracting entity should be checked."),
    ("REL-0105", "CMP-0001", "CMP-0105", "supplier", "PRG-0101", "", "PRT-0104", "", "PCS-0105", "current", "", "", "SRC-GF-0009", "MNC official page lists K9 gun/turret drive system.", "4", "Applied-product evidence."),
    ("REL-0106", "CMP-0001", "CMP-0105", "supplier", "PRG-0101", "", "PRT-0105", "", "PCS-0105", "current", "", "", "SRC-GF-0009", "MNC official page lists K9 suspension products.", "4", "Applied-product evidence."),
    ("REL-0107", "CMP-0001", "CMP-0106", "material_supplier", "PRG-0101", "", "PRT-0106", "MAT-0101", "PCS-0101", "current", "", "", "SRC-GF-0010", "POSCO newsroom describes armor steel for K9.", "4", "Material evidence from official newsroom."),
    ("REL-0108", "CMP-0001", "CMP-0107", "supplier", "PRG-0103", "", "PRT-0107", "MAT-0102", "", "current", "", "", "SRC-GF-0011", "Samyang official page lists add-on plates for export Chunmoo.", "4", "Applied-product evidence."),
    ("REL-0109", "CMP-0001", "CMP-0108", "supplier_candidate", "PRG-0101", "", "PRT-0116", "MAT-0103", "PCS-0103", "needs_review", "", "", "SRC-GF-0012", "Poongsan official page covers 155mm howitzer projectiles; direct K9 supply relation needs primary confirmation.", "4", "Product capability evidence only."),
    ("REL-0110", "CMP-0001", "CMP-0110", "supplier", "PRG-0101", "", "PRT-0114", "", "", "current", "", "", "SRC-GF-0014", "Allison official release says nearly half of Hanwha's 4,000 Allison-equipped transmissions powered K9 family vehicles.", "4", "Official Allison-Hanwha/K9 family evidence."),
    ("REL-0111", "CMP-0001", "CMP-0111", "supplier_candidate", "PRG-0103", "", "PRT-0108", "", "PCS-0103", "needs_review", "", "", "SRC-GF-0015", "KDI official page describes 230mm rocket capabilities; direct Chunmoo supply edge still needs primary confirmation.", "4", "Product capability evidence only."),
    ("REL-0112", "CMP-0001", "CMP-0101", "affiliate_supplier", "PRG-0101", "", "PRT-0112", "", "PCS-0104", "current", "", "", "SRC-GF-0004", "Hanwha Systems official page describes integrated battlefield and automatic fire-control systems.", "4", "Affiliate/electronics context, not a disclosed contract."),
    ("REL-0113", "CMP-0001", "CMP-0112", "partner", "PRG-0104", "CTR-0102", "PRT-0109", "", "", "current", "", "2029", "SRC-GF-0017", "Polish government release identifies WB Electronics and Hanwha WB Advanced Systems in CGR-080 production.", "5", "Confirmed Homar-K partner ecosystem."),
    ("REL-0114", "CMP-0001", "CMP-0113", "joint_venture", "PRG-0104", "CTR-0102", "PRT-0109", "", "", "current", "", "2029", "SRC-GF-0017", "Polish government release names Hanwha WB Advanced Systems as the contract party.", "5", "Confirmed joint-venture production vehicle."),
    ("REL-0115", "CMP-0001", "CMP-0114", "partner", "PRG-0104", "CTR-0103", "PRT-0111", "", "PCS-0102", "current", "", "", "SRC-GF-0019", "HSW official release describes Homar-K launcher production/localization and K9/Krab cooperation.", "5", "Confirmed localization partner."),
    ("REL-0116", "CMP-0001", "CMP-0115", "partner", "PRG-0104", "", "PRT-0111", "", "PCS-0102", "current", "", "", "SRC-GF-0018", "Hanwha Aerospace Europe page names Jelcz in the Homar-K EC3 agreement context.", "5", "Confirmed partner in public Homar-K ecosystem source."),
    ("REL-0117", "CMP-0001", "CMP-0116", "customer", "PRG-0103", "CTR-0101", "PRT-0109", "", "", "planned", "", "", "SRC-GF-0002", "Hanwha official release says Estonia will receive three additional Chunmoo launchers.", "5", "Confirmed export customer."),
    ("REL-0118", "CMP-0001", "CMP-0117", "customer", "PRG-0104", "CTR-0102", "PRT-0109", "", "", "current", "", "2029", "SRC-GF-0017", "Polish government release describes the Homar-K contract and Polish rocket production.", "5", "Confirmed government customer/source."),
    ("REL-0119", "CMP-0001", "CMP-0104", "supplier", "PRG-0107", "", "PRT-0115", "", "", "current", "", "", "SRC-GF-0007", "SNT official press material mentions the 120mm self-propelled mortar.", "4", "Component relation should be checked against formal contract data."),
    ("REL-0120", "CMP-0001", "CMP-0118", "customer", "PRG-0103", "CTR-0104", "PRT-0109", "", "", "planned", "2026-01-30", "", "SRC-GF-0020", "Hanwha official release says Norway ordered 16 Chunmoo launchers and guided missiles.", "5", "Confirmed export customer."),
]


RISK_EVENTS = [
    ("EVT-0101", COLLECTED_AT, "", "business_scope", "CMP-0001", "PRG-0103", "", "", "", "continuity", "3", "monitoring", "Ground-fire scope includes K9/K10/K55/K56/K105A1/120mm mortar and Chunmoo systems.", "SRC-GF-0001", "Hanwha LAND product page lists the relevant ground-fire products.", "5", "confirmed"),
    ("EVT-0102", COLLECTED_AT, "", "single_source_component_watch", "CMP-0103", "PRG-0101", "PRT-0102", "", "", "continuity", "4", "monitoring", "K9/K10 MT881 engine dependency should be watched as a critical mobility component.", "SRC-GF-0006", "STX page identifies MT881 applied equipment as K-9 and K-10.", "4", "confirmed"),
    ("EVT-0103", COLLECTED_AT, "", "localization_program", "CMP-0113", "PRG-0104", "PRT-0109", "", "", "continuity", "3", "active", "Homar-K CGR-080 production is localized through Hanwha WB Advanced Systems in Poland.", "SRC-GF-0017", "Polish government release names Hanwha WB Advanced Systems in the Homar-K contract.", "5", "confirmed"),
    ("EVT-0104", COLLECTED_AT, "", "export_customer_exposure", "CMP-0116", "PRG-0103", "PRT-0109", "", "", "compliance", "2", "active", "Estonia adds three Chunmoo launchers through a G2G contract channel.", "SRC-GF-0002", "Hanwha official release describes the Estonia additional launcher supply.", "5", "confirmed"),
    ("EVT-0105", COLLECTED_AT, "", "material_dependency", "CMP-0106", "PRG-0101", "PRT-0106", "MAT-0101", "PCS-0101", "continuity", "3", "monitoring", "K9 armor steel is a visible material dependency candidate.", "SRC-GF-0010", "POSCO newsroom describes K9 armor steel application.", "4", "partial"),
    ("EVT-0106", COLLECTED_AT, "", "evidence_gap", "CMP-0109", "PRG-0103", "PRT-0113", "", "", "integrity", "2", "monitoring", "HD Hyundai engine capability is captured, but direct Hanwha/K239 supply evidence still needs a primary source.", "SRC-GF-0013", "HD Hyundai Engine history page supports DV11 capability context only.", "4", "needs_review"),
    ("EVT-0107", COLLECTED_AT, "", "export_customer_exposure", "CMP-0118", "PRG-0103", "PRT-0109", "", "", "compliance", "3", "active", "Norway ordered 16 Chunmoo launchers and guided missiles in 2026.", "SRC-GF-0020", "Hanwha official release states the Norway contract covers 16 launchers and a guided missile package valued at approximately $922 million.", "5", "confirmed"),
]


RISK_FEATURES = [
    ("CMP-0103", "PRG-0101", "PRT-0102", "", "5", "5", "3", "3", "4", "2", "4", "5", "SRC-GF-0006", "K9/K10 engine dependency based on STX applied-equipment evidence."),
    ("CMP-0102", "PRG-0101", "PRT-0101", "", "5", "4", "3", "2", "4", "2", "4", "4", "SRC-GF-0005", "K9 armament applied-model evidence from Hyundai WIA."),
    ("CMP-0105", "PRG-0101", "PRT-0104", "", "4", "4", "3", "2", "4", "2", "4", "4", "SRC-GF-0009", "K9 drive system and suspension supplier candidate."),
    ("CMP-0106", "PRG-0101", "PRT-0106", "MAT-0101", "4", "4", "3", "4", "3", "2", "4", "4", "SRC-GF-0010", "Armor steel material exposure candidate."),
    ("CMP-0108", "PRG-0101", "PRT-0116", "MAT-0103", "4", "4", "2", "4", "4", "2", "3", "4", "SRC-GF-0012", "155mm projectile capability; direct supply edge needs confirmation."),
    ("CMP-0113", "PRG-0104", "PRT-0109", "", "5", "5", "4", "3", "5", "4", "5", "5", "SRC-GF-0017", "Homar-K CGR-080 Polish production JV is a high-priority localization node."),
    ("CMP-0114", "PRG-0104", "PRT-0111", "", "5", "4", "4", "3", "5", "4", "5", "5", "SRC-GF-0019", "HSW is a confirmed Homar-K localization partner."),
]


PARTNER_OBSERVATIONS = [
    ("PPO-GF-0101", "CMP-0102", "applied_model", "K9 and K55A1 howitzer armament", "SRC-GF-0005", "Hyundai WIA official page lists K9/K55A1 artillery products.", "4", "partial"),
    ("PPO-GF-0102", "CMP-0103", "applied_model", "MT881 engine applied to K-9 and K-10", "SRC-GF-0006", "STX official MT881 page lists K-9 and K-10 as applied equipment.", "4", "confirmed"),
    ("PPO-GF-0103", "CMP-0105", "applied_model", "K9 gun/turret drive and hydropneumatic suspension", "SRC-GF-0009", "MNC official page lists K9 drive system and suspension products.", "4", "partial"),
    ("PPO-GF-0104", "CMP-0106", "material_context", "K9 armor steel", "SRC-GF-0010", "POSCO newsroom describes K9 armor steel application.", "4", "partial"),
    ("PPO-GF-0105", "CMP-0107", "applied_model", "Export Chunmoo add-on armor", "SRC-GF-0011", "Samyang Comtech official page lists add-on plates for export Chunmoo.", "4", "partial"),
    ("PPO-GF-0106", "CMP-0114", "localization_partner", "Homar-K launcher production and K9/Krab cooperation", "SRC-GF-0019", "HSW official release describes increased cooperation with Hanwha Aerospace.", "5", "confirmed"),
    ("PPO-GF-0107", "CMP-0115", "localization_partner", "Homar-K vehicle/chassis partner context", "SRC-GF-0018", "Hanwha Aerospace Europe page names Jelcz in Homar-K EC3 agreement context.", "5", "confirmed"),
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
                "confidence": "5",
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
    upsert(
        "risk_features.csv",
        "company_id",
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

    print(f"Collected {len(source_rows)} web sources into raw/ground_fire")
    print("Updated processed CSV tables for ground-fire supply chain data")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
