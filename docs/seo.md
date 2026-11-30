# Search visibility

The site identifies Shaligram Labs, Siddid Pandey, and qvost in its visible homepage text and metadata. Each public page has a canonical URL and its own description. The static export includes organization, person, and website structured data, a sitemap, and robots.txt.

These changes prepare the site for crawling. Google decides whether to index it and where to rank it. Deploy the export before requesting indexing.

## Finding: animation cleanup could crash navigation

- Severity: critical
- Affected: `/`, `/research`, `/research/reify`, `/systems/reify`, `/manifesto`.
- Evidence: the logo emitted an inline style tag, animated headings contained React managed line breaks, and GSAP wrapped the compilation section in a pin spacer. Browser instrumentation reproduced React trying to remove that section from `main` while its parent was the spacer.
- Why it matters: a client exception prevents visitors from navigating and can prevent Google from rendering content.
- Doc: [Understand JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), local `docs/search/docs/crawling-indexing/javascript/javascript-seo-basics.md` in the Google SEO skill.
- Recommendation implemented: move logo CSS to the global stylesheet, use spans in animated headings, defer title splitting, guard split cleanup, and clean up the pin in a layout effect before React removes the section. Navigation uses click handlers that preserve modified clicks.

## Finding: the homepage did not explain the lab's connection to qvost

- Severity: high
- Affected: `/` and shared metadata.
- Evidence: the footer named Siddid Pandey and qvost, but the homepage description did not name either. The site had no organization or person structured data.
- Why it matters: visible names and accurate structured data help explain who publishes the site.
- Doc: [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization), local `docs/search/docs/appearance/structured-data/organization.md` in the Google SEO skill.
- Recommendation implemented: identify Siddid Pandey as qvost in homepage text, add author metadata, and connect the organization, person, and website with JSON-LD identifiers. Existing GitHub, LinkedIn, and X profiles identify the person. The markup makes no claim about a founding date or legal registration.

## Finding: canonical URLs and sitemap were missing

- Severity: medium
- Affected: all five public pages.
- Evidence: the original layout had no metadata base or canonical link. Neither robots.txt nor a sitemap existed in the project.
- Why it matters: canonical links identify preferred URLs, and the sitemap helps Google discover them. A missing robots.txt alone does not block crawling.
- Doc: [How to specify a canonical URL](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), local `docs/search/docs/crawling-indexing/consolidate-duplicate-urls.md`, and [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), local `docs/search/docs/crawling-indexing/sitemaps/build-sitemap.md` in the Google SEO skill.
- Recommendation implemented: use `https://shaligramlabs.vercel.app` as the metadata base, give every page its own canonical, and export robots.txt referencing the sitemap. Publication URLs come from the research catalog. Sitemap dates are omitted because the catalog has no modification dates.

## Finding: some page descriptions repeated the homepage or were absent

- Severity: medium
- Affected: `/manifesto`, `/systems/reify`, and social previews.
- Evidence: these pages originally supplied only a title. The layout had no Open Graph or Twitter metadata.
- Why it matters: descriptive titles and page descriptions explain each page's content in search results.
- Doc: [Influencing title links](https://developers.google.com/search/docs/appearance/title-link), local `docs/search/docs/appearance/title-link.md`, and [Control your snippets](https://developers.google.com/search/docs/appearance/snippet), local `docs/search/docs/appearance/snippet.md` in the Google SEO skill.
- Recommendation implemented: add distinct page titles and descriptions, plus matching social metadata. Keep the paper's published title unchanged in the page content.

## Local verification

- `npm run build` passed, generating 10 static entries. The additional entries are robots.txt and sitemap.xml.
- `npm run lint` and `git diff --check` passed.
- Firefox 160 passed 22 checks with animations enabled and 22 with reduced motion. Checks covered all five routes, reloads, header navigation, paper navigation, browser history, logo rendering, and viewport widths of 390, 768, and 1440 pixels. Neither run recorded JavaScript exceptions or console errors.
- Chromium passed 17 checks covering the five routes, reloads, header navigation, and the same viewport widths. It recorded no JavaScript exceptions or console messages.
- The exported HTML has one canonical per public page, distinct descriptions and social metadata, no inline style tags, and no upright arrows. Homepage JSON-LD parses, and the sitemap lists all five public routes.
- Verification used the local production export. Google Search Console and Google's Rich Results Test still need to check the deployed site.

## After deployment

1. Open `/robots.txt` and `/sitemap.xml` on the deployed domain. Confirm that every sitemap URL returns its page.
2. Verify ownership of `https://shaligramlabs.vercel.app/` in Google Search Console. Add the verification token supplied by Google if using the HTML tag method.
3. Submit `https://shaligramlabs.vercel.app/sitemap.xml` in Search Console. Use URL Inspection to test the homepage and request indexing.
4. Validate the deployed homepage with Google's Rich Results Test. Check the Page Indexing and Performance reports for indexing status and searches for `shaligram labs`, `qvost`, and `siddid pandey`.

Google does not guarantee indexing or ranking. Its [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) says changes can take hours to months to appear, local `docs/search/docs/fundamentals/seo-starter-guide.md` in the Google SEO skill. Search Console access and deployment were not part of these local changes.
