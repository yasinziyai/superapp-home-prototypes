# Super App Home Redesign — prototypes

**For viewing or sharing, use the files in `dist/`.** Each is ONE self-contained
`.html` (fonts, icons, illustrations and the panel banners are all inlined),
so it keeps working wherever you move, copy or send it. Rebuild after editing
the sources with: `python3 tools/bundle.py`.

The other folders (`full/`, `prototypes/`, `assets/`, `vendor/`) are the
editable sources; their HTML files only work in place, next to those folders.

## Round 3 — giving it a soul (`round3/`)

Same structure as the app today (user header, بامادر/باشگاه switch, apps,
banner slider, services · club: Hami card, balance, quick actions, points and
stars, shop wallets, missions, discounts); only the visual language changes.
Open `round3/index.html` for all of them side by side (member / guest, home /
club), or the single-file builds `dist/F-stage.html`, `dist/H-wallet.html`,
`dist/I-hybrid.html`, `dist/J-balance.html`.

What made the current screens read as AI-made: purple gradient hero with
decorative rings and dot grid, glass on everything, one card recipe (white,
radius 22, purple shadow) for every surface so nothing leads, glossy 3D
illustrations that don't match each other or the navy/cyan Hami card, and
the 👋 greeting.

| | Idea | Home | Club |
|---|---|---|---|
| F — Stage | dark and quiet, after the reference app | switch in the top bar, balance/points strip, app tiles, row list with round icons | vertical Hami card on a stage, sheet slides over it and the card recedes (scale + opacity) |
| H — Wallet | the Hami card's own palette (navy, cyan, logo lime) | navy band with the card's petal pattern, mini card strip with balance | wallet stack: shop wallets peek out behind the Hami card |
| I — Wallet × Stage | H's palette and navy band, F's structure, light mode | H home (navy band with petal pattern, card strip, apps, slider) with F's switch in the top bar and F's service rows | F's club layout (vertical card on a stage, sheet over it) in light colours |
| J — Balance first | I after the voice feedback: balance matters more than the card | bell where the avatar was, avatar + greeting together (no date), balance + charge in a band shared by both tabs, no card art, no section titles, tighter spacing | card shrunk to one row (thumbnail, masked number, copy); tap opens the full flippable card |

Shared code: `round3/src/kit.js` (mock member, glyphs, flippable Hami card in
landscape or vertical, slider, tabs). Card art and shop logos are copied from
the app (`vendor/images/hamicard`, `vendor/images/shops`).
Query params: `?guest`, `?tab=club`, `?static` (no autoplay).
Screenshots: `screens/round3/`.

## Round 2 — full clickable prototypes (`full/`)

- `full/d-aurora-dock.html` — **D**: A's theme/structure, C-style user header
  (name + avatar + points/balance), C's deck slider, A's service cards, glass app dock.
- `full/e-aurora-bento.html` — **E**: same as D but the apps use B's bento tiles.

Both are fully clickable and share `full/src/app.js` (state is kept in
localStorage; the legend on the left of the page resets it to member / guest /
new user). Covered screens:

home tab · club tab (Hami card, balance, quick actions, BNPL credit, shop
wallets, points/stars, missions, discounts) · guest club · bottom-sheet menu ·
login (phone → OTP) · register (info → card delivery) · profile · edit profile
(+25 stars) · profile phase 2 · change card PIN (+ forgot) · charge (presets,
amount in words, mock gateway) · transactions · stars (+ transfer) · points ·
lucky wheel (spins, stars deducted, 1/day) · invite (copy/share) · discounts ·
BNPL (debts/payments/shops, pay) · notifications · contact · about · terms ·
feedback · all services · WebView mock for web apps.

Useful query params: `?guest`, `?newuser`, `?fresh`, `?tab=club`,
`?screen=<name>`, `?overlay=menu`. Demo OTP: any 5 digits. Demo card PIN: 1234.

Screenshots: `screens/full/`.

## Round 1

Open `index.html` in a browser (all three side by side). Each prototype is a
standalone HTML file in `prototypes/` and renders from a snapshot of
`https://cdn.avani.website/v1/section/v2` (`prototypes/src/data.js`), using the
same `SectionType` contract as `types/superApp/SectionTypes.ts`.

Query params on any prototype:

- `?img=live` — use only the images currently served by the panel
- `?demo=more` — 8 apps, an extra badge and a `HeroBanner`, to stress the layout

| | Idea | IconGrid | Carousel | ServiceGrid |
|---|---|---|---|---|
| A — Aurora | purple gradient header, glass app dock overlapping it | 4-col dock, `همه` tile after 7 | peek carousel, scale on active | white cards, illustration + native label |
| B — Bento | light editorial | first app = big bento tile, next 2 beside it, rest in a scroll strip | counter + segmented progress | list rows |
| C — Midnight | dark premium, floating bottom bar | horizontal glow cards | stacked deck | tall gradient cards, horizontal scroll |

## Backend impact

None required. Optional, nice-to-have:

- Service images without baked-in text (transparent illustration) so the label
  can be native — see `assets/illustrations/service-*.svg`. With the current
  baked images the designs fall back to showing the full image.
- An optional `subtitle` / `color` on `SectionItem` would replace the
  hardcoded subtitle/tint map in `prototypes/src/common.js`.

## Assets

`assets/icons/app/*.svg` (+ `png/@3x`) — 10 app icons, 120×120
`assets/icons/glyph/*.svg` — 17 line glyphs, 24×24, `currentColor`
`assets/illustrations/*.svg` — service illustrations, club badge, hero pattern
`assets/preview.png` — contact sheet
`screens/*.png` — @2x screenshots (default / live-images / more-items)
