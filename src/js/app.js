(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var DATA = window.SITE_DATA || {};
  var CONTENT = window.SITE_CONTENT || {};
  var LANGS = DATA.languages || ['kk', 'ru', 'en'];
  var currentLang = 'en';

  root.classList.add('js');

  function isLang(v) { return typeof v === 'string' && LANGS.indexOf(v) !== -1; }

  function t(key) {
    var dict = CONTENT[currentLang] || {};
    if (typeof dict[key] === 'string') return dict[key];
    var en = CONTENT.en || {};
    return typeof en[key] === 'string' ? en[key] : null;
  }

  function readStored() {
    try { return window.localStorage.getItem('lang'); } catch (e) { return null; }
  }
  function writeStored(v) {
    try { window.localStorage.setItem('lang', v); } catch (e) { /* storage blocked */ }
  }

  function detectLang() {
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(window.location.search).get('lang'); } catch (e) { /* ignore */ }
    if (isLang(fromUrl)) return fromUrl;
    var stored = readStored();
    if (isLang(stored)) return stored;
    var nav = String(navigator.language || '').slice(0, 2).toLowerCase();
    return isLang(nav) ? nav : 'en';
  }

  function updateUrl(lang) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) { /* ignore */ }
  }

  // ---- plain text and attributes ----
  function applyStatic() {
    var nodes = doc.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var txt = t(nodes[i].getAttribute('data-i18n'));
      if (txt !== null) nodes[i].textContent = txt;
    }
    var withAttr = doc.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < withAttr.length; j++) {
      var pairs = withAttr[j].getAttribute('data-i18n-attr').split(';');
      for (var k = 0; k < pairs.length; k++) {
        var idx = pairs[k].indexOf(':');
        if (idx < 1) continue;
        var val = t(pairs[k].slice(idx + 1).trim());
        if (val !== null) withAttr[j].setAttribute(pairs[k].slice(0, idx).trim(), val);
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

  // ---- lists ----
  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function renderSubjects(listId, keys) {
    var list = doc.getElementById(listId);
    if (!list) return;
    list.replaceChildren();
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

  function renderProjects() {
    var list = doc.getElementById('projects-list');
    if (!list) return;
    list.replaceChildren();
    (DATA.projects || []).forEach(function (p) {
      if (typeof p.url !== 'string' || p.url.indexOf('https://') !== 0) return;
      var name = t('project.' + p.key + '.name') || p.key;
      var li = el('li', 'card');
      li.appendChild(el('h3', null, name));
      li.appendChild(el('p', null, t('project.' + p.key + '.text') || ''));
      if (p.tags && p.tags.length) {
        var tags = el('ul', 'tags');
        p.tags.forEach(function (tag) { tags.appendChild(el('li', null, tag)); });
        li.appendChild(tags);
      }
      var open = t('projects.open') || 'Open';
      var a = el('a', 'link', open);
      a.href = p.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', open + ': ' + name);
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  function renderEmail() {
    var slot = doc.getElementById('email-slot');
    if (!slot || !DATA.email) return;
    var address = DATA.email.user + '@' + DATA.email.domain;
    var a = slot.querySelector('a');
    if (!a) {
      a = doc.createElement('a');
      a.href = 'mailto:' + address;
      a.textContent = address;
      slot.appendChild(a);
    }
  }

  function renderGithub() {
    var a = doc.getElementById('github-link');
    if (a && typeof DATA.github === 'string' && DATA.github.indexOf('https://') === 0) {
      a.href = DATA.github;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  }

  // ---- language ----
  function setLang(lang, persist) {
    if (!isLang(lang)) lang = 'en';
    currentLang = lang;
    root.setAttribute('lang', lang);
    applyStatic();
    applyMeta();
    renderSubjects('subjects-completed', DATA.completedSubjects);
    renderSubjects('subjects-current', DATA.currentSubjects);
    renderProjects();
    var btns = doc.querySelectorAll('[data-testid^="lang-"]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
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

  // ---- menu ----
  function initMenu() {
    var btn = doc.querySelector('[data-testid="menu"]');
    var nav = doc.getElementById('site-nav');
    if (!btn || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (ev) {
      var link = ev.target.closest && ev.target.closest('a');
      if (!link) return;
      var wasOpen = btn.getAttribute('aria-expanded') === 'true';
      setOpen(false);
      if (!wasOpen) return;
      var target = doc.getElementById((link.getAttribute('href') || '').slice(1));
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
    doc.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 800) setOpen(false);
    });
  }

  // ---- reveal animation ----
  function initReveal() {
    var items = doc.querySelectorAll('.reveal');
    if (!items.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
    // safety net: never leave content hidden
    window.setTimeout(function () {
      for (var j = 0; j < items.length; j++) items[j].classList.add('in');
    }, 4000);
  }

  function init() {
    renderEmail();
    renderGithub();
    initLangButtons();
    initMenu();
    setLang(detectLang(), false);
    initReveal();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
