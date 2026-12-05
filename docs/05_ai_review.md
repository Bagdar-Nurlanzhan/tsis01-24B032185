# AI workflow and agentic review

Tool: Claude Code (Anthropic), model Claude Sonnet 5.5, 5 December 2026. Reviews were done by separate read-only Claude Code agents (Explore type: they could read files but had no edit tool; they could not run the site). Every finding below was checked by me against the code, a browser run or a mutation before a decision was taken. Raw prompts and complete answers: `ai/exchange-03.md`, `ai/exchange-06.md`, `ai/exchange-07.md`.

## Context given to the agent
Context engineering instead of a vague prompt: each agent got the repository path, the requirements (`docs/01_requirements.md`, `docs/requirements.csv`), the design (`docs/03_design.md`), the privacy rules (`docs/02_content_privacy.md`), the list of files to read, the automated-check rules of the course (data-testid, data-section, 375 px, HTTPS), the output format (ID, file and line, consequence, verification, severity, confidence) and the rule "do not invent problems; mark unverified results".

## Review findings

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | Keyboard focus is lost when the mobile menu closes after a link click (F-03) | accepted | Reproduced: `document.activeElement` was `BODY` after choosing a link (`evidence/review-verification-run1.txt`). Fix: focus moves to the chosen section | commit 00de7c8, `src/js/app.js`, test T-24 |
| R-02 | Title and description of a subject are packed into one string with `|` (F-06) | accepted | Fragile format; the two parts could not be translated or tested separately. Split into `subject.<key>.name` and `.desc` | commit 00de7c8, `src/js/content.js`, `src/js/app.js`, tests T-27, T-28 |
| R-03 | Kazakh spelling and terminology fixes (L-02 `репозиторийіндегі`, L-09 wording, L-10 `Power BI-дағы интерактивті есеп`) | accepted | Clear spelling or wording errors; meaning unchanged | commit 00de7c8, `src/js/content.js`, test T-27 |
| R-04 | English heading "Activities" should be "Interests" like the Russian and Kazakh headings (L-06); "know the basics" should be "familiar with" (L-07); article in "a music school" (L-14) | accepted | Terminology and strength of claim now match the Russian source | commit 00de7c8, `src/js/content.js` |
| R-05 | Add duplicated-code and CSS cleanup (F-07: duplicate `.facts`, `margin: 0` overridden, repeated `.wrap`) | accepted | Maintainability, no behaviour change | commit 00de7c8, `src/css/style.css` |
| R-06 | Add HTTPS redirect, HSTS and a Content-Security-Policy in `.htaccess` (F-01) | corrected | The free host may ignore headers and a redirect rule can loop behind its proxy. I added the policy as a `<meta http-equiv="Content-Security-Policy">` (script-src, style-src, img-src, connect-src `'self'`, `base-uri 'none'`, `form-action 'none'`) and verify HTTPS on the live site instead | commit 00de7c8, `src/index.html`, `src/404.html`, test T-25 |
| R-07 | Kazakh `Объектілі-бағытталған бағдарламалау`, `Кластар`, `дизайн` (L-01) | corrected | Agent was right about "Объектіге бағытталған" and "Класстар" and that "дизайн" drifts from "проектирование"; I used `жобалау` as it already appears in the Databases subject | commit 00de7c8, `src/js/content.js` |
| R-08 | Remove "like" from kk/en hobby sentences because the Russian says only "пишу стихи" (L-04, L-05) | rejected | The agent compared with my Russian text, which had dropped a word. The student's own message says "люблю писать стихи", so the source supports "like". I corrected the Russian instead (`люблю писать стихи`) | student's message of 5 December 2026; `src/js/content.js` activities.h1 (ru), commit 00de7c8 |
| R-09 | The sticky header covers anchor targets (F-02) | rejected | Not reproduced: header is 119 px high but after clicking Contact the heading is at 221 px, below the header (`evidence/review-verification-run1.txt`). No change | `docs/evidence/review-verification-run1.txt` |
| R-10 | Menu button label does not contain its visible text (F-09, label-in-name) | rejected | Unsupported: the labels contain "menu", "меню", "Мәзір", and axe-core reports 0 violations in all languages (test T-14) | test T-14 |
| R-11 | Announce language changes with a live region and mark English proper names with `lang="en"` (F-04); canonical/og/hreflang tags (F-11); do not rewrite the URL on every load (F-12) | rejected | Disproportionate for a small page; URL rewriting is the documented design (D-03). Listed as a limitation | `docs/03_design.md` D-03 |
| R-12 | Test suite weaknesses (G-01 dictionary parity and tautologies, G-02 duplicate subjects, G-03 language priority and invalid values, G-05 exact link pattern, G-06 whole-page privacy scan, G-08 missing scripts) | accepted | The suite now has 33 checks including these cases | commit 00de7c8, `docs/evidence/automated/run-tests.mjs`, tests T-27 to T-33 |

## Notes on verification
- Duplicate subjects (G-02 / F-05): `uiux` and `cyber` were in both lists as first supplied. The student confirmed on 5 December 2026 that she is taking them now, so they were removed from the completed list (11 completed subjects remain); test T-28 now asserts there is no overlap.
- Agents also made small errors: for example the translation reviewer judged Russian wording against a text that I had shortened (R-08), and the first generated page hid sections until scrolled (see `docs/04_testing.md`, defect D-1).
