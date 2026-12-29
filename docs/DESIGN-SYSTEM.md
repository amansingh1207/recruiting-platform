# Design system

This document is the visual and interaction contract for the frontend. It covers the six
required flows: sign in, open jobs, candidate search, applications by stage, move stage, and
application detail with notes. If a page disagrees with this document, the page is wrong.

The reference mockup is the visual reference: a light canvas, a mulberry accent with marigold highlights, one dark
navigation rail, tinted stage headers and dense tables. This document turns that mockup into
tokens and component rules. Where the mockup shows something the product cannot honestly support,
section 15 says what changes.

## 1. Purpose and scope

### In scope

- One light theme for the recruiter app.
- A fixed application shell: 248px dark rail, 60px top bar, scrolling content area.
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
may not. Component states are listed in the order hover, focus, active, disabled. "Mockup" means
the visual reference used to design the app; it is not in this repository. "App" means the
shipped UI.

## 2. Principles

1. **The data is the interface.** Chrome recedes: one action colour, one dark surface, thin borders.
   If a decoration does not help a recruiter decide, it is removed.
2. **One dark colour.** Aubergine (`--rail`) carries the brand: the navigation rail, the sign-in
   aside and the open-jobs header. Data is always on white, never on aubergine.
3. **Colour carries meaning.** Stage colours belong to stages. A colour that means "interview"
   never appears as decoration, and status is never communicated by colour alone.
4. **Dense, not cramped.** 60px rows, 14px data and a 12px floor. Density comes from tight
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
  There is no `--mulberry-500`. If a component needs a colour that has no token, the component is
  probably inventing a pattern; raise it in review instead of adding a hex value.
- CSS Modules consume `var(--token)` only. The only permitted literal colours are inside SVG
  icon artwork. The interface has no decorative gradients.
- Changing a token value is a system change: it needs a review and a line in the changelog.
- The complete copy-paste block is Appendix A. Sections 4 to 9 explain when to use each group.

The active nav background is the `--rail-active` token (§4.3), and the white count pill on a
tinted stage header is `--stage-pill-bg` (Appendix A). Both are defined values, not derived ones.

## 4. Colour

### 4.1 Surfaces and text

| Token | Value | Use |
| --- | --- | --- |
| `--canvas` | `#F7F3F5` | Page background behind cards |
| `--surface` | `#FFFFFF` | Cards, tables, panels, top bar, fields |
| `--surface-subtle` | `#FBF8F9` | Table header, row hover, secondary button hover |
| `--surface-2` | `#F2ECEF` | Icon-button hover, board column, empty-state icon, closed badge |
| `--surface-3` | `#E8DFE3` | Pressed neutral, skeleton base |
| `--text` | `#25131F` | Titles, primary cells, body |
| `--text-secondary` | `#574553` | Table data, control labels, note bodies |
| `--text-muted` | `#705E6B` | Metadata, captions, placeholders, table headers |
| `--text-faint` | `#9D8C97` | Decorative icons, separators and disabled glyphs only |

`--text-faint` is 3.17:1 on white. It is never used for text a person must read: no labels, no
values, no placeholders, no timestamps. It draws separators, chevrons and the magnifier glyph,
which carry no meaning on their own. Input placeholders use `--text-muted` (6.00:1).

### 4.2 Brand

| Token | Value | Use |
| --- | --- | --- |
| `--primary` | `#7B2A5A` | Primary button, checked controls |
| `--primary-hover` | `#621F47` | Primary button hover and active |
| `--primary-soft` | `#F8E8F0` | Avatar background, active menu item, selected chip |
| `--primary-soft-text` | `#6B2450` | Mulberry text on white or on the tint, links |
| `--accent` | `#F8B64C` | Marigold: the workspace mark, the Hired step, "Create account" on aubergine |
| `--accent-soft` | `#FFDCA3` | Marigold button hover, link hover on aubergine |
| `--on-accent` | `#2F1629` | Text on `--accent` |
| `--on-primary` | `#FFFFFF` | Text and icons on `--primary` |
| `--ring` | `rgba(123, 42, 90, 0.26)` | Focus ring, 3px |
| `--ring-soft` | `rgba(123, 42, 90, 0.12)` | Composer focus halo |

Rules:

- At most one primary action per view. Sign in has "Sign in"; the detail page has "Add note".
  Jobs has none: the job title is the row link into the board, and on
  the pipeline it is "Top applicants", because deciding whom to call first is
  the point of the board; Move stays a per-card secondary control. A view with no primary action is normal.
- Mulberry and marigold are never status colours. Success and danger have their own pairs; the six stages have
  theirs (§4.5).
- Links inside body copy use `--primary-soft-text` and are always underlined. Links in tables use
  the same colour without an underline at rest and underline on hover, because the row context
  already signals interactivity.

### 4.3 Rail

| Token | Value | Use |
| --- | --- | --- |
| `--rail` | `#2F1629` | Rail background |
| `--rail-hover` | `#3E2138` | Nav item hover, icon-button hover |
| `--rail-border` | `#4B2C44` | Rail section dividers |
| `--rail-text` | `#FCF5F8` | Workspace name, active nav label, user name |
| `--rail-secondary` | `#D6C3CF` | Inactive nav labels |
| `--rail-muted` | `#B39AA9` | Plan label, role, support text (6.40:1 on rail) |
| `--rail-active` | `rgba(248, 182, 76, 0.16)` | Active nav item background |
| `--rail-active-text` | `#FFDCA3` | Active nav label and count |
| `--rail-focus` | `#F8B64C` | Focus ring inside the rail (9.30:1 on `--rail`) |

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

