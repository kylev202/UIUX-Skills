---
name: data-report
en_name: "Data Visualization Report"
emoji: "📊"
description: "Turns CSV, Excel, or JSON data into a polished visual report page."
en_description: "Turns CSV, Excel, or JSON data into a polished visual report page."
category: data
scenario: finance
aspect_hint: "Long desktop page"
featured: 10
tags: ["data", "report", "chart", "dashboard", "kpi"]
example_id: sample-data-weekly-report
example_name: "Data Report · Weekly"
example_format: csv
example_tagline: "KPI cards + Chart.js charts + data table"
example_desc: "Nine months of growth data rendered as a visual report, with inline Chart.js"
od:
  mode: prototype
  surface: web
  platform: desktop
  scenario: finance
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Data Visualization Report template to turn my CSV, Excel, or JSON data into a polished visual report page. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Data Visualization Report]
- Header: report title + date range + a note on the data source.
- KPI card grid: the 3-5 most important metrics. Each card shows the value + change vs the previous period + a mini trend line.
- Main chart area: at least 2 charts (bar / line / pie / scatter) using Chart.js or ECharts (loaded from the jsdelivr CDN), with data parsed from the user's input.
- **Chart containers must have a fixed height**: wrap every `<canvas>` in a `<div style="position:relative;height:NNNpx">` (KPI sparklines ~40px, main charts ~240-280px). With `responsive:true, maintainAspectRatio:false`, Chart.js falls into a ResizeObserver loop if the parent has no explicit height, and the chart grows forever until the browser hangs. **Never** use a `height=` attribute on the canvas as layout; that is only the initial value.
- Axis legibility: short tick labels (e.g. `Sep '24` rather than `2024-09`), `maxRotation: 0` so labels never tilt, small legend markers (`boxWidth/boxHeight: 8`), and `Chart.defaults.font.family` set to the page's body face.
- Data table: an excerpt of the user's raw data in a `<table>` with modern styling (zebra stripes, hover, sticky header). Wrap it in `overflow-x: auto` so narrow screens scroll the table, not the page.
- Insights block: 3-5 written insights, like a product weekly. Lead each with its number in the title; no emoji icons.
- A collapsible "Methodology" section at the bottom.
- Restrained, professional palette: one primary color + a neutral ramp, with a chart palette for series.
- **Always parse the data the user actually provided**; never invent numbers.
