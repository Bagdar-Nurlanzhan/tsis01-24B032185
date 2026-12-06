# Design

## Sitemap and wireframes
- Sitemap: `docs/diagrams/sitemap.mmd` (one page with eight sections, a language-aware 404 page, external GitHub links).
- Wireframes (low fidelity, editable SVG text): `docs/diagrams/wireframe-desktop.svg` and `docs/diagrams/wireframe-mobile.svg`.

## UML diagrams
- Sequence diagram of language switching: `docs/diagrams/sequence-language-switch.mmd` (Mermaid).
- Component diagram: `docs/diagrams/components.mmd` (Mermaid).
Rendered images for the report are in `docs/evidence/`.

## Architecture and page structure
A static single page. `src/index.html` holds the structure: skip link, header with brand, section navigation, three language buttons and a menu button, then `main` with eight sections (`data-section`: intro, education, subjects, activities, projects, plans, contact, privacy) and a footer. Texts are not written in the HTML; elements carry `data-i18n` keys. `src/js/content.js` holds the Kazakh, Russian and English dictionaries, `src/js/data.js` holds language-neutral data (project links, subject keys), `src/js/app.js` applies the language, runs the menu and animations. `src/css/style.css` handles layout, theme, responsiveness and reduced motion. `src/404.html` is a small page that follows the same language rules.

## Navigation
Header links jump to section anchors; on narrow screens they sit in a menu opened by a button (`data-testid="menu"`, `aria-expanded`). The menu closes after a choice. A skip link jumps to `main`. Every section is reachable in at most two actions.

## Language switching
Buttons `data-testid="lang-kk|lang-ru|lang-en"` are always visible in the header. Selecting one rewrites all texts without reload, sets `<html lang>`, the page title and the meta description, marks the active button with `aria-pressed`, stores the choice in `localStorage` and updates `?lang=` in the address. Initial language: URL parameter, then the saved value, then the browser language if it is kk, ru or en, otherwise English.

## Storage
No server, database or cookies. Only the language code is kept in `localStorage`. If storage is blocked the site still works for the current visit.

## Design decisions and trade-offs
| ID | Decision | Alternatives | Trade-offs |
|----|----------|--------------|------------|
| D-01 | Plain static HTML, CSS and JavaScript | A framework (Angular, React) or PHP | Free hosting works, no build step, small and fast, easy to audit; no component ecosystem and some manual DOM code |
| D-02 | Client-side dictionaries and one page for all languages | Three separate pages per language, or server-side gettext | Instant switching and one structure, so translations stay consistent; texts are not in the HTML for search engines and a short JavaScript failure shows nothing translated (English fallback text is kept in the HTML to limit this) |
| D-03 | Language in URL parameter plus localStorage | Cookie, or path per language (`/kk/`) | Shareable links and no cookie banner; the URL is not a clean path and storage can be blocked |
| D-04 | No authentication and no forms | Login for private photos, contact form | Smaller attack surface and no secrets to protect; no private area and contact only by email |
| D-05 | System fonts, no CSS framework | Bootstrap or Tailwind, web fonts | No external requests, less weight and no licence tracking; less ready-made styling |

## Visual update (6 December 2026)
At the student's request, public design collections were browsed for ideas: recent.design (card-grid layout and rich dark visuals), beUI (confident large headline, theme toggle, small hover interactions) and footer.design (large typographic footers). Only general ideas were used; no text, image, icon, code or layout was copied, and nothing from these sites is loaded by the page.
Changes: sticky glass header with a scroll progress bar and the current section marked in the menu; larger headline and an animated gradient background with a slowly turning geometric ornament; skill chips and a stats strip whose numbers come from `data.js`; card grid with a featured first project and a soft light that follows the pointer; a large footer wordmark and a back-to-top link; a dark theme that follows the system setting and a theme button. All motion stops with `prefers-reduced-motion`.
Decision D-06: the theme choice is not stored, only the system setting is read, so the site still stores nothing but the language code (the privacy statement stays true); the trade-off is that the button choice is lost on reload.

## Reused components
None are shipped. Development-only tools (Playwright, axe-core, Mermaid CLI) and their licences are listed in `LICENSES.md`.
