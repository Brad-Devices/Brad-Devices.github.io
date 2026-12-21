# SITE DESIGN — the Brad Devices site's own design guideline

> **State:** POLICY — adopted 2026-11-17. §9 is the adoption ledger; §11 is the
> debt this document refuses to hide.
> **Governs:** `site/` — the fourteen public doors, the deck, the assets they
> serve.
> **Does not govern:** `src/bradium/` (BradUI, the product's design system) or
> any BradOS surface. See §1.
> **Owns the rules, not the art.** The mark, the words and the big composition
> calls are The Architect's. This file records what has been decided so the next
> agent does not re-decide it by accident.

---

## 1. Three layers, one brand

"Separate BradUI from the website" is right, and it is not a fork of the brand.
It is three layers with one identity at the top:

```
                    ┌───────────────────────────────┐
   THE BRAND  ──────▶│ tokens: mark, gold ramp,      │  one identity
   (shared)          │ Orbit Black, Mist, status set │  nobody duplicates
                    └──────────────┬────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              ▼                                         ▼
   ┌──────────────────────┐                  ┌──────────────────────┐
   │ THE SITE             │                  │ THE PRODUCT          │
   │ site/DESIGN.md       │                  │ BRADIUM_FOUNDATIONS  │
   │ site/css/style.css   │                  │ src/bradium/         │
   │ layout, type, doors  │                  │ BradOS surfaces      │
   └──────────────────────┘                  └──────────────────────┘
```

| Layer | Owns | Lives in | Consumes |
|---|---|---|---|
| **Brand** | Gold ramp, canvases, ink, status set, mark, wordmark, voice | `src/bradium/tokens/primitives/`, `brand/`, `VOICE.md` | nothing |
| **Site** | Grid, type scale, spacing, components, page patterns, motion, theme parity | `site/DESIGN.md`, `site/css/style.css`, `tools/gen_site_tokens.py` | brand primitives + the measured `light-matter` theme |
| **Product** | BradOS surfaces: compositor, chrome, components | `src/bradium/`, `Brad Software/OS/BradUI/` | brand primitives through the full semantic layer |

**The rule that makes the separation real:** the site never imports
`src/bradium/builds/bradium.css` and never copies a product semantic token. It
consumes the **brand primitives** (`brand.color.*`) plus the measured
`light-matter` theme through `tools/gen_site_tokens.py`, and then defines its own
expressive layer — type, grid, components — by hand. The product keeps its own
semantic layer. They meet at the brand layer, and only there.

Why this was worth doing: before this file, the site carried a hand-typed
palette (`--orbit-black`, `--brad-gold`, …), a hand-typed light override block,
the deck carried a **third** copy inline, and `/now` carried a **fourth** —
Bootstrap's `#2ecc71` / `#f1c40f` / `#3498db` / `#95a5a6` / `#e74c3c`. Four
palettes, one brand, no generator. That is the whole disease.

---

## 2. Colour — normative

**No colour is hand-typed in the site's CSS.** Between the `BEGIN` / `END`
markers in `site/css/style.css` and `site/deck/index.html`, the values are
written by `tools/gen_site_tokens.py` from the brand tokens. Outside those
markers, a gold literal is a failure (`tools/check_site_css.py`).

### 2.1 The map

The site's dark theme resolves the **brand layer** — the front door wears Orbit
Black, not the product's Deep Space. The light theme resolves the **measured
Light Matter** theme through its semantic tokens.

| Site variable | Dark (brand layer) | Light (`light-matter`) |
|---|---|---|
| `--orbit-black` (canvas) | Orbit Black `#0E1117` | Platinum Mist `#D9DEE5` |
| `--orbit-black-2` (surface) | `#12161F` | Mist Surface `#E6EAF0` |
| `--orbit-black-3` (elevated) | `#171C26` | Mist Elevated `#EDF0F4` |
| `--orbit-border` (hairline) | `#232A36` | Mist Hairline `#C3CBD5` |
| `--orbit-border-hi` (strong) | `#33405A` | Mist Strong `#5A6C7E` |
| `--orbit-text` (ink) | `#E9ECF1` | Mist Ink `#131B28` |
| `--orbit-muted` (secondary) | `#A7AFBD` | Mist Muted Ink `#3A4552` |
| `--orbit-faint` (tertiary) | `#7E8797` | Mist Tertiary `#56606D` |
| `--brad-gold` (accent) | gold.500 `#C9A227` | gold.300 `#6C5A1F` |
| `--brad-gold-light` | gold.700 `#E4D093` | gold.400 `#9A7E23` (fills only) |
| `--brad-gold-dim` | gold.400 `#9A7E23` | gold.200 `#3D351B` |
| `--brad-link-border` | orbit.faint `#7E8797` | border.strong `#5A6C7E` |

Everything else — `--gen1`, `--live`, `--vision`, `--ref`, `--danger`, the
`--status-*` set, the `--era-*` ramp — is in the same generated block. Read the
file; it is the source.

### 2.2 The gold ramp, and why the light theme goes *down* it

```
gold.100 #0E1117   gold.200 #3D351B   gold.300 #6C5A1F   gold.400 #9A7E23
gold.500 #C9A227   gold.600 #D6B95D   gold.700 #E4D093   gold.800 #F2E8C9
```

On Orbit Black the accent is gold.500 (`#C9A227`, **7.81:1**). On Platinum Mist
it is gold.300 (`#6C5A1F`, **4.98:1**), because gold.400 measures **2.89:1** on
that canvas — under the 3.0 floor for a non-text boundary, let alone text.
Emphasis moves *darker* on light and *lighter* on dark; it never moves toward
the canvas.

gold.400 is allowed on Mist **as a fill only** (ink-on-gold measures 5.09:1).
Using it as text on Mist is the defect the measurement exists to prevent.

### 2.3 Contrast floors, and what has to pass

| Role | Floor | Why |
|---|---|---|
| Body and meta text | 4.5:1 | WCAG AA, normal text |
| Large display text | 3.0:1 | WCAG AA, ≥24px |
| Boundaries, icons, 3px rules | 3.0:1 | WCAG AA non-text |
| Decorative tints, alpha washes | — | they carry no information |

Every pair is measured by `src/bradium/tools/validate_tokens.py` — 16 pairs per
theme, 0 errors at adoption. Adding a colour means adding its pairs there, not
asserting that it looks fine.

### 2.4 The console exception

The terminal is a **console**, not a themed surface. `.terminal` pins its own
surfaces (`#0E1218`, `#1E2530`, `#9AA7BC`, `#5F6C81`) in both themes, and takes
its gold from the dark brand layer so the banner never inherits the light
theme's deep ink. Its frame (`#0B0E13`) is darker than either canvas on purpose:
it is a screen inside the page, not a panel of it.

### 2.5 Status and era colour

The status set resolves from the brand's status primitives — never from a
framework's defaults:

| State | Dark | Light |
|---|---|---|
| shipped | `#3DDC97` | `#0F5C35` |
| in progress | `#FFC857` | `#7A4E00` |
| designed | `#7EB3FF` | `#1749C6` |
| queued | `#A7AFBD` | `#3A4552` |
| stalled | `#FF7B72` | `#B42318` |

The journal timeline's five eras walk **up the gold ramp** in both themes
(dark: gold.300 → gold.700; light: gold.200 → gold.600). The earliest era is the
deepest gold, the shipped era the brightest. Chronology as a gradient of
maturity, no second hue family, no colour picker.

---

## 3. Type — normative

Three families, three jobs. The display face is self-hosted — the site ships
on a USB deck, so no font comes from a CDN.

| Voice | Family | Carries |
|---|---|---|
| Machine | `--font-mono` (ui-monospace stack) | Kickers, tags, receipts, paths, code, counts, terminal |
| Display | `--font-display` (Space Grotesk, OFL, 300–700) | h1–h4 headlines at 700 only; no faux-bold synthesis |
| Editorial | `--font-sans` (system stack) | Prose, navigation, buttons, body copy |

The mono voice is the brand's honesty tell: if a thing is a **receipt** — a
path, a count, a state, a command — it is set in mono, uppercase for labels,
with `.16em` tracking. Prose is never mono. Receipts are never sans.

**The scale (normative from this document).** Sizes resolve from one ladder:

| Step | Value | Used for |
|---|---|---|
| `--text-2xs` | 11px | badge and chip labels |
| `--text-xs` | 12px | kickers, mono meta, table headers |
| `--text-sm` | 13px | card meta, timeline rows, captions |
| `--text-md` | 15px | buttons, nav, UI copy, card body |
| `--text-base` | 1rem (16px) | ledes, long-form body, card titles |
| `--text-lead` | `clamp(1.05rem, 2vw, 1.35rem)` | hero and page subheads |
| `--text-lg` | 1.25rem (20px) | card, pillar and post titles |
| `--text-xl` | 1.5rem (24px) | split-section heads, the founder name |
| `--text-quote` | `clamp(1.2rem, 2.6vw, 1.7rem)` | pull quotes |
| `--text-figure` | `clamp(1.5rem, 3vw, 2rem)` | hero figures |
| `--text-2xl` | `clamp(1.8rem, 4vw, 2.7rem)` | section `h2`, stat walls |
| `--text-3xl` | `clamp(2.2rem, 5.5vw, 3.6rem)` | page `h1` |
| `--text-hero` | `clamp(2.6rem, 7.2vw, 4.5rem)` | the home `h1` |
| `--text-rel-sm` | `.9em` | a step down inside a component |
| `--text-rel-xs` | `.8em` | micro marks: the outbound arrow, a suffix |

Headlines track tight (`-.02em` to `-.035em`); body does not. Prose measure is
**62–74ch**, and ledes cap at **720px**. A line longer than 78ch is a layout
bug, not a taste.

**Outline level and display size are separate decisions.** `h3` and `h4` carry
base rules (`--text-lg` and `--text-md`) so a heading no longer resolves to the
browser default just because no component rule claims it. A card title can be an
`h2` and still set at `--text-lg` when the outline needs it to be a section and
the layout needs it to be small. Before this, the same tag changed size
depending on which container it landed in, which is how twelve doors ended up
with heading outlines that skipped a level.

**Honest status: adopted.** 98 of 100 `font-size` declarations resolve from the
ladder; the two exceptions are the terminal banner (7.5px, because the block
mark is sized to fit the phone terminal frame and a ladder step wraps the art)
and one `inherit`. `tools/check_site_css.py` refuses a new raw size that has no
argued exception.

---

## 4. Space and grid — normative

**The step is 8.** Spacing values are multiples of 4 for tight pairs (4, 8, 12),
multiples of 8 upward (16, 24, 32, 48, 64, 96). A `37px` padding is a typo with
ambition.

| Token | Value | Role |
|---|---|---|
| `--space-1` | 4px | hairline pairs, icon nudges |
| `--space-2` | 8px | label to value |
| `--space-3` | 12px | inside a control |
| `--space-4` | 16px | paragraph rhythm |
| `--space-6` | 24px | card padding, gutter |
| `--space-8` | 32px | block separation |
| `--space-12` | 48px | sub-section rhythm |
| `--space-16` | 64px | section rhythm ≤720px |
| `--space-24` | 96px | section rhythm desktop |
| container | 1160px | `.container` max width |
| radii | 6px / 8px / 10px | inner / control / panel |

Breakpoints are **640 / 768 / 1024** and nothing else. A fourth breakpoint is a
symptom: the component is trying to do two jobs.

Grid: 12 columns conceptually, expressed as `.grid-2 / .grid-3 / .grid-4` — one
set of gaps, one collapse rule per breakpoint. Cards do not invent their own
column behaviour.

**Honest status: partially adopted, deliberately.** 52 declarations already on
the grid now resolve from `--space-*`, which changes no pixel. **129 off-grid
values remain** (20px, 18px, 14px, 26px, 70px…), and they are *not* rounded
here, because rounding a margin is a layout change and no browser has looked at
this page since the token landed. They are listed in §11 as a visual pass with
a phone in hand, not as a mechanical sweep.

---

## 5. Components and page patterns

The components exist to make evidence visible. That is the design language —
*receipts are the layout*. A component that only decorates is not in this list.

| Pattern | Rules |
|---|---|
| **Door header** (`.page-hero`) | kicker (mono, gold) → `h1` (hero step) → lede (meas 62–74ch). One rhythm, every door. §11.6 records the doors that improvise. |
| **Card** (`.card`, `.stat`, `.receipt`) | surface `--orbit-black-2`, 1px `--orbit-border`, radius 10px, padding 24–32. A card that needs a shadow needs a hierarchy reconsidered. |
| **Badge / tag** (`.badge`) | mono, 11px, uppercase, one of the status/gen vocabularies. A badge never invents a state — the vocabulary is `SHIPPED / DESIGNED / VISION / RECORD / PROPOSAL / PLAN / POLICY / GEN n`. |
| **Terminal** (`.terminal`) | the console exception (§2.4); the ASCII mark is generated and gate-checked (`tools/gen_ascii.py`, `tools/check_ascii.py`). Never redraw the mark by hand. |
| **Doc index** (`.doc-index-*`) | server-rendered from `generated by tools/gen_doc_index.py`; each row quotes the document's **own** state line; filter JS is enhancement only. A row with no declared state says so. |
| **Stat wall** (`.stat`) | every number comes from `site/assets/facts.json`. A hand-typed count is a future red gate. |
| **Footer** (`.footer`) | wordmark, the canonical link set, the license line. It is a receipt, not a sitemap dump. |

---

## 6. Themes — and the parity contract

Dark Matter is the default. Light Matter (`[data-theme="light"]`) is the Mist
family, measured. Both ship on every door, or the door is broken.

**Every door must do all five:**

1. **Init before paint** — the inline `<head>` script reads `localStorage.bdTheme`
   and sets `data-theme` on `<html>` before the body renders. No flash.
2. **One toggle, one key** — `site/js/app.js` owns the click and writes
   `bdTheme`. A page-local handler that also flips the theme will cancel the
   shared one (`brad-theme` did exactly that on `/glossary` and `/press`). The
   self-contained deck keeps its own controller because it has to survive a USB
   stick, but it now reads and writes the same key, so a choice made on one door
   survives a visit to the other.
3. **`theme-color` follows the canvas** — `#0E1117` dark, `#D9DEE5` light.
4. **The favicon follows too** — `icon-white.svg` on dark, `icon-black.svg` on
   light. A white glyph on a light tab rail is invisible, which is what the
   Architect's phone caught first.
5. **Every image that carries brand ink swaps** — nav icon, nav wordmark, the
   "By BradVerse" mark, the **hero lockup**, the footer wordmark, the deck. The
   hero white-on-white bug is gone: both files ship in the markup and
   `[data-theme="light"]` flips visibility, never a hardcoded `content: url(...)`.

Theme parity is a **gate, not a pass** — the wordmark bug was found by a phone,
not by the build. §11.9 owes the screenshot matrix that would have caught it.

### 6.1 A control's state is not a CSS class

The mobile menu used to be `.open` and nothing else. It had no `aria-expanded`,
no `aria-controls`, no way out except a link, and its collapsed links stayed in
the tab order because `max-height: 0` hides nothing from a keyboard. The rules:

- The toggle is a real button with `type="button"`, `aria-expanded` and
  `aria-controls` naming an id that exists. It changes appearance with the
  state, and its visible text changes between *Menu* and *Close*.
- Every exit closes it: the button, a link, Escape, a click outside, and
  crossing the breakpoint. Escape returns focus to the button.
- A collapsed menu is `visibility: hidden`, not merely clipped. Keyboard users
  must not be able to tab into links they cannot see.
- The theme button carries `aria-pressed` (pressed = Light Matter), synced on
  load as well as on click — the head script runs before `app.js` so there is
  no window in which the label lies.
- Active navigation is `aria-current="page"` as well as a gold class.
- Every door has a skip link and a `<main id="main">`, `/404` included. The deck
  is the one deliberate exception; it is a self-contained slide file, not a door.

---

## 7. Motion

GSAP 3.13.0 + ScrollTrigger 3.13.0 + Lenis 1.3.11, **vendored** and hash-gated
(`site/vendor/MANIFEST`). No CDN, no font service, no third-party script without
a hash — integrity and performance are brand properties.

Contract:

- Motion may reveal, never obscure: content is in the DOM **and visible** before
  the script runs. `.reveal` has `opacity: 1` in CSS; `app.js` adds `js-motion`
  to `<html>` only after GSAP and ScrollTrigger have registered, and only then
  may a section start hidden. A full-page capture that never scrolls, a failed
  bundle or scroll restoration must never leave empty sections. The 22 Nov
  desktop captures showed 900px voids where the terminal and the spec cards
  belong; that was a capture artifact from not scrolling, but the fragility was
  real and is now removed.
- Reveal is ≤ 0.6s, translate ≤ 24px, and never stacks (three elements entering
  in sequence is a queue, not a flourish).
- `prefers-reduced-motion: reduce` removes reveal and parallax entirely; the
  page must be complete without them.
- No motion carries meaning. If the only way to read a state is an animation,
  the state is broken.

---

## 8. Content inside the layout

- **A claim and its tag travel together.** `SHIPPED` / `DESIGNED` / `VISION`
  sits in the same visual block as the claim, in mono. Never on another page.
- **Counts are generated.** `site/assets/facts.json` → pages. If a page needs a
  number that is not in `facts.json`, add it to the generator, not the markup.
- **The honesty surface is designed, not tolerated.** The `/docs` index prints
  "this document declares no state" rather than assigning one; the deck prints
  what is unbuilt. That is the brand working as intended, and the layout must
  not soften it.
- **Voice is a gate.** `VOICE.md` + `tools/check_voice.py` runs before every
  deploy. Banned vocabulary never reaches a door, no matter how good the
  sentence.
- **A figure is a picture of a document, not a receipt for hardware.** The
  diagrams under `site/assets/diagrams/` are 220-dpi exports of the TikZ in the
  branded spec PDFs. Every one that ships carries its claim tag and names the
  PDF it came from. A stage diagram of a designed ray pipeline is `VISION`
  until hardware exists; a VSET lane diagram of the Kinetic CPU extension is
  BradISA and must say so, because Torox uses a different vector file.

### 8.1 The reading surface

Long-form prose is the one content type the site did not set. Essays lived on
Medium, in Medium's typography, behind Medium's sign-up prompt, and `/journal`
was a directory of 163 exits. They render here now, from the markdown in
`Medium/`, by `tools/gen_essays.py`.

| Rule | Value |
|---|---|
| Measure | 640px container, ~68 characters at `--text-base` |
| Body | `--text-base` / 1.7 line height — the step §3 builds for it |
| Section heads | `--text-xl`, `--space-12` above, `--space-3` below |
| Pull quotes | `--text-lg`, gold left rule, never centred |
| Links | underlined, offset 3px, gold on hover; never distinguished by colour alone |
| Code and receipts | mono, `--text-rel-sm`, on `--orbit-black-3` |
| Tables | `--text-sm`, wrapping cells — the site's `nowrap` default is for indexes, not prose |

**Two URLs, and the difference is a claim.** `/journal/<slug>` is current copy.
`/journal/archive/<slug>` is a verbatim 2025 transcript, and it says so in a
banner with its publication date and era, because a reader arriving from a search
engine must know what they are holding. The archive path is also what keeps the
voice exemption honest: `tools/check_voice.py` skips `archive/` because prose
published a year ago cannot be re-edited, and that reasoning applies to the
rendered page exactly as it applies to the source file.

**Canonical points home; attribution stays with Medium.** Medium published
first, and the page says so twice: `isBasedOn` in the JSON-LD and a visible
"Originally published on Medium" footer. Those are the record. The canonical is
a different claim — it says which copy a crawler should index — and it now
points at this site.

This reverses an earlier decision. With the canonical on Medium, all 23 essays
served here could never rank for themselves, and a Google AI Overview for
"braddevices" named Medium as its lead source and called the company a
*project*, quoting the 2025 essay that said "BradVerse isn't a company".
Attribution was honest; entity ownership was not. The Architect made the call on
20 November 2026 after seeing the result page. If the evidence changes back, it
is one line in one generator.

**Search labels and card names are generated.** Every `<title>` is unique and
at most 65 characters; a longer essay title is shortened for the search result
while the full title stays in the `h1` and `og:title`. Two posts that share a
Medium title gain their publication date in the label. A journal card's image
link carries an `aria-label` because the image itself is decorative, and a post
with no cover omits the `<img>` entirely — an empty `src` resolves to the page
URL and renders as a broken image pointing at `/journal`. Cover art is copied
into `site/assets/covers/` and mapped from `site/assets/cover_map.json`; a CDN
outage must not blank 23 cards. The five paths browsers probe at the root
(`favicon.ico`, `favicon.svg`, `icon.svg`, `apple-touch-icon.png`,
`site.webmanifest`) are generated from the existing brand pack, not new art.

**Platform furniture is stripped, prose is not.** The 2025 files are flattened
`r.jina.ai` captures, so they arrive with "Press enter or click to view image in
full size", a byline avatar, "2 min read", the sign-up prompt and bare `--`
separators. Those come out, from a list where each entry says why. Sentences
never do: `Medium/README.md` is explicit that corrections belong in a new essay,
and a renderer that starts tidying prose has started editing the record. If a
strip target survives, the generator warns rather than shipping it.

---

## 9. Adoption ledger — what this document still owes

1. ~~**Type ladder adoption** (§3): 26 sizes → 8 steps.~~ **Done, 18 Nov
   2026.** 98 of 100 declarations resolve from `--text-*`, `h3`/`h4` have base
   rules, and the CSS gate refuses a new raw size without an argued exception.
1a. **Space ladder adoption** (§4): the 129 off-grid spacing values want a
   visual pass on a phone, not a script. Round, look, keep or revert.
1b. ~~**Reading surface** (§8): essays render on the property, not only on
   Medium.~~ **Done, 18 Nov 2026.** 23 essays render at `/journal/<slug>` and
   `/journal/archive/<slug>`; the journal cards link inward; word counts and
   read times are measured on the text the site sets. Canonical still points at
   Medium (see §8.1) — that is the one deliberate open question, and it closes
   when the property outranks the platform, not before.
2. **Docs index, desktop** — 135+ rows in one column. Group nav + two columns +
   sticky group headings at ≥1000px. Phone is already fine.
3. **Door-header pattern** — one component, applied to all fourteen doors.
4. **Theme-parity matrix** — both themes × fourteen doors × five rules (§6),
   captured and stored as a receipt.
5. **Display-face decision** — whether the headlines get a real face of their
   own (self-hosted, licensed) or stay on the system stack. A brand decision,
   not a font pickup; it is The Architect's.
6. **Light-mode social assets** — `og.png`, the Medium covers and the LinkedIn
   receipts are dark-only. Either that is the strategy (write it down) or the
   light counterparts exist.
7. **BradOS brand kit** — boot splash, window chrome, installer art, built from
   the same tokens before the first product surface ships.
8. ~~**Deck art direction**~~ **Done, 8 Dec 2026.** `/deck` was twelve mostly-text
   slides: one gold accent doing the work of every status, a system face where
   the licensed display face existed, and hand-typed folios that rotted. It is
   now a fourteen-slide schematic — the real wordmark, local Space Grotesk, a
   64px drawing grid with registration ticks, inline two-ISA and memory-layer
   diagrams, status-coloured claim tags from the generated palette, a computed
   folio, and an index overlay. Still self-contained, still theme-parity, still
   one `bdTheme` key. No new colours were invented; the deck's SHIPPED and
   DESIGNED chips resolve from the same status set as `/now` (§2.5).

---

## 10. The gates that defend this document

| Rule | Gate |
|---|---|
| The palette resolves from the brand tokens | `tools/gen_site_tokens.py --check` |
| No hand-typed gold, no retired colour, no undefined `var()` | `tools/check_site_css.py` |
| The token source itself is valid, contrast measured | `src/bradium/tools/validate_tokens.py` |
| Every door's links resolve | `tools/check_site_links.py` |
| One ASCII mark, every consumer | `tools/check_ascii.py` |
| One shell: skip link, `<main>`, one `h1`, no skipped heading levels | `tools/pageshell.py` |
| Menu state, one theme key, aria on both toggles, focus exits, ≤8 nav links | `tools/check_interactions.py` |
| Content visible before motion runs | `tools/check_site_css.py` (`.reveal` default) |
| Every essay renders, none has drifted, no orphan page | `tools/gen_essays.py --check` |
| Type resolves from the ladder | `tools/check_site_css.py` |
| The doc index is current | `tools/gen_doc_index.py --check` |
| Counts are current everywhere they are quoted | `tools/gen_facts.py --check` |
| Voice and publication vocabulary | `tools/check_voice.py`, `tools/check_publication_trigger.py` |

All of them run in `tools/build_site.sh` and `tools/run_gates.sh`.

---

## 11. Known debt — measured, not hidden

1. **`--orbit-faint` measures 5.22:1** on Orbit Black — resolved 21 Dec 2026.
   `brand.color.orbit.faint` was raised `#6A7385` → `#7E8797` at the primitive
   (surface `#12161F` 5.00:1, elevated `#171C26` 4.71:1), regenerated through
   the token pipeline. It stays distinct from `--orbit-muted` (`#A7AFBD`,
   8.56:1 on canvas), so the tertiary step survives.
2. **Mist tertiary measures 4.72:1** on Platinum Mist — resolved the same way.
   `color.primitive.ink.tertiary` was darkened `#5E6875` → `#56606D` at the
   primitive (Mist Surface `#E6EAF0` 5.29:1), keeping it distinct from Mist
   Muted Ink (`#3A4552`, 7.21:1 on canvas).
3. **The deck's `--line` measures 1.82:1** on Orbit Black. Since the 8 Dec 2026
   rewrite it is decorative only: the 64px grid, registration ticks and rules
   carry no information, and claims are separated by status tags, ruled bands
   and type. The debt is measured and still owed, not hidden.
4. **129 off-grid spacing values** (§4) remain after the type ladder landed.
   They are 1–4px from the nearest step, so they are a visual pass, not a
   correctness bug — and they are why this document does not claim the 8pt
   grid is adopted, only that the grid is defined and the on-grid values use
   it.
5. **The docs index is one column** at every width (§9.2).
6. **Door headers improvise** — `h1` sizes and lede measures vary between
   doors (§9.3).
7. **`.nav` is 97% opaque** (`rgba(12, 15, 20, .97)`), so hero gold can read
   through it at the wrong scroll position, and **`.hero .kicker` is absolutely
   positioned** at the top of the hero where the fixed nav sits. Both flagged in
   the session review and awaiting The Architect's word, because they change
   composition, not colour.
8. **No browser on this box** — the arm64 chromium crashes, so nothing here is
   verified by screenshot from my side. The phone is currently the only visual
   QA, which is why §9.4 exists.
9. **`.terminal` surfaces are four hand-picked values** (`#0E1218`, `#1E2530`,
   `#9AA7BC`, `#5F6C81`) that are not on any ramp. They are the console
   exception (§2.4), deliberate, and documented rather than tokenised.

---

*This document is internal. `site/.vercelignore` keeps it out of the deployed
tree — it describes the site, it is not a page of it. If it should become
public, that is a publication decision, and `COMPANY/IP_PUBLICATION_POLICY.md`
is the door.*
