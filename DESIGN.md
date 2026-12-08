---
name: HairConsultant Admin
description: The Android app's Navy & Brass barbershop language carried into the salon's back room for catalogue, users, feedback and usage.
colors:
  brand-navy: "#0f1b2d"
  brand-gold: "#d4af5a"
  brand-cream: "#f3f1ea"
  navy-action: "#0f1b2d"
  on-navy: "#f3f1ea"
  brass: "#94701f"
  brass-light: "#e8c887"
  focus-navy: "rgb(31 51 84 / 0.5)"
  warn: "#b26a00"
  warn-soft: "#fbf2de"
  warn-line: "#e9cf98"
  warn-ink: "#5c3b00"
  success: "#2f8a4e"
  status-on: "#2f8a4e"
  status-off: "#c9302c"
  destructive: "#b3261e"
  paper-ground: "#f2f0ea"
  card-white: "#ffffff"
  ink: "#111a28"
  ink-muted: "#545e6e"
  secondary-fill: "#e4e7ee"
  muted-fill: "#ecebe6"
  hairline: "#d9dbe0"
  field-stroke: "#c9cdd4"
  sidebar-muted: "#a7b0c0"
  well: "#e8e6df"
  well-lamp: "#f7f6f2"
  series: "#1f3354"
  chart-grid: "#e6e4de"
  face-oval: "#2f6fc0"
  face-round: "#9a7650"
  face-square: "#1f8796"
  face-heart: "#c23d5c"
  face-diamond: "#3f8f4e"
  dark-ground: "#0a101b"
  dark-card: "#121b2b"
  dark-raised: "#1b2638"
  dark-ink: "#e9ecf2"
  dark-ink-muted: "#a3acbb"
  dark-hairline: "#2a3549"
  dark-field-stroke: "#3a4c6e"
  dark-action: "#e8c887"
  dark-destructive: "#f2b8b5"
  dark-warn: "#f0b54d"
  dark-warn-soft: "#2a2010"
  dark-warn-line: "#5a4520"
  dark-warn-ink: "#f3d39a"
  dark-success: "#6cc07b"
  dark-status-on: "#6cc07b"
  dark-status-off: "#ff6b5e"
  dark-sidebar-muted: "#b4bdcc"
  dark-well: "#1b2638"
  dark-well-lamp: "#4a525e"
  dark-series: "#8ea4cc"
  dark-chart-grid: "#1c2738"
  dark-face-oval: "#5b9be6"
  dark-face-round: "#bc9a74"
  dark-face-square: "#4fb8c6"
  dark-face-heart: "#eb7690"
  dark-face-diamond: "#6cc07b"
typography:
  page-title:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
    textTransform: "uppercase"
  section-head:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "0.02em"
    textTransform: "uppercase"
  card-title:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.02em"
    textTransform: "uppercase"
  figure:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "2.375rem"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "\"tnum\" 1"
  wordmark:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 700
    letterSpacing: "0.04em"
    textTransform: "uppercase"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.08em"
    textTransform: "uppercase"
  mono:
    fontFamily: "ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
rounded:
  sm: "4.8px"
  md: "6px"
  lg: "8px"
  xl: "10px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  header: "28px"
  xl: "32px"
  sidebar: "248px"
  rail: "384px"
  pole-stripe: "6px"
