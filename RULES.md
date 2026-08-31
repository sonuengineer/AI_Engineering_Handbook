# RULES.md — Design & Markup Contract

**Read this before generating any chapter page for the AI Engineering Handbook.**

You are writing a static HTML page that must look identical in style to
`part1/chapter1.html`. There is **no build step and no framework** — just plain HTML
linking to the single shared stylesheet `styles.css`.

---

## 0. Hard rules (violating these breaks the design)

| # | Rule |
|---|------|
| 1 | **Never write inline `style="…"` attributes.** All styling lives in `styles.css`. |
| 2 | **Never add a `<style>` block** to a chapter page. |
| 3 | **Never invent new class names.** Use only the classes in section 3 below. If you need something new, add it to `styles.css` *and* document it here. |
| 4 | **Never edit `styles.css` to fix one page.** Fix it for all pages or use an existing class. |
| 5 | **Never use emoji as icons** (🚀 ⚙️ 📊). Use text or inline SVG. Emoji inside prose sentences is fine only if the source content calls for it. |
| 6 | **Never use hex colours in markup.** The theme is token-driven; see section 5. |
| 7 | **Always copy the page skeleton in section 1 exactly**, changing only the marked parts. |
| 8 | **Always use monospace containers for ASCII art** (`.ascii-diagram`). In a proportional font, box-drawing characters do not line up and the diagram is destroyed. |
| 9 | **Always include `reader.css` and `reader.js`** in the `<head>` (see section 1). They provide the reading mode; a page without them is broken. |

---

## 1. Page skeleton (copy verbatim)

Replace only the `‹…›` placeholders. `‹N›` = part number, `‹C›` = chapter number.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chapter ‹C›: ‹Chapter Title› - AI Engineering Handbook</title>
    <meta name="color-scheme" content="dark">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../styles.css">
    <link rel="stylesheet" href="../reader.css">
    <script src="../reader.js"></script>
</head>
<body>
    <a href="#main" class="skip-link">Skip to content</a>

    <header class="chapter-topbar">
        <div class="chapter-topbar-inner">
            <a href="../index.html" class="brand">
                <span class="brand-mark" aria-hidden="true">AI</span>
                <span class="brand-name">AI Engineering Handbook</span>
            </a>
            <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Home</a>
                <span class="breadcrumb-sep" aria-hidden="true">/</span>
                <a href="../index.html#part‹N›">Part ‹N› &middot; ‹Part Title›</a>
                <span class="breadcrumb-sep" aria-hidden="true">/</span>
                <span aria-current="page">Chapter ‹C›: ‹Chapter Title›</span>
            </nav>
        </div>
    </header>

    <div class="chapter-container">
        <aside class="sidebar">
            <nav class="sidebar-nav">
                <a href="../index.html" class="back-link">&laquo; Back to Table of Contents</a>
                <h3>Part ‹N›: ‹Part Title›</h3>
                <ul>
                    <!-- Every chapter in this part. Mark the current one class="active". -->
                    <li><a href="chapter1.html">Chapter 1: ‹…›</a></li>
                    <li><a href="chapter2.html" class="active">Chapter 2: ‹…›</a></li>
                </ul>
            </nav>
        </aside>

        <main class="main-content" id="main">
            <h1>Chapter ‹C›: ‹Chapter Title›</h1>

            <div class="chapter-toc">
                <h3>Table of Contents</h3>
                <ul>
                    <li><a href="#theory">Theory</a></li>
                    <!-- one <li> per section below -->
                </ul>
            </div>

            <!-- ===== the 13 required sections (section 2) ===== -->

            <div class="nav-links">
                <a href="chapter‹C-1›.html" class="prev">&laquo; Previous: Chapter ‹C-1› - ‹Title›</a>
                <a href="../index.html" class="up">Up: Table of Contents</a>
                <a href="chapter‹C+1›.html" class="next">Next: Chapter ‹C+1› - ‹Title› &raquo;</a>
            </div>
        </main>
    </div>
