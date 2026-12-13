# SafarNama brand and design guide

How SafarNama looks, and where each part is decided in the code.

## The idea

An Indian mountain road. Dark pine for the frame, pale mist for the page, and the yellow-capped
kilometre stone as the one thing people remember. The stone always carries a real number (the
distance from the visitor's chosen city), so it is never just decoration.

## Wordmark

Always use the `Wordmark` component (`client/src/Components/common/Wordmark.jsx`).

| Part | Colour | Font |
|---|---|---|
| Safar | `#ff0000` | Shrikhand |
| Nama | `#ffc107` | Shrikhand |

Flat colour only: no glow, shadow or gradient. It belongs on pine or on a dark photo. Nothing else
on the site uses Shrikhand, pure red or `#ffc107`.

## Colours

Defined once in `client/src/styles/tokens.css`. Stylesheets use the names, never their own hex values.

| Name | Value | Used for |
|---|---|---|
| `--pine` | `#12382e` | Navbar, footer, hero, main buttons |
| `--mist` | `#f1f5f2` | Page background |
| `--paper` | `#ffffff` | Panels and fields |
| `--ink` / `--ink-soft` | `#16231e` / `#4c5c55` | Text / secondary text |
| `--teal` | `#17614f` | Links |
| `--yellow` | `#f7c325` | Stones, the current tab, the main action on dark areas |
| `--rhodo` | `#b92a43` | Likes, errors, deleting |

Text on yellow is always `--ink`. White on yellow is too faint to read.

## Type

Anek Latin for everything, with Anek Devanagari for Hindi. Sizes run from `--t-xs` (13px) to `--t-3xl`.
Nothing is smaller than `--t-xs` apart from the lettering on a stone or a tab label.
Headings and buttons use sentence case.

## Layout

- Two page widths: 1200px (`.sn-wrap`) and 760px for reading and forms (`.sn-wrap.narrow`).
- Spacing uses the `--s-1` to `--s-8` steps.
- Panels have a thin line, not a shadow. Shadows are for menus and dialogs only.
- Buttons and links people tap are at least 40px tall, 44px for main actions.
- Check each page at 390, 820 and 1440 pixels wide.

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

## Words

Plain and specific. A button says what it does ("Save changes", "Publish story"), an error says how to fix
the problem, and an empty page says what to do next. Show real numbers or none at all.
