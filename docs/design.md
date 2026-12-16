# Design — Personal Dashboard

The design system for this app. Read it before changing any page; extend or
amend it here when the system needs to grow, instead of styling one page on its
own.

## Direction

**"A quiet notebook."** A single-person tool that is opened many times a day,
often on a phone, sometimes late at night. It should feel calm, readable and
forgiving, not like an instrument panel.

- Warm paper surfaces in light, warm charcoal in dark. Same hue family (≈ 70–85)
  in both, so switching themes feels like the same place with the lights off.
- One accent, fountain-pen ink blue, used for the primary action, the selected
  nav item and links. Nowhere else.
- Plain language. Pages say what they are for in one sentence; numbers come
  with a sentence that explains them ("10 transactions, 44% less than the month
  before").
- Comfort over density: 16px body, 40px controls (44px on touch), generous
  spacing between groups.

Replaces the 2026 "instrument panel" system (dark-only indigo-black, JetBrains
Mono everywhere, uppercase eyebrow labels). Do not bring those back.

## Theme

Light and dark, following the device by default. The theme menu in the header
offers Light / Dark / Match device.

- `src/app.html` runs a tiny inline script that sets `html.dark` before first
  paint (no flash). Key: `localStorage['pd-theme']`.
- `src/lib/theme.svelte.ts` keeps it in sync afterwards (menu choice, OS change)
  and rewrites `<meta name="theme-color">` so the browser / PWA title bar
  matches the paper colour.
- `src/lib/components/ThemeToggle.svelte` is the menu.

## Tokens

Source of truth: `src/lib/tokens.css` (light on `:root`, dark on `.dark`).
`src/app.css` maps them onto shadcn-svelte's variables once, and exposes the
extra ones as Tailwind utilities. In markup use the utilities, never raw values.

| Token                         | Use                                         | Utility                       |
| ----------------------------- | ------------------------------------------- | ----------------------------- |
| `--pd-paper`                  | app background                              | `bg-background`               |
| `--pd-paper-2`                | cards, panels                               | `bg-card`                     |
| `--pd-paper-3`                | muted fills, hover on cards                 | `bg-muted`                    |
| `--pd-paper-4`                | dialogs, popovers, menus                    | `bg-popover`                  |
| `--pd-well`                   | inputs, code blocks                         | `bg-well`                     |
| `--pd-chrome`                 | sidebar, bottom bar                         | `bg-sidebar`                  |
| `--pd-hover`                  | hover on chrome (7% ink tint)               | `bg-(--pd-hover)`             |
| `--pd-rule` / `--pd-rule-2`   | borders, dividers                           | `border-border`               |
| `--pd-rule-strong`            | control boundaries, ≥ 3:1 (WCAG 1.4.11)     | `border-input`                |
| `--pd-ink`                    | primary text                                | `text-foreground`             |
| `--pd-ink-2`                  | secondary text                              | `text-ink-2`                  |
| `--pd-muted`                  | meta text, still ≥ 4.5:1                    | `text-muted-foreground`       |
| `--pd-accent`                 | primary action, links                       | `bg-primary` / `text-primary` |
| `--pd-accent-soft` (+ `ink`)  | selected nav item, active chip / toggle     | `bg-accent-soft`              |
| `--pd-success/warning/danger` | state text (paid, due soon, overdue)        | `text-success` …              |
| `--pd-*-soft`                 | state fills behind that text                | `bg-danger-soft` …            |
| `--pd-cat-*`                  | catalog type dots (bookmark, note, snippet) | `text-cat-note` …             |

Note: shadcn's `--accent` means "hover surface", not brand colour. The brand
blue is `--primary`.

### Contrast (checked)

Every text pair passes WCAG AA in both themes. Measured values: body ink
≈ 15:1, muted text ≥ 5.6:1 on every surface, accent on paper 6.5:1 (light) /
8.5:1 (dark), white on accent 6.8:1, status text on its soft fill ≥ 4.9:1,
control borders ≥ 3.3:1. Re-check any new pair before shipping it.

## Typography

- **Atkinson Hyperlegible Next** (`@fontsource-variable/atkinson-hyperlegible-next`)
  for all UI text. Chosen for legibility: it was designed by the Braille
  Institute so similar letters (I l 1, 0 O) stay distinct, which matters for a
  tool full of amounts, dates and codes. The slashed zero is intended.
- **Atkinson Hyperlegible Mono** for code, snippets, `kbd`, hashes.
- Body 16px / 1.55. Page title `page-title` (24px, semibold). Section headings
  are sentence case and semibold — no uppercase, no letter-spacing tricks.
- Helpers in `app.css`: `page-title`, `section-label` (in-page heading),
  `field-label` (label above an output or stat).
- Numbers that line up (amounts, counts) use `tabular-nums`.

## Shape and depth

- Radius: 12px cards/dialogs (`rounded-lg`), 8px controls (`rounded-md`), 6px
  tags (`rounded-sm`), full round only for chips, the task check circle and the
  bottom-bar pill.
- Borders carry structure. Shadows only where something floats above the page:
  dialogs, popovers, menus. Cards are flat.
- No glass, no glow, no gradients except the chart area fill.

## Layout

- **Shell** (`src/routes/+layout.svelte`): collapsible sidebar on desktop
  (`app-sidebar.svelte`, wrapped in `<nav aria-label="Main">`), sticky header
  with search (Ctrl K) and the theme menu, content in a `max-w-7xl` column.
- **Mobile / PWA**: no hamburger. `BottomNav.svelte` (`<nav aria-label="Quick
links">`, so it does not clash with the sidebar's "Main") shows Home, Spending,
  Bills, Tasks and More (opens the full sidebar as a sheet). It closes itself
  after every navigation. Page bottoms are padded so nothing hides behind it,
  and toasts sit above it.
- **Every app page starts with `PageHeader`** (`h1`, one-sentence description,
  optional actions on the right). Detail/edit pages use a back link above the
  `h1` and a single `max-w-2xl` column with the form in a card.
- Lists are grouped by what the user decides next, not by table columns:
  spending by day (Today, Yesterday, …) with day totals; bills by Overdue / Due
  soon / Later; tasks by Past due / Coming up / Later / Someday / Completed.
- Adding: inline where it is the main job (Quick capture on Home, New task on
  Tasks, one-line card add on Kanban); a dialog where the form is long (spend,
  bill). A failed save reopens the dialog with the error inside it.
- Use container queries (`@3xl/main:` …) for grids, so pages respond to the
  content width, not the window.

## Components

shadcn-svelte (Bits UI) in `src/lib/components/ui/`, restyled in place:

- Button: `default` (accent), `outline`, `secondary`, `ghost`, `destructive`
  (soft red; solid red only on the confirm button of a destructive dialog),
  `link`. Sizes default 40px / sm 36px, +4px on touch screens.
- Inputs, selects, textarea: 40px (44px on touch), 16px text so iOS does not
  zoom, `bg-well` fill, `border-input`.
- Badge: `default`, `secondary`, `outline`, `destructive`, `success`,
  `warning`. Badges show state or tags, never decoration.
- Toggle / toggle group: the pressed item gets `bg-accent-soft`.
- Destructive actions go through `ConfirmAction` (AlertDialog).

Icons: Lucide, 16–20px, inherit text colour. Category dots mark the catalog
type; status colour marks real state. No emoji in UI chrome.

## Motion

Minimal and purposeful. Durations: `--pd-dur-short` 140ms (hover, press,
toggles), `--pd-dur-med` 200ms (dialogs, page change). Nothing over 300ms.

- Page change: a 140ms fade-out / 200ms fade-up of the content area only, via
  the View Transitions API (`onNavigate` in the layout; sidebar, header and
  bottom bar keep their own transition names so they stay still).
- Dialogs and menus: fade + a 0.97 → 1 scale.
- Lists: `AnimatedGroup` gives a short stagger when a list first renders.
- Numbers: `AnimatedNumber` tweens totals when they change.
- No scroll-reveal: content is present, not revealed. No endless loops.
- `prefers-reduced-motion`: the view transition is skipped, the motion wrappers
  jump to their end state, and the global CSS rule zeroes durations.

## Accessibility rules

- One `<main>` (in the layout), one `h1` per page (`PageHeader` or the detail
  header), every page sets a `<title>`.
- Visible labels on form fields. Placeholders are hints, not labels.
- Focus: 2px `--pd-focus` outline with offset, shown instantly. The rule in
  `app.css` is deliberately unlayered so a component's `outline-none` cannot
  hide it. A control that draws its own indicator opts out with
  `data-focus="custom"` and must draw one (catalog card title, command palette
  input, regex input). Date/month inputs use `:focus-within`, because Chrome
  focuses their inner segments.
- Charts are `aria-hidden`; `ChartData.svelte` gives each one a screen-reader
  summary (total, highest point) and a "Show values" table, so no value is
  hover-only.
- Touch targets ≥ 44px on coarse pointers (`tap-target`, `pointer-coarse:`;
  every button, input and select size grows to 44px). Never shrink a control
  with a fixed `h-8` on a page.
- Orientation is never locked (WCAG 1.3.4): no `orientation` in the manifest.
- Toasts follow the resolved theme (`theme.dark`).
- Icon-only buttons have an `aria-label` that names the item ("Pin "Buy
  milk" to the top").
- Catalog cards: the title is the button and stretches over the card, so the
  card opens on click while its inner links stay separate controls.
- Empty states say why the list is empty and what to do next.
- Checked with axe-core (WCAG 2.2 AA + best practice) on every main route in
  both themes at 390px and 1366px, with dialogs and menus open, plus a
  keyboard pass (focus visible on every tab stop) and reflow at 320px.

## PWA

- Manifest (`vite.config.ts`, mirrored in `static/manifest.webmanifest`):
  `theme_color` / `background_color` = light paper `#f9f7f3`; the page's
  `theme-color` meta switches to `#171412` in dark.
- Icons: `static/icons/` — SVG master plus 192 / 512 PNG, a maskable 512 PNG
  and a 180px `apple-touch-icon`. See `static/icons/README.md` to regenerate.
- iOS: `apple-mobile-web-app-*` meta tags in `src/app.html`.
