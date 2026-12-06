# Deployment and launch

## Hosting platforms (all must use HTTPS)
- **InfinityFree** (free plan, $0): web hosting and the free subdomain `24b032185.freedev.app`. Account created on 5 December 2026; nothing was bought.
- **GitHub** (public repository): source code and evidence, https://github.com/Bagdar-Nurlanzhan/tsis01-24B032185
No other service, CDN, font, script or image host is used.

## Public URL
https://24b032185.freedev.app/ (HTTPS). The site is the content of `src/`, uploaded to `htdocs` with the InfinityFree File Manager ("Upload & Unzip" of a ZIP made from `src/`, including `.htaccess`).

## Release tag
`v1.0` (full commit SHA is in the submission form and in `submission/04_Demo.txt`). The tag is created after the last commit; no file changes after it.

## Launch date
5 December 2026 (first upload 07:20, corrected `.htaccess` upload 07:25 server time). On 6 December 2026 the visual update (dark theme, stats strip, bento cards, animated header and footer; see `03_design.md`) was uploaded the same way (09:45 server time) and the whole suite was run again on the public site. On the same day the completed-subjects list was replaced by the student's official course list (19 subjects) and uploaded again (10:16 server time); the suite was run again on the public site: 36 of 37.

## Screenshots
Hosted site, taken by the automated run on the public URL: `evidence/shots/deployed-kk-desktop.png`, `deployed-ru-desktop.png`, `deployed-en-desktop.png`, `deployed-kk-mobile.png`, `deployed-ru-mobile.png`, `deployed-en-mobile.png`, `deployed-mobile-menu.png`, `deployed-404.png`, `deployed-kk-letters.png`.

![Public site in Kazakh, desktop](evidence/shots/deployed-kk-desktop.png)

## Checks on hosted site
- Suite: the same browser checks as locally, run against the public URL (`evidence/test-run-deployed-4.txt`, `evidence/test-results-deployed.json`): **36 of 37 passed**. They cover every language, navigation, links, assets, the mobile menu at 375 px, accessibility, privacy, 404 page and response headers.
- First public run (`evidence/test-run-deployed-1.txt`): 28 of 34 passed. Causes and corrections:
  - the host answers a first visit with its own JavaScript browser check and appends `?i=1` to the address; tests that used plain HTTP requests received that check page instead of the site (CSP, content scan, headers) → the checks now run inside the browser;
  - the host sets its own `__test` cookie for that check; the site itself sets no cookie → the cookie test ignores that cookie;
  - the first redirect drops a `#hash` on the very first visit → test warms up first;
  - the 404 page was correct (HTTP 404 with the custom page) but the first response is the host's check page (`evidence/host-probe.txt`);
  - content type had no charset → `AddDefaultCharset UTF-8` added to `.htaccess` and re-uploaded; header is now `text/html; charset=UTF-8`.
- One check still fails on the public site and is not hidden: with JavaScript turned off, the host shows its JavaScript browser check instead of the page (T-58 in `docs/tests.csv`). This is a hosting limitation (see below).
- Visual check by eye in the Edge browser on the public URL in all three languages: done by the assistant through the student's browser session (Russian page shown at launch).

## Hosting limitations
- The free host runs a JavaScript/cookie browser check on first visit (adds `?i=1` and a `__test` cookie). Visitors with JavaScript disabled cannot read the site.
- Custom response headers are not available, so the Content-Security-Policy is a `<meta>` tag and HSTS is not set by the site (the host serves HTTPS).
- New domains can take time to become visible everywhere (DNS), up to the 72 hours the host states; it worked at launch from the author's network.
- The host's default files `index2.html` and a placeholder text file remain in `htdocs`; they are not linked from the site. (The File Manager deletion needed a confirmation box that could not be answered during the upload; the student can delete them by hand.)