</body>
</html>
```

**`.nav-links` notes:** the grid is `prev | up | next`. Omit `.prev` on the first
chapter and `.next` on the last — the grid columns hold their positions.

---

## 2. Required chapter sections

Every chapter has these 13 sections, in this order, with these exact `id`s.
Each is a `<section id="…">` containing an `<h2>`.

| Order | `id` | `<h2>` | Extra class on `<section>` |
|-------|------|--------|----------------------------|
| 1 | `theory` | Theory | — |
| 2 | `intuition` | Intuition | — |
| 3 | `history` | History | — |
| 4 | `engineering` | Engineering | — |
| 5 | `mathematics` | Mathematics | — |
| 6 | `visual-explanations` | Visual Explanations | — |
| 7 | `examples` | Examples | — |
| 8 | `analogies` | Analogies | — |
| 9 | `code` | Code | — |
| 10 | `exercises` | Exercises | `exercise-section` |
| 11 | `interview-questions` | Interview Questions | `interview-section` |
| 12 | `common-mistakes` | Common Mistakes | — |
| 13 | `revision-notes` | Revision Notes | `revision-notes` |

```html
<section id="exercises" class="exercise-section">
    <h2>Exercises</h2>
    …
</section>
```

Heading levels: `h1` = chapter title (once only). `h2` = section. `h3` = subsection.
`h4` = minor heading or callout title. **Never skip a level.**

---

## 3. Component classes — the complete list

Nothing outside this table is styled. Using anything else produces unstyled HTML.

### Content blocks

| Class | Element | Use for |
|-------|---------|---------|
| `ascii-diagram` | `<div>` | **All ASCII art, box drawings, flowcharts, aligned tables of characters.** Monospace, preserves whitespace, scrolls horizontally. |
| `math` | `<div>` | Multi-line formula derivations and worked equations. Monospace with an accent left rule. |
| `info-box` | `<div>` | Callout. Optional variants: `info-box tip`, `info-box warning`, `info-box danger`. First child must be `<h4>`. |
| `chapter-toc` | `<div>` | In-page table of contents. Contains `<h3>Table of Contents</h3>` + `<ul>` of `#anchor` links. |
| `table-scroll` | `<div>` | **Wrapper required around every `<table>`** so wide tables scroll instead of breaking the layout. |
| `mistakes-table` | `<table>` | The Common Mistakes table. Exactly 3 columns: Mistake / Explanation / Correct Approach. |

### Navigation

| Class | Element | Use for |
|-------|---------|---------|
| `chapter-topbar`, `chapter-topbar-inner` | `<header>`, `<div>` | Sticky page top bar. |
| `brand`, `brand-mark`, `brand-name` | `<a>`, `<span>` | Logo lockup in the top bar. |
| `breadcrumb`, `breadcrumb-sep` | `<nav>`, `<span>` | Breadcrumb trail. |
| `chapter-container` | `<div>` | Two-column page grid (sidebar + content). |
| `sidebar`, `sidebar-nav` | `<aside>`, `<nav>` | Chapter list for the current part. |
| `back-link` | `<a>` | "Back to Table of Contents" button in the sidebar. |
| `active` | `<a>` | The current chapter in the sidebar list. Exactly one per page. |
| `main-content` | `<main>` | Content panel. Must also carry `id="main"`. |
| `nav-links` + `prev` / `up` / `next` | `<div>`, `<a>` | Bottom pager. |
| `skip-link` | `<a>` | First element in `<body>`, targets `#main`. |

### Bare elements — already styled, add no class

`p` `ul` `ol` `li` `strong` `em` `a` `hr` `code` `pre` `table` `thead` `tbody` `tr` `th` `td`
`h1`–`h4` `section`

---

## 4. Content patterns

### ASCII diagram

Content starts at **column 0** — leading indentation is preserved and will offset the art.

```html
<div class="ascii-diagram">
┌─────────────┐
│   Input     │
└──────┬──────┘
       ▼
┌─────────────┐
│   Output    │
└─────────────┘
</div>
```

### Code block

Always `<pre><code>`. Python/PyTorch, complete and runnable, with comments.
No syntax-highlighting classes — there is no highlighter loaded.

```html
<pre><code># Convert binary string to decimal
def binary_to_decimal(binary: str) -> int:
    total = 0
    for bit in binary:
        total = total * 2 + int(bit)
    return total
</code></pre>
```

Escape `<`, `>`, `&` inside code as `&lt;` `&gt;` `&amp;`.

### Table

```html
<div class="table-scroll">
<table>
    <thead>
        <tr><th>Year</th><th>Milestone</th></tr>
    </thead>
    <tbody>
        <tr><td>1679</td><td>Leibniz invents binary arithmetic</td></tr>
    </tbody>
</table>
</div>
```

