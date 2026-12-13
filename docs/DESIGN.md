# SafarNama brand and design guide

How SafarNama looks, and where each part is decided in the code.

## The idea

A travel film set in a palace. Real photos and film of India fill the screen, framed by maroon, gold and
ivory, with arches, painted doors and fort walls. The saffron sections, the big title and the glass cards
come from the first SafarNama.

The yellow-capped kilometre stone always carries a real number (the distance by road from the visitor's
chosen city), so it is never just decoration. Road data comes from OpenStreetMap: wherever it is shown, keep
the "© OpenStreetMap contributors" credit on the page.

## Logo

A palace window open on a sunrise: a snow peak, and a road that climbs to the sun in the shape of an S.

| File (in `client/`) | Used for |
|---|---|
| `src/Assets/logo.svg` | Navbar, footer, splash screen, login, and anywhere larger than 40px |
| `Public/favicon.svg` | Browser tab: no snow, wider road |
| `Public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | Installed app and home screens |
| `Public/og.jpg` | Picture shown when a link is shared |

Don't stretch it, recolour it, or put it in a circle. It already has its own frame.

## Wordmark

Always use the `Wordmark` component (`client/src/Components/common/Wordmark.jsx`): "Safar" in
`--brand-red`, "Nama" in `--brand-yellow`, set in Shrikhand with a black outline and a solid black drop.
No glow and no gradient. Nothing else on the site uses Shrikhand or those two colours, apart from the
splash screen.

## Splash screen

`client/src/Components/SplashScreen/` is the original one and stays as it is. Only the logo
in the middle was changed to the new one.

## Home page: one day on the road

Everything below the hero is one page, not a stack of bands:

- **One sky.** Maroon before dawn, sunrise, ivory at noon, a golden afternoon, sunset, then night down to the
  footer. Sections have no background of their own; a new one takes the light of the part of the day it sits in.
- **One road.** `client/src/Components/Home/Road.jsx` draws a line beside every section marked `data-road` and
  crosses the page between them. It measures the page, so sections can be added, moved or hidden freely.
- **One heading** (`Head` in `HomePage.jsx`): title, one line, at most one button, always on the left.
- **One card**: a photo with its title on it (`.tile`), 20px corners.

## Every other page

- **The opening** is `Scene` (`client/src/Components/Scene/Scene.jsx`): a photo across the screen, with the title on
  it, that melts into the ivory page. `scenes.js` lists which photo belongs to which section.
  - A place, tour, event or story uses its own photos with `size="tall"`. Several photos give a row of small
    windows to switch between them. A photo under 1000px wide is shown sharp in a gold frame, over a soft copy of itself.
  - Personal pages and forms use `size="low"`. Settings and notifications have no photo, only the maroon lattice wall.
- **Lists of places, tours and stories** use the same photo card as the home page: `.tiles` and `.tile` in `place.scss`.
  `.tiles.long` alternates rows of two and three so a long list has some rhythm.
- **Events** read like a wall calendar: the next event large, then one line per event under its month, each with a
  tear-off leaf (`CalendarLeaf`). One event has a ticket with the date, places left and the register button.
  The festival list below (`features/events/data/festivals.js`) is general knowledge; give a season there, never an exact date
  that moves with the moon.
- **Eco-guides** are for reading: a wide photo and short text in the list, then one column of at most 70 characters with the
  contents beside it. In the article, `## ` starts a heading and `- ` a list item.
- **The foot of every page** warms to sunset before the footer (`#main::after` in `base.css`).

## Colours

Defined once in `client/src/styles/tokens.css`. Stylesheets use the names.

| Name | Value | Used for |
|---|---|---|
| `--night` / `--night-deep` | `#4a0a18` / `#2b030b` | Maroon: navbar, footer, dark sections, page titles |
| `--gold` | `#e3b556` | Titles on maroon, arch frames, buttons on dark ground |
| `--edge` | `#dcbf86` | The fine line around cards and chips |
| `--page` / `--paper` | `#fffaf0` / `#ffffff` | Ivory page / cards and fields |
| `--saffron` | `#ff9933` | Sunrise and afternoon light, icon stones |
| `--red` | `#cf1020` | Main buttons (with an orange start), likes, errors, deleting |
| `--yellow` | `#ffc812` | Current tab, milestones, stars |
| `--leaf` / `--leaf-bright` | `#0c6b06` / `#138808` | Links / large green areas |
| `--peacock` / `--blue` | `#0d4f4c` / `#1b3d7a` | Doors and icon stones |
| `--ink` / `--ink-soft` | `#17110d` / `#54453d` | Text / secondary text |

