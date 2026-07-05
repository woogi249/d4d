#!/usr/bin/env python3
"""Populate processed CSVs from the collected Hanwha filing snapshots.

The script intentionally uses only the Python standard library so the dataset
can be regenerated on a clean machine without installing parsing packages.
"""

from __future__ import annotations

import csv
import re
from html.parser import HTMLParser
from pathlib import Path


BASE = Path(__file__).resolve().parent
PROCESSED = BASE / "processed"


class FilingTableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.tables: list[list[list[dict[str, object]]]] = []
        self.in_table = False
        self.in_row = False
        self.in_cell = False
        self.table: list[list[dict[str, object]]] = []
        self.row: list[dict[str, object]] = []
        self.cell: list[str] = []
        self.attrs: dict[str, str] = {}

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag == "table":
            self.in_table = True
            self.table = []
        elif self.in_table and tag == "tr":
            self.in_row = True
            self.row = []
        elif self.in_table and tag in {"td", "th"}:
            self.in_cell = True
            self.cell = []
            self.attrs = {key: value or "" for key, value in attrs}
        elif self.in_cell and tag == "br":
            self.cell.append("\n")

    def handle_data(self, data: str) -> None:
        if self.in_cell:
            self.cell.append(data)

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if self.in_table and self.in_cell and tag in {"td", "th"}:
            text = clean_cell("".join(self.cell))
            self.row.append(
                {
                    "text": text,
                    "colspan": int(self.attrs.get("colspan", "1") or "1"),
                    "rowspan": int(self.attrs.get("rowspan", "1") or "1"),
                }
            )
            self.in_cell = False
        elif self.in_table and self.in_row and tag == "tr":
            self.table.append(self.row)
            self.in_row = False
        elif self.in_table and tag == "table":
            self.tables.append(self.table)
            self.in_table = False


def clean_cell(value: str) -> str:
    value = value.replace("\r", "\n").replace("\t", " ")
    value = re.sub(r"[ \u00a0]+", " ", value)
    value = re.sub(r"\n\s*", "\n", value)
    return value.strip()


def flat(value: str) -> str:
    return re.sub(r"\s+", " ", value.replace("\n", " / ")).strip()


def parse_tables(path: Path) -> list[list[list[str]]]:
    parser = FilingTableParser()
    parser.feed(path.read_text(encoding="utf-8", errors="ignore"))
    return [expand_spans(table) for table in parser.tables]


def expand_spans(rows: list[list[dict[str, object]]]) -> list[list[str]]:
    grid: list[list[str]] = []
    spans: dict[tuple[int, int], tuple[str, int]] = {}

    for row_index, row in enumerate(rows):
        output: list[str] = []
        col_index = 0

        def flush_spans() -> None:
            nonlocal col_index
            while (row_index, col_index) in spans:
                text, remaining = spans.pop((row_index, col_index))
                output.append(text)
                if remaining > 1:
                    spans[(row_index + 1, col_index)] = (text, remaining - 1)
                col_index += 1

        flush_spans()
        for cell in row:
            flush_spans()
            text = str(cell["text"])
            colspan = int(cell["colspan"])
            rowspan = int(cell["rowspan"])
            for offset in range(colspan):
                output.append(text)
                if rowspan > 1:
                    spans[(row_index + 1, col_index + offset)] = (text, rowspan - 1)
            col_index += colspan
        flush_spans()
        grid.append(output)

    return grid


def number(value: str) -> int | None:
    value = flat(value)
    if not value or value == "-":
        return None
    negative = value.startswith("(") and value.endswith(")")
    value = value.strip("()").replace(",", "")
    try:
        parsed = int(value)
    except ValueError:
        return None
    return -parsed if negative else parsed


def million_to_krw(value: int | None) -> int | None:
    return None if value is None else value * 1_000_000


def amount_text(value: int | None) -> str:
    return "" if value is None else f"{value:,} 백만원"


def date_to_iso(value: str) -> str:
    value = flat(value)
    match = re.search(r"(\d{4})[.](\d{2})(?:[.](\d{2}))?", value)
    if not match:
        return ""
    year, month, day = match.group(1), match.group(2), match.group(3) or "01"
    return f"{year}-{month}-{day}"


def period_dates(value: str) -> tuple[str, str]:
    parts = re.split(r"\s*~\s*", flat(value), maxsplit=1)
    if len(parts) != 2:
        return "", ""
    return date_to_iso(parts[0]), date_to_iso(parts[1])