A warning pair and an info pair existed in the mockup. No shipped screen needs either: "needs
attention" and "offer pending" are stage states, and stages have their own colours (§4.5). They
are not defined, so nobody can reach for them by accident.

Open jobs and errors use their pair directly: open is `--success-bg` with `--success` text, an
error is `--danger-bg` with `--danger` text, each with a 5px dot of the same colour and a text
label. A status is never communicated by colour alone; the label is required. Closed jobs are
neutral, not a third status: `--surface-2` fill with `--text-secondary` text.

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
| `--text` on `--surface` | 17.62:1 | AAA |
| `--text` on `--canvas` | 16.02:1 | AAA |
| `--text-secondary` on `--surface` | 8.82:1 | AAA |
| `--text-secondary` on `--surface-2` | 7.57:1 | AAA |
| `--text-muted` on `--surface` | 6.00:1 | AA |
| `--text-muted` on `--canvas` | 5.45:1 | AA |
| `--text-muted` on `--surface-subtle` | 5.68:1 | AA |
| `--text-muted` on `--surface-2` | 5.15:1 | AA |
| `--text-faint` on `--surface` | 3.17:1 | Decorative only |
| White on `--primary` | 9.05:1 | AAA |
| `--primary-soft-text` on `--primary-soft` | 8.93:1 | AAA |
| `--primary-soft-text` on `--surface` | 10.54:1 | AAA |
| Success pair | 4.84:1 | AA |
| Danger pair | 6.05:1 | AA |
| Applied | 5.27:1 | AA |
| Screening | 4.75:1 | AA |
| Interview | 5.20:1 | AA |
| Offer | 4.84:1 | AA |
| Hired | 5.21:1 | AA |
| Rejected | 5.72:1 | AA |
| `--rail-text` on `--rail` | 15.43:1 | AAA |
| `--rail-secondary` on `--rail` | 9.91:1 | AAA |
| `--rail-muted` on `--rail` | 6.40:1 | AA |
| `--rail-active-text` on active nav | 8.91:1 | AAA |
| White on `--danger` | 6.57:1 | AA |

Two rules follow from the table:

- Board columns use `--text-secondary` for labels
  and counts.
- `--text-faint` never appears as text. It draws separators, chevrons and the magnifier glyph,
  which carry no meaning on their own.

### 4.7 Colour rules

- **Do** use white for every surface that holds data.
- **Do** use `--canvas` for the page and `--surface` for the card, so the card edge is visible
  even before the border.
- **Do** keep stage colours reserved, even in charts or illustrations.
- **Do not** introduce decorative gradients. The loading skeleton shimmer is the only one.
- **Do not** use pure black (`#000`) or pure grey text. The text token is a near-black plum, so it
  belongs with the rail.
- **Do not** use a semantic colour for decoration. A red dot that is not an error is a bug.

## 5. Typography

### 5.1 Family

Two families. Inter sets all interface text and data. Bricolage Grotesque
(`--font-display`, from `--font-bricolage`) sets the brand, page titles, panel titles and job
titles on cards. Both are loaded with `next/font/google` as variable fonts, with a
system fallback:

```css
--font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
  "Helvetica Neue", Arial, sans-serif;
```

Never use the display face for body copy, controls or table data. There is no monospace. Weights 400, 450, 500, 550, 600, 650 and 700 are available from the variable font;
weights below 450 look thin on light backgrounds at small sizes.

### 5.2 Scale

| Role | Size / line | Weight | Tracking | Use |
| --- | --- | --- | --- | --- |
| Display | 40–68 / 1.02 | 700 | -0.035em | Sign-in and open-jobs headlines, display face |
| Title | 32 / 1.15 | 650 | -0.025em | Page `h1`, one per page, display face |
| Section | 18 / 1.3 | 650 | 0 | Panel headers, display face |
| Body | 15 / 1.5 | 450 | 0 | App default, fields, page meta |
| Data | 14 / 1.4 | 450 | 0 | Table cells, controls, nav labels |
| Small | 13 / 1.45 | 450 | 0 | Breadcrumbs, metadata, helper text, column headers |
| Micro | 12 / 1.2 | 600 | 0 | Badges, nav section label, menu label |

12px is the floor. If content does
not fit at the floor, shorten the content or drop a column, do not shrink the type.

### 5.3 Weight rules

| Weight | Token name in code | Use |
| --- | --- | --- |
| 450 | book | Body, table data, captions |
| 500 | regular | Compact metadata |
| 550 | medium | Table primary cells, buttons, tabs |
| 600 | semibold | Badges, board card names |
| 650 | bold | Titles, panel headers, table headers, avatar initials |

### 5.4 Numerals and dates

- Counts, headcounts, dates and pagination use `font-variant-numeric: tabular-nums`.
- Dates render as `10 Nov 2026` (day, short month, year). Never `11/10/2026`.
- Recency under seven days renders relatively: `2h ago`, `3d ago`. Over seven days, use the
  absolute date. The absolute value goes in the `title` attribute of the relative label.
- IDs are not shown in the UI. If a support view needs one, truncate to the first 8 characters.

### 5.5 Type rules

- Sentence case for every label, button, heading and menu item. Nothing is set in
  uppercase except avatar initials.
- Prose is capped at 72 characters per line. Table cells and metadata truncate with an ellipsis
  and expose the full value in `title`.
