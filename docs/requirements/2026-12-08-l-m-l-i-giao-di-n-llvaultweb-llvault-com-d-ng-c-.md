<!-- Promoted by LL Studio from .llstudio-artifacts/workflows/wf_01m9b21xha1mx4ghb8t0eytqec/plan/requirements.md (workflow wf_01m9b21xha1mx4ghb8t0eytqec, sha256 c58be870467e) -->
# Requirements — wf_01m9b21xha1mx4ghb8t0eytqec

Request: Làm lại giao diện LLVaultWeb (llvault.com), dùng các skill ui-ux-pro-max và design-taste-frontend. Tham khảo phong cách của https://rocketgamestudio.com/en (ảnh chụp kèm theo), kết hợp với mong muốn của chủ dự án. Mong muốn: siêu PRO, siêu chuyên nghiệp, siêu chuẩn; MÀU TƯƠI SÁNG, TRẺ TRUNG, PHONG CÁCH MINIMALIST (nền sáng, không phải nền tối như trang tham khảo); animation siêu chất lượng mô tả studio như một khu công nghiệp chất lượng cao, nơi làm ra các web/app/game siêu chất lượng. Lấy từ trang tham khảo: chữ tiêu đề rất đậm và lớn, một nhân vật/linh vật vui nhộn của studio, các section kể chuyện nối tiếp nhau khi cuộn, cảnh minh hoạ có chuyển động nhẹ (sao, hành tinh, tên lửa ở đó; ở đây là khu công nghiệp). Chỉ lấy cảm hứng: không chép hình, tên, linh vật hay nội dung của Rocket Game Studio; mọi hình minh hoạ do studio vẽ (SVG). Giữ mọi quy tắc của dự án: không JavaScript trên trang, CSP hiện tại, URL đã nộp cho Apple và nội dung pháp lý không đổi; animation bằng CSS, tôn trọng prefers-reduced-motion. Thay thế hướng 'Vault Night Foundry' của workflow p84kmy (đã tạm dừng, không làm tiếp).

Replace the Vault Night look with a bright, young, minimalist light theme: very bold large system-font headings, an original hard-hat worker robot mascot, and a home page that tells the studio's story in scroll sections over a gently animated inline-SVG industrial park where webs, apps and games are made. Motion is CSS only, respects prefers-reduced-motion and can be paused without JavaScript. Legal text, published URLs, the CSP and every project rule stay unchanged. The owner picks the new board before the build. The baseline test failure (seller name in three docs) is fixed first.

## R1 Fix the baseline seller-name failure first (must)
Before any redesign work, the three promoted docs that write the literal seller name are corrected so the existing AC5 seller tests pass without being edited, skipped or loosened.

- **AC1** (automated_test): The tests 'seller (AC5): no committed source or data file other than site.json contains the seller name' (tests/app-pages.test.mjs) and the AC5 test in tests/acceptance.test.mjs pass. The two concept files use the fixture name 'Example Seller' on the Seller line, and the m1 requirements doc says 'The seller name (the value of seller in site.json; an individual in Vietnam)'. Neither test, nor its exclude list, is changed.
- **AC2** (runtime_check): npm test exits 0 on the working tree with 0 failing tests.

## R2 Bright, minimalist visual direction on every page (must)
Every page (home, /privacy, /<slug>/privacy, /<slug>/support, 404) uses a new light theme: light background, bright young accent colours, generous whitespace, very bold and large system-font headings. Colours stay only in src/render/styles.mjs. Legal pages keep their reading aids (On this page rail on desktop, short-version note, Data Not Collected chip, black-on-white print).