def write_csv(path: Path, fieldnames: list[str], rows: list[dict[str, object]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow({name: "" if row.get(name) is None else row.get(name, "") for name in fieldnames})


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def extract_segment_overview(
    tables: list[list[list[str]]],
    table_index: int,
    period_end: str,
    period_type: str,
    source_id: str,
) -> list[dict[str, object]]:
    rows = []
    for idx, row in enumerate(tables[table_index][1:], start=1):
        if len(row) < 7:
            continue
        if len(row) >= 8:
            products_services = row[3]
            major_customers = ""
            business_description = row[4]
            sales_col = row[6]
            share_col = row[7]
        else:
            products_services = row[2]
            major_customers = row[3]
            business_description = row[4]
            sales_col = row[5]
            share_col = row[6]
        sales = number(sales_col)
        rows.append(
            {
                "record_id": f"SEG-{source_id[-4:]}-{idx:04d}",
                "period_end": period_end,
                "period_type": period_type,
                "segment": flat(row[0]),
                "company_scope": flat(row[1]),
                "products_services": flat(products_services),
                "major_customers": flat(major_customers),
                "business_description": flat(business_description),
                "sales_million_krw": sales,
                "sales_krw": million_to_krw(sales),
                "share_percent": flat(share_col).replace("%", ""),
                "source_id": source_id,
                "evidence_text": f"Segment {flat(row[0])} sales disclosed as {amount_text(sales)}.",
                "confidence": 5,
            }
        )
    return rows


def extract_purchase_sources(
    tables: list[list[list[str]]],
    table_index: int,
    period_end: str,
    period_type: str,
    source_id: str,
) -> list[dict[str, object]]:
    rows = []
    for idx, row in enumerate(tables[table_index][1:], start=1):
        if len(row) < 8:
            continue
        amount = number(row[4])
        rows.append(
            {
                "purchase_id": f"PUR-{source_id[-4:]}-{idx:04d}",
                "period_end": period_end,
                "period_type": period_type,
                "segment": flat(row[0]),
                "company_scope": flat(row[1]),
                "purchase_type": flat(row[2]),
                "item": flat(row[3]),
                "purchase_amount_million_krw": amount,
                "purchase_amount_krw": million_to_krw(amount),
                "major_purchase_sources": flat(row[5]),
                "special_relationship": flat(row[6]),
                "market_stability": flat(row[7]),
                "source_id": source_id,
                "evidence_text": f"{flat(row[0])} purchase amount disclosed as {amount_text(amount)}.",
                "confidence": 5,
            }
        )
    return rows


def extract_sales_by_market(
    tables: list[list[list[str]]],
    table_index: int,
    periods: list[tuple[int, str, str]],
    source_id: str,
) -> list[dict[str, object]]:
    rows = []
    record_no = 1
    for row in tables[table_index][1:]:
        if len(row) < 5:
            continue
        for col_index, period_label, period_end in periods:
            if len(row) <= col_index:
                continue
            amount = number(row[col_index])
            rows.append(
                {
                    "sales_id": f"SAL-{source_id[-4:]}-{record_no:04d}",
                    "period_label": period_label,
                    "period_end": period_end,
                    "segment": flat(row[0]),
                    "revenue_type": flat(row[1]),
                    "item": flat(row[2]),
                    "market": flat(row[3]),
                    "amount_million_krw": amount,
                    "amount_krw": million_to_krw(amount),
                    "source_id": source_id,
                    "evidence_text": f"{period_label} {flat(row[0])} {flat(row[3])} sales disclosed as {amount_text(amount)}.",
                    "confidence": 5,
                }
            )
            record_no += 1
    return rows


def extract_order_backlog(
    tables: list[list[list[str]]],
    table_index: int,
    period_end: str,
    period_type: str,
    source_id: str,
    detail: bool,
) -> list[dict[str, object]]:
    rows = []
    start = 2
    record_no = 1
    for row in tables[table_index][start:]:
        if len(row) < 11:
            continue
        business = flat(row[1])
        if detail and business != "항공":
            continue
        total_amount = number(row[6])
        delivered_amount = number(row[8])
        backlog_amount = number(row[10])
        prefix = "OBD" if detail else "OBS"
        rows.append(
            {
                "backlog_id": f"{prefix}-{source_id[-4:]}-{record_no:04d}",
                "period_end": period_end,
                "period_type": period_type,
                "company_scope": flat(row[0]),
                "business": business,
                "item": flat(row[2]),
                "order_date": flat(row[3]),
                "due_date": flat(row[4]),
                "total_qty": flat(row[5]),
                "total_amount_million_krw": total_amount,
                "total_amount_krw": million_to_krw(total_amount),
                "delivered_qty": flat(row[7]),
                "delivered_amount_million_krw": delivered_amount,
                "delivered_amount_krw": million_to_krw(delivered_amount),
                "backlog_qty": flat(row[9]),
                "backlog_amount_million_krw": backlog_amount,
                "backlog_amount_krw": million_to_krw(backlog_amount),
                "source_id": source_id,
                "evidence_text": f"{period_end} {business} {flat(row[2])} backlog disclosed as {amount_text(backlog_amount)}.",
                "confidence": 5,
            }
        )
        record_no += 1
    return rows


def parse_contract_detail(detail: str) -> dict[str, str]:
    fields = {
        "contract_name": "",
        "counterparty": "",
        "period_text": "",
        "start_date": "",
        "end_date": "",
        "conditions": "",
    }
    for key, label in [
        ("contract_name", "체결계약명"),
        ("counterparty", "계약상대"),
        ("period_text", "계약기간"),
        ("conditions", "주요 계약조건 및 계약내용"),
    ]:
        match = re.search(rf"{label}:\s*(.*?)(?:\n-|$)", detail, re.S)
        if match:
            fields[key] = flat(match.group(1))
    fields["start_date"], fields["end_date"] = period_dates(fields["period_text"])
    return fields


def split_disclosure_dates(value: str) -> tuple[str, str]:
    values = [flat(part) for part in value.split("\n") if flat(part)]
    if not values:
        return "", ""
    return date_to_iso(values[0]), " | ".join(values[1:])


CONTRACT_ID_BY_NAME = {
    "KF-X 체계개발 엔진": "CTR-0013",
    "Leap & LM2500 HPT Disk 공급계약": "CTR-0002",
    "항공기 엔진부품 공급계약": "CTR-0003",
    "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약": "CTR-0014",
    "GE9X 신규부품 및 LEAP 엔진 부품 생산계약": "CTR-0004",
    "T-50 계열 부품공급계약": "CTR-0015",
    "T-50 계열 엔진공급계약": "CTR-0005",
    "T-50 수출 사업용 엔진 구매계약": "CTR-0016",
    "KF-21 최초양산 엔진": "CTR-0017",
    "KF-21 최초양산 부품 17종 공급 계약": "CTR-0018",
    "KF-21 최초양산 엔진(잔여)": "CTR-0019",
    "T-50 수출 사업용 엔진": "CTR-0020",
}


PROGRAM_BY_NAME = {
    "KF-X 체계개발 엔진": "PRG-0006",
    "Leap & LM2500 HPT Disk 공급계약": "PRG-0004",
    "항공기 엔진부품 공급계약": "PRG-0010",
    "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약": "PRG-0010",
    "GE9X 신규부품 및 LEAP 엔진 부품 생산계약": "",
    "T-50 계열 부품공급계약": "PRG-0005",
    "T-50 계열 엔진공급계약": "PRG-0005",
    "T-50 수출 사업용 엔진 구매계약": "PRG-0005",
    "KF-21 최초양산 엔진": "PRG-0006",
    "KF-21 최초양산 부품 17종 공급 계약": "PRG-0006",
    "KF-21 최초양산 엔진(잔여)": "PRG-0006",
    "T-50 수출 사업용 엔진": "PRG-0005",
}


COUNTERPARTY_BY_NAME = {
    "KF-X 체계개발 엔진": "CMP-0005",
    "Leap & LM2500 HPT Disk 공급계약": "CMP-0003",
    "항공기 엔진부품 공급계약": "CMP-0004",
    "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약": "CMP-0004",
    "GE9X 신규부품 및 LEAP 엔진 부품 생산계약": "CMP-0003",
    "T-50 계열 부품공급계약": "CMP-0005",
    "T-50 계열 엔진공급계약": "CMP-0005",
    "T-50 수출 사업용 엔진 구매계약": "CMP-0005",
    "KF-21 최초양산 엔진": "CMP-0006",
    "KF-21 최초양산 부품 17종 공급 계약": "CMP-0005",
    "KF-21 최초양산 엔진(잔여)": "CMP-0006",
    "T-50 수출 사업용 엔진": "CMP-0005",
}


PART_BY_NAME = {
    "KF-X 체계개발 엔진": "PRT-0017",
    "Leap & LM2500 HPT Disk 공급계약": "PRT-0006",
    "항공기 엔진부품 공급계약": "PRT-0010",
    "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약": "PRT-0018",
    "GE9X 신규부품 및 LEAP 엔진 부품 생산계약": "PRT-0015",
    "T-50 계열 부품공급계약": "PRT-0019",
    "T-50 계열 엔진공급계약": "PRT-0014",
    "T-50 수출 사업용 엔진 구매계약": "PRT-0014",
    "KF-21 최초양산 엔진": "PRT-0020",
    "KF-21 최초양산 부품 17종 공급 계약": "PRT-0021",
    "KF-21 최초양산 엔진(잔여)": "PRT-0020",
    "T-50 수출 사업용 엔진": "PRT-0014",
}


def extract_contract_disclosures(tables: list[list[list[str]]]) -> list[dict[str, object]]:
    future_by_name: dict[str, list[str]] = {}
    for row in tables[2534][2:]:
        if len(row) >= 6:
            future_by_name[flat(row[1])] = [flat(row[3]), flat(row[4]), flat(row[5])]

    rows = []
    record_no = 1
    keywords = ["엔진", "항공기", "T-50", "KF-X", "KF-21", "GE9X", "LEAP", "Leap", "Rolls-Royce", "VX4"]
    for row in tables[2529][2:]:
        if len(row) < 7:
            continue
        parsed = parse_contract_detail(row[1])
        name = parsed["contract_name"]
        if not any(keyword in name for keyword in keywords):
            continue
        disclosure_date, correction_dates = split_disclosure_dates(row[0])
        amount = number(row[2])
        future = future_by_name.get(name, ["", "", ""])
        rows.append(
            {
                "disclosure_id": f"DSC-0001-{record_no:04d}",
                "contract_id": CONTRACT_ID_BY_NAME.get(name, ""),
                "disclosure_date": disclosure_date,
                "correction_dates": correction_dates,
                "contract_name": name,
                "counterparty_text": parsed["counterparty"],
                "counterparty_company_id": COUNTERPARTY_BY_NAME.get(name, ""),
                "program_id": PROGRAM_BY_NAME.get(name, ""),
                "part_id": PART_BY_NAME.get(name, ""),
                "start_date": parsed["start_date"],
                "end_date": parsed["end_date"],
                "total_amount_million_krw": amount,
                "total_amount_krw": million_to_krw(amount),
                "supply_current_million_krw": number(row[3]),
                "supply_cumulative_million_krw": number(row[4]),
                "cash_current_million_krw": number(row[5]),
                "cash_cumulative_million_krw": number(row[6]),
                "fulfillment_plan": future[0],
                "cash_collection_plan": future[1],
                "change_possibility": future[2],
                "conditions": parsed["conditions"],
                "source_id": "SRC-0001",
                "evidence_text": f"{name} disclosed with total contract amount {amount_text(amount)}.",
                "confidence": 5 if name != "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약" else 4,
                "verification_status": "partial"
                if name == "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약"
                else ("confirmed" if CONTRACT_ID_BY_NAME.get(name) else "reference_only"),
            }
        )
        record_no += 1
    return rows


def update_parts() -> None:
    path = PROCESSED / "parts.csv"
    rows = read_csv(path)
    existing = {row["part_id"] for row in rows}
    additions = [
        {
            "part_id": "PRT-0017",
            "part_name": "KF-X/KF-21 engine and APU system",
            "part_category": "engine_system",
            "engine_zone": "multiple",
            "criticality": "high",
            "substitutability": "limited",
            "source_id": "SRC-0001",
        },
        {
            "part_id": "PRT-0018",
            "part_name": "Rolls-Royce Trent turbine seal segment",
            "part_category": "hot_section",
            "engine_zone": "turbine",
            "criticality": "high",
            "substitutability": "limited",
            "source_id": "SRC-0001",
        },
        {
            "part_id": "PRT-0019",
            "part_name": "T-50 family engine parts",
            "part_category": "engine_parts",
            "engine_zone": "multiple",
            "criticality": "high",
            "substitutability": "limited",
            "source_id": "SRC-0001",
        },
        {
            "part_id": "PRT-0020",
            "part_name": "KF-21 engine",
            "part_category": "engine",
            "engine_zone": "turbofan",
            "criticality": "high",
            "substitutability": "limited",
            "source_id": "SRC-0001",
        },
        {
            "part_id": "PRT-0021",
            "part_name": "KF-21 engine-related parts 17 types",
            "part_category": "engine_parts",
            "engine_zone": "multiple",
            "criticality": "high",
            "substitutability": "limited",
            "source_id": "SRC-0001",
        },
    ]
    rows.extend(row for row in additions if row["part_id"] not in existing)
    write_csv(path, list(rows[0].keys()), rows)


def update_contracts(disclosures: list[dict[str, object]], detail_rows: list[dict[str, object]]) -> None:
    path = PROCESSED / "contracts.csv"
    rows = read_csv(path)
    by_id = {row["contract_id"]: row for row in rows}
    disclosure_by_id = {str(row["contract_id"]): row for row in disclosures if row.get("contract_id")}

    for contract_id in ["CTR-0002", "CTR-0003", "CTR-0004", "CTR-0005"]:
        source = disclosure_by_id.get(contract_id)
        if not source or contract_id not in by_id:
            continue
        amount = source["total_amount_million_krw"]
        by_id[contract_id]["value_krw"] = str(million_to_krw(int(amount))) if amount != "" else ""
        by_id[contract_id]["value_original"] = amount_text(int(amount)) if amount != "" else ""
        by_id[contract_id]["currency"] = "KRW"
        by_id[contract_id]["evidence_text"] = str(source["evidence_text"])

    for row in detail_rows:
        if row["item"] == "한화테크윈(주), 국제공동개발사업 계약 (PW GTF RSP)" and row["period_end"] == "2025-12-31":
            amount = row["total_amount_million_krw"]
            by_id["CTR-0001"]["value_krw"] = str(million_to_krw(int(amount)))
            by_id["CTR-0001"]["value_original"] = amount_text(int(amount))
            by_id["CTR-0001"]["currency"] = "KRW"
            by_id["CTR-0001"]["evidence_text"] = "Order-backlog detail table discloses P&W GTF RSP total order amount."

    new_contracts = [
        ("CTR-0013", "KF-X 체계개발 엔진", "Engine localization and system-integration technical service"),
        ("CTR-0014", "Rolls-Royce Trent 엔진 Turbine 부품 공급 계약", "Rolls-Royce Trent engine turbine seal segment parts"),
        ("CTR-0015", "T-50 계열 부품공급계약", "T-50 family parts supply"),
        ("CTR-0016", "T-50 수출 사업용 엔진 구매계약", "T-50 export-program engine purchase"),
        ("CTR-0017", "KF-21 최초양산 엔진", "KF-21 first-production engine"),
        ("CTR-0018", "KF-21 최초양산 부품 17종 공급 계약", "KF-21 first-production 17 parts"),
        ("CTR-0019", "KF-21 최초양산 엔진(잔여)", "KF-21 first-production remaining engine"),
        ("CTR-0020", "T-50 수출 사업용 엔진", "T-50 export-program engine"),
    ]
    fieldnames = list(rows[0].keys())
    for contract_id, name, scope in new_contracts:
        if contract_id in by_id:
            continue
        source = next(row for row in disclosures if row["contract_name"] == name)
        amount = int(source["total_amount_million_krw"])
        row = {
            "contract_id": contract_id,
            "contract_name": name,
            "counterparty_company_id": source["counterparty_company_id"],
            "program_id": source["program_id"],
            "start_date": source["start_date"],
            "end_date": source["end_date"],
            "value_krw": million_to_krw(amount),
            "value_original": amount_text(amount),
            "currency": "KRW",
            "part_scope": scope,
            "delivery_status": "active",
            "source_id": "SRC-0001",
            "evidence_text": source["evidence_text"],
            "confidence": source["confidence"],
            "verification_status": source["verification_status"],
        }
        rows.append(row)
        by_id[contract_id] = row

    if "CTR-0011" in by_id:
        by_id["CTR-0011"]["part_scope"] = by_id["CTR-0011"]["part_scope"].strip()

    write_csv(path, fieldnames, rows)


def append_unique(path: Path, key: str, additions: list[dict[str, object]]) -> None:
    rows = read_csv(path)
    existing = {row[key] for row in rows}
    rows.extend(row for row in additions if str(row[key]) not in existing)
    write_csv(path, list(rows[0].keys()), rows)


def update_relationships() -> None:
    additions = [
        ("REL-0032", "CMP-0001", "CMP-0005", "customer", "PRG-0006", "CTR-0013", "PRT-0017", "current", "2016-06-24", "2026-06-30", "KF-X engine/APU system-development contract with KAI."),
        ("REL-0033", "CMP-0001", "CMP-0004", "customer", "PRG-0010", "CTR-0014", "PRT-0018", "current", "2019-11-05", "2045-12-31", "Rolls-Royce Trent turbine seal segment supply contract."),
        ("REL-0034", "CMP-0001", "CMP-0005", "customer", "PRG-0005", "CTR-0015", "PRT-0019", "current", "2022-07-18", "2027-03-31", "T-50 family parts supply contract with KAI."),
        ("REL-0035", "CMP-0001", "CMP-0005", "customer", "PRG-0005", "CTR-0016", "PRT-0014", "current", "2023-11-13", "2027-12-15", "T-50 export engine purchase contract with KAI."),
        ("REL-0036", "CMP-0001", "CMP-0006", "customer", "PRG-0006", "CTR-0017", "PRT-0020", "current", "2024-06-25", "2027-12-15", "KF-21 first-production engine contract with DAPA."),
        ("REL-0037", "CMP-0001", "CMP-0005", "customer", "PRG-0006", "CTR-0018", "PRT-0021", "current", "2024-11-25", "2028-06-30", "KF-21 first-production 17-part supply contract with KAI."),
        ("REL-0038", "CMP-0001", "CMP-0006", "customer", "PRG-0006", "CTR-0019", "PRT-0020", "current", "2025-06-26", "2028-12-15", "KF-21 remaining first-production engine contract with DAPA."),
        ("REL-0039", "CMP-0001", "CMP-0005", "customer", "PRG-0005", "CTR-0020", "PRT-0014", "current", "2025-12-22", "2030-12-30", "T-50 export engine contract with KAI."),
    ]
    rows = [
        {
            "relationship_id": rel_id,
            "source_company_id": source,
            "target_company_id": target,
            "relationship_type": rel_type,
            "program_id": program,
            "contract_id": contract,
            "part_id": part,
            "material_id": "",
            "process_id": "",
            "relationship_status": status,
            "start_date": start,
            "end_date": end,
            "source_id": "SRC-0001",
            "evidence_text": evidence,
            "confidence": 5 if rel_id != "REL-0033" else 4,
            "note": "Added from actual contract disclosure table.",
        }
        for rel_id, source, target, rel_type, program, contract, part, status, start, end, evidence in additions
    ]
    append_unique(PROCESSED / "relationships.csv", "relationship_id", rows)


def update_risk_tables() -> None:
    risk_events = [
        {
            "event_id": "EVT-0011",
            "event_date": "2026-03-31",
            "published_date": "2026-05-13",
            "event_type": "order_backlog_exposure",
            "company_id": "CMP-0001",
            "program_id": "PRG-0001",
            "part_id": "",
            "material_id": "",
            "process_id": "",
            "impact_axis": "continuity",
            "impact_score": 4,
            "active_status": "monitoring",
            "summary": "P&W GTF RSP backlog remains a large long-duration exposure through 2060.",
            "source_id": "SRC-0002",
            "evidence_text": "2026 Q1 order-backlog detail discloses P&W GTF RSP backlog of KRW 11,354,087 million.",
            "confidence": 5,
            "verification_status": "confirmed",
        },
        {
            "event_id": "EVT-0012",
            "event_date": "2019-11-05",
            "published_date": "2026-03-16",
            "event_type": "contract_duration",
            "company_id": "CMP-0004",
            "program_id": "PRG-0010",
            "part_id": "PRT-0018",
            "material_id": "",
            "process_id": "",
            "impact_axis": "continuity",
            "impact_score": 3,
            "active_status": "active",
            "summary": "Rolls-Royce Trent turbine parts contract runs through 2045-12-31.",
            "source_id": "SRC-0001",
            "evidence_text": "Contract disclosure table lists Rolls-Royce Trent engine turbine parts supply period 2019-11-05 to 2045-12-31.",
            "confidence": 4,
            "verification_status": "partial",
        },
        {
            "event_id": "EVT-0013",
            "event_date": "2025-06-26",
            "published_date": "2026-03-16",
            "event_type": "defense_customer_exposure",
            "company_id": "CMP-0006",
            "program_id": "PRG-0006",
            "part_id": "PRT-0020",
            "material_id": "",
            "process_id": "",
            "impact_axis": "continuity",
            "impact_score": 3,
            "active_status": "active",
            "summary": "KF-21 engine contracts create defense-program exposure to DAPA schedule and budget execution.",
            "source_id": "SRC-0001",
            "evidence_text": "Contract disclosure table lists KF-21 first-production engine and remaining engine contracts with DAPA.",
            "confidence": 5,
            "verification_status": "confirmed",
        },
    ]
    append_unique(PROCESSED / "risk_events.csv", "event_id", risk_events)

    risk_features = read_csv(PROCESSED / "risk_features.csv")
    for row in risk_features:
        if row["company_id"] == "CMP-0001" and row["program_id"] == "PRG-0001":
            row["notes"] = "Anchor exposure to P&W GTF RSP; 2026 Q1 backlog is KRW 11,354,087 million and contract lifecycle runs to 2060."
    additions = [
        {
            "company_id": "CMP-0006",
            "program_id": "PRG-0006",
            "part_id": "PRT-0020",
            "material_id": "",
            "criticality_score": 5,
            "substitutability_score": 5,
            "customer_concentration_score": 4,
            "material_volatility_score": 3,
            "certification_dependency_score": 4,
            "geo_exposure_score": 2,
            "evidence_coverage_score": 5,
            "overall_priority": 5,
            "source_id": "SRC-0001",
            "notes": "KF-21 engine first-production and remaining engine contracts are large defense-program exposures.",
        },
        {
            "company_id": "CMP-0004",
            "program_id": "PRG-0010",
            "part_id": "PRT-0018",
            "material_id": "",
            "criticality_score": 5,
            "substitutability_score": 5,
            "customer_concentration_score": 3,
            "material_volatility_score": 3,
            "certification_dependency_score": 5,
            "geo_exposure_score": 3,
            "evidence_coverage_score": 4,
            "overall_priority": 4,
            "source_id": "SRC-0001",
            "notes": "Rolls-Royce Trent turbine seal segment contract is long-duration and hot-section related.",
        },
    ]
    existing = {(row["company_id"], row["program_id"], row["part_id"], row["material_id"]) for row in risk_features}
    risk_features.extend(
        row
        for row in additions
        if (row["company_id"], row["program_id"], row["part_id"], row["material_id"]) not in existing
    )
    write_csv(PROCESSED / "risk_features.csv", list(risk_features[0].keys()), risk_features)


def rebuild_graph() -> None:
    nodes = []

    def add_node(node_id: str, node_type: str, label: str, source_id: str, confidence: str, status: str) -> None:
        nodes.append(
            {
                "node_id": node_id,
                "node_type": node_type,
                "label": label,
                "source_id": source_id,
                "confidence": confidence,
                "verification_status": status,
            }
        )

    for row in read_csv(PROCESSED / "companies.csv"):
        add_node(row["company_id"], "company", row["company_name_en"] or row["company_name"], row["source_id"], row["confidence"], row["verification_status"])
    for row in read_csv(PROCESSED / "programs.csv"):
        add_node(row["program_id"], "program", row["program_name"], row["source_id"], "5", row["status"])
    for row in read_csv(PROCESSED / "contracts.csv"):
        add_node(row["contract_id"], "contract", row["contract_name"], row["source_id"], row["confidence"], row["verification_status"])
    for row in read_csv(PROCESSED / "parts.csv"):
        add_node(row["part_id"], "part", row["part_name"], row["source_id"], "5", "confirmed")
    for row in read_csv(PROCESSED / "materials.csv"):
        add_node(row["material_id"], "material", row["material_name"], row["source_id"], "5", "confirmed")
    for row in read_csv(PROCESSED / "processes.csv"):
        add_node(row["process_id"], "process", row["process_name"], row["source_id"], "5", "confirmed")
    for row in read_csv(PROCESSED / "risk_events.csv"):
        add_node(row["event_id"], "risk_event", row["summary"], row["source_id"], row["confidence"], row["verification_status"])

    write_csv(PROCESSED / "graph_nodes.csv", ["node_id", "node_type", "label", "source_id", "confidence", "verification_status"], nodes)

    edges = []

    def add_edge(edge_id: str, source: str, target: str, edge_type: str, source_id: str, confidence: str, status: str) -> None:
        if source and target:
            edges.append(
                {
                    "edge_id": edge_id,
                    "source_node_id": source,
                    "target_node_id": target,
                    "edge_type": edge_type,
                    "source_id": source_id,
                    "confidence": confidence,
                    "verification_status": status,
                }
            )

    for row in read_csv(PROCESSED / "relationships.csv"):
        status = "confirmed" if row["confidence"] == "5" else "partial"
        add_edge(row["relationship_id"], row["source_company_id"], row["target_company_id"], row["relationship_type"], row["source_id"], row["confidence"], status)
        add_edge(f"{row['relationship_id']}-PROGRAM", row["source_company_id"], row["program_id"], "participates_in", row["source_id"], row["confidence"], status)
        add_edge(f"{row['relationship_id']}-CONTRACT", row["source_company_id"], row["contract_id"], "has_contract", row["source_id"], row["confidence"], status)
        add_edge(f"{row['relationship_id']}-PART", row["target_company_id"], row["part_id"], "linked_part", row["source_id"], row["confidence"], status)
        add_edge(f"{row['relationship_id']}-MATERIAL", row["target_company_id"], row["material_id"], "linked_material", row["source_id"], row["confidence"], status)
        add_edge(f"{row['relationship_id']}-PROCESS", row["target_company_id"], row["process_id"], "linked_process", row["source_id"], row["confidence"], status)

    for row in read_csv(PROCESSED / "contracts.csv"):
        add_edge(f"CTR-EDGE-{row['contract_id']}-COUNTERPARTY", row["contract_id"], row["counterparty_company_id"], "counterparty", row["source_id"], row["confidence"], row["verification_status"])
        add_edge(f"CTR-EDGE-{row['contract_id']}-PROGRAM", row["contract_id"], row["program_id"], "covers_program", row["source_id"], row["confidence"], row["verification_status"])

    for row in read_csv(PROCESSED / "risk_events.csv"):
        add_edge(f"RISK-EDGE-{row['event_id']}-COMPANY", row["event_id"], row["company_id"], "affects_company", row["source_id"], row["confidence"], row["verification_status"])
        add_edge(f"RISK-EDGE-{row['event_id']}-PROGRAM", row["event_id"], row["program_id"], "affects_program", row["source_id"], row["confidence"], row["verification_status"])
        add_edge(f"RISK-EDGE-{row['event_id']}-PART", row["event_id"], row["part_id"], "affects_part", row["source_id"], row["confidence"], row["verification_status"])
        add_edge(f"RISK-EDGE-{row['event_id']}-MATERIAL", row["event_id"], row["material_id"], "affects_material", row["source_id"], row["confidence"], row["verification_status"])
        add_edge(f"RISK-EDGE-{row['event_id']}-PROCESS", row["event_id"], row["process_id"], "affects_process", row["source_id"], row["confidence"], row["verification_status"])

    write_csv(PROCESSED / "graph_edges.csv", ["edge_id", "source_node_id", "target_node_id", "edge_type", "source_id", "confidence", "verification_status"], edges)


def main() -> int:
    annual = parse_tables(BASE / "raw/hanwha_filings/hanwha_2025_business_report_20260316.html")
    q1 = parse_tables(BASE / "raw/hanwha_filings/hanwha_2026_q1_report_20260513.html")

    segment_rows = (
        extract_segment_overview(annual, 11, "2025-12-31", "annual", "SRC-0001")
        + extract_segment_overview(q1, 9, "2026-03-31", "q1", "SRC-0002")
    )
    write_csv(
        PROCESSED / "segment_overview.csv",
        [
            "record_id",
            "period_end",
            "period_type",
            "segment",
            "company_scope",
            "products_services",
            "major_customers",
            "business_description",
            "sales_million_krw",
            "sales_krw",
            "share_percent",
            "source_id",
            "evidence_text",
            "confidence",
        ],
        segment_rows,
    )

    purchase_rows = (
        extract_purchase_sources(annual, 56, "2025-12-31", "annual", "SRC-0001")
        + extract_purchase_sources(q1, 13, "2026-03-31", "q1", "SRC-0002")
    )
    write_csv(
        PROCESSED / "purchase_sources.csv",
        [
            "purchase_id",
            "period_end",
            "period_type",
            "segment",
            "company_scope",
            "purchase_type",
            "item",
            "purchase_amount_million_krw",
            "purchase_amount_krw",
            "major_purchase_sources",
            "special_relationship",
            "market_stability",
            "source_id",
            "evidence_text",
            "confidence",
        ],
        purchase_rows,
    )

    sales_rows = extract_sales_by_market(
        annual,
        71,
        [(4, "2025", "2025-12-31"), (5, "2024", "2024-12-31"), (6, "2023", "2023-12-31")],
        "SRC-0001",
    ) + extract_sales_by_market(q1, 28, [(4, "2026 Q1", "2026-03-31")], "SRC-0002")
    write_csv(
        PROCESSED / "sales_by_market.csv",
        [
            "sales_id",
            "period_label",
            "period_end",
            "segment",
            "revenue_type",
            "item",
            "market",
            "amount_million_krw",
            "amount_krw",
            "source_id",
            "evidence_text",
            "confidence",
        ],
        sales_rows,
    )

    backlog_summary_rows = (
        extract_order_backlog(annual, 78, "2025-12-31", "annual", "SRC-0001", detail=False)
        + extract_order_backlog(q1, 35, "2026-03-31", "q1", "SRC-0002", detail=False)
    )
    backlog_detail_rows = (
        extract_order_backlog(annual, 2585, "2025-12-31", "annual", "SRC-0001", detail=True)
        + extract_order_backlog(q1, 2033, "2026-03-31", "q1", "SRC-0002", detail=True)
    )
    backlog_fields = [
        "backlog_id",
        "period_end",
        "period_type",
        "company_scope",
        "business",
        "item",
        "order_date",
        "due_date",
        "total_qty",
        "total_amount_million_krw",
        "total_amount_krw",
        "delivered_qty",
        "delivered_amount_million_krw",
        "delivered_amount_krw",
        "backlog_qty",
        "backlog_amount_million_krw",
        "backlog_amount_krw",
        "source_id",
        "evidence_text",
        "confidence",
    ]
    write_csv(PROCESSED / "order_backlog_summary.csv", backlog_fields, backlog_summary_rows)
    write_csv(PROCESSED / "order_backlog_detail.csv", backlog_fields, backlog_detail_rows)

    disclosures = extract_contract_disclosures(annual)
    write_csv(
        PROCESSED / "contract_disclosures.csv",
        [
            "disclosure_id",
            "contract_id",
            "disclosure_date",
            "correction_dates",
            "contract_name",
            "counterparty_text",
            "counterparty_company_id",
            "program_id",
            "part_id",
            "start_date",
            "end_date",
            "total_amount_million_krw",
            "total_amount_krw",
            "supply_current_million_krw",
            "supply_cumulative_million_krw",
            "cash_current_million_krw",
            "cash_cumulative_million_krw",
            "fulfillment_plan",
            "cash_collection_plan",
            "change_possibility",
            "conditions",
            "source_id",
            "evidence_text",
            "confidence",
            "verification_status",
        ],
        disclosures,
    )

    update_parts()
    update_contracts(disclosures, backlog_detail_rows)
    update_relationships()
    update_risk_tables()
    rebuild_graph()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