- Actions are verbs: "Open board" (a row link), "Move stage", "Add note", "Try again".
- No exclamation marks. No "Oops", "Uh oh" or "Whoops". No italics for emphasis.
- Links are underlined at rest inside prose and underline on hover everywhere else.

## 6. Shape

| Token | Value | Use |
| --- | --- | --- |
| `--radius-sm` | 8px | Popover item, pager button, stage header, icon tile |
| `--radius-md` | 10px | Button, field, board card, job mark, toast, composer |
| `--radius-lg` | 16px | Panel, table card, board column, popover |
| `--radius-xl` | 20px | Candidate account card only |
| `--radius-pill` | 999px | Badge, avatar, dot |

Rules:

- Nested surfaces step down one size: a 16px panel or board column holds 10px cards. Do not do arithmetic on padding; use the next step.
- The mockup mixed 7px and 9px radii. They were retired; there are no one-off radii.
- Pills are reserved for status and people. A rectangular button never becomes a pill.
- Avatars and dots are circles at every size.

## 7. Spacing and layout

### 7.1 Spacing

Spacing sits on a 2px grid. The preferred steps are 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64.
Values 2, 6, 10 and 14 are allowed for component internals: icon-to-label gaps, badge padding,
board card padding, table cell padding. A spacing value such as 13px, 17px or 22px is a bug.

Sizes are not spacing. A 3px separator dot, a 5px status dot, a 16px icon and a 1.5px stroke are
dimensions, not gaps, and take whatever value looks right. The grid rule governs space between
elements.

### 7.2 Layout metrics

| Metric | Value | Token |
| --- | --- | --- |
| Navigation rail | 248px wide, full height, fixed | `--rail-w` |
| Collapsed rail (below 1120px) | 72px, icons only | `--rail-w-collapsed` |
| Top bar | 60px high, sticky within the content column | `--topbar-h` |
| Page padding | 32px top, 32px sides, 48px bottom (16px sides below 768px) | `--page-pad-y`, `--page-pad-x`, `--page-pad-bottom` |
| Page header to content | 28px | — |
| Section gap | 16px | — |
| Panel padding | 20px | `--panel-pad` |
| Board card padding | 14px | — |
| Detail column | Fluid main + 340px aside, 20px gap | `--aside-w` |
| Board | Six equal columns, 12px gap; they share the content width at 1120px and up, keep a 220px minimum from 768 to 1119px, and stack below 768px | `--board-gap` |
| Table row | 60px | `--row-h` |
| Table header row | 44px | `--row-head-h` |
| Table cell padding | 0 20px | — |
| Field height | 44px | `--control-h` |
| Button height | 40px (34px small) | `--btn-h`, `--btn-h-sm` |
| Icon button | 32 × 32px | — |
| Avatar sizes | 28px card, 32px table and shell, 52px detail | — |
| Icon sizes | 16px standard, 14px in buttons, 12px in dense metadata | — |

A dash in the Token column means the value is written inline in the CSS Module, because it is used
in one component only. Everything else reads its token, so a layout change is one line.

### 7.3 Density rules

- Table rows are 60px. An interactive table row never drops below 40px.
- Cards in a board column stack with an 8px gap.
- Table cells use 20px horizontal padding; panels use 20px; cards use 14px.
- A toolbar sits 16px above the content it filters.
- Empty space is allowed. A table with eight rows does not stretch to fill the viewport.

### 7.4 Breakpoints

| Range | Behaviour |
| --- | --- |
| 1440px and up | Full shell; all six board columns fit |
| 1120–1439px | Full rail; the six board columns share the content width and may go below 220px, so no stage is cut off |
| 768–1119px | Rail collapses to 72px icon rail with tooltips; board columns keep a 220px minimum and the board scrolls horizontally |
| Below 768px | Rail becomes an off-canvas drawer; tables scroll inside their card; board columns stack, one full-width stage under another; page actions wrap below the `h1`; page padding drops to 16px |

The app targets 1280, 768 and 375 widths for QA. The pipeline board is the only screen that
scrolls horizontally by design, and only from 768 to 1119px.

### 7.5 Layers

Five layers, no improvisation. A new stacking context takes one of these values.

| Token | Value | Use |
| --- | --- | --- |
| `--z-sticky` | 10 | Top bar, table header inside a scrolling card |
| `--z-menu` | 40 | Move menu, popovers |
| `--z-toast` | 60 | Toasts, above menus |
| `--z-drawer` | 80 | Rail drawer below 768px |
| `--z-skip` | 100 | Skip link when focused |

Rules: no `z-index` above 100; no negative values; a menu never renders under the top bar; a
toast never renders under a menu. Positioned elements that do not need a layer do not get one.

## 8. Shadow

| Token | Value | Use |
| --- | --- | --- |
| `--shadow-card` | `0 1px 2px rgba(47, 22, 41, 0.05)` | Panels, tables, board cards |
| `--shadow-card-hover` | `0 8px 20px -10px rgba(47, 22, 41, 0.28)` | Board card hover only |
| `--shadow-pop` | `0 16px 40px -8px rgba(47, 22, 41, 0.28)` | Move menu, toasts |
| `--shadow-modal` | `0 24px 64px -16px rgba(47, 22, 41, 0.22)` | Candidate account card only |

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
| `--border` | `#E8DFE3` | Cards, panels, tables, board columns |
| `--border-strong` | `#D3C5CC` | Inputs, secondary buttons |
| `--border-subtle` | `#F2ECEF` | Row dividers, section rules inside a panel |
| `--border-hover` | `#BBA8B2` | Interactive card and button hover |
| `--border-dashed` | `#CFC0C8` | Empty column, empty drop zone |
| `--avatar-ring` | `rgba(47, 22, 41, 0.08)` | Avatar edge against white |
| `--danger-border` | `#FECDCA` | Error container |