components:
  button-primary:
    backgroundColor: "{colors.navy-action}"
    textColor: "{colors.on-navy}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "32px"
  button-outline:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "32px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    size: "32px"
  input:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    borderColor: "{colors.field-stroke}"
    rounded: "{rounded.lg}"
    padding: "4px 10px"
    height: "32px"
  card:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "16px"
  stat-tile:
    backgroundColor: "{colors.card-white}"
    borderColor: "{colors.hairline}"
    typography: "{typography.figure}"
    rounded: "{rounded.lg}"
    padding: "16px 18px"
  nav-item:
    textColor: "{colors.brand-cream}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  nav-item-active:
    backgroundColor: "{colors.brass-light}"
    textColor: "{colors.brand-navy}"
  badge:
    backgroundColor: "{colors.secondary-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  badge-attention:
    backgroundColor: "{colors.warn-soft}"
    textColor: "{colors.warn-ink}"
    borderColor: "{colors.warn-line}"
    rounded: "{rounded.full}"
    height: "20px"
  switch-on:
    backgroundColor: "{colors.navy-action}"
    rounded: "{rounded.full}"
    width: "32px"
    height: "18.4px"
  today-chip:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink-muted}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.full}"
    padding: "0 12px 0 10px"
    height: "32px"
  brand-mark:
    backgroundColor: "{colors.brand-navy}"
    textColor: "{colors.brand-gold}"
    borderColor: "{colors.brand-gold}"
    rounded: "{rounded.full}"
    size: "40px"
  thumb-well:
    backgroundColor: "{colors.well}"
    rounded: "{rounded.lg}"
---

# Design System: HairConsultant Admin

## Overview

**Creative North Star: "The Shop's Back Room"**

The admin is the back room of the same barbershop the Android app opens onto. It uses the app's own world: a navy shell, brass for anything that means "today" or "chosen", Barlow for reading and Barlow Condensed capitals for signage, the barber-pole stripe under the brand, and haircut thumbnails sitting in a lamp-lit well. Staff who know the app should feel they walked through a door, not into a different product.

Structure is quiet so the signage can speak. A warm paper ground holds white cards with one hairline border and almost no shadow. The navy sidebar stays navy in both themes, so the brand frame never changes; only the room inside it goes dark. Hierarchy comes from the condensed capitals (page titles, card titles, section heads, big figures) set against plain sentence-case Barlow for everything people read.

This replaces the earlier "Settings, for a Salon" Apple language (system indigo, translucent sidebar, borderless groups, SF Pro with Inter). None of those devices carry over.

**Key Characteristics:**
- Navy sidebar and phone top bar in both themes, with the gold, cream and navy barber-pole stripe under the brand.
- Paper ground, white cards with a hairline border, 8px corners.
- Navy primary actions in light mode, brass-light actions in dark mode.
- Brass marks "today", filled stars and the active nav row. Amber marks states that need a look.
- Barlow Condensed uppercase for titles and figures, Barlow sentence case for everything else.
- Haircut pictures always sit in the lit well, never on bare white.

## Colors

The Android app's Navy & Brass palette. Values are hex or alpha `rgb()`, the source format in `web/src/app/globals.css`, each with its dark counterpart.

### Primary
- **Brand Navy** (brand-navy): the shell. Sidebar, phone top bar, mobile menu sheet, the login brand panel, the user passport header, the brand-mark disc. Navy in both themes.
- **Navy Action** (navy-action; dark-action brass-light in dark): primary buttons, the "on" switch, caret and `accent-color`. In dark mode the action colour flips to brass-light with navy text, as the app does.
- **Focus Navy** (focus-navy; brass-light at 55% in dark): focus rings, drawn as a 3px ring.

### Secondary
- **Brass** (brass; brass-light in dark): the one highlight. Today's bar in the daily chart, today's point on a line, the date dot in the Overview chip, filled stars, the "Forgot password?" link, text selection.
- **Brass Light** (brass-light): the active sidebar row (filled, navy text and icon) and the pole stripe's edges.
- **Brand Gold / Brand Cream** (brand-gold, brand-cream): the pole stripe's bands, the brand-mark ring and scissors, the ring around the login showcase thumbnails, and cream text on navy.

### Tertiary
- **Warn** (warn, warn-soft, warn-line, warn-ink): amber for states that need a look. The attention badge (Hidden style, Disabled user) and the storage status banner.
- **Destructive** (destructive; dark-destructive): delete actions, as a tint with red text, never a solid fill.
- **Success** (success; dark-success): confirmations only.
- **Status lights** (status-on green, status-off red; brighter in dark): the dot in an account's status badge, Active or Disabled. Never used without the word beside it.
- **Face-shape hues** (face-oval blue, face-round brown, face-square teal, face-heart rose, face-diamond green, each with a brighter dark value): fixed per shape on tags, the split bar, category bars and the Overview "Face shape found" step. None of them is navy or brass.