Always use `<thead>` and `<tbody>`. Keep `<th>` labels short — they do not wrap.

### Callout

```html
<div class="info-box">
    <h4>Fun Fact</h4>
    <p>The word "bit" was coined by <strong>John Tukey</strong> in 1946.</p>
</div>
```

### Math

```html
<div class="math">
101101₂ = 1×2⁵ + 0×2⁴ + 1×2³ + 1×2² + 0×2¹ + 1×2⁰
        = 32 + 0 + 8 + 4 + 0 + 1
        = 45₁₀
</div>
```

### Exercises

MCQs use a nested `<ol type="a">` and end with a single answers line:

```html
<ol>
    <li>What is decimal 15 in binary?
        <ol type="a">
            <li>1110</li><li>1111</li><li>1011</li><li>1001</li>
        </ol>
    </li>
</ol>
<p><strong>Answers</strong>: 1(b), 2(b), 3(a)</p>
```

---

## 5. Design tokens

All values are CSS custom properties on `:root` in `styles.css`. Reference them with
`var(--token)` — never hardcode. **Chapter authors should not need any of these**;
they exist for whoever edits `styles.css`.

### Colour

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#0B0F19` | Page background |
| `--surface` | `#111726` | Cards, panels, sidebar |
| `--surface-2` | `#161D2E` | Nested panels, tables |
| `--surface-3` | `#1B2334` | Hover fills, table headers |
| `--surface-code` | `#0D1220` | Code and ASCII blocks |
| `--border` | `#232B3D` | Default border |
| `--border-strong` | `#2E3850` | Hover / emphasis border |
| `--text` | `#E6EAF2` | Primary text |
| `--text-muted` | `#A3AEC4` | Body copy (8.6:1 on `--bg`) |
| `--text-subtle` | `#7C89A3` | Labels, captions (5.4:1) |
| `--accent` | `#6D8BFF` | The **only** accent. Links, active state, focus |
| `--info` / `--success` / `--warn` / `--danger` | `#56B6E8` / `#3DD68C` / `#E8B95C` / `#F2777A` | Callout variants only |

**One accent.** Do not introduce a second brand colour. Semantic colours are reserved
for callout variants and never used decoratively.

### Type

- Sans: **Inter** → `-apple-system`, `Segoe UI`, Roboto, sans-serif
- Mono: **JetBrains Mono** → Cascadia Mono, SF Mono, Consolas, monospace
- Scale: `--fs-xs` 12 · `--fs-sm` 13 · `--fs-base` 14 · `--fs-md` 16 · `--fs-lg` 17 ·
  `--fs-xl` 20 · `--fs-2xl` 24 · `--fs-3xl` 30 · `--fs-4xl` 36
- Body line-height `1.7`; headings `1.25`–`1.45`
- Reading measure `--measure: 72ch` — prose is capped; diagrams, code and tables are not

### Space & shape

- Spacing is a 4px scale: `--sp-1` … `--sp-16` (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).
  **Never use an off-scale value.**
- Radius: `--r-sm` 6 · `--r-md` 8 · `--r-lg` 12 · `--r-full` pill
- Borders are `1px`. Accent rules on callouts are `3px`.

### Motion

- `--t-fast` 120ms, `--t-base` 180ms, both `ease`
- **Transition colour, background, border and opacity only.**
  Never transition or transform layout — no `translateY` lifts, no `translateX` slides,
  no padding shifts on hover. Those cause the jitter that reads as amateur.
- `prefers-reduced-motion: reduce` is honoured globally; do not opt out.

---

## 6. Accessibility checklist

Every page must satisfy all of these:

- [ ] `<html lang="en">`
- [ ] Exactly one `<h1>`; heading levels never skip
- [ ] `.skip-link` is the first element in `<body>` and targets `#main`
- [ ] `<main class="main-content" id="main">` exists
- [ ] Breadcrumb is inside `<nav aria-label="Breadcrumb">`; current page uses `aria-current="page"`
- [ ] Decorative elements (`.brand-mark`, `.part-number`, separators) carry `aria-hidden="true"`
- [ ] Every `<table>` has `<thead>` with `<th>`
- [ ] No text below 4.5:1 contrast — use the tokens, they are pre-checked
- [ ] Focus rings are global; never set `outline: none`
- [ ] No horizontal page scroll at 375px — wide content lives in `.table-scroll`,
      `.ascii-diagram` or `<pre>`, which scroll internally

