# Design system

Status: approved for implementation
Owner: Himanshu Kumar (frontend lead)
Issue: [#58](https://github.com/cps2026-sem5/team-03/issues/58)
Applies to: every page in `services/core`
Last updated: 14 Nov 2026

This document is the visual and interaction contract for the frontend. It covers the six
required flows: sign in, open jobs, candidate search, applications by stage, move stage, and
application detail with notes. If a page disagrees with this document, the page is wrong.

The approved "Combined" study is the visual reference: a light canvas, an indigo accent, one
dark navigation rail, tinted stage headers and dense tables. This document turns that study into
tokens and component rules. Where the study shows something the product cannot honestly support,
section 15 says what changes.

## 1. Purpose and scope

### In scope

- One light theme for the recruiter app.
- A fixed application shell: 236px dark rail, 56px top bar, scrolling content area.
- Tokens for colour, typography, shape, spacing, shadow and border.
- The primitives every page composes: buttons, fields, tables, badges, panels, board, menu,
  notes, and the loading, empty, error and validation states.
- Rules for accessibility, content tone and data honesty.

### Out of scope

- Dark mode, a second theme, or user-selectable accent colours.
- Marketing pages, a public careers site, or a mobile app.
- A UI kit or CSS framework. The system is CSS custom properties plus CSS Modules.
- Job or candidate creation, global search, notifications, exports, interviews and tag editing.
  Section 17 lists every excluded control so nobody builds a dead button.

### How to read a spec

Sizes are CSS pixels at 100% zoom. A measurement may move by 1px for optical alignment; a colour
may not. Component states are listed in the order hover, focus, active, disabled. "Study" means
the approved mockup; "app" means the shipped UI.

## 2. Principles

1. **The data is the interface.** Chrome recedes: one accent, one dark surface, thin borders.
   If a decoration does not help a recruiter decide, it is removed.
2. **One dark surface.** The navigation rail is the only dark element. Data is always on white.
   This keeps the screen readable and makes the rail read as navigation, not content.
3. **Colour carries meaning.** Stage colours belong to stages. A colour that means "interview"
   never appears as decoration, and status is never communicated by colour alone.
4. **Dense, not cramped.** 48px rows, 13px data and a 10.5px floor. Density comes from tight
   spacing and tabular numerals, not from shrinking text below legibility.
5. **Honest UI.** No fabricated counts, history, people or claims. No control ships unless it
   does something. No empty button, no fake testimonial, no invented metric.
6. **Every state is designed.** Loading, empty, error, validation and signed-out are part of the
   component, not an afterthought.
7. **Keyboard is a first-class input.** Every action is reachable by Tab, visible on focus, and
   operable without a pointer.

## 3. Token model

Tokens are CSS custom properties declared once on `:root` in `services/core/app/globals.css`.
There is one theme; nothing overrides the block at runtime.

- Names are semantic, not a raw palette: `--surface`, `--text-muted`, `--stage-interview`.
  There is no `--indigo-500`. If a component needs a colour that has no token, the component is
  probably inventing a pattern; raise it in review instead of adding a hex value.
- CSS Modules consume `var(--token)` only. The only permitted literal colours are inside SVG
  icon artwork and the two approved gradients (the sign-in aside and the content glow in the
  shell).
- Changing a token value is a system change: it needs a review and a line in the changelog.
- The complete copy-paste block is Appendix A. Sections 4 to 9 explain when to use each group.

One value is derived rather than tokenised, and it is documented where it is used: the active nav
background (`rgba(72, 63, 173, .48)` over the rail, which resolves to `#2B275D`). The white count
pill on a tinted stage header has its own token, `--stage-pill-bg`.

## 4. Colour

### 4.1 Surfaces and text

| Token | Value | Use |
| --- | --- | --- |
| `--canvas` | `#F7F8FA` | Page background behind cards |
| `--surface` | `#FFFFFF` | Cards, tables, panels, top bar, fields |
| `--surface-subtle` | `#F8F9FB` | Table header, row hover, secondary button hover |
| `--surface-2` | `#F1F3F6` | Icon-button hover, board column, empty-state icon, closed badge |
| `--surface-3` | `#E9EBEF` | Pressed neutral, skeleton base |
| `--text` | `#121418` | Titles, primary cells, body |
| `--text-secondary` | `#4E5563` | Table data, control labels, note bodies |
| `--text-muted` | `#6B7280` | Metadata, captions, placeholders, table headers |
| `--text-faint` | `#8E94A3` | Decorative icons, separators and disabled glyphs only |

`--text-faint` is 3.04:1 on white. It is never used for text a person must read: no labels, no
values, no placeholders, no timestamps. It draws separators, chevrons and the magnifier glyph,
which carry no meaning on their own. Input placeholders use `--text-muted` (4.83:1).

### 4.2 Brand

| Token | Value | Use |
| --- | --- | --- |
| `--primary` | `#483FAD` | Primary button, checked controls, active tab underline |
| `--primary-hover` | `#3B339A` | Primary button hover and active |
| `--primary-soft` | `#EEECFB` | Avatar background, active menu item, selected chip |
| `--primary-soft-text` | `#3B339A` | Indigo text on white or on the tint, links |
| `--on-primary` | `#FFFFFF` | Text and icons on `--primary` |
| `--ring` | `rgba(72, 63, 173, .24)` | Focus ring, 3px |
| `--ring-soft` | `rgba(72, 63, 173, .10)` | Composer focus halo |

Rules:

- One primary action per view. On the jobs page that is "Open board"; on the detail page it is
  "Move stage"; on sign in it is "Sign in".
- Indigo is never a status colour. Success and danger have their own pairs; the six stages have
  theirs (§4.5).
- Links inside body copy use `--primary-soft-text` and are always underlined. Links in tables use
  the same colour without an underline at rest and underline on hover, because the row context
  already signals interactivity.

### 4.3 Rail

| Token | Value | Use |
| --- | --- | --- |
| `--rail` | `#101113` | Rail background |
| `--rail-hover` | `#17181C` | Nav item hover, icon-button hover |
| `--rail-border` | `#25272D` | Rail section dividers |
| `--rail-text` | `#F4F5F7` | Workspace name, active nav label, user name |
| `--rail-secondary` | `#A2A7B0` | Inactive nav labels |
| `--rail-muted` | `#7C828D` | Plan label, role, support text (4.89:1 on rail) |
| `--rail-active` | `rgba(72, 63, 173, .48)` | Active nav item background |
| `--rail-active-text` | `#E9EBFF` | Active nav label and count |

The rail is navigation and identity only. No data, no stage colour, no count badges.

### 4.4 Semantic status

Two semantic pairs ship. Anything else is decorative.

| Token | Value | Pair | Meaning |
| --- | --- | --- | --- |
| `--success` | `#067A5B` | `--success-bg` `#E7F8F1` | Open job, completed action |
| `--danger` | `#B42318` | `--danger-bg` `#FEF3F2` | Error, destructive action |

Additional error tokens: `--danger-strong #D92D20` for an invalid field border,
`--danger-border #FECDCA` for the error container, `--danger-ring rgba(217, 45, 32, .12)` for
the invalid field focus halo.

A warning pair and an info pair existed in the study. No shipped screen needs either: "needs
attention" and "offer pending" are stage states, and stages have their own colours (§4.5). They
are not defined, so nobody can reach for them by accident.

Status badges use the pair directly: `background: var(--{status}-bg); color: var(--{status});`
with a 5px dot of the same colour and a text label. A status is never communicated by colour
alone; the label is required. Closed jobs are neutral, not a third status: `--surface-2` fill
with `--text-secondary` text.

### 4.5 Stages

| Stage | Text token | Text | Background token | Background | Note |
| --- | --- | --- | --- | --- | --- |
| Applied | `--stage-applied` | `#5B6474` | `--stage-applied-bg` | `#EEF1F5` | Default stage, deliberately neutral |
| Screening | `--stage-screening` | `#2563EB` | `--stage-screening-bg` | `#EFF6FF` | Blue |
| Interview | `--stage-interview` | `#7C3AED` | `--stage-interview-bg` | `#F5F3FF` | Violet |
| Offer | `--stage-offer` | `#B45309` | `--stage-offer-bg` | `#FFFBEB` | Amber |
| Hired | `--stage-hired` | `#047857` | `--stage-hired-bg` | `#ECFDF5` | Green |
| Rejected | `--stage-rejected` | `#BE123C` | `--stage-rejected-bg` | `#FFF1F2` | Rose |

The naming is mechanical: `--stage-{stage}` for the foreground and `--stage-{stage}-bg` for the
tint, so a new stage cannot be added without both. `apiStage` values from the database are
lowercase (`applied`, `screening`, …) and match the token suffix directly.

Stage colour appears in exactly four places: the stage badge, the board column header, the dot in
the move menu, and the stage label in the detail facts. It never fills a card, a row or a page.
The order is fixed: applied, screening, interview, offer, hired, rejected.

### 4.6 Contrast

Measured with the WCAG 2.1 relative-luminance formula. Body text needs 4.5:1; large text and
non-text graphics need 3:1.

| Pair | Ratio | Result |
| --- | --- | --- |
| `--text` on `--surface` | 18.44:1 | AAA |
| `--text` on `--canvas` | 17.35:1 | AAA |
| `--text-secondary` on `--surface` | 7.49:1 | AAA |
| `--text-secondary` on `--surface-2` | 6.74:1 | AAA |
| `--text-muted` on `--surface` | 4.83:1 | AA |
| `--text-muted` on `--canvas` | 4.55:1 | AA |
| `--text-muted` on `--surface-subtle` | 4.59:1 | AA |
| `--text-muted` on `--surface-2` | 4.35:1 | Fail for text, use secondary |
| `--text-faint` on `--surface` | 3.04:1 | Decorative only |
| White on `--primary` | 8.11:1 | AAA |
| `--primary-soft-text` on `--primary-soft` | 8.48:1 | AAA |
| `--primary-soft-text` on `--surface` | 9.88:1 | AAA |
| Success pair | 4.84:1 | AA |
| Danger pair | 6.05:1 | AA |
| Applied | 5.27:1 | AA |
| Screening | 4.75:1 | AA |
| Interview | 5.20:1 | AA |
| Offer | 4.84:1 | AA |
| Hired | 5.21:1 | AA |
| Rejected | 5.72:1 | AA |
| `--rail-text` on `--rail` | 17.32:1 | AAA |
| `--rail-secondary` on `--rail` | 7.82:1 | AAA |
| `--rail-muted` on `--rail` | 4.89:1 | AA |
| `--rail-active-text` on active nav | 11.47:1 | AAA |
| White on `--danger` | 6.57:1 | AA |

Two rules follow from the table:

- `--text-muted` is not used on `--surface-2`. Board columns use `--text-secondary` for labels
  and counts.
- `--text-faint` never appears as text. It draws separators, chevrons and the magnifier glyph,
  which carry no meaning on their own.

### 4.7 Colour rules

- **Do** use white for every surface that holds data.
- **Do** use `--canvas` for the page and `--surface` for the card, so the card edge is visible
  even before the border.
- **Do** keep stage colours reserved, even in charts or illustrations.
- **Do not** introduce gradients except the two approved ones: the sign-in aside and the 5%
  indigo glow at the top of the content area.
- **Do not** use pure black (`#000`) or pure grey text. The text token is slightly blue-black to
  match Inter on white.
- **Do not** use a semantic colour for decoration. A red dot that is not an error is a bug.

## 5. Typography

### 5.1 Family

Inter, loaded with `next/font/google` as a variable font and exposed as `--font-inter`, with a
system fallback:

```css
--font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
  "Helvetica Neue", Arial, sans-serif;
```

Inter is used for every glyph, including numbers. There is no second family, no monospace and no
display face. Weights 400, 450, 500, 550, 600, 650 and 700 are available from the variable font;
weights below 450 look thin on light backgrounds at small sizes.

### 5.2 Scale

| Role | Size / line | Weight | Tracking | Use |
| --- | --- | --- | --- | --- |
| Display | 27 / 1.12 | 650 | -0.035em | Sign-in aside headline only |
| Title | 24 / 1.15 | 650 | -0.03em | Page `h1`, one per page |
| Section | 13 / 1.3 | 650 | -0.005em | Panel headers, card group titles |
| Body | 14 / 1.45 | 450 | 0 | App default, paragraphs |
| Data | 13 / 1.4 | 450 | 0 | Table cells, controls, nav labels |
| Small | 12 / 1.45 | 450 | 0 | Breadcrumbs, page meta lines, secondary data |
| Caption | 11.5 / 1.45 | 450 | 0 | Metadata, helper text, emails, timestamps |
| Micro | 10.5 / 1.2 | 650 | 0.05em, uppercase | Column headers, eyebrows, menu labels |
| Badge | 10.5 / 1.2 | 600 | 0 | Badges, compact metadata |

10.5px is the floor. The study used 9–9.5px in a few places; those are retired. If content does
not fit at the floor, shorten the content or drop a column, do not shrink the type.

### 5.3 Weight rules

| Weight | Token name in code | Use |
| --- | --- | --- |
| 450 | book | Body, table data, captions |
| 500 | regular | Compact metadata, role chips |
| 550 | medium | Table primary cells, buttons, tabs, note names |
| 600 | semibold | Badges, note authors, board card names |
| 650 | bold | Titles, panel headers, table headers, avatar initials |

### 5.4 Numerals and dates

- Counts, headcounts, dates and pagination use `font-variant-numeric: tabular-nums`.
- Dates render as `10 Nov 2026` (day, short month, year). Never `11/10/2026`.
- Recency under seven days renders relatively: `2h ago`, `3d ago`. Over seven days, use the
  absolute date. The absolute value goes in the `title` attribute of the relative label.
- IDs are not shown in the UI. If a support view needs one, truncate to the first 8 characters.

### 5.5 Type rules

- Sentence case for every label, button, heading and menu item. The only uppercase text is the
  micro role (column headers, eyebrows, menu section labels).
- Prose is capped at 72 characters per line. Table cells and metadata truncate with an ellipsis
  and expose the full value in `title`.
- Buttons are verbs: "Open board", "Move stage", "Add note", "Try again".
- No exclamation marks. No "Oops", "Uh oh" or "Whoops". No italics for emphasis.
- Links are underlined at rest inside prose and underline on hover everywhere else.

## 6. Shape

| Token | Value | Use |
| --- | --- | --- |
| `--radius-sm` | 6px | Popover item, pager button, stage header, icon tile |
| `--radius-md` | 8px | Button, field, board card, job mark, toast, composer |
| `--radius-lg` | 10px | Panel, table card, board column, popover |
| `--radius-xl` | 14px | Sign-in card only |
| `--radius-pill` | 999px | Badge, avatar, dot |

Rules:

- Nested surfaces step down one size: a 10px panel holds 8px cards; a 10px column holds 8px
  cards; an 8px card holds 6px controls. Do not do arithmetic on padding; use the next step.
- The study mixed 7px and 9px radii. They collapse to 8px and 10px; there are no one-off radii.
- Pills are reserved for status and people. A rectangular button never becomes a pill.
- Avatars and dots are circles at every size.

## 7. Spacing and layout

### 7.1 Spacing

Spacing sits on a 2px grid. The preferred steps are 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64.
Values 2, 6, 10 and 14 are allowed for component internals: icon-to-label gaps, badge padding,
board card padding, table cell padding. A value such as 13px or 22px is a bug.

### 7.2 Layout metrics

| Metric | Value | Token |
| --- | --- | --- |
| Navigation rail | 236px wide, full height, fixed | `--rail-w` |
| Collapsed rail (below 1120px) | 64px, icons only | `--rail-w-collapsed` |
| Top bar | 56px high, sticky within the content column | `--topbar-h` |
| Page padding | 24px top, 24px sides, 32px bottom (16px sides below 768px) | `--page-pad-y`, `--page-pad-x`, `--page-pad-bottom` |
| Page header to content | 20px | — |
| Section gap | 16px | — |
| Panel padding | 16px | `--panel-pad` |
| Board card padding | 10px | — |
| Detail column | Fluid main + 316px aside, 16px gap | `--aside-w` |
| Board | Six equal columns, 10px gap, 220px minimum column width | `--board-gap` |
| Table row | 48px | `--row-h` |
| Table header row | 36px | `--row-head-h` |
| Table cell padding | 0 14px | — |
| Field height | 36px | `--control-h` |
| Button height | 32px (28px small) | `--btn-h`, `--btn-h-sm` |
| Icon button | 32 × 32px | — |
| Avatar sizes | 26px note, 28px card, 32px table and shell, 52px detail | — |
| Icon sizes | 16px standard, 14px in buttons, 12px in dense metadata | — |

A dash in the Token column means the value is written inline in the CSS Module, because it is used
in one component only. Everything else reads its token, so a layout change is one line.

### 7.3 Density rules

- Interactive rows never go below 40px; data rows are 48px.
- Cards in a board column stack with an 8px gap.
- Table cells use 14px horizontal padding; panels use 16px; cards use 10px.
- A toolbar is 32px high with 8px gaps. It sits 16px above the content it filters.
- Empty space is allowed. A table with eight rows does not stretch to fill the viewport.

### 7.4 Breakpoints

| Range | Behaviour |
| --- | --- |
| 1440px and up | Full shell; board shows six columns with room to breathe |
| 1120–1439px | Full rail; board columns shrink to their 220px minimum |
| 768–1119px | Rail collapses to 64px icon rail with tooltips; board scrolls horizontally |
| Below 768px | Rail becomes an off-canvas drawer; tables scroll inside their card; top bar hides page-level search; page padding drops to 16px |

The app targets 1280, 768 and 375 widths for QA. The pipeline board is the only screen that
scrolls horizontally by design.

### 7.5 Layers

Five layers, no improvisation. A new stacking context takes one of these values.

| Token | Value | Use |
| --- | --- | --- |
| `--z-sticky` | 10 | Top bar, table header inside a scrolling card |
| `--z-menu` | 40 | Move menu, popovers |
| `--z-toast` | 60 | Toasts, above menus |
| `--z-skip` | 100 | Skip link when focused |
| `--z-drawer` | 80 | Rail drawer below 768px |

Rules: no `z-index` above 100; no negative values; a menu never renders under the top bar; a
toast never renders under a menu. Positioned elements that do not need a layer do not get one.

## 8. Shadow

| Token | Value | Use |
| --- | --- | --- |
| `--shadow-card` | `0 1px 2px rgba(16, 24, 40, .05)` | Panels, tables, board cards |
| `--shadow-card-hover` | `0 2px 6px rgba(16, 24, 40, .07)` | Board card hover only |
| `--shadow-pop` | `0 12px 32px rgba(16, 24, 40, .16)` | Move menu, toasts |
| `--shadow-modal` | `0 24px 64px rgba(16, 24, 40, .13)` | Sign-in card only |

Rules:

- Elevation communicates interaction, not importance. Only things that float (menus, toasts) and
  the page card get a shadow. Buttons are flat: colour and border carry them.
- Cards do not lift on hover. Hover changes the border to `--border-hover` and, on board cards,
  adds `--shadow-card-hover`. That is the only hover elevation in the system.
- One shadow per element. Never stack `--shadow-card` and `--shadow-pop`.
- The focus ring is not elevation. It is a 3px `--ring` box-shadow plus a primary border, applied
  with `:focus-visible` only.

## 9. Border

| Token | Value | Use |
| --- | --- | --- |
| `--border` | `#E3E5EA` | Cards, panels, tables, board columns |
| `--border-strong` | `#D2D6DE` | Inputs, secondary buttons |
| `--border-subtle` | `#EFF1F4` | Row dividers, section rules inside a panel |
| `--border-hover` | `#CDD2DA` | Interactive card and button hover |
| `--border-dashed` | `#CBD1DA` | Empty column, empty drop zone |
| `--avatar-ring` | `rgba(16, 24, 40, .06)` | Avatar edge against white |
| `--danger-border` | `#FECDCA` | Error container |

Rules:

- Default borders are 1px solid. There are no 2px card borders.
- The only 2px border is the active tab underline, drawn with `border-bottom` in `--primary`.
- Dividers inside a card use `--border-subtle`; the card's outer edge uses `--border`. Do not use
  the same weight for both, or the card looks like a grid.
- Adjacent elements share one divider. A table row uses `border-bottom` only; the last row drops
  it. No double lines.
- Input and button borders sit at 1.46:1 against white, below the 3:1 non-text target. That is a
  deliberate, documented choice for a calm data-dense UI; the boundary is carried by the label,
  the surrounding surface and the focus ring. Never rely on the border alone to identify a
  control, and never remove the focus ring.

## 10. Layout and shell

```text
┌──────────────┬──────────────────────────────────────────────────────────────┐
│              │  Top bar 56px: breadcrumb · (page actions) · user            │
│  Rail 236px  ├──────────────────────────────────────────────────────────────┤
│              │                                                              │
│  workspace   │  Page 24px padding                                           │
│  nav         │  eyebrow / h1 / meta                         page actions     │
│  ...         │                                                              │
│              │  content: table, board, detail grid                          │
│  user        │                                                              │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

### 10.1 Rail

- 236px wide, `--rail` background, 1px `--rail-border` right edge.
- Workspace header: 54px high, 12px padding, a 30px indigo mark with the workspace initial, the
  workspace label at 13/600 and a "Recruiting workspace" caption at 10.5px `--rail-muted`. No
  chevron and no switcher: signing in selects one company.
- Section label: "Workspace", 10.5px uppercase at `--rail-muted`, 14px above the first item.
- Nav items are exactly **Jobs** and **Candidates**. There is no Interviews, Applications,
  Settings or Help item until those pages exist. No count pills: the API has no totals.
- Nav item: 34px high, 6px radius, 10px horizontal padding, 8px icon-to-label gap, 13px label.
  Hover uses `--rail-hover`; active uses `--rail-active` with `--rail-active-text`.
- Footer: 50px, 32px avatar, name at 12/600, role at 10.5px, sign-out icon button on the right.

### 10.2 Top bar

- 56px, white, 1px `--border` bottom, 24px horizontal padding.
- Left: breadcrumb, 12px, muted separators, final crumb at 13/550 in `--text`.
- Right: page-level actions only. Identity and sign out live in the rail footer; there is no
  avatar, search, bell or help button in the top bar.
- The top bar never repeats the page title. The page owns its `h1`.

### 10.3 Page header

- Eyebrow (optional): 10.5px uppercase with a 6px status dot.
- `h1`: 24/650, 5px below the eyebrow.
- Meta line: 12px `--text-muted`, items separated by a 3px dot.
- Actions: right-aligned, 8px gap, one primary at most.
- 20px below the header comes the tabs row or the toolbar.

### 10.4 Sign in

- Full-viewport canvas with the same 5% indigo glow.
- One card, 980px wide: form column `1fr`, aside 420px, 14px radius, `--shadow-modal`.
- Form padding 40px. Aside padding 32px, dark gradient, grid texture and no fake testimonials
  (section 15). The aside carries the product name, one sentence about the six flows and three
  factual capability lines. No invented customer quote, logo or compliance badge.
- The card is the only place a 14px radius and `--shadow-modal` appear.

### 10.5 Scrolling

- The rail is fixed; the content column scrolls independently.
- The top bar stays visible at the top of the content column.
- Tables scroll horizontally only below 768px, inside the card, with the card border clipping the
  scroll.
- The board scrolls horizontally below 1120px. Vertical page scroll stays with the page.

## 11. Components

### 11.1 Inventory

| Component(s) | Lives in | Used by |
| --- | --- | --- |
| Button, IconButton, Field, Badge, Avatar, Panel, Tabs, Pager, Skeleton, EmptyState, Alert, Toast | `app/_components/` (#63) | Shared primitives |
| AppShell, Rail, TopBar, PageHeader | `app/_components/` (#63) | Every signed-in page |
| SignInCard | `app/login/` (#64) | Sign in |
| JobsTable | `app/jobs/` (#60) | Jobs |
| CandidatesTable, SearchField | `app/candidates/` (#65) | Candidates |
| Board, BoardColumn, ApplicationCard | `app/jobs/[id]/applications/` (#61) | Pipeline |
| MoveMenu | same route (#66) | Pipeline |
| DetailHeader, FactsPanel, NotesPanel, NoteComposer | `app/applications/[id]/` (#62, #67) | Detail |

Page components compose primitives. They do not re-implement a button, a badge or a field.

### 11.2 Buttons

| Property | Medium | Small |
| --- | --- | --- |
| Height | 32px | 28px |
| Padding | 0 12px | 0 10px |
| Radius | 8px | 8px |
| Font | 13/550 | 12/550 |
| Gap | 6px | 6px |
| Icon | 14px | 12px |

| Variant | Background | Text | Border | Hover |
| --- | --- | --- | --- | --- |
| Primary | `--primary` | `--on-primary` | transparent | `--primary-hover` |
| Secondary | `--surface` | `--text-secondary` | `--border-strong` | `--surface-subtle` |
| Ghost | transparent | `--text-secondary` | transparent | `--surface-2` |
| Danger | `--danger` | `--on-danger` | transparent | `--danger-hover` |

States: focus adds the 3px ring and a primary border; disabled is 45% opacity with
`cursor: not-allowed` and no hover; loading keeps the label, swaps the leading icon for a 14px
spinner and sets `aria-busy="true"`. Loading also disables the button.

Rules: one primary per view; destructive actions use the danger variant and a confirmation;
buttons never sit inside table rows (use a row link and a toolbar action instead).

### 11.3 Inputs

**Field**

- Label above the control: 11.5/600 `--text-secondary`, 6px gap.
- Control: 36px high, 8px radius, `--border-strong`, white, 0 12px padding, 13px text.
- Placeholder: `--text-muted`. Placeholders are examples, never labels.
- Helper text: 11.5 `--text-muted`, 4px below.
- Focus: border `--primary` plus `0 0 0 3px var(--ring)`.
- Error: border `--danger-strong` plus `0 0 0 3px var(--danger-ring)`, message 11.5
  `--danger` with a 12px icon, `aria-invalid="true"` and `aria-describedby`.
- Disabled: `--surface-2` fill, `--text-muted`, no hover.

**Search field**

- 36px high, magnifier icon 14px `--text-faint`, 8px gap, placeholder `--text-muted`.
- Width 240px by default, 380px on the candidates page.
- A clear button (20px glyph in a 28px target, `aria-label="Clear search"`) appears only when the
  field has a value.
- Search submits on Enter and debounces typing by 250ms; it never searches on every keystroke
  synchronously.

**Textarea**

- Minimum 88px high, 10px 12px padding, 8px radius, 13/1.5.
- Resizes vertically only.
- Used by the note composer, which sits in a bordered container with a footer.

### 11.4 Navigation

**Rail item** — see 10.1. Active state is set by the route, not by click alone.

**Tabs**

- Container: 1px `--border` bottom, 2px gap between tabs.
- Tab: 38px high, 0 12px padding, 13/550 `--text-muted`, 6px gap to a count pill.
- Count: 10.5px tabular, `--surface-2` pill with `--text-secondary` text; active count uses
  `--primary-soft` and `--primary-soft-text`.
- Active: `--text`, 2px `--primary` bottom border pulled down 1px.
- Hover: text darkens to `--text`, no underline.
- Tabs that switch panels use `role="tablist"`, `aria-selected`, and arrow-key navigation.
  Tabs that filter a list are buttons with `aria-pressed`; they are not ARIA tabs.

**Breadcrumb** — 12px, separators `--text-faint`, links hover to `--text`, final crumb is
`--text` at 13/550. One line, truncating the middle crumb first.

### 11.5 Badges and avatars

**Badge**

- 22px high, 0 8px padding, pill, 10.5/600, 5px dot, 5px gap.
- Variants: six stages, open (`--success` pair), closed (`--surface-2` background with
  `--text-secondary` text). There is no fifth status variant; those are all the states the API
  has.
- The label is always present and capitalised: "Applied", "Interview", "Open", "Closed".

There is no tag component. The candidates API returns no tags on the list, tag editing is out of
scope, and a style for something no screen can show is dead weight. If tags return in a later
issue, they get a spec then.

**Avatar**

- Initials, not photos. Candidate photos do not exist in the API, and external portrait services
  are not used.
- Circle, `--primary-soft` background, `--primary-soft-text` initials, 650 weight, uppercase.
- Initials: first letter of the first two words; a single word uses its first two letters.
- Sizes 26, 28, 32, 52. A 1px `--avatar-ring` keeps the avatar separated from white.
- If a candidate or user has no name, render a generic person icon, never a blank circle.

### 11.6 Tables

- Wrapper: white, 1px `--border`, 10px radius, `--shadow-card`, `overflow: hidden`.
- Header: 36px, `--surface-subtle`, 10.5/650 uppercase 0.05em `--text-muted`, 0 14px padding,
  1px `--border` bottom.
- Row: 48px, 13px `--text-secondary`, 0 14px padding, 1px `--border-subtle` bottom, last row none.
- Row hover: `--surface-subtle`, 120ms.
- Primary cell: 13/550 `--text` with an optional 11.5px `--text-muted` second line.
- Numeric cells: tabular numerals, left-aligned, `--text` at 13/500.
- Clickable rows: the primary cell contains a real link. The row's click handler is a
  convenience for pointer users; keyboard users tab to the link. `cursor: pointer` only when the
  whole row navigates.
- No zebra stripes, no vertical borders, no row checkboxes, no sort icons until sorting exists.
- Empty table body renders the empty state inside the wrapper, not a blank card.
- Footer: 44px, 1px `--border-subtle` top, 11.5px `--text-muted`, pager on the right.

**Pager**

- Buttons 28 × 28px minimum, 6px radius, 1px `--border`, 11.5/550.
- Previous and next with a range label: "Showing 51–100". Numbered pages are added only when the
  API returns a total; until then the UI never guesses a page count.
- Disabled at the bounds, 40% opacity, `aria-disabled`, no hover.

### 11.7 Pipeline board

- Grid of six equal columns, 10px gap, aligned to the top, 220px minimum.
- Column: `--surface-2`, 1px `--border`, 10px radius, 8px padding, minimum height 420px.
- Column header: 30px tinted pill, 6px radius, 6px stage dot, 11.5/650 stage colour, count pill
  on the right. No add-candidate button: the flow does not create applications.
- Card: white, 1px `--border`, 8px radius, 10px padding, `--shadow-card`.
  - Top row: 28px avatar, name 13/600, email 11.5 `--text-muted`, truncated.
  - Footer: 11.5px metadata ("Updated 2h ago") and a 28px Move button on the right.
  - No drag handle. Dragging is not implemented, so the grip is not drawn.
  - Hover: `--border-hover` and `--shadow-card-hover`. The whole card opens the detail page; Move
    stops propagation.
- Column lists show the first six cards and a "Show 12 more" button that expands the column.
  It loads nothing and must say what it does.
- Empty column: 1px dashed `--border-dashed`, 6px radius, centred icon and two lines, filling the
  column's minimum height. Every stage must survive being empty; the seed can leave Offer and
  Hired at zero.
- The board loads one job's applications (up to the API's 200 cap). If the cap is reached, the
  footer says "Showing the first 200 applications" instead of pretending the list is complete.

### 11.8 Move menu

- 200px wide, white, 1px `--border-strong`, 10px radius, `--shadow-pop`, 6px padding.
- Label: "Move to stage", 10.5/650 uppercase `--text-muted`.
- Item: 30px high, 6px radius, 13/500 `--text-secondary`, 5px stage dot, 8px gap.
- Current stage: `--primary-soft` background, `--primary-soft-text`, check icon on the right.
- Separator before Hired and Rejected: 1px `--border-subtle`, 4px margin.
- Open with the Move button (`aria-haspopup="menu"`, `aria-expanded`). One menu open at a time.
  Escape and outside click close it and return focus to the button. Arrow keys move between
  items; Enter selects.
- Selecting a stage moves the card immediately, disables the card's Move button while the request
  is in flight, and shows a toast. A failed request restores the previous stage and shows an
  error toast with the API message. No silent failures.

### 11.9 Panels and detail layout

- Panel: white, 1px `--border`, 10px radius, `--shadow-card`.
- Header: 44px, 12px 16px padding, 13/650 title, optional 11.5px muted meta on the right.
- Body: 16px padding. Sections inside a panel are separated by 1px `--border-subtle`, not by
  extra cards.
- Detail grid: fluid main column and a 316px aside, 16px gap, aligned to the top.
- Facts: two-column grid, 14px 22px gaps. Label 10.5/650 uppercase `--text-muted`, value
  13/550 `--text`.
- The detail page uses the same 24px page padding and a 56px header row with the 52px avatar.

### 11.10 Notes

- Newest first. Each note: 26px avatar, 8px gap, name 11.5/600, role chip 10.5/500 in
  `--surface-2`, relative time 11.5 `--text-muted`, body 13/1.55 `--text-secondary`.
- Notes are separated by 1px `--border-subtle`; the first note has no top border.
- Empty notes: one sentence and the composer. No illustration.
- Composer: 1px `--border-strong`, 8px radius; focus-within adds `0 0 0 3px var(--ring-soft)`.
  Textarea 88px minimum. Footer holds the hint (⌘↵ on macOS, Ctrl+Enter elsewhere) and a small
  primary "Add note".
- "Add note" is disabled when the text is empty or a save is in flight. On success the textarea
  clears, the new note appears at the top labelled "You" and "just now", and a toast confirms.
- On failure the text is kept, the button re-enables and an inline error appears under the
  composer. Losing a drafted note is never acceptable.

### 11.11 States

**Loading**

- Skeleton rows match the final row height exactly (48px) so the table does not jump.
- Base `--surface-3`, shimmer to `--surface-subtle`, 1.4s linear loop.
- Six skeleton rows for a table, three cards per board column, one panel block for detail.
- Skeletons appear immediately and remain for at least 300ms to avoid a flash.

**Empty**

- Icon in a 40px `--surface-2` circle, title 14/600, one sentence at 13 `--text-muted`, optional
  one secondary action.
- The copy says why it is empty and what to do: "No closed jobs yet. Close a job to see it here."
- Empty is not an error. It never uses danger colours and never says "failed".

**Error**

- Inline container: `--danger-bg`, 1px `--danger-border`, 10px radius, 14px padding, 28px icon.
- Title 13/600 in `--danger`, body 12/1.5 in `--danger`, one secondary "Try again" button.
- Local to the data that failed; the rest of the page stays usable. Never a full-page takeover.
- Network and server errors use this pattern. A 401 is different: it clears the token and
  redirects to sign in with a return path.

**Validation**

- Field-level, specific and next to the field: "Enter a valid email, e.g. name@company.com".
- The summary at the top of a form is not used; one or two inline messages are enough.
- Error text is never the only signal: the field border and `aria-invalid` change too.

**Toast**

- Dark `--rail` background, `--rail-text`, 8px radius, `--shadow-pop`, 10px 12px padding,
  12px text, 18px success circle or danger icon.
- Bottom right, 24px from the edges, stacked up to three, auto-dismiss after 4s, hover pauses.
- `role="status"` for success, `role="alert"` for failures. Toast text repeats the action:
  "Moved to Interview", "Couldn't move. Check your connection and try again."

### 11.12 Icons

- One inline SVG sprite, 16 × 16 viewBox, 1.5px stroke, round caps and joins, `currentColor`.
- Sizes: 16px standard, 14px in buttons and fields, 12px in dense metadata.
- Icons are decorative by default (`aria-hidden="true"`); icon-only buttons carry an
  `aria-label`.
- No icon library dependency. New icons are added to the sprite with the same stroke rules.
- No filled icons except the status dot, which is a circle, not an icon.

The complete set, fifteen glyphs, no more:

| Name | Used by |
| --- | --- |
| `briefcase` | Jobs rail item, jobs empty state |
| `users` | Candidates rail item |
| `search` | Search field |
| `file-text` | Resume indicator, detail panel |
| `user` | Avatar fallback |
| `mail` | Candidate email in detail |
| `calendar` | Applied / updated dates |
| `chevron-down` | Move button, any collapse |
| `chevron-left` / `chevron-right` | Pager previous / next |
| `check` | Selected stage in the move menu, success toast |
| `x` | Clear search, dismiss error |
| `alert-triangle` | Error state and inline validation |
| `inbox` | Empty state |
| `log-out` | Sign out in the rail footer |

If a screen needs a sixteenth icon, add it here in the same PR. An icon that is not in this table
does not exist.

### 11.13 Screen composition

The build order. Each row is one route, the components it owns, the primitives it reuses, and the
states that must exist before the issue closes.

| Screen | Owns | Reuses | States |
| --- | --- | --- | --- |
| `/login` | SignInCard | Button, Field, Alert | default, invalid credentials, submitting, network error |
| `/jobs` | JobsTable | PageHeader, Tabs, Badge, Pager, Skeleton, EmptyState, Alert | loading, empty, error |
| `/candidates` | CandidatesTable, SearchField | PageHeader, Avatar, Pager, Skeleton, EmptyState, Alert | loading, no results, empty, error |
| `/jobs/[id]/applications` | Board, BoardColumn, ApplicationCard, MoveMenu | PageHeader, Avatar, Badge, EmptyState, Alert, Toast | loading, empty column, empty board, error, moving, move failed |
| `/applications/[id]` | DetailHeader, FactsPanel, NotesPanel, NoteComposer | Avatar, Badge, Button, Alert, Toast | loading, not found, error, note saving, note failed |

Every screen has one `h1`, at most one primary action and its own empty copy. A screen that reuses
a primitive does not restyle it; if it needs a different look, the primitive is wrong and changes
for everyone.

## 12. Motion

| Token | Value |
| --- | --- |
| `--ease` | `cubic-bezier(.2, 0, 0, 1)` |
| `--dur-fast` | 120ms |
| `--dur-base` | 180ms |

- Hover, focus and colour changes: 120ms.
- Menu open, toast enter, card move: 180ms, opacity plus 4px translate at most.
- Data loading does not animate rows into place. Skeletons are the loading language.
- No bounce, no spring, no parallax, no animated counters.
- `prefers-reduced-motion: reduce` removes shimmer, translates and transitions; state changes
  become instant.

## 13. Accessibility

- **Focus.** A 3px `--ring` plus a primary border on every interactive element, applied with
  `:focus-visible`. `outline: none` without a replacement is a defect. The rail uses
  `--rail-focus` because indigo on `--rail` is too dim.
- **Keyboard.** Every action reachable by Tab in visual order. The move menu is operable with
  Enter, Space, arrows and Escape. A skip link jumps to the main region.
- **Landmarks and headings.** One `header`, one `nav`, one `main`; one `h1` per page; panel
  titles are `h2`; no heading levels skipped.
- **Tables.** Real `<table>`, `<th scope="col">`, a caption or `aria-label`, and a real link in
  the primary cell.
- **Forms.** Every input has a `<label for>`. Errors use `aria-invalid` and `aria-describedby`.
  Required fields are marked in text, not colour.
- **Status messages.** Toasts are live regions. Errors are announced once, not on every render.
- **Colour.** Status always has a text label; stage always has a name; charts are not the only
  source of a number.
- **Targets.** 24 × 24px minimum (WCAG 2.2 AA), 28px for dense controls, 32px by default.
- **Zoom.** At 200% and at 768px, content reflows without horizontal scrolling except the board
  and tables inside their cards.
- **Motion.** Reduced motion is honoured everywhere.

## 14. Content and tone

- Second person, active voice, present tense. "You moved Priya to Interview", not "Priya was
  moved".
- Sentence case. Stage labels are capitalised because they are proper nouns in this product:
  Applied, Screening, Interview, Offer, Hired, Rejected.
- Counts are real and pluralised: "1 application", "182 applications". Zero is "0
  applications", never "No applications" in a numeric column.
- Buttons name the action, not the object: "Move stage", not "Stage". "Add note", not "Submit".
- Empty states explain the cause and the next step, in one sentence each.
- Errors say what happened, that data is safe, and what to do next. No stack traces, no codes
  alone, no blame.
- Never use "Oops", "Uh oh", "Something went wrong!" with an exclamation mark, or fake urgency.

**Error code mapping**

| API code | Message | Action |
| --- | --- | --- |
| `UNAUTHENTICATED` | "Your session expired. Sign in again." | Clear token, go to sign in, keep the return path |
| `FORBIDDEN` | "You don't have access to this." | Back to the previous page |
| `NOT_FOUND` | "We couldn't find that application. It may have been removed." | Back to the board |
| `VALIDATION` | Use the API message when it is human; otherwise "Check the highlighted field." | Inline, next to the field |
| `CONFLICT` | "Someone else changed this first. Refresh and try again." | Refresh action |
| `INTERNAL` | "Something went wrong on our side. Try again." | Retry the request |

**People labels.** Users have an email and a role, not a display name. Derive a label from the
email local part: `admin` → "Admin", `recruiter1` → "Recruiter 1", `interviewer2` →
"Interviewer 2". Candidates always use `candidates.name`, which is real.

**Workspace label.** The JWT carries `company_id`, not a company name and no endpoint exposes
one. Until one does, derive the workspace label from the signed-in email domain:
`admin@northwind.test` → "Northwind". Do not hardcode "Northwind Talent" into the shell; an Acme
user must not see it.

## 15. Data contracts and honest UI

The study was drawn before the API was checked. This section is the reconciliation: what the
API returns, what the UI may show, and what must change.

### 15.1 What each screen can show

| Screen | Available | Shown | Not available, not shown |
| --- | --- | --- | --- |
| Jobs | `id, title, description, status, headcount, created_at` | Job title (+ description if non-empty), status, headcount, created date, open action | Application counts, hiring manager, location, salary |
| Candidates | `id, name, email, resume_uri, created_at` | Initials, name, email, resume indicator, added date, open action | Current stage, application count, tags, photos |
| Board | `applications`, plus a job filter and candidate join (see 15.2) | Six columns, true counts, cards with name/email/updated age | Photos, tags, interview chips, drag and drop |
| Detail | Application + candidate + job + notes (#59), resume text | Facts, resume preview, notes, composer | Stage history, interviews, tags |
| Notes | `id, body, created_at, author_id` (+ author join) | Body, relative time, derived author label | Display names, avatars |

Seed reality the design must survive: jobs are titled `Job 1`…`Job 60`, all seeded jobs are open,
candidate names are `Candidate 1`…`Candidate 4999` except `Priya Raman`, descriptions and
`resume_uri` are empty, and the board's stage counts are random rather than the study's
52/31/17/0/3/79. The design must look intentional with plain data.

### 15.2 Required API changes

These are not part of #58. Each needs its own issue and PR before the pages it blocks.

1. **Applications by job, with candidate identity (#61).** `GET /api/applications` filters by
   `stage` only and returns `candidate_id`, not a name. The list is capped at 200 across 6,000
   seeded applications, so the board cannot filter by job or label its cards client-side. Add
   `?job_id=` and return `candidate_name` and `candidate_email` per row. This needs its own issue
   and PR before #61; it is a read-only change in `listApplications`.
2. **Application detail (#59, #62, #67).** `GET /api/applications/{id}` must return
   `candidate { id, name, email, resume_text, resume_uri }`, `job { id, title }` and
   `notes[]` with `author { id, email, role }` beside `body` and `created_at`. Without
   `resume_text` the resume panel has nothing to show; without the author join the notes read
   "Teammate".
3. **Totals.** No list endpoint returns a total, so the UI cannot say "2,500 candidates" or
   "Page 3 of 50". Until an endpoint does, pagination is previous/next with "Showing 51–100".

### 15.3 What changes from the study

| Study | Ship | Why |
| --- | --- | --- |
| Portrait photos | Initials avatars | Candidates have no photo field |
| Application counts on Jobs | Removed | No counts in the jobs API |
| Stage and application count on Candidates | Removed | Requires a join the list API does not do |
| Stage history timeline | Applied date + last updated | There is no history table |
| Fake testimonial, SOC 2 and GDPR badges | Removed | Fabricated claims |
| Google SSO, forgot password, request access | Removed | No auth flows exist |
| Global search, bell, help, top-bar avatar, export, import, new job, add candidate | Removed | Not implemented; a dead control is worse than no control |
| Interviews, Applications, Settings and Help nav items; rail counts | Removed | No pages and no totals |
| Join Google Meet | Removed | No calendar integration |
| Row checkboxes, sort and filter icons, card drag handles | Removed | No bulk actions, sorting or drag and drop |
| "View 48 more" | "Show 12 more" that expands the loaded cards | The behaviour must be real |
| 2,500 candidates, 6,000 applications, 182 in a job | Live numbers only | Counts must be true |

## 16. Implementation notes

### 16.1 Files

```text
services/core/app/
  layout.tsx              root layout, Inter, metadata
  globals.css             tokens, reset, base type, focus, scrollbars
  page.tsx                redirect to /jobs
  _components/            primitives and shell (#63)
  login/page.tsx          sign in (#64)
  jobs/page.tsx           jobs (#60)
  candidates/page.tsx     candidates (#65)
  jobs/[id]/applications/page.tsx   board + move (#61, #66)
  applications/[id]/page.tsx        detail + notes (#62, #67)
```

- Underscore folders are private in the App Router and never become routes.
- One CSS Module per component, named `Component.module.css`. No global class names except the
  token block and the reset.
- Relative imports inside `services/core` use real extensions (`./Button.tsx`), because
  Turbopack does not resolve a NodeNext-style `.js` specifier to a `.tsx` file. Shared package
  imports keep `.js`.
- The UI adds no runtime dependency: no Tailwind, no component library, no state manager, no
  data-fetching library.

### 16.2 Auth and data

- The token lives in `localStorage` under `ats.token`; the signed-in email is stored beside it
  for the shell label.
- One `apiFetch` helper adds the bearer token, parses `{ error: { code, message } }`, and on
  `401` clears the token and redirects to `/login?next=…`.
- Pages that need data are client components; `proxy.ts` protects `/api/*`, not pages.
- The shell renders a quiet splash while it checks the token, so a protected page never flashes
  its content first.
- Pagination uses `limit` and `offset` (default 50, maximum 200). The board loads one job's
  applications once; the detail page loads one application.

### 16.3 Typography setup

```tsx
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
```

`<html lang="en" className={inter.variable}>` and `body { font-family: var(--font-sans); }`.
The fallback stack keeps the layout intact if the font request fails.

### 16.4 Before a UI PR

- `pnpm run typecheck` and `pnpm run lint`.
- The flow checked against the local Compose stack at 1280, 768 and 375 widths.
- Keyboard-only pass: sign in, open a job, move a card, add a note.
- Loading, empty, error and 401 states seen at least once, with a screenshot in the PR.
- Screenshots at 1600×900 and 1280×800 for the reviewer.
- No console errors, no dead controls, no hardcoded data.

## 17. Out of scope

Do not build these until a new issue exists: dark mode, Google SSO, password reset, request
access, account switching, notification centre, global command search, job creation or editing,
candidate creation, CSV import/export, bulk actions, drag-and-drop stage changes, interview
scheduling or meeting links, candidate tag editing, email sending, saved views, sorting controls,
a table view of the board, or a public careers site.

If the study shows one of these, it is decoration. Remove it rather than shipping a control that
does nothing.

## 18. Changing this document

Open a PR that changes this file only, with the reason and the screens affected. The lead
approves. A token change updates Appendix A and the contrast table in the same PR; a component
change updates the inventory and the affected page owners are tagged. The changelog is the only
history; do not rewrite old entries.

| Version | Date | Change | Owner |
| --- | --- | --- | --- |
| 0.1 | 14 Nov 2026 | First draft, derived from the approved Combined study | Himanshu |
| 1.0 | 18 Nov 2026 | Removed spec with no consumer (tag, warning and info pairs, 4px radius, button shadow and inset highlight); added the layer scale, the fifteen-icon set and the per-screen build order; trimmed the contrast table to pairs the UI actually uses | Himanshu |

## Appendix A: tokens

Paste this block into `services/core/app/globals.css` above the reset. It is the canonical
machine-readable form of sections 4 to 9; when a value here and a table disagree, this block is
right and the table is fixed.

```css
:root {
  color-scheme: light;

  /* Surfaces and text */
  --canvas: #f7f8fa;
  --surface: #ffffff;
  --surface-subtle: #f8f9fb;
  --surface-2: #f1f3f6;
  --surface-3: #e9ebef;
  --text: #121418;
  --text-secondary: #4e5563;
  --text-muted: #6b7280;
  --text-faint: #8e94a3;

  /* Brand */
  --primary: #483fad;
  --primary-hover: #3b339a;
  --primary-soft: #eeecfb;
  --primary-soft-text: #3b339a;
  --on-primary: #ffffff;
  --ring: rgba(72, 63, 173, 0.24);
  --ring-soft: rgba(72, 63, 173, 0.1);

  /* Rail */
  --rail: #101113;
  --rail-hover: #17181c;
  --rail-border: #25272d;
  --rail-text: #f4f5f7;
  --rail-secondary: #a2a7b0;
  --rail-muted: #7c828d;
  --rail-active: rgba(72, 63, 173, 0.48);
  --rail-active-text: #e9ebff;
  --rail-focus: #b9beff;

  /* Status */
  --success: #067a5b;
  --success-bg: #e7f8f1;
  --danger: #b42318;
  --danger-bg: #fef3f2;
  --danger-strong: #d92d20;
  --danger-hover: #9b1c13;
  --danger-border: #fecdca;
  --danger-ring: rgba(217, 45, 32, 0.12);
  --on-danger: #ffffff;

  /* Stages */
  --stage-applied: #5b6474;
  --stage-applied-bg: #eef1f5;
  --stage-screening: #2563eb;
  --stage-screening-bg: #eff6ff;
  --stage-interview: #7c3aed;
  --stage-interview-bg: #f5f3ff;
  --stage-offer: #b45309;
  --stage-offer-bg: #fffbeb;
  --stage-hired: #047857;
  --stage-hired-bg: #ecfdf5;
  --stage-rejected: #be123c;
  --stage-rejected-bg: #fff1f2;
  --stage-pill-bg: rgba(255, 255, 255, 0.82);

  /* Borders */
  --border: #e3e5ea;
  --border-strong: #d2d6de;
  --border-subtle: #eff1f4;
  --border-hover: #cdd2da;
  --border-dashed: #cbd1da;
  --avatar-ring: rgba(16, 24, 40, 0.06);

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;
  --radius-xl: 14px;
  --radius-pill: 999px;

  /* Shadow */
  --shadow-card: 0 1px 2px rgba(16, 24, 40, 0.05);
  --shadow-card-hover: 0 2px 6px rgba(16, 24, 40, 0.07);
  --shadow-pop: 0 12px 32px rgba(16, 24, 40, 0.16);
  --shadow-modal: 0 24px 64px rgba(16, 24, 40, 0.13);

  /* Layout */
  --rail-w: 236px;
  --rail-w-collapsed: 64px;
  --topbar-h: 56px;
  --page-pad-x: 24px;
  --page-pad-y: 24px;
  --page-pad-bottom: 32px;
  --row-h: 48px;
  --row-head-h: 36px;
  --control-h: 36px;
  --btn-h: 32px;
  --btn-h-sm: 28px;
  --aside-w: 316px;
  --board-gap: 10px;
  --panel-pad: 16px;

  /* Layers */
  --z-sticky: 10;
  --z-menu: 40;
  --z-toast: 60;
  --z-drawer: 80;
  --z-skip: 100;

  /* Type */
  --font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;

  /* Motion */
  --ease: cubic-bezier(0.2, 0, 0, 1);
  --dur-fast: 120ms;
  --dur-base: 180ms;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-fast: 0ms;
    --dur-base: 0ms;
  }
}
```

The reset, base typography, `:focus-visible` rule and scrollbar styling live under the token
block in `globals.css`. They may use tokens but must not introduce raw colours.