### Neutral
- **Paper Ground** (paper-ground; dark-ground): page background.
- **Card White** (card-white; dark-card): cards, stat tiles, inputs, the today chip. Popovers and dialogs use white in light and dark-raised in dark.
- **Ink / Ink Muted** (ink, ink-muted; dark-ink, dark-ink-muted): primary text; descriptions, table heads, tile labels and hints, axis ticks.
- **Secondary Fill / Muted Fill** (secondary-fill, muted-fill): neutral badges, segmented-control track, ghost hover, skeleton placeholders.
- **Hairline / Field Stroke / Chart Grid** (hairline, field-stroke, chart-grid; dark values): card and tile borders, rules between rows, input strokes, chart gridlines.
- **Sidebar Muted** (sidebar-muted; dark-sidebar-muted): resting nav icons, captions and sublines on navy.
- **Well / Well Lamp** (well, well-lamp; dark-well, dark-well-lamp): the radial "lamp over the chair" behind every haircut thumbnail.
- **Series** (series; dark-series): the single chart series.

### Named Rules
**The Navy Frame Rule.** The shell (sidebar, phone top bar, menu sheet, login brand panel) is brand navy in both themes. Dark mode darkens the room, not the frame.

**The One Highlight Rule.** Brass means "today", "chosen" or a star. It never decorates a card and never stands in for a face shape. Amber, not brass, means "needs attention".

**The Fixed Hue Rule.** Each face shape has one hue, used identically in tags, the split bar, charts and filters, brightened for dark mode.

## Typography

