/* ==========================================================================
   AI Engineering Handbook — Reader
   A Kindle-style reading layer for every page. No dependencies, no build step.

   Provides:
     - 4 page themes (Dark / Paper / Sepia / Night), remembered across pages
     - Type controls: serif or sans, size, line spacing, column width, justify
     - Focus mode: hides all chrome so the chapter reads as a book page
     - Reading progress bar, time-to-read and minutes-left
     - Resume: reopens a chapter where you stopped
     - Contents overlay: chapters in this part + sections in this chapter
     - Keyboard: arrows to turn pages, + / - to resize, t theme, f focus, c contents
     - On the home page: "Continue reading" and read-chapter markers

   Loaded from <head> without defer so the theme is applied before first paint.
   ========================================================================== */
(function () {
    'use strict';

    var STORE = 'aih:';
    var root = document.documentElement;

    /* ---------------------------------------------------------------------
       Storage helpers — private browsing and file:// can both throw.
       --------------------------------------------------------------------- */
    function get(key, fallback) {
        try {
            var v = window.localStorage.getItem(STORE + key);
            return v === null ? fallback : v;
        } catch (e) { return fallback; }
    }
    function set(key, value) {
        try { window.localStorage.setItem(STORE + key, String(value)); } catch (e) { /* ignore */ }
    }
    function getJSON(key, fallback) {
        var raw = get(key, null);
        if (!raw) return fallback;
        try { return JSON.parse(raw); } catch (e) { return fallback; }
    }
    function setJSON(key, value) { set(key, JSON.stringify(value)); }

    /* ---------------------------------------------------------------------
       Preferences
       --------------------------------------------------------------------- */
    var SCALES   = [0.88, 0.94, 1, 1.08, 1.18, 1.3, 1.45];
    var SPACING  = { tight: 1.5, normal: 1.7, loose: 1.95 };
    var WIDTHS   = { narrow: 1020, medium: 1200, wide: 1400 };

    var prefs = {
        theme:   get('theme', 'dark'),
        font:    get('font', 'serif'),
        scaleIx: parseInt(get('scaleIx', '2'), 10),
        spacing: get('spacing', 'normal'),
        width:   get('width', 'medium'),
        align:   get('align', 'left'),
        focus:   get('focus', 'off')
    };
    if (isNaN(prefs.scaleIx) || prefs.scaleIx < 0 || prefs.scaleIx >= SCALES.length) prefs.scaleIx = 2;
    if (!SPACING[prefs.spacing]) prefs.spacing = 'normal';
    if (!WIDTHS[prefs.width]) prefs.width = 'medium';

    function applyPrefs() {
        root.setAttribute('data-reader-ready', '');
        root.setAttribute('data-reader-theme', prefs.theme);
        root.setAttribute('data-reader-font', prefs.font);
        root.setAttribute('data-reader-align', prefs.align);
        root.setAttribute('data-reader-focus', prefs.focus);
        root.style.setProperty('--reader-scale', String(SCALES[prefs.scaleIx]));
        root.style.setProperty('--reader-lh', String(SPACING[prefs.spacing]));
        root.style.setProperty('--reader-measure', WIDTHS[prefs.width] + 'px');
        root.style.setProperty('--reader-align', prefs.align === 'justify' ? 'justify' : 'left');
        root.style.colorScheme = (prefs.theme === 'paper' || prefs.theme === 'sepia') ? 'light' : 'dark';
        if (prefs.font === 'serif') loadSerif();
    }

    var serifLoaded = false;
    function loadSerif() {
        if (serifLoaded) return;
        serifLoaded = true;
        var l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400;7..72,600;7..72,700&display=swap';
        (document.head || root).appendChild(l);
    }

    applyPrefs(); /* before first paint — no theme flash */

    /* ---------------------------------------------------------------------
       Page identity
       --------------------------------------------------------------------- */
    var parts = window.location.pathname.split('/').filter(Boolean);
    var fileName = parts.length ? parts[parts.length - 1] : 'index.html';
    if (fileName.indexOf('.') === -1) fileName = 'index.html';
    var folder = parts.length > 1 ? parts[parts.length - 2] : '';
    var isChapter = /^part\d+$/.test(folder) && /^chapter\d+\.html$/.test(fileName);
    var pageKey = isChapter ? folder + '/' + fileName : fileName;

    function svg(paths) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
               'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
    }
    var ICON = {
        contents: svg('<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>'),
        focus:    svg('<path d="M4 9V5a1 1 0 0 1 1-1h4"/><path d="M20 9V5a1 1 0 0 0-1-1h-4"/>' +
                      '<path d="M4 15v4a1 1 0 0 0 1 1h4"/><path d="M20 15v4a1 1 0 0 1-1 1h-4"/>'),
        prev:     svg('<path d="M15 5l-7 7 7 7"/>'),
        next:     svg('<path d="M9 5l7 7-7 7"/>')
    };

    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else { fn(); }
    }

    /* =====================================================================
       Reader UI
       ===================================================================== */
    ready(function () {
        var main = document.querySelector('.main-content');
        buildProgress();
        var bar = buildToolbar(main);
        buildPanel(bar);
        if (main) setupChapter(main);
        if (!isChapter) setupLibrary();
        bindKeys();
    });

    /* --------------------------------------------------------------------
       Progress bar
       -------------------------------------------------------------------- */
    var fill;
    function buildProgress() {
        var wrap = document.createElement('div');
        wrap.className = 'reader-progress';
        wrap.innerHTML = '<div class="reader-progress-fill"></div>';
        document.body.appendChild(wrap);
        fill = wrap.firstChild;
    }

    /* --------------------------------------------------------------------
       Toolbar
       -------------------------------------------------------------------- */
    var prevHref = null, nextHref = null;

    function buildToolbar(main) {
        if (main) {
            var p = main.querySelector('.nav-links a.prev');
            var n = main.querySelector('.nav-links a.next');
            prevHref = p ? p.getAttribute('href') : null;
            nextHref = n ? n.getAttribute('href') : null;
        }

        var bar = document.createElement('div');
        bar.className = 'reader-bar';
        bar.setAttribute('role', 'toolbar');
        bar.setAttribute('aria-label', 'Reading controls');

        bar.innerHTML =
            '<button type="button" class="reader-btn" id="readerPrev" title="Previous chapter (left arrow)" aria-label="Previous chapter">' + ICON.prev + '</button>' +
            '<button type="button" class="reader-btn" id="readerContents" title="Contents (c)" aria-label="Contents">' + ICON.contents + '</button>' +
            '<button type="button" class="reader-btn" id="readerAa" title="Reading settings" aria-label="Reading settings" aria-expanded="false" aria-controls="readerPanel"><span class="reader-aa">Aa</span></button>' +
            '<button type="button" class="reader-btn" id="readerFocus" title="Focus mode (f)" aria-label="Focus mode" aria-pressed="false">' + ICON.focus + '</button>' +
            '<button type="button" class="reader-btn" id="readerNext" title="Next chapter (right arrow)" aria-label="Next chapter">' + ICON.next + '</button>' +
            (isChapter ? '<span class="reader-loc" id="readerLoc" role="status" aria-live="off">0%</span>' : '');

        document.body.appendChild(bar);

        var prevBtn = bar.querySelector('#readerPrev');
        var nextBtn = bar.querySelector('#readerNext');
        prevBtn.disabled = !prevHref;
        nextBtn.disabled = !nextHref;
        prevBtn.addEventListener('click', function () { if (prevHref) window.location.href = prevHref; });
        nextBtn.addEventListener('click', function () { if (nextHref) window.location.href = nextHref; });

        var focusBtn = bar.querySelector('#readerFocus');
        focusBtn.classList.toggle('is-on', prefs.focus === 'on');
        focusBtn.setAttribute('aria-pressed', prefs.focus === 'on' ? 'true' : 'false');
        focusBtn.addEventListener('click', toggleFocus);

        bar.querySelector('#readerContents').addEventListener('click', openContents);
        return bar;
    }

    function toggleFocus() {
        prefs.focus = prefs.focus === 'on' ? 'off' : 'on';
        set('focus', prefs.focus);
        root.setAttribute('data-reader-focus', prefs.focus);
        var b = document.getElementById('readerFocus');
        if (b) {
            b.classList.toggle('is-on', prefs.focus === 'on');
            b.setAttribute('aria-pressed', prefs.focus === 'on' ? 'true' : 'false');
        }
    }

    /* --------------------------------------------------------------------
       Settings panel
       -------------------------------------------------------------------- */
    var panel;

    function seg(name, options, current) {
        var html = '<div class="reader-seg" role="group" data-seg="' + name + '">';
        for (var i = 0; i < options.length; i++) {
            var o = options[i];
            html += '<button type="button" data-value="' + o.value + '" aria-pressed="' +
                    (o.value === current ? 'true' : 'false') + '">' + o.label + '</button>';
        }
        return html + '</div>';
    }

    function buildPanel(bar) {
        panel = document.createElement('div');
        panel.className = 'reader-panel';
        panel.id = 'readerPanel';
        panel.hidden = true;
        panel.setAttribute('aria-label', 'Reading settings');

        var themes = [
            { value: 'dark',  label: 'Dark',  sw: 'dark' },
            { value: 'paper', label: 'Paper', sw: 'paper' },
            { value: 'sepia', label: 'Sepia', sw: 'sepia' },
            { value: 'night', label: 'Night', sw: 'night' }
        ];
        var themeHtml = '<div class="reader-themes" role="group" data-seg="theme">';
        for (var i = 0; i < themes.length; i++) {
            themeHtml += '<button type="button" class="reader-theme" data-value="' + themes[i].value +
                '" aria-pressed="' + (themes[i].value === prefs.theme ? 'true' : 'false') + '">' +
                '<span class="reader-swatch reader-swatch-' + themes[i].sw + '" aria-hidden="true"></span>' +
                themes[i].label + '</button>';
        }
        themeHtml += '</div>';

        panel.innerHTML =
            '<div class="reader-row"><span class="reader-row-label">Page theme</span>' + themeHtml + '</div>' +
            '<div class="reader-row"><span class="reader-row-label">Typeface</span>' +
                seg('font', [{ value: 'sans', label: 'Sans' }, { value: 'serif', label: 'Serif' }], prefs.font) + '</div>' +
            '<div class="reader-row"><span class="reader-row-label">Text size</span>' +
                '<div class="reader-seg" role="group" data-seg="size">' +
                '<button type="button" data-value="down" aria-label="Smaller text">A&minus;</button>' +
                '<button type="button" data-value="reset" aria-label="Reset text size" id="readerSizeNow">100%</button>' +
                '<button type="button" data-value="up" aria-label="Larger text">A+</button>' +
                '</div></div>' +
            '<div class="reader-row"><span class="reader-row-label">Line spacing</span>' +
                seg('spacing', [{ value: 'tight', label: 'Tight' }, { value: 'normal', label: 'Normal' }, { value: 'loose', label: 'Loose' }], prefs.spacing) + '</div>' +
            '<div class="reader-row"><span class="reader-row-label">Column width</span>' +
                seg('width', [{ value: 'narrow', label: 'Narrow' }, { value: 'medium', label: 'Medium' }, { value: 'wide', label: 'Wide' }], prefs.width) + '</div>' +
            '<div class="reader-row"><span class="reader-row-label">Alignment</span>' +
                seg('align', [{ value: 'left', label: 'Ragged' }, { value: 'justify', label: 'Justified' }], prefs.align) + '</div>' +
            '<p class="reader-hint">' +
                '<kbd>&larr;</kbd><kbd>&rarr;</kbd> turn chapter &middot; ' +
                '<kbd>+</kbd><kbd>&minus;</kbd> text size &middot; ' +
                '<kbd>t</kbd> theme &middot; <kbd>f</kbd> focus &middot; <kbd>c</kbd> contents' +
            '</p>';

        document.body.appendChild(panel);
        syncSizeLabel();

        panel.addEventListener('click', function (ev) {
            var btn = ev.target.closest('button[data-value]');
            if (!btn) return;
            var group = btn.closest('[data-seg]');
            if (!group) return;
            var kind = group.getAttribute('data-seg');
            var value = btn.getAttribute('data-value');

            if (kind === 'size') {
                if (value === 'up') stepSize(1);
                else if (value === 'down') stepSize(-1);
                else { prefs.scaleIx = 2; set('scaleIx', 2); applyPrefs(); syncSizeLabel(); }
                return;
            }

            prefs[kind] = value;
            set(kind, value);
            applyPrefs();
            var siblings = group.querySelectorAll('button[data-value]');
            for (var i = 0; i < siblings.length; i++) {
                siblings[i].setAttribute('aria-pressed',
                    siblings[i].getAttribute('data-value') === value ? 'true' : 'false');
            }
        });

        var aa = bar.querySelector('#readerAa');
        aa.addEventListener('click', function () {
            var open = panel.hidden;
            panel.hidden = !open;
            aa.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        document.addEventListener('click', function (ev) {
            if (panel.hidden) return;
            if (panel.contains(ev.target) || aa.contains(ev.target)) return;
            panel.hidden = true;
            aa.setAttribute('aria-expanded', 'false');
        });
    }

    function stepSize(delta) {
        var next = prefs.scaleIx + delta;
        if (next < 0 || next >= SCALES.length) return;
        prefs.scaleIx = next;
        set('scaleIx', next);
        applyPrefs();
        syncSizeLabel();
    }

    function syncSizeLabel() {
        var el = document.getElementById('readerSizeNow');
        if (el) el.textContent = Math.round(SCALES[prefs.scaleIx] * 100) + '%';
    }

    function cycleTheme() {
        var order = ['dark', 'paper', 'sepia', 'night'];
        var ix = order.indexOf(prefs.theme);
        prefs.theme = order[(ix + 1) % order.length];
        set('theme', prefs.theme);
        applyPrefs();
        if (panel) {
            var btns = panel.querySelectorAll('[data-seg="theme"] button');
            for (var i = 0; i < btns.length; i++) {
                btns[i].setAttribute('aria-pressed',
                    btns[i].getAttribute('data-value') === prefs.theme ? 'true' : 'false');
            }
        }
    }

    /* --------------------------------------------------------------------
       Chapter behaviour: reading time, progress, resume, read tracking
       -------------------------------------------------------------------- */
    function setupChapter(main) {
        var words = (main.textContent || '').trim().split(/\s+/).length;
        var minutes = Math.max(1, Math.round(words / 230));
        /* ~260 words/page is the usual print-book average — gives a Kindle-style
           "Page X of Y" even though the chapter itself scrolls continuously. */
        var totalPages = Math.max(1, Math.round(words / 260));

        var meta = document.createElement('p');
        meta.className = 'reader-meta';
        meta.innerHTML =
            '<span id="readerTime">' + minutes + ' min read</span>' +
            '<span id="readerLeft">' + minutes + ' min left</span>' +
            '<span id="readerPage">Page 1 of ' + totalPages + '</span>' +
            '<span>' + words.toLocaleString() + ' words</span>';
        var h1 = main.querySelector('h1');
        if (h1 && h1.nextSibling) main.insertBefore(meta, h1.nextSibling);
        else main.insertBefore(meta, main.firstChild);

        var leftEl = meta.querySelector('#readerLeft');
        var pageEl = meta.querySelector('#readerPage');
        var locEl  = document.getElementById('readerLoc');
        var lastSaved = 0;

        function scrollPct() {
            var docH = document.documentElement.scrollHeight - window.innerHeight;
            if (docH <= 0) return 1;
            return Math.min(1, Math.max(0, window.scrollY / docH));
        }

        function onScroll() {
            var pct = scrollPct();
            if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';
            if (leftEl) {
                var left = Math.max(0, Math.round(minutes * (1 - pct)));
                leftEl.textContent = left === 0 ? 'finished' : left + ' min left';
            }
            if (pageEl) {
                var page = Math.min(totalPages, Math.max(1, Math.round(pct * totalPages) || 1));
                pageEl.textContent = 'Page ' + page + ' of ' + totalPages;
            }
            if (locEl) locEl.textContent = Math.round(pct * 100) + '%';
            var now = Date.now();
            if (now - lastSaved > 700) {
                lastSaved = now;
                savePosition(pct);
            }
        }

        function savePosition(pct) {
            set('pos:' + pageKey, pct.toFixed(4));
            var title = (h1 ? h1.textContent : document.title).trim();
            setJSON('last', { key: pageKey, title: title, pct: pct });
            if (pct > 0.9) {
                var read = getJSON('read', {});
                if (!read[pageKey]) { read[pageKey] = 1; setJSON('read', read); }
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        onScroll();

        /* Resume where the reader stopped, unless they arrived at an anchor. */
        if (!window.location.hash) {
            var saved = parseFloat(get('pos:' + pageKey, '0'));
            if (saved > 0.04 && saved < 0.92) {
                var docH = document.documentElement.scrollHeight - window.innerHeight;
                window.scrollTo(0, Math.round(saved * docH));
                showToast('Picked up where you left off &middot; ' + Math.round(saved * 100) + '%');
            }
        }
    }

    function showToast(html) {
        var t = document.createElement('div');
        t.className = 'reader-toast';
        t.setAttribute('role', 'status');
        t.innerHTML = '<span>' + html + '</span>' +
                      '<button type="button" data-act="top">Start from the top</button>';
        document.body.appendChild(t);
        t.querySelector('[data-act="top"]').addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            t.remove();
        });
        window.setTimeout(function () { if (t.parentNode) t.remove(); }, 7000);
    }

    /* --------------------------------------------------------------------
       Contents overlay
       -------------------------------------------------------------------- */
    var sheet;

    function openContents() {
        if (sheet) { sheet.remove(); sheet = null; return; }

        var chaptersHtml = '';
        var partTitle = 'Contents';
        var nav = document.querySelector('.chapter-container .sidebar-nav');
        if (nav) {
            var h3 = nav.querySelector('h3');
            if (h3) partTitle = h3.textContent.trim();
            var links = nav.querySelectorAll('ul a');
            var read = getJSON('read', {});
            for (var i = 0; i < links.length; i++) {
                var a = links[i];
                var href = a.getAttribute('href');
                var planned = a.classList.contains('is-planned');
                var key = folder + '/' + href;
                chaptersHtml += '<li><a href="' + (planned ? '#' : href) + '"' +
                    (a.classList.contains('active') ? ' class="active"' : '') + '>' +
                    '<span>' + a.textContent.trim() + '</span>' +
                    (read[key] ? '<span class="reader-tick">read</span>' : '') +
                    (planned ? '<span class="reader-tick">soon</span>' : '') +
                    '</a></li>';
            }
        }

        var sectionsHtml = '';
        var heads = document.querySelectorAll('.main-content section[id] > h2');
        for (var j = 0; j < heads.length; j++) {
            var sec = heads[j].parentNode;
            sectionsHtml += '<li><a href="#' + sec.id + '">' + heads[j].textContent.trim() + '</a></li>';
        }

        sheet = document.createElement('div');
        sheet.className = 'reader-sheet';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-label', 'Contents');
        sheet.innerHTML =
            '<div class="reader-sheet-inner">' +
                '<button type="button" class="reader-sheet-close" aria-label="Close contents">&times;</button>' +
                '<h2>' + partTitle + '</h2>' +
                (chaptersHtml ? '<h3>Chapters in this part</h3><ul class="reader-list">' + chaptersHtml + '</ul>' : '') +
                (sectionsHtml ? '<h3>In this chapter</h3><ul class="reader-list">' + sectionsHtml + '</ul>' : '') +
            '</div>';
        document.body.appendChild(sheet);

        function close() { if (sheet) { sheet.remove(); sheet = null; } }
        sheet.querySelector('.reader-sheet-close').addEventListener('click', close);
        sheet.addEventListener('click', function (ev) {
            if (ev.target === sheet) close();
            else if (ev.target.closest('a[href^="#"]')) close();
        });
    }

    /* --------------------------------------------------------------------
       Home page: continue reading + read markers
       -------------------------------------------------------------------- */
    function setupLibrary() {
        var grid = document.querySelector('.content-grid');
        if (!grid) return;

        var read = getJSON('read', {});
        var items = document.querySelectorAll('.chapter-item[href]');
        for (var i = 0; i < items.length; i++) {
            var href = items[i].getAttribute('href');
            if (read[href] && !items[i].classList.contains('is-planned')) {
                items[i].classList.add('is-read');
            }
        }

        /* Fill in each cover's foot-of-page progress ribbon. */
        var sections = document.querySelectorAll('.part-section');
        for (var s = 0; s < sections.length; s++) {
            var header = sections[s].querySelector('.part-header');
            if (!header) continue;
            var chapters = sections[s].querySelectorAll('.chapter-item:not(.is-planned)');
            if (!chapters.length) continue;
            var readCount = 0;
            for (var c = 0; c < chapters.length; c++) {
                if (chapters[c].classList.contains('is-read')) readCount++;
            }
            var pct = readCount / chapters.length;
            var bar = document.createElement('div');
            bar.className = 'part-progress';
            bar.innerHTML = '<div class="part-progress-fill" style="width:' + (pct * 100).toFixed(0) + '%"></div>';
            header.appendChild(bar);
        }

        var last = getJSON('last', null);
        if (!last || !last.key || last.pct >= 0.95) return;
        var target = document.querySelector('.chapter-item[href="' + last.key + '"]');
        if (!target) return;
        var partMatch = /^part(\d+)\//.exec(last.key);

        var box = document.createElement('div');
        box.className = 'reader-continue';
        box.innerHTML =
            '<span class="reader-continue-cover" aria-hidden="true">' + (partMatch ? partMatch[1] : '') + '</span>' +
            '<span class="reader-continue-text">' +
                '<span class="reader-continue-label">Continue reading</span>' +
                '<span class="reader-continue-title">' + target.textContent.trim() + '</span>' +
                '<span class="reader-continue-label">' + Math.round(last.pct * 100) + '% in</span>' +
            '</span>' +
            '<a href="' + last.key + '">Resume</a>';
        grid.parentNode.insertBefore(box, grid);
    }

    /* --------------------------------------------------------------------
       Keyboard
       -------------------------------------------------------------------- */
    function bindKeys() {
        document.addEventListener('keydown', function (ev) {
            if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
            var t = ev.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;

            switch (ev.key) {
                case 'ArrowRight':
                    if (nextHref) { ev.preventDefault(); window.location.href = nextHref; }
                    break;
                case 'ArrowLeft':
                    if (prevHref) { ev.preventDefault(); window.location.href = prevHref; }
                    break;
                case '+': case '=':
                    ev.preventDefault(); stepSize(1); break;
                case '-': case '_':
                    ev.preventDefault(); stepSize(-1); break;
                case 't': case 'T':
                    ev.preventDefault(); cycleTheme(); break;
                case 'f': case 'F':
                    ev.preventDefault(); toggleFocus(); break;
                case 'c': case 'C':
                    ev.preventDefault(); openContents(); break;
                case 'Escape':
                    if (sheet) { sheet.remove(); sheet = null; }
                    if (panel && !panel.hidden) {
                        panel.hidden = true;
                        var aa = document.getElementById('readerAa');
                        if (aa) aa.setAttribute('aria-expanded', 'false');
                    }
                    break;
            }
        });
    }
})();