---

## 7. Adding a new chapter — checklist

1. Create `part‹N›/chapter‹C›.html` from the skeleton in section 1.
2. Fill all 13 sections from section 2.
3. Set `class="active"` on the current chapter in the sidebar list.
4. Wire `.prev` / `.next` to the neighbouring chapters.
5. In `index.html`, find that chapter's link and **remove
   `is-planned`, `tabindex="-1"` and `aria-disabled="true"`** so it becomes live:

   ```html
   <!-- before -->
   <a href="part2/chapter1.html" class="chapter-item is-planned" tabindex="-1" aria-disabled="true">Algebra</a>
   <!-- after -->
   <a href="part2/chapter1.html" class="chapter-item">Algebra</a>
   ```

6. Update the part's `.part-count` (e.g. `1/13`) and the published count in the footer.
7. Update the checklist in `README.md`.

---

## 8. Anti-patterns

Do not do any of these — each one was removed from this project on purpose.

| Anti-pattern | Why it was removed |
|---|---|
| Multi-stop gradient page background | Reads as a template; competes with content |
| Gradient text (`-webkit-text-fill-color: transparent`) on headings | Kills contrast, breaks selection and printing |
| `backdrop-filter: blur()` on every card | Expensive, muddies text, adds nothing on an opaque background |
| `transition: all` | Animates properties you did not intend, including layout |
| Hover lifts (`transform: translateY(-5px)`) | Layout jitter; the classic amateur tell |
| Hover padding shifts | Text jumps under the cursor |
| `em`-based font sizes | Compound unpredictably when nested |
| Hardcoded `rgba(…)` repeated across the file | Makes theming impossible |
| Links to pages that do not exist | 404s. Mark them `is-planned` instead |
| A second accent colour | Destroys hierarchy — the accent stops meaning "interactive" |

---

## 9. The reader (`reader.css` + `reader.js`)

Every page loads a reading layer that turns the site into an e-reader. It is
**self-mounting**: it builds its own UI at runtime, so chapter pages need no extra
markup beyond the two `<head>` lines in section 1.

### What it gives the reader

| Control | Keyboard | Notes |
|---|---|---|
| Page theme — Dark / Paper / Sepia / Night | `t` cycles | Re-declares the `:root` tokens only |
| Typeface — sans or serif | — | Serif pulls Literata on demand; code stays monospace |
| Text size — 7 steps, 88 %–145 % | `+` / `−` | Scales prose only, never the chrome |
| Line spacing, column width, justification | — | Tight/Normal/Loose · Narrow/Medium/Wide |
| Focus mode | `f` | Hides topbar, sidebar and in-page TOC; prose sits on the page |
| Contents overlay | `c` | Chapters in the part + sections in the chapter |
| Turn chapter | `←` / `→` | Reads the hrefs out of `.nav-links` |
| Progress bar, time-to-read, minutes left | — | Inserted as `.reader-meta` under the `<h1>` |
| Resume where you stopped | — | Per chapter, restored on return |
| "Continue reading" + read markers | — | On the home page only |

Everything persists in `localStorage` under the `aih:` prefix and applies across all pages.

### Rules for authors

- The theme is **token-driven**. A new theme means re-declaring the tokens from
  section 5 under `html[data-reader-theme="…"]` — nothing else. If a page hardcodes a
  colour, it will not follow the theme. This is why rule 6 exists.
- The reader inserts `.reader-meta` immediately after your `<h1>`. Do not put anything
  between `<h1>` and the first `<section>` that must stay flush.
- `←` / `→` only work if `.nav-links` is present and wired. This is another reason the
  bottom pager is mandatory.
- The contents overlay reads `<section id="…"> > h2`. Chapters that skip the required
  section ids get an incomplete overlay.
- Reader classes are **owned by `reader.js`**. Never write `reader-*` classes by hand
  into a chapter page.

### Reader-owned classes (do not author these)

`reader-progress` `reader-progress-fill` `reader-meta` `reader-bar` `reader-btn`
`reader-aa` `reader-panel` `reader-row` `reader-row-label` `reader-seg` `reader-themes`
`reader-theme` `reader-swatch` `reader-hint` `reader-sheet` `reader-sheet-inner`
`reader-sheet-close` `reader-list` `reader-tick` `reader-toast` `reader-continue`
`reader-continue-label` `reader-continue-title` `is-read`