Rules:

- Default borders are 1px solid. There are no 2px card borders.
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
│              │  Top bar 60px: breadcrumb · (page actions) · user            │
│  Rail 248px  ├──────────────────────────────────────────────────────────────┤
│              │                                                              │
│  workspace   │  Page 32px padding                                           │
│  nav         │  eyebrow / h1 / meta                         page actions     │
│  ...         │                                                              │
│              │  content: table, board, detail grid                          │
│  user        │                                                              │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

### 10.1 Rail

- 248px wide, `--rail` background, 1px `--rail-border` right edge.
- Workspace header: 72px high, 16px padding, a 36px marigold mark with the workspace initial, the
  workspace label at 17/650 in the display face and a "Recruiting workspace" caption at 12px `--rail-muted`. No
  chevron and no switcher: signing in selects one company.
- Section label: "Workspace", 12px at `--rail-muted`, above the first item.
- Nav items are exactly **Jobs** and **Candidates**. There is no Interviews, Applications,
  Settings or Help item until those pages exist. No count pills: the API has no totals.
- Nav item: 42px high, 10px radius, 12px horizontal padding and icon-to-label gap, 14px label.
  Hover uses `--rail-hover`; active uses `--rail-active` with `--rail-active-text`.
- Footer: 68px, 32px avatar with the generic person icon, the signed-in email at 13/600
  (truncated) and the role at 12px, sign-out icon button on the right. The API has no display
  name; do not invent one.

### 10.2 Top bar

- 60px, `--canvas`, 1px `--border` bottom, 32px horizontal padding.
- Left: breadcrumb, 13px, muted separators, final crumb at 14/550 in `--text`.
- Right: page-level actions only. Identity and sign out live in the rail footer; there is no
  avatar, search, bell or help button in the top bar.
- The top bar never repeats the page title. The page owns its `h1`.

### 10.3 Page header

- Eyebrow (optional): 12px with a 5px status dot.
- `h1`: 32/650 in the display face, 6px below the eyebrow.
- Meta line: 15px `--text-secondary`, items separated by a 3px dot.
- Actions: right-aligned, 8px gap, one primary at most.
- 28px below the header comes the tabs row or the toolbar.

### 10.4 Sign in

- Recruiter and candidate sign-in share one full-viewport split: `AuthAside` on the left and the
  form on `--surface` on the right, 1.1fr to 1fr. The form is at most 460px wide.
- The aside is `--rail` with the brand, one display headline, one sentence, and the hiring steps:
  Applied, Screening, Interview, Offer and Hired as five rising blocks. They use brand tints, not
  stage colours, and only Hired is marigold. The labels are the real stages and the blocks carry
  no numbers, because they are not a chart.
- Below 768px the aside becomes a short band above the form with the brand and unlabelled steps.
- The steps rise once on load. With reduced motion they are simply there.
- No fake testimonials (section 15), invented customer quotes, logos or compliance badges.
- The recruiter page links to open jobs, so a candidate who lands there has a way on.

### 10.5 Scrolling

- The rail is fixed; the content column scrolls independently.
- The top bar stays visible at the top of the content column.
- Tables scroll horizontally only below 768px, inside the card, with the card border clipping the
  scroll.
- The board scrolls horizontally from 768 to 1119px; below 768px its columns stack. Vertical page
  scroll stays with the page.
- The content column is flat `--canvas`, with no glow.

## 11. Components

### 11.1 Inventory

