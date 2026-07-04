# Handoff: flow_chart.html

## Current State

- Main artifact: `/Users/hulleee/Desktop/d4d/flow_chart.html`
- Purpose: Hanwha Aerospace 4 business-unit supply-chain flow dashboard.
- Implementation: single standalone HTML file with inline CSS and JavaScript.
- Dependencies: none. Open directly in a browser with `file:///Users/hulleee/Desktop/d4d/flow_chart.html`.
- Data status: all supplier/material/company data is synthetic sample data. Real company names and sensitive defense supply-chain details should be substituted only through a controlled/private dataset.

## What Was Built

- Two tab modes:
  - `원자재 혈관망`
  - `기업/가공 혈관망`
- Shared central core:
  - `지상화력체계`
  - `우주/발사체`
  - `항공엔진`
  - `유도무기`
- Outer and middle nodes flow inward through animated SVG paths.
- Right detail panel updates when a node or path is selected.
- KPI strip includes:
  - `SPOF 경로`
  - `긴급 흐름`
  - `미검증 OSINT`
  - `대체 공급 가능 경로`
- Scenario toggles:
  - `평시`
  - `원자재 중단`
  - `수출통제`
  - `공장 사고`
  - `사이버/산업보안`
- Legend explains risk color, line thickness, dotted unverified paths, and SPOF pulse.
- Node interaction:
  - Clicking a node highlights only the flows directly connected to that node.
  - Non-connected flows are dimmed while the node remains selected.
  - Nodes can be dragged within the SVG; connected paths reroute live as the node moves.

## Important Design Change

- The first implementation used a heart-like central core.
- It was changed to a rotated Taegeuk-style central symbol, matching the user's request for a Korea-flag-center-inspired core.
- Relevant locations:
  - Taegeuk CSS: `/Users/hulleee/Desktop/d4d/flow_chart.html` around `.taegeuk-core`, `.taegeuk-pulse`, `.taegeuk-disc`, `.taegeuk-red`
  - Taegeuk SVG: `/Users/hulleee/Desktop/d4d/flow_chart.html` around `<circle id="corePulse"...>` and `<g class="taegeuk-core"...>`
  - Pulse JS: `corePulse` is updated by `updateMetrics()`

## Flow Routing

Flow destinations are intentionally adjustable.

- Main routing block: `FLOW_DATA.links`
- Location: `/Users/hulleee/Desktop/d4d/flow_chart.html`, near the comment:

```js
// Flow routing is controlled here. Change each link's from/to IDs to reroute a vessel.
links: {
```

Each link controls one vessel:

```js
{ id:"m-l01", from:"mat-titanium", to:"proc-heat", importance:5, velocity:4, risk:"warning", verified:false, spof:true, alternate:false }
```

- `from`: source node ID
- `to`: destination node ID
- `importance`: line thickness
- `velocity`: animation speed
- `risk`: color, one of `observe`, `caution`, `warning`, `critical`
- `verified:false`: dotted OSINT-style path
- `spof:true`: pulse/halo effect
- `alternate:true`: counted as an alternate supply route

To reroute a flow, change only `from` and `to` to valid node IDs unless the risk encoding also needs to change.

## Node Selection And Dragging

- Selection filtering is handled in `renderLinks(nodes)`.
- Connected links get `focused-link`; unrelated links get `dimmed-link`.
- Drag state is stored in `dragState`.
- Runtime node position overrides are stored in `nodePositions`.
- Drag conversion uses `clientToSvgPoint(event)`, so pointer movement is mapped into the SVG `viewBox` coordinate system.
- Dragging is session-local only. It does not rewrite `FLOW_DATA`; reload resets node positions.

## Main Data Blocks

Inside `FLOW_DATA`:

- `businessUnits`: central 4 business nodes.
- `materialNodes`: raw material and process nodes for `원자재 혈관망`.
- `companyNodes`: synthetic Tier 2+/Tier 1 company and processing nodes for `기업/가공 혈관망`.
- `links.materials`: material-mode vessel routing.
- `links.companies`: company-mode vessel routing.
- `scenarios`: scenario-specific node and link overrides.

Changing real-world supply-chain data later should mostly happen inside `FLOW_DATA`.

## Layout Notes

- SVG viewBox: `0 0 1200 760`
- Core center: `(600, 380)`
- Middle ring and outer ring positions are derived from node `angle` and `layer`.
- Mobile behavior:
  - Non-chart content stays viewport-width.
  - The chart itself scrolls horizontally inside `.chart-shell`.
  - Right detail panel moves below the chart at narrower widths.

## Verification Performed

- JavaScript syntax check:

```bash
node -e "const fs=require('fs'); const html=fs.readFileSync('flow_chart.html','utf8'); const scripts=[...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)].map(m=>m[1]); for (const s of scripts) new Function(s); console.log('script syntax ok:', scripts.length);"
```

- HTML parser check:

```bash
python3 -m html.parser flow_chart.html
```

- Chrome headless screenshots were rendered at desktop, 1024px, and mobile widths.
- Automated Chrome interaction check confirmed:
  - Tab switching preserves 4 central core nodes.
  - Company mode replaces the outer tree.
  - Scenario switching updates urgent/critical path counts.
  - Node click updates the right detail panel.
  - Node click highlights only directly connected flows.
  - Node drag changes SVG coordinates and connected paths reroute.

## Known Notes

- Chrome headless on this machine emits noisy updater/GPU logs after screenshots, but screenshots were written successfully.
- `flow_chart.html` is currently untracked in git.
- `handoff.md` is also newly added.
- Lazyweb was used first because this is product UI work. It reported the installed Lazyweb skill pack is outdated; update command:

```bash
curl -fsSL https://www.lazyweb.com/install.sh | sh
```

## Suggested Next Steps

- Replace synthetic node names with approved real or semi-real data only if disclosure rules allow it.
- Decide whether the central Taegeuk colors should stay literal red/blue or be toned down to the Argentiel silver/cyan palette.
- Add a small developer-only data map or spreadsheet export if non-engineers will edit `FLOW_DATA.links`.
- If flow routing becomes complex, extract `FLOW_DATA` into a separate JSON file and load it locally through a tiny dev server.
