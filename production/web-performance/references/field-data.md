# Field data: what real visitors experience

Lab tools (Lighthouse, `lab-vitals.mjs`) run one device on one network. Google judges a
site on **field data**: real Chrome users, 75th percentile, rolling 28 days.

## Where to read it

| Source | What it gives | When |
|---|---|---|
| PageSpeed Insights (`pagespeed.web.dev`) | CrUX field data for the URL and the origin, plus a Lighthouse run | Any public site with enough traffic |
| Search Console → Core Web Vitals | Groups of similar URLs that pass or fail, on mobile and desktop | After the site is verified |
| CrUX API / BigQuery / CrUX Vis | Raw monthly data and history per origin | Comparing over time or with competitors |
| Your own RUM (below) | Every visit, every page, with attribution | Sites without enough CrUX traffic, and for debugging INP |

New and low-traffic sites have no CrUX data: measure them yourself.

## Measure it yourself with `web-vitals` (v6)

```html
<script type="module">
  import { onLCP, onINP, onCLS } from 'https://esm.sh/web-vitals@6/attribution'; // or bundle it: npm i web-vitals@6
  const send = m => navigator.sendBeacon('/vitals', JSON.stringify({
    name: m.name, value: m.value, rating: m.rating, id: m.id, page: location.pathname,
    nav: m.navigationType, target: m.attribution?.interactionTarget || m.attribution?.target || null,
  }));
  onLCP(send); onINP(send); onCLS(send);   // SPA: pass { reportSoftNavs: true } as the second argument
</script>
```

- **v5 removed `onFID`** and dropped support for browsers older than Baseline Widely available.
- **v6 can report per soft navigation** (an SPA route change) with the opt-in option
  `{ reportSoftNavs: true }`. Only Chromium 151+ supports it; other browsers keep reporting
  once per page load. With it on, one visit can send several LCP and CLS values: group by `page`.
- The `/attribution` build tells you *which* element was the LCP and *which* interaction
  was slow, which turns a number into a fix.
- Aggregate at p75 per page and device type. Averages hide the slow tail that fails.
- Analytics products (Vercel Speed Insights, Cloudflare Web Analytics, Sentry, Datadog RUM)
  collect the same metrics if the project already uses one.

## Reading INP

INP is the slowest interaction of a visit (ignoring outliers on long visits). A poor INP has
three parts, shown by attribution: **input delay** (the main thread was busy with something
else), **processing time** (your handler was slow), **presentation delay** (the re-render
was big). Fix the largest part first.