Text on yellow, gold, saffron or ivory is dark. White text only goes on maroon, red, green, peacock, blue
or a darkened photo. The national flag and the Ashoka Chakra are never used as decoration; the three
colours may be used as a thin line.

## Type

- **Rozha One** (`--font-display`): `h1`, `h2`, card titles and big Hindi names. One weight, Latin and Devanagari.
- **Mukta** (`--font`): everything else, in both scripts.

Sizes run from `--t-xs` (13px) to `--t-3xl`. Nothing is smaller than `--t-xs` apart from the lettering
on a stone or a tab label. Headings and buttons use sentence case.

## Royal parts

- `.arch`: a palace window with a gold frame. Put one image or one wrapper inside it.
- `.fort`: a maroon band whose top edge is a fort wall. `.sn-jaali` adds the lattice.
- `.sn-trim`: the red and gold lace above the footer.
- `client/src/Assets/art/`: the door, lace, lattice and jaali, all SVG.
- **Scrollbars** are styled once, in `base.css`: gold on maroon for the page, slim gold inside panels.
- **Icons** come from `lucide-react`. Don't use emojis.

## Photos and film

- `client/src/Assets/india/` holds the site's photos (900px and 1600 to 1920px wide, WebP) and a 2.3 MB looping film.
- `client/Public/photos/` holds photos that places, tours and stories link to as `/photos/name.webp`.
- Every photo in these two folders needs a line in `client/src/config/photoCredits.js`. The list is shown on the About page
  because the licences ask for it. If you replace a photo with your own, remove its line.
- A caption may only name a place if the photo was taken there.
- Text on a photo always has a dark gradient behind it.
- **Motion**: the hero scenes have a pause button, and stay still for visitors who have asked their device for
  reduced motion. The road on the home page only moves with scrolling. Anything new that moves by itself must do the same.

## Layout

- Two page widths: 1200px (`.sn-wrap`) and 760px for reading and forms (`.sn-wrap.narrow`).
- Spacing uses the `--s-1` to `--s-8` steps.
- Buttons and links people tap are at least 40px tall, 44px for main actions.
- Check each page at 390, 820, 1440 and 1920 pixels wide.

## Shared pieces

Reuse these before writing new styles:

- `client/src/styles/ui.scss`: buttons, fields, pills, panels, dialogs, empty and error messages (`sn-*` classes)
- `client/src/Components/common/`: `Wordmark`, `Photo` (with a fallback when an image is missing), `Avatar`, `TextField`
- `client/src/Components/Place/`: the place card and kilometre stone
- `client/src/features/admin/components/AdminLayout.jsx`: the frame of every admin screen (side menu, title, main button)
- `client/src/Components/Scene/`: the photo that opens a page, with the title on it. SafarGram's stories stand on it as palace windows (`.arch`)
- `client/src/Components/Map/IndiaMap.jsx`: the map of India

## Map of India

Only use the boundaries in `client/src/Components/Map/`. They come from Survey of India data published by
[DataMeet](https://github.com/datameet/maps) under CC BY 4.0, and the credit line under each map must stay.
Do not swap in a world map or a tile service: most of them draw India's borders differently.
State colours are in `stateColors.js`, chosen so that no two neighbours share one.

Both maps are drawn like one enamel plate, with the paints and compass from `Atlas.jsx`: saffron, ivory, green and
maroon states, thin gold borders, a raised maroon edge and a golden glow. The full map lies on a peacock sea. Clicking a
state shows its places.

## Words

Plain and specific. A button says what it does ("Save changes", "Publish story"), an error says how to fix
the problem, and an empty page says what to do next. Show real numbers or none at all; a home page section
with nothing to show hides itself.
