# Agent instructions

## Scope
A static personal website of Nurlanzhan Bagdar (KBTU, Information Systems) in Kazakh, Russian and English, built for TSIS #01. One page with eight sections (`data-section`: intro, education, subjects, activities, projects, plans, contact, privacy). No login, no forms, no backend, no cookies, no third-party scripts or fonts. Files uploaded to the hosting `htdocs` are exactly the contents of `src/`.

## Commands
- Run locally: `cd src && python -m http.server 5701`, then open http://localhost:5701/
- Automated checks (Microsoft Edge or Chrome needed; set `BROWSER_PATH` if it is not in the default place):
  `cd docs/evidence/automated && npm ci && node run-tests.mjs local`
  For the published site: `node run-tests.mjs deployed https://<subdomain>/`
- Diagram images: `npx mmdc -p puppeteer.json -i ../../diagrams/<name>.mmd -o ../diagram-<name>.png`

## Conventions
- Content stays out of the markup: texts live in `src/js/content.js` (keys identical in kk, ru, en), links and keys in `src/js/data.js`; `index.html` only carries `data-i18n` keys with English fallback text.
- Insert text with `textContent` / `createElement` only. Never use `innerHTML`, `eval` or inline event handlers.
- Every external link is `https://` with `rel="noopener noreferrer"`. No `http://` anywhere.
- Language buttons carry `data-testid="lang-kk|lang-ru|lang-en"`, the mobile menu button `data-testid="menu"`; sections carry `data-section`. Do not rename them.
- Keep `<html lang>`, title and meta description in step with the selected language.
- Public repository: never add passwords, tokens, test logins, phone, address, grades, documents or private photos, and do not add the student ID to the website.
- Do not invent facts about the student. New content needs her confirmation and a translation in all three languages.
- Small commits with meaningful messages; run the automated checks before each release commit.

## Acceptance criteria
Acceptance criteria are AC-01 to AC-15 in `docs/requirements.csv`; results are in `docs/tests.csv` and `docs/04_testing.md`. In short:
- every text switches to Kazakh, Russian or English and `html lang` follows;
- the choice is remembered and can be set with `?lang=`;
- education, subjects (at least 10), projects with working HTTPS links, contact and privacy are present in all languages;
- no horizontal scrolling at 375 px, working mobile menu;
- no serious accessibility violations (axe-core), skip link and focus visible;
- no phone or address published; no http:// content; no requests to other origins.

- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
