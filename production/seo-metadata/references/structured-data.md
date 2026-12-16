# Structured data (JSON-LD) in 2026

Checked 2026-12-16. Google's documentation and Search Central blog posts from June 2025,
November 2025 and May 2026 are the sources for the retirements below. Re-check Google's
search gallery (developers.google.com/search/docs/appearance/structured-data/search-gallery)
before promising a rich result.

## How to add it

- Use **JSON-LD** in a `<script type="application/ld+json">`. It is the format Google
  recommends, and it keeps markup out of the HTML.
- Describe only what the page visibly shows. Hidden or invented content (reviews you did
  not receive, FAQs not on the page) breaks Google's guidelines.
- One `@graph` can hold several connected nodes (Organization + WebSite + BreadcrumbList).
- Validate with Google's Rich Results Test and the Schema.org validator. `meta-audit.mjs`
  only checks that the JSON parses and flags retired types.

## Worth adding (still produce rich results or feed Google's understanding)

| Page | Type | Notes |
|---|---|---|
| Home page | `Organization` (or `LocalBusiness` subtype: `Restaurant`, `HairSalon`, `Florist`, `RealEstateAgent`…) | `name`, `url`, `logo`, `sameAs`; for local: `address`, `geo`, `openingHoursSpecification`, `telephone`. |
| Product page | `Product` with `offers` (price, currency, availability) | Merchant listings and product snippets. Add `aggregateRating` only from real reviews. |
| Blog post, news | `Article` / `BlogPosting` | `headline`, `image`, `datePublished`, `dateModified`, `author` (Person with `url`). |
| Any deep page | `BreadcrumbList` | Matches the visible breadcrumb. |
| Events | `Event` | `startDate` with time zone, `location`, `eventAttendanceMode`, `offers`. |
| Recipes | `Recipe` | Still supported. |
| Videos | `VideoObject` | `thumbnailUrl`, `uploadDate`, `duration`. |
| Apps | `SoftwareApplication` | `offers`, `operatingSystem`, `applicationCategory`. |
| Profiles, forums | `ProfilePage`, `DiscussionForumPosting` (`QAPage` for question-and-answer forums) | Supported since November 2023; use one of the two forum types per page. |

## Retired: no rich result any more

| Type | Status |
|---|---|
| `FAQPage` | FAQ rich results stopped showing on **2026-05-07**; reports and Rich Results Test support removed from June 2026. |
| `HowTo` | Removed in 2023. |
| Book Actions, Course Info, `ClaimReview`, Estimated Salary, Learning Video, `SpecialAnnouncement`, Vehicle Listing | Announced June 2025; dropped from Search Console reports and the Rich Results Test from 2025-09-09. |
| Practice problems, and further types announced November 2025 | Search Console and API support removed from January 2026. `Dataset` markup feeds Dataset Search only. |
| Sitelinks search box (`WebSite` + `SearchAction`) | Removed from results from 2024-11-21. `WebSite` markup still sets the site name. |

Retired markup does no harm, and `FAQPage` is still valid Schema.org that other consumers
may read. Don't add it to win a rich result, and don't promise one to a client.

## Example: home page graph

```json
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://example.com/#org", "name": "Ostra Studio",
      "url": "https://example.com/", "logo": "https://example.com/logo.png",
      "sameAs": ["https://www.linkedin.com/company/example"] },
    { "@type": "WebSite", "@id": "https://example.com/#site", "url": "https://example.com/",
      "name": "Ostra Studio", "publisher": { "@id": "https://example.com/#org" } }
  ]
}
```
