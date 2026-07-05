# Collection Log

## 2026-07-04

- Created the aircraft-engine supply-chain MVP dataset under `processed/`.
- Downloaded official raw evidence:
  - `raw/hanwha_filings/hanwha_2025_business_report_20260316.html`
  - `raw/hanwha_filings/hanwha_2026_q1_report_20260513.html`
  - `raw/hanwha_news_ir/hanwha_engine_localization_mou_20260224.html`
  - `raw/hanwha_news_ir/hanwha_engine_localization_mou_20260224.docx`
- Seeded master tables for companies, programs, contracts, parts, materials, processes, certifications, sites, relationships, events, features, and graph files.
- Filled actual filing data from the collected 2025 business report and 2026 Q1 report:
  - `processed/segment_overview.csv`
  - `processed/sales_by_market.csv`
  - `processed/purchase_sources.csv`
  - `processed/order_backlog_summary.csv`
  - `processed/order_backlog_detail.csv`
  - `processed/contract_disclosures.csv`
- Updated `contracts.csv`, `relationships.csv`, `parts.csv`, `risk_events.csv`, `risk_features.csv`, `graph_nodes.csv`, and `graph_edges.csv` using the actual filing values.
- Added `fill_actual_data.py` so the actual-value CSVs can be regenerated from raw official snapshots.
- Confidence level follows the aircraft-engine plan:
  - `5`: official filing, Hanwha official release, or government/public source directly states the fact.
  - `4`: counterparty official source or certification body directly states the fact.
  - `3`: multiple media or indirect official evidence.
  - `2`: single media or association/market source.
  - `1`: inferred and requires manual review.

## Next Collection Tasks

- Add official partner-profile snapshots for Korea Lost-Wax, SeAH Changwon Special Steel, KTL, KTR, KIMS, KAI, GE Aerospace, Pratt & Whitney, and Rolls-Royce.
- Add commodity and FX raw files for nickel, titanium, cobalt, and USD/KRW.
- Add partner site addresses and certification scopes from official sources.
- Split broad MOU relationships into actual production supply only after official or vendor evidence is available.

## 2026-07-04 Actual Collection Extension

- Added `collect_actual_data.py` for repeatable external official/public source collection.
- Downloaded 15 additional official/public sources:
  - Hanwha Aerospace 2025 sustainability report.
  - RTX, GE Aerospace, and Rolls-Royce 2025 annual reports.
  - GE Aerospace Hanwha T700/F404 agreement press release.
  - KAI, Korea Lost-Wax, SeAH CSS, KIMS, and KTL/IECEE profile or certification pages.
  - FRED USD/KRW and nickel price CSVs.
  - USGS 2026 nickel, titanium, and cobalt mineral summaries.
- Added `market_observations.csv`, `partner_profile_observations.csv`, and `oem_risk_observations.csv`.
- Verified all CSVs with `python3 validate_aircraft_engine_data.py`.
