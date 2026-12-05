(function () {
  'use strict';

  // ==========================================================================
  // Setup: shared references and state
  // ==========================================================================

  var doc = document;
  var root = doc.documentElement;
  var DATA = window.SITE_DATA || {};
  var CONTENT = window.SITE_CONTENT || {};
  var DEFAULT_LANG = 'en';
  // data.js is the source of truth; the fallback only matters if data.js fails to load.
  var LANGS = DATA.languages || ['kk', 'ru', 'en'];
  var STORAGE_KEY = 'lang';
  var MENU_BREAKPOINT = 800; // px; keep in step with the CSS breakpoint
  var REVEAL_TIMEOUT = 4000; // ms; safety net so content is never left hidden
  var currentLang = DEFAULT_LANG;

  // ==========================================================================
  // Small helpers
  // ==========================================================================

  function isLang(v) { return typeof v === 'string' && LANGS.indexOf(v) !== -1; }

  function isHttpsUrl(v) { return typeof v === 'string' && v.indexOf('https://') === 0; }

  // Create an element; text is always inserted with textContent (never as HTML).
  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function clearChildren(node) { node.replaceChildren(); }

  // ==========================================================================
  // Translations lookup (selected language, then English, else null)
  // ==========================================================================

  function t(key) {
    var dict = CONTENT[currentLang] || {};
    if (typeof dict[key] === 'string') return dict[key];
    var en = CONTENT.en || {};
    return typeof en[key] === 'string' ? en[key] : null;
  }

  // ==========================================================================
  // Language choice: storage, detection, URL
  // ==========================================================================

  function readStored() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function writeStored(v) {
    try { window.localStorage.setItem(STORAGE_KEY, v); } catch (e) { /* storage blocked */ }
  }

  function readUrlLang() {
    try { return new URLSearchParams(window.location.search).get('lang'); } catch (e) { return null; }
  }

  function readBrowserLang() {
    return String(navigator.language || '').slice(0, 2).toLowerCase();
  }

  // Priority: ?lang= in the URL, then the stored choice, then the browser language.
  function detectLang() {
    var candidates = [readUrlLang(), readStored(), readBrowserLang()];
    for (var i = 0; i < candidates.length; i++) {
      if (isLang(candidates[i])) return candidates[i];
    }
    return DEFAULT_LANG;
  }

  function updateUrl(lang) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) { /* ignore */ }
  }

  // ==========================================================================
  // Applying translations to the page
  // ==========================================================================

  // [data-i18n="key"] -> textContent
  function applyTexts() {
    var nodes = doc.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var txt = t(nodes[i].getAttribute('data-i18n'));
      if (txt !== null) nodes[i].textContent = txt;
    }
  }

  // [data-i18n-attr="attr:key;attr2:key2"] -> attributes
  function applyAttributes() {
    var nodes = doc.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < nodes.length; j++) {
      var pairs = nodes[j].getAttribute('data-i18n-attr').split(';');
      for (var k = 0; k < pairs.length; k++) {
        var idx = pairs[k].indexOf(':');
        if (idx < 1) continue;
        var val = t(pairs[k].slice(idx + 1).trim());
        if (val !== null) nodes[j].setAttribute(pairs[k].slice(0, idx).trim(), val);
      }
    }
  }

  function applyMeta() {
    var isNotFound = doc.body && doc.body.getAttribute('data-page') === 'notfound';
    var title = isNotFound
      ? (t('notfound.title') || '') + ' — ' + (t('brand') || '')
      : t('meta.title');
    if (title) doc.title = title;
    var desc = isNotFound ? t('notfound.text') : t('meta.description');
    var meta = doc.querySelector('meta[name="description"]');
    if (meta && desc) meta.setAttribute('content', desc);
  }

  function applyLangButtons(lang) {
    var btns = doc.querySelectorAll('[data-testid^="lang-"]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
  }

  // ==========================================================================
  // Rendered lists: subjects and projects
  // ==========================================================================

  function renderSubjects(listId, keys) {
    var list = doc.getElementById(listId);
    if (!list) return;
    clearChildren(list);
    (keys || []).forEach(function (key) {
      var title = t('subject.' + key + '.name');
      if (title === null) return;
      var desc = t('subject.' + key + '.desc');
      var li = el('li', 'card');
      li.appendChild(el('h4', null, title));
      if (desc) li.appendChild(el('p', null, desc));
      list.appendChild(li);
    });
  }

  function createTagList(tags) {
    var ul = el('ul', 'tags');
    tags.forEach(function (tag) { ul.appendChild(el('li', null, tag)); });
    return ul;
  }

  function createProjectLink(url, name) {
    var open = t('projects.open') || 'Open';
    var a = el('a', 'link', open);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', open + ': ' + name);
    return a;
  }

  function createProjectCard(p) {
    var name = t('project.' + p.key + '.name') || p.key;
    var li = el('li', 'card');
    li.appendChild(el('h3', null, name));
    li.appendChild(el('p', null, t('project.' + p.key + '.text') || ''));
    if (p.tags && p.tags.length) li.appendChild(createTagList(p.tags));
    li.appendChild(createProjectLink(p.url, name));
    return li;
  }

  function renderProjects() {
    var list = doc.getElementById('projects-list');
    if (!list) return;
    clearChildren(list);
    (DATA.projects || []).forEach(function (p) {
      if (!isHttpsUrl(p.url)) return;
      list.appendChild(createProjectCard(p));
    });
  }

  function renderLists() {
    renderSubjects('subjects-completed', DATA.completedSubjects);
    renderSubjects('subjects-current', DATA.currentSubjects);
    renderProjects();
  }

  // ==========================================================================
  // Contact: e-mail link assembled from data.js (kept out of the static HTML).
  // The GitHub link is static markup in index.html and is not touched here.
  // ==========================================================================

  function renderEmail() {
    var slot = doc.getElementById('email-slot');
    if (!slot || !DATA.email || slot.querySelector('a')) return;
    var address = DATA.email.user + '@' + DATA.email.domain;
    var a = doc.createElement('a');
    a.href = 'mailto:' + address;
    a.textContent = address;
    slot.appendChild(a);
  }

  // ==========================================================================
  // Language switching
  // ==========================================================================

  function setLang(lang, persist) {
    if (!isLang(lang)) lang = DEFAULT_LANG;
    currentLang = lang;
    root.setAttribute('lang', lang);
    applyTexts();
    applyAttributes();
    applyMeta();
    renderLists();
    applyLangButtons(lang);
    if (persist) writeStored(lang);
    updateUrl(lang);
  }

  function initLangButtons() {
    var btns = doc.querySelectorAll('[data-testid^="lang-"]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (ev) {
        setLang(ev.currentTarget.getAttribute('data-lang'), true);
      });
    }
  }

  // ==========================================================================
  // Mobile menu
  // ==========================================================================

  function initMenu() {
    var btn = doc.querySelector('[data-testid="menu"]');
    var nav = doc.getElementById('site-nav');
    if (!btn || !nav) return;

    function isOpen() { return btn.getAttribute('aria-expanded') === 'true'; }

    function setOpen(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    // After a nav link closes the menu, move focus to its target section
    // (the browser would otherwise leave focus on the now hidden link).
    function focusLinkTarget(link) {
      var target = doc.getElementById((link.getAttribute('href') || '').slice(1));
      if (!target) return;
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }

    btn.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    nav.addEventListener('click', function (ev) {
      var link = ev.target.closest && ev.target.closest('a');
      if (!link) return;
      var wasOpen = isOpen();
      setOpen(false);
      if (wasOpen) focusLinkTarget(link);
    });

    doc.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && isOpen()) {
        setOpen(false);
        btn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= MENU_BREAKPOINT) setOpen(false);
    });
  }

  // ==========================================================================
  // Reveal animation
  // ==========================================================================

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function initReveal() {
    var items = doc.querySelectorAll('.reveal');
    if (!items.length || !('IntersectionObserver' in window)) return;
    if (prefersReducedMotion()) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    root.classList.add('reveal-ready');
    for (var i = 0; i < items.length; i++) io.observe(items[i]);
    window.setTimeout(function () {
      for (var j = 0; j < items.length; j++) items[j].classList.add('in');
    }, REVEAL_TIMEOUT);
  }

  // ==========================================================================
  // Start-up
  // ==========================================================================

  function init() {
    renderEmail();
    initLangButtons();
    initMenu();
    setLang(detectLang(), false);
    initReveal();
  }

  root.classList.add('js');

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
