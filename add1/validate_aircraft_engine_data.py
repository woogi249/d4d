#!/usr/bin/env python3
"""Validate the aircraft-engine supply-chain CSV seed dataset."""

from __future__ import annotations

import csv
from pathlib import Path


BASE = Path(__file__).resolve().parent / "processed"


def load_map(filename: str, key: str) -> dict[str, dict[str, str]]:
    with (BASE / filename).open(newline="", encoding="utf-8") as handle:
        return {row[key]: row for row in csv.DictReader(handle)}


def validate_widths(errors: list[str]) -> dict[str, tuple[int, int]]:
    counts: dict[str, tuple[int, int]] = {}
    for path in sorted(BASE.glob("*.csv")):
        with path.open(newline="", encoding="utf-8") as handle:
            reader = csv.reader(handle)
            try:
                header = next(reader)
            except StopIteration:
                errors.append(f"{path.name}: empty")
                continue

            count = 0
            for line_no, row in enumerate(reader, start=2):
                count += 1
                if len(row) != len(header):
                    errors.append(
                        f"{path.name}:{line_no}: expected {len(header)} columns, got {len(row)}"
                    )
            counts[path.name] = (count, len(header))
    return counts


def check_source_ids(errors: list[str], sources: dict[str, dict[str, str]]) -> None:
    for path in sorted(BASE.glob("*.csv")):
        with path.open(newline="", encoding="utf-8") as handle:
            for line_no, row in enumerate(csv.DictReader(handle), start=2):
                source_id = row.get("source_id", "")
                if source_id and source_id not in sources:
                    errors.append(f"{path.name}:{line_no}: unknown source_id {source_id}")


def check_foreign_keys(errors: list[str]) -> None:
    companies = load_map("companies.csv", "company_id")
    programs = load_map("programs.csv", "program_id")
    contracts = load_map("contracts.csv", "contract_id")
    parts = load_map("parts.csv", "part_id")
    materials = load_map("materials.csv", "material_id")
    processes = load_map("processes.csv", "process_id")
    nodes = load_map("graph_nodes.csv", "node_id")

    file_checks = {
        "programs.csv": {"customer_company_id": companies},
        "contracts.csv": {"counterparty_company_id": companies, "program_id": programs},
        "certifications.csv": {"company_id": companies},
        "sites.csv": {"company_id": companies},
        "relationships.csv": {
            "source_company_id": companies,
            "target_company_id": companies,
            "program_id": programs,
            "contract_id": contracts,
            "part_id": parts,
            "material_id": materials,
            "process_id": processes,
        },
        "risk_events.csv": {
            "company_id": companies,
            "program_id": programs,
            "part_id": parts,
            "material_id": materials,
            "process_id": processes,
        },
        "risk_features.csv": {
            "company_id": companies,
            "program_id": programs,
            "part_id": parts,
            "material_id": materials,
        },
        "market_observations.csv": {"related_material_id": materials},
        "partner_profile_observations.csv": {"company_id": companies},
        "oem_risk_observations.csv": {"company_id": companies, "program_id": programs},
        "graph_edges.csv": {"source_node_id": nodes, "target_node_id": nodes},
    }

    for filename, checks in file_checks.items():
        if not (BASE / filename).exists():
            continue
        with (BASE / filename).open(newline="", encoding="utf-8") as handle:
            for line_no, row in enumerate(csv.DictReader(handle), start=2):
                for column, lookup in checks.items():
                    value = row.get(column, "")
                    if value and value not in lookup:
                        errors.append(f"{filename}:{line_no}: unknown {column} {value}")


def main() -> int:
    errors: list[str] = []
    counts = validate_widths(errors)
    sources = load_map("sources.csv", "source_id")
    check_source_ids(errors, sources)
    check_foreign_keys(errors)

    for filename, (rows, columns) in sorted(counts.items()):
        print(f"{filename}: {rows} rows, {columns} columns")

    if errors:
        print("\nERRORS:")
        for error in errors:
            print(error)
        return 1

    print("\nCSV validation passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