- **AC3** (automated_test): The colour tokens in src/render/styles.mjs define a light page background (relative luminance ≥ 0.85) and every token text/background pair used for body text has a contrast ratio ≥ 4.5:1; large-heading and UI pairs (accent on background, focus ring) are ≥ 3:1. No colour value appears in any other file under src/.
- **AC4** (automated_test): h1 headings use a system font stack (no @font-face, no font file in dist/) with font-weight 800 or 900; on the home page the h1 is at least 2.5rem at 390px wide and at least 4rem at 1280px wide.
- **AC5** (automated_test): The app privacy page still has the 'On this page' rail listing its seven sections in page order with resolving anchors (sticky beside the reading column at ≥ 64rem), the short-version note and the Data Not Collected chip; print styles render black text on white with animations and decoration hidden.
- **AC6** (ui): In a browser at 390×844 and 1280×800, every generated page (home, /privacy/, /stickerpost/privacy/, /stickerpost/support/, an unknown path showing 404) renders on a light background with no horizontal scrolling, every link and control is at least 44px tall, and keyboard focus is visible.
- **AC7** (manual): Before the visual build starts, the owner chooses one new board (palette, type, mascot and scene sketch) from the options the design step presents; the chosen board is the reference for the palette and tokens.
- **AC8** (automated_test): The design unit tests that pinned the Vault Night token values are updated to the chosen board's values and still check contrast, 44px targets, the focus ring, the shell (skip link first, landmarks, one h1) and the legal-page rail; they pass.

## R3 Original studio art: hard-hat robot mascot and inline SVG (must)
All illustration is original and drawn by the studio as inline SVG built in code (shapes with colours from tokens). The mascot is a friendly worker robot wearing a hard hat. Nothing is copied from the reference studio: no image, name, mascot, text or layout asset.

- **AC9** (automated_test): No file under src/, scripts/, site/, apps/, tests/, site.json or dist/ contains the reference studio's name or web domain (case-insensitive); a test enforces this for the committed files and the built dist/, building the forbidden strings without writing them literally.
- **AC10** (automated_test): dist/ contains no image or font files (.png, .jpg, .jpeg, .gif, .webp, .avif, .svg, .woff, .woff2, .ttf, .otf); every illustration is an inline <svg> in the HTML, and no <img>, <use href> to another file, or url() to an external resource appears. Each meaningful SVG has role="img" and a <title>; decorative SVGs have aria-hidden="true".
- **AC11** (review): A reviewer confirms the mascot is a worker robot with a hard hat, the scenes show an industrial park producing webs, apps and games, and neither resembles the reference studio's mascot (astronaut), characters or scenes.

## R4 Home page as a scroll story of the studio's industrial park (must)
The home page opens with a hero (site name as a very bold h1, a one-line tagline and the mascot), then 3 to 5 story sections that follow one another on scroll, each with an h2, a short line of copy and an inline SVG scene of the industrial park with gentle CSS motion (conveyor belts, cranes, lights, smoke, small drones), then the existing Apps list with privacy and support links. Motion is CSS only, respects prefers-reduced-motion and can be paused by a no-JS 'Pause animation' control.