**Display Font:** Barlow Condensed 600 and 700 (bundled with `next/font/local` from the app's own TTFs).
**Body Font:** Barlow 400 to 700, the same files the app ships.
**Mono Font:** ui-monospace, Cascadia Mono, Consolas, for style ids and literal strings.

**Character:** shop signage over plain reading text. Condensed capitals carry titles and figures; Barlow in sentence case carries every sentence, label, button and table cell. Copy is written in sentence case in source; the capitals come from CSS.

### Hierarchy
- **Page Title** (Condensed 700, 36px rising to 44px from 768px, line-height 1, 0.02em, uppercase): one per page in PageHeader, with a 15px muted description.
- **Section Head** (Condensed 700, 24px, 0.02em, uppercase): section breaks inside a page (Analytics "Scan results", Feedback "Reviews").
- **Card Title** (Condensed 700, 22px, 0.02em, uppercase; 18px in the small card size): every card header, over a 14px muted description.
- **Figure** (Condensed 600, 38px, tabular): values in stat tiles and the passport stamps. The "From face to rating" steps and face-shape percentages use the same face, a size down.
- **Wordmark** (Condensed 700, 21px, 0.04em, uppercase): "HairConsultant" next to the brand mark.
- **Body** (Barlow 400, 14px): table cells, nav labels (15px/500), buttons (600), feedback text, descriptions.
- **Label** (Barlow 600, 12px, 0.08em, uppercase): stat-tile labels, passport stamp labels, the user detail "Profile" kicker.

### Named Rules
**The Signage Rule.** Condensed capitals are for titles, section heads, figures and the wordmark only. Body text, buttons, badges, table heads and form labels stay in sentence-case Barlow.

## Layout

Two-column shell. From 1024px: a 248px sticky, full-height navy sidebar (brand mark and wordmark, the pole stripe, six 40px nav rows 4px apart, the account row at the foot) beside a fluid canvas with 32px side padding (40px from 1280px) and 32px top padding. Below 1024px the sidebar becomes a 60px sticky navy top bar with the pole stripe under it; the menu button drops a navy sheet with the same rows and account row. Content runs at 16px side margins and 24px top on phones. The storage status banner, when shown, sits at the top of the canvas above the page header.

PageHeader opens every page: title and description left, actions right, bottom-aligned, 28px above the content.
- **Overview:** six stat tiles (2 columns on phone, 3 from 768px, 6 from 1280px); the "From face to rating" card with four numbered steps (1, 2 then 4 columns); then a `1fr | 384px` grid with charts left and the latest feedback rail right, which drops below under 1280px.
- **Catalogue:** filters, then a Lookbook/Table switch (remembered per browser). Lookbook is a grid of style cards at least 220px wide; Table is the dense list.
- **User detail:** a 340px passport column beside the consultations, feedback and saved looks.
- **Login:** two halves from 1024px: the navy brand panel left, the sign-in card right. Stacked on phones.

Spacing rhythm: 4 / 8 / 16 / 24 / 32px, with 28px under the page header. 24px between cards, 16px inside them (12px in the small size), 12px between stat tiles.

## Elevation & Depth

Flat and outlined. Every card and stat tile has a 1px hairline border and the faint `--card-shadow` (`0 1px 2px rgb(15 27 45 / 0.04)`; none in dark). Depth in dark mode is tonal: dark-card on dark-ground, dark-raised for popovers and dialogs. The navy shell is separated by colour alone.

### Shadow Vocabulary
- **Card** (`--card-shadow`): cards, stat tiles, the login form card.
- **Floating menu**: select popups and chart tooltips take shadcn's `shadow-md`; dropdown menus `shadow-lg`.
- **Mobile sheet** (`0 16px 32px -16px rgb(0 0 0 / 0.35)`): the navy menu sheet.
- **Switch knob** (`shadow-sm`).

## Shapes

One 8px base radius. Cards, stat tiles, inputs, selects, the segmented-control track and thumbnail wells are 8px; buttons and nav rows are 6px. Badges, the today chip, switches and the face-shape split bar are capsules. The brand mark is a circle with a 2px gold ring; the login showcase thumbnails are gold-ringed circles. Chart bars round their outer end by 4px. The pole stripe is 6px of 135-degree gold, cream and navy bands between brass-light edges (10px on the login panel's foot).

## Components

### Buttons
- **Shape:** 6px radius, 32px tall (36px large, 28px small), 14px/600 label, 16px icons.
- **Primary:** navy fill with cream text (brass-light with navy text in dark). One per view at most (New style, Sign in, Save).
- **Hover / Focus:** primary fades to 85%; outline and ghost take the muted fill. Focus is a 3px ring. Press scales to 0.97 over 150ms ease-out, off under reduced motion.
- **Outline:** card fill, 1px hairline border, ink text. The standard secondary action (Recalculate stats, Export CSV, Load more).
- **Ghost:** no fill; icon actions (table edit, chart/table switch). On navy, icon buttons are cream with a 10% white wash.
- **Destructive:** red tint with red text, never solid.

### Chips & Badges
- **Today chip:** capsule, 32px, white with a hairline; a 6px brass dot, the date in ink at 500, the PHT time in ink-muted. Overview only.
- **Badges:** 20px capsules, 12px/600, sentence case. Neutral fill for states and try-on type; attention (warn-soft, warn-line border, warn-ink) for Hidden and Disabled.
- **Face-shape tag:** a hue square plus the shape name, no container.
- **Status badge** (`StatusBadge`): an account's state with a light. Active is a neutral badge with a green light; Disabled is the attention badge with a red light. Users list and the passport.

### Cards
- 8px radius, card white, 1px hairline, the faint card shadow, 16px padding (12px small). Header is a condensed uppercase title over a muted description, with an optional top-right action.

### Stat Tile (signature)
Each figure is its own small card: a 12px uppercase tracked label, a 38px condensed tabular figure, a 13px muted hint naming the window. While data loads, the tile shows skeleton bars, never a 0 that isn't true.

### Haircut Thumbnail (signature)
`HaircutThumb` draws every style picture inside the `thumb-well` radial lamp, at 88% of the well by default. It tries the uploaded thumbnail first, then the copy bundled with the dashboard (`/thumbs/*.webp`, the app's own drawables), then a "No thumbnail" placeholder. Used in the lookbook, the catalogue table, the editor preview, the Overview top pick and the login showcase.

### Catalogue Lookbook
A card per style: the thumbnail well at 4:3 with the AR badge top-right and a Hidden badge, the name and meta line, face-shape tags, and a footer with the visibility switch, "Order N" and an edit link. Skeleton cards while loading.

### From Face to Rating (Overview)
One card with four numbered steps: Scanned (total and the face-scan/photo split bar), Face shape found (top shape, its share, a hue bar, the next two), Style chosen (top pick's thumbnail and count), Rated (average, stars, share rated 4 or 5).

### Style Passport (User detail)
The profile card opens with a navy header like the app's Profile screen: an initials tile, the name in condensed capitals, "Customer since", the latest scan's face shape in large condensed capitals with its length, texture and colour, then three stamps (Consultations, Cuts tried, Top cut) and the pole stripe. The plain profile fields follow below.

### Storage Status Banner
An amber `role="status"` banner at the top of every page when Firebase Storage answers 402 (billing). It says what is paused and who can fix it. It shows nothing on any other answer.

### Inputs / Fields
- **Style:** 32px (40px on login), 8px radius, 1px field stroke, white fill (30% field tint in dark), 14px text, muted placeholder.
- **Focus:** stroke turns to the ring colour with a 3px ring.
- **Switch:** 32 by 18px capsule, navy when on (brass-light in dark), field stroke when off.
- **Segmented control:** 32px muted track, 8px radius, 3px inset; the selected segment lifts to the ground colour. The catalogue view switch uses `aria-pressed` buttons in the same look.

### Navigation
- **Style:** rows 40px tall, 6px radius, inset 12px, 4px apart. 18px icon at 1.8 stroke in sidebar-muted, 15px cream label at 500.
- **Hover:** a 8% white wash.
- **Active:** filled brass-light with navy label at 600 and a navy icon.
- **Account row:** at the foot, an 8px-radius 6% white wash holding the email, an "Admin" caption, the theme toggle and sign out.

### Charts
One navy series (light blue-grey in dark) on a faint grid with 12px muted ticks; bar tops rounded 4px. Today's bar, or today's point on a line, is brass. Category bars use the fixed face-shape hues. Every chart card carries a ghost chart/table switch so the numbers read as text, and shows a skeleton while loading.

### Login
The navy brand panel carries the brand mark, the "The shop's back room" title in condensed capitals, one paragraph, four app styles in gold-ringed light wells (light in both themes so dark hair stays visible), a line naming who it is for, and the pole stripe along the foot. The sign-in card sits on the paper ground.

## Do's and Don'ts

### Do:
- **Do** keep the sidebar, top bar, menu sheet and login panel brand navy in both themes, with the pole stripe under the brand.
- **Do** set cards white with a hairline border and 8px corners on the paper ground.
- **Do** use the tokens in `globals.css`; add a token before adding a colour.
- **Do** reserve brass for today, stars and the active row; use amber for attention.
- **Do** put every haircut picture in `HaircutThumb` so it gets the well and the fallback chain.
- **Do** show skeletons while data loads, never a placeholder 0.
- **Do** give every chart a table view and a description that names its window.

### Don't:
- **Don't** set body text, buttons, badges or table heads in condensed capitals.
- **Don't** add a second accent family or use brass for decoration or a face shape.
- **Don't** turn the shell light in light mode or translucent.
- **Don't** put haircut pictures on bare white or crop them square without the well.
- **Don't** fill destructive buttons solid red; use the tint.
- **Don't** put icons in coloured circles on stat tiles.
