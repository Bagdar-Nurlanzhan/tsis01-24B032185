# Testing, security and quality

Traceability: every acceptance criterion AC-01 to AC-15 in `docs/requirements.csv` is tested at least once in `docs/tests.csv` (columns `ac_id`, `result`, `evidence`). No AC is without a test.

## Automated checks
- Suite: `docs/evidence/automated/run-tests.mjs` (Playwright driving Microsoft Edge, axe-core 4.14.1). 36 checks on the local build, same checks plus deployed-site checks on the public site.
- Result on the final local build (5 December 2026): **36 of 36 passed** (`evidence/test-run-local-14-final.txt`, `evidence/test-results-local.json`).
- Categories: language switching (3 languages, dictionary comparison, persistence, URL parameter, browser language, priorities, invalid values), Kazakh letters, content, links (HTTP 200, exact URL pattern), HTTPS and no foreign requests, 375 px layout, mobile menu and keyboard, accessibility (axe-core in kk, ru, en, on mobile and in the dark theme; skip link; focus; aria-pressed; reduced motion), privacy scan, error handling (404, blocked storage, no JavaScript, missing scripts), performance (18 KB transferred), source scan (no innerHTML, eval, inline handlers, foreign scripts).
- Development tools audit: `npm audit` found 0 vulnerabilities (`evidence/sca-npm-audit.txt`). The website itself uses no packages.
- Failures during development are kept in the logs: `evidence/test-run-local-1.txt` (2 failures, both defects of my test script), `test-run-local-4.txt` (3 failures, all test-script defects found while adding checks). See `ai/exchange-04.md`.

## Manual user testing
A person other than the author must test the public site. Test sheet: `evidence/manual-test-sheet.md`. Status: see the section "Manual test result" at the end of this file. Nothing in that section is filled in until the tester has really done the test.

## Defects and corrections
| ID | Defect | Found by | Correction | Evidence |
|----|--------|----------|------------|----------|
| D-1 | In the first AI-generated version, sections after the first were invisible until scrolled (opacity 0 reveal) | Full-page screenshot | Reveal uses a small slide only; content always visible | commit 8385bcc, `evidence/first-output/`, test T-26 |
| D-2 | No favicon: console error 404 | Browser console | `favicon.svg` added | commit 8385bcc, test T-23 |
| D-3 | Language buttons' accessible names did not contain the visible text (KK vs "Қазақша") | Own review of the code | Names are "KK — Қазақша" etc. | commit 8385bcc |
| D-4 | Keyboard focus lost after choosing a link in the mobile menu | AI review F-03, reproduced | Focus moves to the chosen section | commit 00de7c8, test T-24 |
| D-5 | Two subjects listed as both completed and current | AI test review, confirmed with the student | Removed from completed | commit 667fa1b, test T-28 |
| D-7 | In dark system mode the page first showed light colours and faded to dark after the script ran (flash, and flaky contrast measurement) | Intermittent axe contrast failure in the tests | Dark colours are also applied directly from the system setting in CSS; tests wait for transitions | `src/css/style.css`, tests T-14, T-34 |
| D-6 | Test-script defects: SVG ornament counted as overflow; browser locale; Kazakh-letter check; sort order; template `.gitkeep` | First test runs | Tests corrected | `evidence/test-run-local-1.txt` to `-5.txt` |

## HTTPS, input validation, secrets, authentication, failure handling, backup
- **HTTPS:** the site is published on an HTTPS URL only; the test for the public site checks the scheme and that no `http://` strings or foreign requests exist. Content-Security-Policy is set with a meta tag because the free host does not allow custom headers (`.htaccess` headers may be ignored).
- **Input validation:** the site has no forms and no input fields. The only inputs are the `?lang=` parameter and the stored language; both are checked against the list kk, ru, en and fall back to English (test T-29). Text is inserted with `textContent` only (test T-33).
- **Secrets:** none are needed. A scan of all commits and files found no password, token or key (`evidence/secret-scan.txt`). Hosting and GitHub passwords are not in the repository.
- **Authentication:** not used (`has_auth: false`); no private area exists, so no private photos or documents are published.
- **Graceful failure:** blocked localStorage, missing `content.js`/`data.js`, JavaScript disabled and unknown URLs (custom 404 page) were tested (T-20, T-21, T-22, T-32).
- **Backup of source files:** the full source and history are in the public GitHub repository, tagged `v1.0`, and the same files are on the student's computer. Release archive: the tag on GitHub can be downloaded as a ZIP.

## Manual test result
- **Tester:** Bekezhan (first name only; he agreed to be named in the repository, as told by the student).
- **When and what he saw:** on 6 December 2026 he looked at the public site; he saw both the earlier version and the new design of 6 December. Device and browser were not recorded.
- **Source of this record:** the tester's results were passed on by the student in her own words, as a single overall answer; the tester did not write individual notes. The student states that he went through every task of `evidence/manual-test-sheet.md` and found everything in order.
- **Results per task (as reported):**

| Task | Result | Note |
|------|--------|------|
| 1 First screen is clear | PASS | reported OK |
| 2 Kazakh text and letters | PASS | reported OK, no wrong wording reported |
| 3 Russian and English complete | PASS | reported OK |
| 4 Mobile menu and section jump | PASS | reported OK |
| 5 Project link opens GitHub | PASS | reported OK |
| 6 Contact email easy to find, nothing private shown | PASS | reported OK |
| 7 Language kept after reload | PASS | reported OK |
| 8 Anything confusing or broken | PASS | nothing reported |

- **Extra remark:** about the earlier version, the design could be nicer; he suggested a list of design resources. Ideas from it were used in the visual update (see `docs/03_design.md`, commit 48335cb). About the new version, everything was fine.
- **Defects and corrections from it:** none reported against the new version; the design remark led to the visual update before the final release.
