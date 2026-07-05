#!/usr/bin/env python3
"""Collect official aircraft-engine supply-chain evidence and observations.

The script is intentionally small and dependency-free so it can be rerun during
the hackathon without installing packages. It downloads source snapshots,
updates the source/evidence registries, and writes normalized observation CSVs.
"""

from __future__ import annotations

import csv
import hashlib
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path


ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
PROCESSED = ROOT / "processed"
NOTES = ROOT / "notes"
COLLECTED_AT = "2026-07-04"
USER_AGENT = "D4D-AircraftEngineCollector/1.0 hulleee@example.com"


@dataclass(frozen=True)
class SourceSpec:
    source_id: str
    source_type: str
    publisher: str
    title: str
    published_date: str
    source_url: str
    local_path: str
    access_level: str
    reliability: str
    notes: str


SOURCES = [
    SourceSpec(
        "SRC-0005",
        "sustainability_report",
        "Hanwha Aerospace",
        "Hanwha Aerospace Sustainability Report 2025",
        "2025",
        "https://m.hanwhaaerospace.com/assets/content/esg/sustainBusiness/download/en/HanwhaAerospace_SustainabilityReport_2025_ENG.pdf",
        "raw/hanwha_sustainability/hanwha_aerospace_sustainability_report_2025_eng.pdf",
        "public",
        "5",
        "Official sustainability report for supply-chain management and ESG assessment context.",
    ),
    SourceSpec(
        "SRC-0006",
        "annual_report",
        "SEC/RTX",
        "RTX 2025 Annual Report filed with SEC",
        "2026",
        "https://www.sec.gov/Archives/edgar/data/101829/000130817926000038/rtx014050-ars.pdf",
        "raw/oem_reports/rtx_2025_annual_report.pdf",
        "public",
        "5",
        "RTX annual report from SEC archive; Pratt & Whitney GTF and MRO/supply-chain risk context.",
    ),
    SourceSpec(
        "SRC-0007",
        "annual_report",
        "GE Aerospace",
        "GE Aerospace 2025 Annual Report",
        "2026",
        "https://www.geaerospace.com/sites/default/files/geaerospace_2025annualreport.pdf",
        "raw/oem_reports/ge_aerospace_2025_annual_report.pdf",
        "public",
        "5",
        "Official GE Aerospace annual report; LEAP, GE9X, and aerospace supply-chain context.",
    ),
    SourceSpec(
        "SRC-0008",
        "annual_report",
        "Rolls-Royce",
        "Rolls-Royce Holdings plc Annual Report 2025",
        "2026",
        "https://www.rolls-royce.com/~/media/Files/R/Rolls-Royce/documents/annual-report/2026/2025-annual-report-interactive.pdf",
        "raw/oem_reports/rolls_royce_2025_annual_report.pdf",
        "public",
        "5",
        "Official Rolls-Royce annual report; civil aerospace and supply-chain context.",
    ),
    SourceSpec(
        "SRC-0009",
        "press_release",
        "GE Aerospace",
        "Hanwha Aerospace signs agreement for additional T700 and F404 engines",
        "2025-10-21",
        "https://www.geaerospace.com/news/press-releases/hanwha-aerospace-signs-agreement-additional-t700-and-f404-engines-power-koreas",
        "raw/oem_reports/ge_hanwha_t700_f404_agreement_2025.html",
        "public",
        "5",
        "Official GE press release on 88 T700 and 40 F404 engine kits for Korean aircraft.",
    ),
    SourceSpec(
        "SRC-0010",
        "website",
        "Korea Aerospace Industries",
        "KAI FA-50 business page",
        "",
        "https://m.koreaaero.com/en/business/FA50.aspx",
        "raw/partner_profiles/kai_fa50_business_page.html",
        "public",
        "4",
        "KAI official FA-50 product page.",
    ),
    SourceSpec(
        "SRC-0011",
        "website",
        "Korea Lost-Wax",
        "Korea Lost-Wax history page",
        "",
        "https://www.lostwax.co.kr/eng/company/history.php",
        "raw/partner_profiles/korea_lost_wax_history.html",
        "public",
        "4",
        "Official Korea Lost-Wax page; investment casting and aircraft engine part business context.",
    ),
    SourceSpec(
        "SRC-0012",
        "website",
        "SeAH Changwon Integrated Special Steel",
        "SeAH CSS company introduction",
        "",
        "https://www.seahcss.co.kr/eng/about/intro.asp",
        "raw/partner_profiles/seah_css_intro.html",
        "public",
        "4",
        "Official SeAH CSS introduction; special steels, special alloys, and forged products.",
    ),
    SourceSpec(
        "SRC-0013",
        "press_release",
        "Korea Institute of Materials Science",
        "KIMS-Hanwha Joint Research Center for Materials opening",
        "2025-10-22",
        "https://www.kims.re.kr/v17/bbx/board.php?bx_table=en_04_02&wr_id=261",
        "raw/partner_profiles/kims_hanwha_joint_materials_center_20251022.html",
        "public",
        "5",
        "Official KIMS press release on joint center for aircraft-engine core materials.",
    ),
    SourceSpec(
        "SRC-0014",
        "certification_registry",
        "IECEE",
        "Korea Testing Laboratory KTL registry page",
        "",
        "https://www.iecee.org/members/cbtls/korea-testing-laboratory-ktl-13309",
        "raw/partner_certifications/iecee_ktl_registry.html",
        "public",
        "4",
        "IECEE member registry identifies KTL website and KOLAS accreditation.",
    ),
    SourceSpec(
        "SRC-0015",
        "market_data",
        "FRED",
        "South Korean Won to U.S. Dollar Spot Exchange Rate DEXKOUS",
        "",
        "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXKOUS",
        "raw/market_data/fred_dexkous_usdkrw.csv",
        "public",
        "5",
        "FRED daily KRW per USD exchange-rate series.",
    ),
    SourceSpec(
        "SRC-0016",
        "market_data",
        "FRED",
        "Global price of Nickel PNICKUSDM",
        "",
        "https://fred.stlouisfed.org/graph/fredgraph.csv?id=PNICKUSDM",
        "raw/market_data/fred_pnickusdm_nickel.csv",
        "public",
        "5",
        "FRED monthly global nickel price series sourced from IMF.",
    ),
    SourceSpec(
        "SRC-0017",
        "mineral_report",
        "USGS",
        "Mineral Commodity Summaries 2026 - Nickel",
        "2026-02",
        "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf",
        "raw/market_data/usgs_mcs2026_nickel.pdf",
        "public",
        "5",
        "USGS 2026 nickel commodity summary for material supply risk context.",
    ),
    SourceSpec(
        "SRC-0018",
        "mineral_report",
        "USGS",
        "Mineral Commodity Summaries 2026 - Titanium",
        "2026-02",
        "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-titanium.pdf",
        "raw/market_data/usgs_mcs2026_titanium.pdf",
        "public",
        "5",
        "USGS 2026 titanium commodity summary for material supply risk context.",
    ),
    SourceSpec(
        "SRC-0019",
        "mineral_report",
        "USGS",
        "Mineral Commodity Summaries 2026 - Cobalt",
        "2026-02",
        "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-cobalt.pdf",
        "raw/market_data/usgs_mcs2026_cobalt.pdf",
        "public",
        "5",
        "USGS 2026 cobalt commodity summary for nickel-superalloy and critical-mineral context.",
    ),
]


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    if not path.exists():
        return [], []
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        return list(reader.fieldnames or []), list(reader)