| Component(s) | Lives in | Used by |
| --- | --- | --- |
| Button, IconButton, Field, Textarea, SearchInput, Badge, Avatar, Panel, Table, Tabs, Pager, Skeleton, Spinner, EmptyState, Alert, ErrorState, Toast | `app/_components/` (#63) | Shared primitives |
| AppShell, Rail, TopBar, PageHeader | `app/_components/` (#63) | Every signed-in page |
| SignInCard | `app/login/` (#64) | Sign in |
| JobsTable | `app/jobs/` (#60) | Jobs |
| CandidatesTable | `app/candidates/` (#65) | Candidates |
| Board, BoardColumn, ApplicationCard | `app/jobs/[id]/applications/` (#61) | Pipeline |
| MoveMenu | same route (#66) | Pipeline |
| DetailHeader, FactsPanel, NotesPanel, NoteComposer | `app/applications/[id]/` (#62, #67) | Detail |

Page components compose primitives. They do not re-implement a button, a badge or a field.

### 11.2 Buttons

| Property | Medium | Small |
| --- | --- | --- |
| Height | 40px | 34px |
| Padding | 0 12px | 0 10px |
| Radius | 8px | 8px |
| Font | 14/600 | 13/600 |
| Gap | 6px | 6px |
| Icon | 14px | 12px |

| Variant | Background | Text | Border | Hover |
| --- | --- | --- | --- | --- |
| Primary | `--primary` | `--on-primary` | transparent | `--primary-hover` |
| Secondary | `--surface` | `--text-secondary` | `--border-strong` | `--surface-subtle` |
| Ghost | transparent | `--text-secondary` | transparent | `--surface-2` |
| Danger | `--danger` | `--on-danger` | transparent | `--danger-hover` |

States: focus adds the 3px ring and a primary border; disabled is 45% opacity with
`cursor: not-allowed` and no hover; loading keeps the label and shows a 14px spinner before it,
setting `aria-busy="true"`. Loading also disables the button.

Rules: at most one primary per view; destructive actions use the danger variant and a
confirmation; buttons never sit inside table rows (use a row link and a toolbar action instead).

### 11.3 Inputs

**Field**

- Label above the control: 14/600 `--text-secondary`, 8px gap.
- Control: 44px high, 10px radius, `--border-strong`, white, 0 14px padding, 15px text.
- Placeholder: `--text-muted`. Placeholders are examples, never labels.
- Helper text: 13 `--text-muted`, 4px below.
- Focus: border `--primary` plus `0 0 0 3px var(--ring)`.
- Error: border `--danger-strong` plus `0 0 0 3px var(--danger-ring)`, message 13
  `--danger` with a 12px icon, `aria-invalid="true"` and `aria-describedby`.
- Disabled: `--surface-2` fill, `--text-muted`, no hover.

**Search field**

- 44px high, magnifier icon 14px `--text-faint`, 8px gap, placeholder `--text-muted`.
- Width 240px by default, 380px on the candidates page.
- A clear button (20px glyph in a 28px target, `aria-label="Clear search"`) appears only when the
  field has a value.
- Search submits on Enter and debounces typing by 250ms; it never searches on every keystroke
  synchronously.

**Textarea**

- Minimum 88px high, 12px 14px padding, 10px radius, 15/1.5.
- Resizes vertically only.
- Used by the note composer, which sits in a bordered container with a footer.

### 11.4 Navigation

**Rail item** — see 10.1. Active state is set by the route, not by click alone.

**Tabs**

- Tabs are a segmented control: a `--surface-3` track with 4px padding. Each tab is 34px high,
  0 16px padding, 14/600 `--text-secondary`.
- Active: `--text` on a `--surface` tile with `--shadow-card`.
- Hover: text darkens to `--text`, no underline.
- Tabs filter a list: they are buttons with `aria-pressed`, not ARIA tabs. No counts in the tab
  labels; the API returns no totals, so a tab count would be a lie.

**Breadcrumb** — 12px, separators `--text-faint`, links hover to `--text`, final crumb is
`--text` at 14/550. One line, truncating the middle crumb first.

### 11.5 Badges and avatars

**Badge**

- 26px high, 0 10px padding, pill, 12/600, 6px dot, 6px gap.
- Variants: six stages, open (`--success` pair), closed (`--surface-2` background with
  `--text-secondary` text). There is no separate semantic badge; those are all the states the API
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
- Sizes 28, 32, 52. A 1px `--avatar-ring` keeps the avatar separated from white.
- If a candidate or user has no name, render a generic person icon, never a blank circle.

### 11.6 Tables

- Wrapper: white, 1px `--border`, 10px radius, `--shadow-card`, `overflow: hidden`.
- Header: 44px, `--surface-subtle`, 13/600 `--text-muted`, 0 20px padding,
  1px `--border` bottom.
- Row: 48px, 13px `--text-secondary`, 0 14px padding, 1px `--border-subtle` bottom, last row none.
- Row hover: `--surface-subtle`, 120ms.
- Primary cell: 15/600 `--text` with an optional 13px `--text-muted` second line.
- Numeric cells: tabular numerals, left-aligned, `--text` at 14/500.
- Clickable rows: the primary cell contains a real link. The row's click handler is a
  convenience for pointer users; keyboard users tab to the link. `cursor: pointer` only when the
  whole row navigates.
- No zebra stripes, no vertical borders, no row checkboxes, no sort icons until sorting exists.
- Empty table body renders the empty state inside the wrapper, not a blank card.
- Footer: 56px, 1px `--border-subtle` top, 13px `--text-muted`, pager on the right.

**Pager**

- Buttons 34 × 34px, 8px radius, 1px `--border`, 13/550.
- Previous and next with a range label: "Showing 51–100". Numbered pages are added only when the
  API returns a total; until then the UI never guesses a page count.
- Disabled at the bounds, 40% opacity, `aria-disabled`, no hover.

### 11.7 Pipeline board

- Grid of six equal columns, 10px gap, aligned to the top. At 1120px and up the columns share the
  content width with no minimum, so all six stages are always on screen; from 768 to 1119px each
  keeps a 220px minimum and the board scrolls horizontally; below 768px the columns stack.
- Column: `--surface-2`, 1px `--border`, 10px radius, 8px padding, minimum height 420px (none when
  stacked below 768px, so an empty stage does not push the next one off screen).
- Column header: 38px tinted bar, 10px radius, 7px stage dot, 14/650 stage colour, count pill
  on the right. No add-candidate button: the flow does not create applications.
- Card: white, 1px `--border`, 8px radius, 10px padding, `--shadow-card`.
  - Top row: 28px avatar, name 15/600 that wraps to two lines, then truncates, email 13
    `--text-muted`, truncated. On a card narrower than 150px the avatar is hidden so the name keeps
    the width.
  - Footer: 13px metadata ("Updated 2h ago") and a 34px Move button on the right when it fits;
    on narrow columns it wraps below the time.
  - No drag handle. Dragging is not implemented, so the grip is not drawn.
  - Hover: `--border-hover` and `--shadow-card-hover`. The whole card opens the detail page; Move
    stops propagation.
- Column lists show the first six cards and a "Show N more" button, where N is the number of
  cards left in that column. It expands the column in place; it loads nothing, because every card
  is already in memory.
- Empty column: 1px dashed `--border-dashed`, 6px radius, centred icon and two lines, filling the
  column's minimum height. Every stage must survive being empty; a column with zero cards is a
  normal state, not an error.
- The board loads one job's applications with `limit`/`offset`, 200 per request, and keeps
  requesting until the job is exhausted. Column counts are the true number of loaded rows per
  stage, and a card is never hidden behind a cap.

### 11.8 Move menu

- 200px wide, white, 1px `--border-strong`, 10px radius, `--shadow-pop`, 6px padding.
- Label: "Move to stage", 12/650 `--text-muted`.
- Item: 36px high, 8px radius, 14/500 `--text-secondary`, 7px stage dot, 8px gap.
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
- Header: 56px, 14px 20px padding, 18/650 display title, optional 13px muted meta on the right.
- Body: 16px padding. Sections inside a panel are separated by 1px `--border-subtle`, not by
  extra cards.
- Detail grid: fluid main column and a 316px aside, 16px gap, aligned to the top.
- Facts: two-column grid, 20px gaps. Label 12/650 `--text-muted`, value
  14/550 `--text`.
- FactsPanel, in order: job title, current stage, applied date, last updated. The candidate name,
  email and 52px avatar are the page header, not a fact row.
- The detail page uses the same 24px page padding and a 56px header row with the 52px avatar.

### 11.10 Notes

- Newest first. Each note is the body 14/1.55 `--text-secondary` with the relative time 13
  `--text-muted` on the line above. No author name, avatar or role chip: the response carries
  `author_id` and nothing joins it to an email, so the UI does not guess who wrote it.
- Notes are separated by 1px `--border-subtle`; the first note has no top border.
- Empty notes: one sentence and the composer. No illustration.
- Composer: 1px `--border-strong`, 8px radius; focus-within adds `0 0 0 3px var(--ring-soft)`.
  Textarea 88px minimum. Footer holds the hint (⌘↵ on macOS, Ctrl+Enter elsewhere) and a small
  primary "Add note".
- "Add note" is disabled when the text is empty or a save is in flight. On success the textarea
  clears, the new note appears at the top with "just now", and a toast confirms.
- On failure the text is kept, the button re-enables and an inline error appears under the
  composer. Losing a drafted note is never acceptable.

### 11.11 States

**Loading**

- Skeleton rows match the final row height exactly (48px) so the table does not jump.
- Base `--surface-3`, shimmer to `--surface-subtle`, 1.4s linear loop.
- Six skeleton rows for a table, three cards per board column, one panel block for detail.
- Skeletons appear immediately and remain for at least 300ms to avoid a flash.

**Empty**

- Icon in a 40px `--surface-2` circle, 20px glyph, title 14/600, one sentence at 13 `--text-muted`,
  optional one secondary action.
- The copy says why it is empty and what to do: "No closed jobs yet. Switch to Open to see active
  jobs."
- Empty is not an error. It never uses danger colours and never says "failed".

**Error**

- Inline container: `--danger-bg`, 1px `--danger-border`, 10px radius, 14px padding, 20px icon.
- Title 14/600 in `--danger`, body 13/1.5 in `--danger`, one secondary "Try again" button.
- Local to the data that failed; the rest of the page stays usable. Never a full-page takeover.
- Network and server errors use this pattern. A 401 is different: it clears the token and
  redirects to sign in with a return path.

**Validation**

- Field-level, specific and next to the field: "Enter a valid email, e.g. name@company.com".
- The summary at the top of a form is not used; one or two inline messages are enough.
- Error text is never the only signal: the field border and `aria-invalid` change too.

**Toast**

- Dark `--rail` background, `--rail-text`, 8px radius, `--shadow-pop`, 10px 12px padding,
  12px text, 16px success circle or danger icon.
- Bottom right, 24px from the edges, stacked up to three, auto-dismiss after 4s, hover pauses.
- `role="status"` for success, `role="alert"` for failures. Toast text repeats the action:
  "Moved to Interview", "Couldn't move. Check your connection and try again."

### 11.12 Icons

- One inline SVG icon set, each glyph a 16 × 16 viewBox, 1.5px stroke, round caps and joins,
  `currentColor`.
- Sizes: 16px standard, 14px in buttons and fields, 12px in dense metadata, 20px in alert and
  empty-state containers.
- Icons are decorative by default (`aria-hidden="true"`); icon-only buttons carry an
  `aria-label`.
- No icon library dependency. New icons are added to the set with the same stroke rules.
- No filled icons except the status dot, which is a circle, not an icon.

The complete set, fourteen glyphs, no more:

| Name | Used by |
| --- | --- |
| `briefcase` | Jobs rail item, jobs empty state |
| `users` | Candidates rail item |
| `search` | Search field |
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

If a screen needs a fifteenth icon, add it here in the same PR. An icon that is not in this table
does not exist.

### 11.13 Screen composition

The build order. Each row is one route, the components it owns, the primitives it reuses, and the
states that must exist before the issue closes.

| Screen | Owns | Reuses | States |
| --- | --- | --- | --- |
| `/login` | SignInCard | Button, Field, Alert | default, invalid credentials, submitting, network error |
| `/jobs` | JobsTable | PageHeader, Tabs, Badge, Pager, Skeleton, EmptyState, Alert | loading, empty, error |
| `/candidates` | CandidatesTable | PageHeader, SearchInput, Avatar, Pager, Skeleton, EmptyState, Alert | loading, no results, empty, error |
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
  `--rail-focus` because mulberry on `--rail` is too dim.
- **Keyboard.** Every action reachable by Tab in visual order. The move menu is operable with
  Enter, Space, arrows and Escape. A skip link jumps to the main region.
- **Landmarks and headings.** Signed-in pages have one `header`, one `nav` and one `main`;
  sign-in has one `main`. One `h1` per page; panel titles are `h2`; no heading levels skipped.
- **Tables.** Real `<table>`, `<th scope="col">`, a caption or `aria-label`, and a real link in
  the primary cell.
- **Forms.** Every input has a `<label for>`. Errors use `aria-invalid` and `aria-describedby`.
  Required fields are marked in text, not colour.
- **Status messages.** Toasts are live regions. Errors are announced once, not on every render.
- **Colour.** Status always has a text label; stage always has a name; charts are not the only
  source of a number.
- **Targets.** 24 × 24px minimum (WCAG 2.2 AA), 34px for dense controls, 40px by default.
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

On the sign-in form, a `401` from `POST /auth/login` means wrong credentials, not an expired
session: show "Email or password is incorrect." The `UNAUTHENTICATED` row applies to calls made
from signed-in pages.

**Workspace label.** The JWT carries `company_id`, not a company name and no endpoint exposes
one. Until one does, derive the workspace label from the signed-in email domain:
`admin@northwind.test` → "Northwind". Do not hardcode "Northwind Talent" into the shell; an Acme
user must not see it.

## 15. Data contracts and honest UI

The reference mockup was drawn before the API was checked. This section is the reconciliation:
what the API returns, what the UI may show, and what must change.

### 15.1 What each screen can show

| Screen | Available | Shown | Not available, not shown |
| --- | --- | --- | --- |
| Jobs | `id, title, description, status, headcount, created_at` | Job title (+ description if non-empty), status, headcount, created date, row link to the board | Application counts, hiring manager, location, salary |
| Candidates | `id, name, email, resume_uri, created_at`; `GET /api/candidates/search?q=` searches name, email and resume text, at most 50 with no paging | Initials, name, email, added date; search results replace the paged list | Current stage, application count, tags, photos, candidate profile |
| Board | `applications` (paged); `?job_id=` and candidate name require #70 | Six columns, true counts, cards with name/email/updated age | Photos, tags, interview chips, drag and drop |
| Detail | Application + candidate + job + notes (#69) | Facts, notes, composer | Resume text, note authors, stage history, interviews, tags |
| Notes | `id, body, created_at, author_id` | Body, relative time | Author name, avatar, role chip |

Seed reality the design must survive: jobs are titled `Job 1`…`Job 60`, all seeded jobs are open,
candidate names are `Candidate 1`…`Candidate 4999` except `Priya Raman`, descriptions and
`resume_uri` are empty, and the board's stage counts are random rather than the mockup's
52/31/17/0/3/79. The design must look intentional with plain data.

### 15.2 API status

These are not part of #58. Item 1 is required and tracked as #70; item 2 has landed; item 3 needs
no work.

1. **Required — applications by job, with candidate identity (#70, blocks #61 and #66).**
   `GET /api/applications` filters by `stage` only, returns `candidate_id` rather than a name,
   and holds at most 200 rows per request. A seeded job has about 200 applications, so the board
   must page with `limit`/`offset` until a short page arrives. Add `?job_id=` plus
   `candidate_name` and `candidate_email` on each row. Read-only change in `listApplications`,
   scoped by `company_id`; another company's job returns an empty list. Tracked as #70; it lands
   before #61.
2. **Landed — application detail (#69).** `GET /api/applications/{id}` returns
   `candidate { id, name, email }`, `job { id, title }` and `notes[]` with `author_id`, `body`
   and `created_at`. There is no `resume_text` and no author join, and no open issue asks for
   either. The detail page therefore shows no resume panel and no note author: notes are body
   plus relative time. This is the whole of flow 6; nothing else is needed.
3. **Not needed — totals.** No list endpoint returns a total, so the UI cannot say "2,500
   candidates" or "Page 3 of 50". That is intended: pagination is previous/next with
   "Showing 51–100". No issue to open.

### 15.3 What changes from the mockup

| Mockup | Ship | Why |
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
| "View 48 more" | "Show N more", where N is the cards left in that column | The number must be true |
| 2,500 candidates, 6,000 applications, 182 in a job | Live numbers only | Counts must be true |
| Resume preview | Removed | The detail response has no resume text |
| Note author name, avatar and role chip | Removed | Notes carry `author_id` with no join |

## 16. Implementation notes

### 16.1 Files

```text
services/core/app/
  layout.tsx              root layout, fonts, metadata
  globals.css             tokens, reset, base type, focus, scrollbars
  page.tsx                redirect to /jobs
  _components/            primitives and shell (#63)
  _lib/                   cx and format helpers (#63)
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
  `401` clears the token and redirects to `/login?next=…`. The sign-in request is exempt: it
  renders the API message instead of redirecting.
- Pages that need data are client components; `proxy.ts` protects `/api/*`, not pages.
- The shell renders a quiet splash while it checks the token, so a protected page never flashes
  its content first.
- Pagination uses `limit` and `offset` (default 50, maximum 200). The board requests 200 at a
  time and keeps requesting until the job is exhausted; tables request 50 per page; the detail
  page loads one application. Candidate search returns at most 50 matches and shows no pager.

### 16.3 Typography setup

```tsx
import { Bricolage_Grotesque, Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
```

Both variables go on `<html>`, and `body { font-family: var(--font-sans); }`.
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

If the mockup shows one of these, it is decoration. Remove it rather than shipping a control that
does nothing.

## 18. Changing this document

Open a PR that changes this file only, with the reason and the screens affected. The lead
approves. A token change updates Appendix A and the contrast table in the same PR; a component
change updates the inventory and the affected page owners are tagged. The changelog is the only
history; do not rewrite old entries.

| Version | Date | Change | Owner |
| --- | --- | --- | --- |
| 0.1 | 14 Nov 2026 | First draft, derived from the reference mockup | Himanshu |
| 1.0 | 18 Nov 2026 | Removed spec with no consumer (tag, warning and info pairs, 4px radius, button shadow and inset highlight); added the layer scale, the fifteen-icon set and the per-screen build order; trimmed the contrast table to pairs the UI actually uses | Himanshu |
| 1.1 | 18 Nov 2026 | Aligned the doc with the merged detail API (#69) and the board paging plan (#70): dropped the resume and note-author spec, removed the 200-row cap, made Add note the detail primary, fixed the 22px and 5px grid contradictions, renamed the mockup, made the active nav background the `--rail-active` token rather than a derived value, and removed the last resume-only icon | Himanshu |
| 1.2 | 18 Nov 2026 | Review follow-up: dropped the resume indicator from the candidates table and marked totals as not needed, since previous/next paging is the intended design | Himanshu |
| 1.3 | 19 Nov 2026 | Board layout (#78): six columns need 1,370px at the 220px minimum, more than a 1600px screen has after the rail, so the last stage was cut off on most laptops. At 1120px and up the columns now share the content width with no minimum; the 220px minimum and horizontal scroll apply only from 768 to 1119px; columns stack below 768px with no minimum height (§7.2, §7.4, §10.5, §11.7); card names wrap to two lines, then truncate, the avatar hides on cards narrower than 150px, and the Move button wraps below the time on narrow cards | Abhishek |
| 2.0 | 29 Dec 2026 | Visual refresh: aubergine, mulberry and marigold replace indigo; Bricolage Grotesque for titles; larger type, rows and controls with a 12px floor; full-screen sign-in with the hiring steps; colour header on open jobs; segmented filter; "Top applicants" is the primary action on the board | Aman |

## Appendix A: tokens

Paste this block into `services/core/app/globals.css` above the reset. It is the canonical
machine-readable form of sections 4 to 9; when a value here and a table disagree, this block is
right and the table is fixed.

```css
:root {
  color-scheme: light;

  /* Surfaces and text */
  --canvas: #f7f3f5;
  --surface: #ffffff;
  --surface-subtle: #fbf8f9;
  --surface-2: #f2ecef;
  --surface-3: #e8dfe3;
  --text: #25131f;
  --text-secondary: #574553;
  --text-muted: #705e6b;
  --text-faint: #9d8c97;

  /* Brand */
  --primary: #7b2a5a;
  --primary-hover: #621f47;
  --primary-soft: #f8e8f0;
  --primary-soft-text: #6b2450;
  --on-primary: #ffffff;
  --accent: #f8b64c;
  --accent-soft: #ffdca3;
  --on-accent: #2f1629;
  --ring: rgba(123, 42, 90, 0.26);
  --ring-soft: rgba(123, 42, 90, 0.12);

  /* Rail */
  --rail: #2f1629;
  --rail-hover: #3e2138;
  --rail-border: #4b2c44;
  --rail-text: #fcf5f8;
  --rail-secondary: #d6c3cf;
  --rail-muted: #b39aa9;
  --rail-active: rgba(248, 182, 76, 0.16);
  --rail-active-text: #ffdca3;
  --rail-focus: #f8b64c;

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
  --border: #e8dfe3;
  --border-strong: #d3c5cc;
  --border-subtle: #f2ecef;
  --border-hover: #bba8b2;
  --border-dashed: #cfc0c8;
  --avatar-ring: rgba(47, 22, 41, 0.08);

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-pill: 999px;

  /* Shadow */
  --shadow-card: 0 1px 2px rgba(47, 22, 41, 0.05);
  --shadow-card-hover: 0 8px 20px -10px rgba(47, 22, 41, 0.28);
  --shadow-pop: 0 16px 40px -8px rgba(47, 22, 41, 0.28);
  --shadow-modal: 0 24px 64px -16px rgba(47, 22, 41, 0.22);

  /* Layout */
  --rail-w: 248px;
  --rail-w-collapsed: 72px;
  --topbar-h: 60px;
  --page-pad-x: 32px;
  --page-pad-y: 32px;
  --page-pad-bottom: 48px;
  --row-h: 60px;
  --row-head-h: 44px;
  --control-h: 44px;
  --btn-h: 40px;
  --btn-h-sm: 34px;
  --aside-w: 340px;
  --board-gap: 12px;
  --panel-pad: 20px;

  /* Layers */
  --z-sticky: 10;
  --z-menu: 40;
  --z-toast: 60;
  --z-drawer: 80;
  --z-skip: 100;

  /* Type */
  --font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  --font-display: var(--font-bricolage), var(--font-sans);
  --tracking-display: -0.025em;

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
