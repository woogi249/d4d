# Assumptions

- This dataset implements the aircraft-engine supply-chain version of the collection plan. Space-launch data remains separate.
- Public filings and Hanwha official releases are treated as reliability `5`.
- The MOU announced on 2026-02-24 is treated as `planned` or `prototype` relationship unless the release explicitly states current supply.
- GE, P&W, and Rolls-Royce can appear as both customers/OEMs and purchase sources. The relationship table keeps those roles separate instead of forcing one role.
- `Schlosser` is kept as a partial entity because the exact legal entity and website require additional verification.
- Certification rows from the press release are marked partial when the release mentions certifications in group context but does not provide company-specific scope.
- Scores in `risk_features.csv` are MVP prioritization inputs, not final risk ratings.