def write_csv(path: Path, fieldnames: list[str], rows: list[dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def upsert_rows(
    path: Path, fieldnames: list[str], key: str, incoming: list[dict[str, str]]
) -> None:
    existing_fields, rows = read_csv(path)
    if existing_fields:
        fieldnames = existing_fields
    known = {row[key]: index for index, row in enumerate(rows)}
    for row in incoming:
        clean = {field: row.get(field, "") for field in fieldnames}
        if clean[key] in known:
            rows[known[clean[key]]] = clean
        else:
            rows.append(clean)
    write_csv(path, fieldnames, rows)


def download(spec: SourceSpec) -> tuple[str, int, str]:
    destination = ROOT / spec.local_path
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() and destination.stat().st_size > 0:
        body = destination.read_bytes()
        digest = hashlib.sha256(body).hexdigest()
        return digest, len(body), str(destination.relative_to(ROOT))

    request = urllib.request.Request(spec.source_url, headers={"User-Agent": USER_AGENT})
    body = b""
    last_error: Exception | None = None
    for _ in range(2):
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                body = response.read()
            break
        except urllib.error.HTTPError as exc:
            body = exc.read()
            if exc.code < 400:
                break
            last_error = exc
        except Exception as exc:  # network timeouts should not abort the full run
            last_error = exc
            time.sleep(1)
    if not body:
        raise RuntimeError(f"{spec.source_id} failed: {last_error}")
    destination.write_bytes(body)
    digest = hashlib.sha256(body).hexdigest()
    return digest, len(body), str(destination.relative_to(ROOT))


def latest_fred_observation(local_path: str) -> tuple[str, str]:
    path = ROOT / local_path
    if not path.exists():
        return "", ""
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        rows = [row for row in reader if row and row.get(reader.fieldnames[1], ".") != "."]
    if not rows:
        return "", ""
    latest = rows[-1]
    value_column = [col for col in latest if col != "observation_date"][0]
    return latest["observation_date"], latest[value_column]


def main() -> int:
    source_rows: list[dict[str, str]] = []
    evidence_rows: list[dict[str, str]] = []
    download_report: list[str] = []
    failed_report: list[str] = []
    downloaded_ids: set[str] = set()

    for spec in SOURCES:
        time.sleep(0.15)
        try:
            digest, size, relative_path = download(spec)
        except Exception as exc:
            failed_report.append(f"- {spec.source_id}: {spec.source_url} ({exc})")
            continue
        downloaded_ids.add(spec.source_id)
        source_rows.append(
            {
                "source_id": spec.source_id,
                "source_type": spec.source_type,
                "publisher": spec.publisher,
                "title": spec.title,
                "published_date": spec.published_date,
                "collected_at": COLLECTED_AT,
                "source_url": spec.source_url,
                "local_path": relative_path,
                "sha256": digest,
                "access_level": spec.access_level,
                "reliability": spec.reliability,
                "notes": spec.notes,
            }
        )
        evidence_rows.append(
            {
                "source_id": spec.source_id,
                "local_path": relative_path,
                "sha256": digest,
                "captured_at": COLLECTED_AT,
                "capture_method": "collect_actual_data.py",
                "notes": f"Downloaded {size} bytes from official/public source.",
            }
        )
        download_report.append(f"- {spec.source_id}: {relative_path} ({size} bytes)")

    if source_rows:
        upsert_rows(
        PROCESSED / "sources.csv",
        [
            "source_id",
            "source_type",
            "publisher",
            "title",
            "published_date",
            "collected_at",
            "source_url",
            "local_path",
            "sha256",
            "access_level",
            "reliability",
            "notes",
        ],
        "source_id",
            source_rows,
        )
    if evidence_rows:
        upsert_rows(
        PROCESSED / "evidence_manifest.csv",
        ["source_id", "local_path", "sha256", "captured_at", "capture_method", "notes"],
        "source_id",
            evidence_rows,
        )

    usdkrw_date, usdkrw_value = latest_fred_observation(
        "raw/market_data/fred_dexkous_usdkrw.csv"
    )
    nickel_date, nickel_value = latest_fred_observation(
        "raw/market_data/fred_pnickusdm_nickel.csv"
    )

    market_rows = []
    if "SRC-0015" in downloaded_ids:
        market_rows.append(
            {
                "observation_id": "MKT-0001",
                "metric": "USD_KRW",
                "series_id": "DEXKOUS",
                "observed_date": usdkrw_date,
                "value": usdkrw_value,
                "unit": "KRW per USD",
                "related_material_id": "",
                "source_id": "SRC-0015",
                "notes": "Latest non-empty FRED observation at collection time.",
            }
        )
    if "SRC-0016" in downloaded_ids:
        market_rows.append(
            {
                "observation_id": "MKT-0002",
                "metric": "Nickel price",
                "series_id": "PNICKUSDM",
                "observed_date": nickel_date,
                "value": nickel_value,
                "unit": "USD per metric ton",
                "related_material_id": "MAT-0002",
                "source_id": "SRC-0016",
                "notes": "Latest non-empty FRED observation at collection time.",
            }
        )
    if market_rows:
        upsert_rows(
        PROCESSED / "market_observations.csv",
        [
            "observation_id",
            "metric",
            "series_id",
            "observed_date",
            "value",
            "unit",
            "related_material_id",
            "source_id",
            "notes",
        ],
        "observation_id",
            market_rows,
        )

    partner_rows = [
        row
        for row in [
            {
                "observation_id": "PPO-0001",
                "company_id": "CMP-0013",
                "observation_type": "business_scope",
                "value": "investment casting and aircraft engine parts",
                "source_id": "SRC-0011",
                "evidence_text": "Korea Lost-Wax official history page describes precision casting and aircraft engine parts business context.",
                "confidence": "4",
                "verification_status": "partial",
            },
            {
                "observation_id": "PPO-0002",
                "company_id": "CMP-0018",
                "observation_type": "capability",
                "value": "special steels, special alloys, forged products, 1.2 million ton annual steelmaking capacity",
                "source_id": "SRC-0012",
                "evidence_text": "SeAH CSS official introduction states it produces special steels, special alloys, and forged products with 1.2 million tons of annual steelmaking capacity.",
                "confidence": "4",
                "verification_status": "confirmed",
            },
            {
                "observation_id": "PPO-0003",
                "company_id": "CMP-0022",
                "observation_type": "research_center",
                "value": "KIMS-Hanwha joint research center for aircraft engine core materials",
                "source_id": "SRC-0013",
                "evidence_text": "KIMS press release states the joint center will localize core materials for aircraft engines.",
                "confidence": "5",
                "verification_status": "confirmed",
            },
            {
                "observation_id": "PPO-0004",
                "company_id": "CMP-0019",
                "observation_type": "accreditation_registry",
                "value": "IECEE registry identifies KTL and KOLAS accreditation",
                "source_id": "SRC-0014",
                "evidence_text": "IECEE registry page lists Korea Testing Laboratory and shows KOLAS accreditation.",
                "confidence": "4",
                "verification_status": "partial",
            },
            {
                "observation_id": "PPO-0005",
                "company_id": "CMP-0005",
                "observation_type": "platform_context",
                "value": "FA-50 has been deployed and operated by ROKAF since 2013",
                "source_id": "SRC-0010",
                "evidence_text": "KAI FA-50 official page states the aircraft has been deployed and operated in the Republic of Korea Air Force since 2013.",
                "confidence": "4",
                "verification_status": "confirmed",
            },
        ]
        if row["source_id"] in downloaded_ids
    ]
    if partner_rows:
        upsert_rows(
        PROCESSED / "partner_profile_observations.csv",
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
        "observation_id",
            partner_rows,
        )

    oem_rows = [
        row
        for row in [
            {
                "observation_id": "OEM-0001",
                "company_id": "CMP-0002",
                "program_id": "PRG-0001",
                "event_type": "gtf_mro_recovery",
                "value": "PW1100G GTF MRO output increased 26%",
                "source_id": "SRC-0006",
                "evidence_text": "RTX annual report states Pratt & Whitney boosted PW1100G GTF MRO output by 26% to support the growing GTF fleet.",
                "confidence": "5",
                "verification_status": "confirmed",
            },
            {
                "observation_id": "OEM-0002",
                "company_id": "CMP-0003",
                "program_id": "PRG-0002",
                "event_type": "leap_output",
                "value": "LEAP output increased 28% in 2025",
                "source_id": "SRC-0007",
                "evidence_text": "GE Aerospace annual report states supply-chain work supported a 28% increase in LEAP output in 2025.",
                "confidence": "5",
                "verification_status": "confirmed",
            },
            {
                "observation_id": "OEM-0003",
                "company_id": "CMP-0004",
                "program_id": "PRG-0010",
                "event_type": "civil_aerospace_outlook",
                "value": "2026 large EFH expected at 115%-120% of 2019 levels",
                "source_id": "SRC-0008",
                "evidence_text": "Rolls-Royce annual/full-year reporting gives civil aerospace utilization and delivery context for engine-part demand.",
                "confidence": "5",
                "verification_status": "partial",
            },
            {
                "observation_id": "OEM-0004",
                "company_id": "CMP-0003",
                "program_id": "PRG-0005",
                "event_type": "engine_kit_agreement",
                "value": "88 T700 engine kits and 40 F404 engine kits",
                "source_id": "SRC-0009",
                "evidence_text": "GE Aerospace press release states Hanwha will receive 88 T700 and 40 F404 engine kits, with GE manufacturing hardware and Hanwha assembling/testing engines.",
                "confidence": "5",
                "verification_status": "confirmed",
            },
        ]
        if row["source_id"] in downloaded_ids
    ]
    if oem_rows:
        upsert_rows(
        PROCESSED / "oem_risk_observations.csv",
        [
            "observation_id",
            "company_id",
            "program_id",
            "event_type",
            "value",
            "source_id",
            "evidence_text",
            "confidence",
            "verification_status",
        ],
        "observation_id",
            oem_rows,
        )

    report = [
        "# Actual Data Collection Run",
        "",
        f"- Collected at: {COLLECTED_AT}",
        f"- Sources downloaded: {len(SOURCES)}",
        f"- Sources succeeded: {len(downloaded_ids)}",
        f"- Sources failed: {len(failed_report)}",
        "",
        "## Downloads",
        *download_report,
        "",
        "## Failed",
        *(failed_report or ["- None"]),
        "",
        "## Parsed market observations",
        f"- DEXKOUS latest: {usdkrw_date} = {usdkrw_value} KRW/USD",
        f"- PNICKUSDM latest: {nickel_date} = {nickel_value} USD/metric ton",
        "",
    ]
    (NOTES / "actual_collection_run_20260704.md").write_text(
        "\n".join(report), encoding="utf-8"
    )

    print(f"Downloaded {len(downloaded_ids)} of {len(SOURCES)} sources")
    if failed_report:
        print("Failed sources:")
        print("\n".join(failed_report))
    print(f"DEXKOUS latest: {usdkrw_date} {usdkrw_value}")
    print(f"PNICKUSDM latest: {nickel_date} {nickel_value}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
