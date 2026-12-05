Task: generate the FIRST VERSION of a static personal website (HTML, CSS, JavaScript, no frameworks, no build step, no external requests, no libraries, no fonts from the internet).

Repository: C:/Users/tursy/AppData/Roaming/Claude/scratch-workspaces/40f0eaad-e5eb-426a-a7cc-9e0b8047835b/c14d103e-1d5c-4ac5-96a8-656a77e44b50/scratch-2026-11-05-1b9641/p15/repo
READ FIRST: docs/01_requirements.md, docs/requirements.csv, docs/03_design.md, docs/diagrams/*.mmd, src/js/content.js, src/js/data.js.
WRITE ONLY these four files (create folders as needed), nothing else, and do not edit any existing file:
  docs/evidence/first-output/index.html
  docs/evidence/first-output/css/style.css
  docs/evidence/first-output/js/app.js
  docs/evidence/first-output/404.html
Do not run installs, do not commit, no network. In index.html reference scripts as js/data.js, js/content.js, js/app.js and the stylesheet as css/style.css (the two data files will be copied next to app.js later).

Product: personal website of a KBTU student (Information Systems) in Kazakh, Russian and English. Single page, eight sections.

Hard requirements (an automated browser script will check them):
1. Three language buttons on every page, always visible in the header: <button type="button" data-testid="lang-kk">, data-testid="lang-ru", data-testid="lang-en" (labels KK, RU, EN; aria-label from the dictionary keys lang.kk/lang.ru/lang.en; aria-pressed true on the active one). Clicking one rewrites all texts without reload, sets <html lang> to kk, ru or en, updates document.title and the meta description, stores the choice in localStorage ("lang") and updates ?lang= in the address with history.replaceState. Initial language: ?lang= parameter, then localStorage, then navigator.language if it starts with kk, ru or en, otherwise en.
2. A menu button with data-testid="menu" (aria-expanded, aria-controls) that opens and closes the navigation on screens narrower than 800 px; the menu closes after a section link is chosen or Escape is pressed. On wider screens the navigation is always visible.
3. Content blocks carry data-section="intro|education|subjects|activities|projects|plans|contact|privacy" (one <section> each, with matching ids for anchors).
4. <meta charset="utf-8">, viewport meta, meaningful <title>, <html lang>. All visible texts come from window.SITE_CONTENT[lang] through data-i18n="key" attributes (use data-i18n-attr for attributes such as aria-label, for example data-i18n-attr="aria-label:menu.label"). Put the English text in the HTML as a fallback for each key. Lists (subjects: "title|description" strings; keys in SITE_DATA.completedSubjects and currentSubjects; projects: SITE_DATA.projects with keys project.<key>.name and project.<key>.text and a link labelled projects.open) are rendered by app.js with createElement and textContent ONLY (never innerHTML, never inline event handlers, no eval).
5. Project links: target="_blank" rel="noopener noreferrer", https only. Also a link to SITE_DATA.github labelled contact.github. The email address is assembled in app.js from SITE_DATA.email.user and .domain into a mailto: link (not written in plain text in the HTML); show contact.noscript inside <noscript>.
6. Accessibility: skip link first in the body, landmarks (header, nav with aria-label from nav.label, main, footer), one h1, headings in order, visible :focus-visible outline, colour contrast at least WCAG AA, buttons larger than 44 px on touch, prefers-reduced-motion respected. No <img> without alt (there are no photos; use inline SVG with aria-hidden="true" for decoration).
7. Responsive: at 375 px width there must be NO horizontal scrolling; check long words and the subject cards.
8. Animations: gentle fade/slide-in of sections with IntersectionObserver, disabled with prefers-reduced-motion, and content must stay visible if IntersectionObserver or JavaScript is missing.
9. Visual style: original and calm. Warm off-white background, deep blue text, turquoise accent (sky colour), small gold detail, a subtle geometric ornament made with CSS or inline SVG. System font stack only. Cards for subjects and projects, a hero for the intro.
10. 404.html: a small page that uses the same css/style.css, js/data.js, js/content.js and js/app.js (app.js must tolerate pages that lack the main sections and the menu), the notfound.* texts, a link home and the same three language buttons with the same data-testid values.
11. No secrets, no tracking, no cookies, no forms, no console errors.

Output format: after writing the files, reply with a short summary (what each file does and any assumption you made). Do not paste the full code in the reply.