- **AC12** (automated_test): The built home page has, in order inside <main>: the h1 with the site name and the mascot SVG; 3 to 5 <section> story blocks each with one h2 and one inline SVG scene; then the Apps section. dist/index.html is at most 120 KB.
- **AC13** (ui): Every animation and transition rule in the stylesheet is inside @media (prefers-reduced-motion: no-preference); under prefers-reduced-motion: reduce the home page in a browser shows no running animation (every element's computed animation-name is none) and the scenes still show as still pictures.
- **AC14** (ui): The home page has a keyboard-operable 'Pause animation' control (a native checkbox with a visible label, no JavaScript) placed before the first animated scene; in a browser, checking it sets every animated element's animation-play-state to paused, and unchecking resumes it.
- **AC15** (automated_test): The AC20 home tests keep every check except the exact heading list at tests/site-pages.test.mjs:58. That line becomes ["LLVault Studio", <story h2s in order>, "Apps", "Puzzle Garden"]. Line 59 (no about/blog/news anywhere in the page text, SVG <title> and the pause label included) and the empty-state test stay unchanged and pass.
- **AC16** (automated_test): Keyframes animate only transform and opacity; no animation loops faster than one cycle per 2 seconds, and no element flashes more than 3 times per second.
- **AC17** (ui): In a browser at 390×844 and 1280×800, the home page shows the hero with mascot, each story section with its scene and the Apps list with Sticker Post's Privacy policy and Support links; clicking Privacy policy lands on /stickerpost/privacy/.

## R5 Project rules, URLs and legal text unchanged (must)
The redesign changes presentation only: no browser JavaScript, the CSP and other headers stay as they are, every published URL is still generated, and the legal text of the privacy and support pages stays word for word.

- **AC18** (automated_test): site/_headers and dist/_headers are byte-identical to the base commit; every generated HTML page has no <script>, no on*= attribute, no <link rel=stylesheet> and no external resource.
- **AC19** (automated_test): The visible text inside <main> of /privacy/, /stickerpost/privacy/ and /stickerpost/support/ built from the committed data equals the text of the same pages built at the base commit (a committed snapshot of the base text, whitespace-normalised).
- **AC20** (runtime_check): npm run build exits 0 and prints 'Published URLs: k of k generated.'
- **AC21** (runtime_check): npx playwright test passes at 390px and desktop, including the existing published-URL, navigation and layout specs.

## R6 Design docs record the new direction (should)
The chosen board becomes the project's concept; Vault Night and the paused 'Vault Night Foundry' direction are marked superseded; the style guide and CLAUDE.md describe the new look.

- **AC22** (review): docs/design holds the chosen board as the current concept (.md and .html); the Vault Night concept files say they are superseded by it; docs/STYLE_GUIDE.md lists the new tokens, the motion rules (reduced motion, pause control, transform/opacity only) and the mascot rules; CLAUDE.md names the new look instead of Vault Night. None of these files names the reference studio or the seller.

## Tasks
- **T1** Fix the seller name in three promoted docs — criteria AC1, AC2; depends on -; risk low
- **T2** Guard tests for legal text, headers and the reference name — criteria AC9, AC18, AC19, AC20; depends on T1; risk low
- **T3** Light-theme tokens and design tests (after the owner picks the board) — criteria AC3, AC4, AC7, AC8, AC16; depends on T2; risk medium
- **T4** Original inline-SVG mascot and industrial-park scenes — criteria AC10, AC11; depends on T3; risk medium
- **T5** Home page scroll story with no-JS pause control — criteria AC4, AC12, AC15; depends on T4; risk medium
- **T6** Restyle legal pages and 404 in the light theme — criteria AC5; depends on T5; risk medium
- **T7** Browser tests for the redesign — criteria AC6, AC13, AC14, AC17, AC21; depends on T6; risk low
- **T8** Record the new direction in the docs — criteria AC7, AC22; depends on T7; risk low

## Assumptions
- Mascot is a worker robot with a hard hat, a no-JS Pause animation control is included, and headings use the system font stack (owner's defaults).
- The site name stays 'LLVault Studio' and remains the home h1; the story copy is new English product text written in the design step.
- Legal pages get the new palette and type only; their text, sections and anchors stay as they are.
- The pause control is a native checkbox styled with CSS; it is not a form submission, so the CSP form-action 'none' is unaffected.
- The paused workflow's 'Vault Night Foundry' direction is not reused.

## Out of scope
- Copying any image, name, mascot, text or layout from the reference studio
- JavaScript, web fonts, image or font files, external resources, or any CSP change
- Changing legal text, data fields, URLs or published-urls.txt
- About, blog, news or app detail pages; app icons; App Store links; a Vietnamese version
- Scroll-driven animation that needs JavaScript; sound or video
- Deploying to production, domain, DNS or Email Routing
- Continuing the paused Vault Night Foundry workflow

## Feature specs
- **visual-design** Visual design: bright industrial-park look — Replaces the dark Vault Night look with a bright minimalist light theme, an original hard-hat robot mascot and inline SVG art. (requirements R2, R3, R6)
- **home-and-site-pages** Home page, site privacy, 404 and indexing — Turns the home page into a scroll story of the studio's animated SVG industrial park with a hero, mascot and no-JS pause control, before the Apps list. (requirements R4)
- **site-build** Site build and URL contract — Fixes the seller name in promoted docs and guards that the redesign keeps headers, published URLs and legal text unchanged. (requirements R1, R5)
