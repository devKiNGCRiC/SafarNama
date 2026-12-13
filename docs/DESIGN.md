# SafarNama brand and design guide

How SafarNama looks, and where each part is decided in the code.

## The idea

Indian highway truck art, the "Horn OK Please" kind. Flat bright colours, black painted edges, lotus
borders, marigold garlands and a painted lorry on the road. It should feel festive and hand-painted.

The yellow-capped kilometre stone is the second thing people remember. It always carries a real number
(the distance from the visitor's chosen city), so it is never just decoration.

## Wordmark

Always use the `Wordmark` component (`client/src/Components/common/Wordmark.jsx`): "Safar" in
`--brand-red`, "Nama" in `--brand-yellow`, set in Shrikhand with a black outline and a solid black drop.
No glow and no gradient. Nothing else on the site uses Shrikhand or those two colours, apart from the
splash screen.

## Splash screen

`client/src/Components/SplashScreen/` is the original one and stays as it is.

## Colours

Defined once in `client/src/styles/tokens.css`. Stylesheets use the names.

| Name | Value | Used for |
|---|---|---|
| `--saffron` | `#ff9933` | Sunburst rays, large painted areas |
| `--yellow` | `#ffc812` | Current tab, stones, secondary buttons |
| `--red` | `#cf1020` | Main buttons, likes, errors, deleting |
| `--leaf` / `--leaf-bright` | `#0c6b06` / `#138808` | Links and green text / large green areas |
| `--blue` | `#1746c8` | Illustrations, tags |
| `--night` | `#0f1a63` | Footer and dark sections |
| `--page` / `--paper` | `#fffcf5` / `#ffffff` | Page background / cards and fields |
| `--ink` / `--ink-soft` | `#17110d` / `#54453d` | Text and painted edges / secondary text |

Text on yellow, saffron or white is `--ink`. White text only goes on red, green, blue and night.
Saffron, white and green may sit together as colours, but the national flag and the Ashoka Chakra are
never used as decoration.

## Type

- **Yatra One** (`--font-display`): `h1` and `h2` only. It has one weight and includes Devanagari.
- **Anek Latin**, with Anek Devanagari for Hindi: everything else.

Sizes run from `--t-xs` (13px) to `--t-3xl`. Nothing is smaller than `--t-xs` apart from the lettering
on a stone or a tab label. Headings and buttons use sentence case.

## Painted parts

- **Edges**: cards, buttons, chips and photos have a 2 or 3px `--ink` border. Buttons also have a solid
  `--ink` drop under them. Soft grey shadows are for menus and dialogs only.
- **Ornaments**: `client/src/Assets/art/` has the lotus border, marigold toran, rangoli, jaali lattice and the
  hero road scene, all as SVG. `.sn-trim` and `.sn-jaali` in `ui.scss` place the border and the lattice.
- **Inner pages** get sunburst rays and a corner rangoli from `#main` in `base.css`. Give a page its own
  background only when it needs one, or it will hide them.
- **Icons** come from `lucide-react`. Don't use emojis.
- **Motion**: the lorry drives in once. Anything that moves by itself must stop for visitors who have asked
  their device for reduced motion.

## Layout

- Two page widths: 1200px (`.sn-wrap`) and 760px for reading and forms (`.sn-wrap.narrow`).
- Spacing uses the `--s-1` to `--s-8` steps.
- Buttons and links people tap are at least 40px tall, 44px for main actions.
- Check each page at 390, 820, 1440 and 1920 pixels wide.

## Shared pieces

Reuse these before writing new styles:

- `client/src/styles/ui.scss`: buttons, fields, pills, panels, dialogs, empty and error messages (`sn-*` classes)
- `client/src/Components/common/`: `Wordmark`, `Photo` (with a fallback when an image is missing), `TextField`
- `client/src/Components/Place/`: the place card and kilometre stone
- `client/src/Components/Map/IndiaMap.jsx`: the map of India

## Map of India

Only use the boundaries in `client/src/Components/Map/`. They come from Survey of India data published by
[DataMeet](https://github.com/datameet/maps) under CC BY 4.0, and the credit line under each map must stay.
Do not swap in a world map or a tile service: most of them draw India's borders differently.
State colours are in `stateColors.js`, chosen so that no two neighbours share one.

## Words

Plain and specific. A button says what it does ("Save changes", "Publish story"), an error says how to fix
the problem, and an empty page says what to do next. Show real numbers or none at all; a home page section
with nothing to show hides itself.
