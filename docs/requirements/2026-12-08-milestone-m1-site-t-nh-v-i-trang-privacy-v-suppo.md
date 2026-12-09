<!-- Promoted by LL Studio from .llstudio-artifacts/workflows/wf_01m9a5b6bgxwbpehsqeh340r8h/plan/requirements.md (workflow wf_01m9a5b6bgxwbpehsqeh340r8h, sha256 626ab45dde09) -->
# Requirements — wf_01m9a5b6bgxwbpehsqeh340r8h

Request: Milestone m1: Site tĩnh với trang privacy và support cố định cho Sticker Post
Requirements from the approved product brief (version 2):
- static_build_script: Script build Node không thư viện sinh site tĩnh từ JSON
- app_privacy_page: Trang /<slug>/privacy sinh từ khai báo dữ liệu của app
- app_support_page: Trang /<slug>/support với email, thời hạn phản hồi và hướng dẫn xoá dữ liệu
- home_and_site_pages: Trang chủ, /privacy chung, 404, sitemap và xử lý app chưa phát hành
- url_contract_check: Hợp đồng URL ổn định qua published-urls.txt

Milestone m1 delivers a zero-dependency Node build. It turns site.json and apps/*.json into a static, script-free English site for Cloudflare Pages: a home page, a site-wide /privacy, /stickerpost/privacy, /stickerpost/support, 404.html, sitemap.xml and robots.txt. The build stops when the App Privacy declaration contradicts itself or when a URL in published-urls.txt is no longer generated.

## R1 Zero-dependency static build (must)
A Node build script with no runtime libraries reads site.json and apps/*.json and writes a static site to dist/ for Cloudflare Pages. The pages are English only and contain no browser JavaScript. On invalid data the build stops with a clear error and a non-zero exit code.

- **AC1** (automated_test): Running the build with the committed site.json and apps/stickerpost.json exits 0 and writes dist/index.html, dist/privacy/index.html, dist/stickerpost/privacy/index.html, dist/stickerpost/support/index.html, dist/404.html, dist/sitemap.xml, dist/robots.txt and dist/_headers.
- **AC2** (automated_test): package.json declares no dependencies; devDependencies contain only @playwright/test; every import in scripts/ and src/ uses a node: built-in or a relative path; nothing under scripts/ or src/ imports @playwright/test.
- **AC3** (automated_test): No generated HTML file contains a <script> element or an inline event-handler attribute (on*=). No page loads a stylesheet, image, font or other resource from another origin: every src and every <link href> is same-origin or a data: URI.
- **AC4** (automated_test): With invalid data, the build exits non-zero and prints a message naming the file and the field. Invalid data covers: malformed JSON; a missing required field; a slug that is not lowercase [a-z0-9-] or does not match the file name; a lastUpdated that is not a YYYY-MM-DD date; a duplicate slug. In each case the previous dist/ is left unchanged (no partial output).
- **AC5** (automated_test): The seller name is defined only in site.json (field seller). Changing it in a fixture site.json changes the name on every generated page that names the responsible party, and no other committed source or data file contains the literal seller name.
- **AC6** (automated_test): Every generated HTML page has <html lang="en">, a UTF-8 charset meta, a viewport meta and a non-empty <title>. User-supplied text from the JSON files is HTML-escaped (a fixture value containing <b> renders as text).
- **AC7** (automated_test): dist/_headers contains a single /* block with X-Content-Type-Options: nosniff, Strict-Transport-Security with preload, X-Frame-Options: DENY, Referrer-Policy: no-referrer, a Permissions-Policy that disables camera, microphone and geolocation, and Content-Security-Policy default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'.
- **AC8** (runtime_check): The project's test suite (node --test) passes.
- **AC9** (review): No committed file contains a personal mailbox address; the only email address on the site is support@llvault.com.

## R2 Per-app privacy page from the data declaration (must)
Each apps/<slug>.json stores the App Privacy answer (appPrivacyAnswer), the list dataCollected, third-party services, retention and deletion, lastUpdated and listed. /<slug>/privacy is generated from this file, and the build stops if the answer and the list contradict each other.

- **AC10** (automated_test): The build exits non-zero, naming the file, when appPrivacyAnswer is "Data Not Collected" and dataCollected is non-empty, and also when appPrivacyAnswer is "Data Collected" and dataCollected is empty. Any other appPrivacyAnswer value is rejected too.
- **AC11** (automated_test): The generated /stickerpost/privacy page contains these sections: data collected, stating that Sticker Post does not collect any data; third parties, naming Apple StoreKit for the non-consumable in-app purchase with Apple processing payment; retention and deletion, saying progress is stored on the device and deleting the app deletes it; how to withdraw consent or request deletion, with a link to /stickerpost/support and mailto:support@llvault.com; responsible party, with the seller name from site.json, Vietnam and the support email; children; and a 'Last updated' date equal to lastUpdated in apps/stickerpost.json.
- **AC12** (automated_test): For a fixture app with appPrivacyAnswer "Data Collected", the privacy page lists every dataCollected entry with its category, purpose, whether it is linked to the user's identity and whether it is used for tracking.
- **AC13** (automated_test): No privacy page contains a change-history or revision list. The only date shown is 'Last updated'.
- **AC14** (manual): Before submission, the owner confirms that apps/stickerpost.json (appPrivacyAnswer, dataCollected, third parties) matches Sticker Post's App Privacy answer in App Store Connect and the SDKs actually in the build being submitted.
- **AC15** (ui): Served from dist/ in a browser at a 390px-wide viewport, /stickerpost/privacy shows the 'Sticker Post Privacy Policy' heading and the 'Last updated' date, with no horizontal scrolling.

## R3 Per-app support page (must)
/<slug>/support gives the support email, the response time, and instructions for requesting data deletion or withdrawing consent, with processing deadlines taken from site.json.

- **AC16** (automated_test): /stickerpost/support contains a mailto:support@llvault.com link and states a response within 2 business days. Both values come from site.json: a fixture with a different email or response time changes the page.
- **AC17** (automated_test): /stickerpost/support explains how to request data deletion or withdraw consent by email, and states: acknowledgement within 2 business days, deletion completed within 20 days, withdrawal of consent completed within 15 days.
- **AC18** (automated_test): For an app whose appPrivacyAnswer is "Data Not Collected", the support page explains that all app data stays on the device and deleting the app deletes it. For a "Data Collected" fixture app, that sentence is absent.
- **AC19** (ui): Served from dist/ in a browser, /stickerpost/support shows the support@llvault.com mailto link and a link back to /stickerpost/privacy.

## R4 Home page, site privacy, 404, sitemap and unlisted apps (must)
The home page lists only apps with listed=true, each with privacy and support links. The site also has a site-wide /privacy (no cookies, no analytics), a root 404.html, and a sitemap.xml of public pages only. Apps with listed=false keep their pages, with meta robots noindex. robots.txt does not block these pages.

- **AC20** (automated_test): With a fixture containing one listed=true app and one listed=false app, the home page shows the listed app's name with links to /<slug>/privacy/ and /<slug>/support/ and does not mention the unlisted app. The home page has no about, blog or news section.
- **AC21** (automated_test): The pages of a listed=false app contain <meta name="robots" content="noindex">; pages of listed=true apps, the home page and /privacy do not.
- **AC22** (automated_test): sitemap.xml is valid XML listing absolute https URLs on the site base URL from site.json: the home page, /privacy/ and the privacy and support pages of listed apps only. It contains no URL of a listed=false app and no 404 page.
- **AC23** (automated_test): robots.txt has no Disallow rule that matches /privacy or any /<slug>/ path, and it references the sitemap URL.
- **AC24** (automated_test): The site-wide /privacy page states: the site sets no cookies and uses no analytics or tracking scripts; Cloudflare hosts the site and keeps standard access logs; the responsible party (seller from site.json, Vietnam, support@llvault.com); how policy changes are announced; and a 'Last updated' date. It links to each listed app's privacy page.
- **AC25** (automated_test): dist/404.html exists at the root, links to the home page, and contains no meta refresh redirect.
- **AC26** (ui): In a browser, opening the home page served from dist/ and clicking Sticker Post's privacy link lands on the Sticker Post privacy page. Requesting an unknown path shows the 404 page.

## R5 Stable URL contract via published-urls.txt (must)
A committed published-urls.txt lists every URL already given to Apple. The build stops if any of them is no longer generated, and each URL is written as <path>/index.html so it works with and without a trailing slash.

- **AC27** (automated_test): published-urls.txt is committed and contains /stickerpost/privacy and /stickerpost/support. Blank lines and lines starting with # are ignored; any other line that does not start with / is rejected with a non-zero exit naming the line number.
- **AC28** (automated_test): If a URL in published-urls.txt is not generated (for example, the app file is removed or its slug renamed in a fixture), the build exits non-zero, prints the missing URL, and leaves the previous dist/ unchanged.
- **AC29** (automated_test): Every generated page URL other than the home page and the 404 page is written as dist/<path>/index.html. No dist/<path>.html file exists for /stickerpost/privacy or /stickerpost/support.
- **AC30** (ui): Served from dist/ by a local static server in the browser test, every URL in published-urls.txt returns HTTP 200 (directly or after a redirect), both without and with a trailing '/'.

## R6 Owner documentation for build, add-app and deploy (should)
The repository documents how to build, how to add an app with one JSON file, and the steps only the owner performs (domain, Cloudflare Pages project, Email Routing, production deploy), separated from the studio's steps as in the Genlar model.

- **AC31** (review): README.md explains how to run the build and the tests, describes every field of site.json and apps/<slug>.json, explains listed=false, and explains that published-urls.txt must only grow. It also states that the pages are not legal advice.
- **AC32** (review): docs/RELEASE.md lists the owner-only steps (buy or move llvault.com to Cloudflare with auto-renew, create the Pages project, attach llvault.com and www, enable Email Routing and verify the destination mailbox, run the production deploy command) separately from the studio steps. It also covers typing the Privacy Policy URL and Support URL into App Store Connect by hand.
- **AC33** (review): A wrangler.toml with name "llvault" and pages_build_output_dir "dist" is committed; it declares no functions, R2 bindings or secrets.

## R0 Runnable (added by LL Studio) (must)
The product starts and is documented

- **AC900** (runtime_check): A clean checkout with its libraries installed and the dev command serve the product
- **AC901** (runtime_check): The README documents how to run, test and build it, with the real commands

## Tasks
- **T1** Project scaffold and committed data — criteria AC33, AC7; depends on -; risk low
- **T2** Instruction layer: CLAUDE.md, architecture, conventions test, status script — criteria AC2, AC9, AC8; depends on T1; risk low
- **T3** Core build: data validation, URL contract, atomic output, sitemap, robots, headers — criteria AC4, AC6, AC7, AC10, AC22, AC23, AC27, AC28, AC29, AC2; depends on T2; risk medium
- **T4** Per-app privacy and support pages — criteria AC11, AC12, AC13, AC16, AC17, AC18, AC5, AC3; depends on T3; risk medium
- **T5** Home page, site privacy, 404 and noindex — criteria AC20, AC21, AC24, AC25, AC1, AC3; depends on T4; risk low
- **T6** Local Pages-like server and browser tests — criteria AC15, AC19, AC26, AC30; depends on T5; risk medium
- **T7** Owner documentation: README and docs/RELEASE.md — criteria AC31, AC32, AC14, AC9; depends on T5; risk low

## Assumptions
- The seller name (the value of seller in site.json; an individual in Vietnam), support@llvault.com and the 2-business-day response time were supplied by the owner in the approved product brief v2 (MVP item static_build_script). They are not guesses by the studio.
- The Sticker Post declaration was supplied by the owner in the approved product brief v2 (MVP item app_privacy_page, sourced from StickerPost/docs/RELEASE.md and app.json): App Privacy 'Data Not Collected'; no data leaves the device; progress stored on the device; non-consumable IAP via StoreKit, with Apple processing payment. AC14 remains the owner's manual gate before submission.
- Sticker Post has listed=true in m1, so it appears on the home page and in the sitemap; switching to listed=false is a one-field change with no code change.
- Deadlines (ack 2 business days, deletion 20 days, consent withdrawal 15 days) come from the brief (Decree 356/2025) and live in site.json.
- Browser criteria (ui) run with Playwright against dist/ served by a local static server; this proves the trailing-slash behaviour locally, not on Cloudflare Pages.
- The site base URL is https://llvault.com even though the domain is not yet bought; the build does not depend on the domain existing.

## Out of scope
- Genlar card on the home page: the concept's milestone-1 success criteria include it, but the owner's approved brief v2 (minimal_legal_pages, cut_www_and_extra_pages) limits the home page to listed apps with their privacy and support links. Genlar's privacy stays on genlar.app. Add the card later only if the owner asks.
- FAQ on support pages, app icons, App Store links and brand artwork (concept Q4/Q5) are not in the approved brief v2 for m1.
- Vietnamese or any other language.
- About, blog, news or app detail pages; a change-history list on privacy pages.
- Preview-deploy curl check script (m2: preview_url_check).
- Second app such as Sushi Snatch, and a full COPPA/kids section (m3).
- Buying the domain, DNS, Email Routing setup and production deploy (the owner's actions).
- Google Play Data safety fields, Terms of Use or a custom EULA.
- Legal advice.

## Feature specs
- **site-build** Site build and URL contract — Creates the zero-dependency Node build, data validation, security headers, the published-URL contract and the owner docs. (requirements R1, R5, R6)
- **app-legal-pages** Per-app privacy and support pages — Creates /<slug>/privacy generated from the app's App Privacy declaration and /<slug>/support with contact, response time and deletion deadlines; first app is Sticker Post. (requirements R2, R3)
- **home-and-site-pages** Home page, site privacy, 404 and indexing — Creates the home page listing released apps, the site-wide /privacy, 404.html, sitemap.xml, robots.txt and noindex handling for unlisted apps. (requirements R4)
