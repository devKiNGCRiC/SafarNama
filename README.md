# SafarNama 🇮🇳

**SafarNama** ("travelogue" in Hindi) is a full-stack eco-tourism platform for exploring Incredible
India — browse destinations, plan a trip, and share it with a built-in travel community
(**SafarGram**) that works like Instagram, with its own chat, stories, forum and photo gallery.

It's a MERN app (MongoDB, Express, React, Node) with a real-time layer on top (Socket.IO) for chat,
notifications and presence.

## Screenshots

### Plan a trip

| | |
|---|---|
| ![Home](docs/screenshots/home.jpg)<br>Home | ![Destinations, with the distance by road from your city](docs/screenshots/destinations.jpg)<br>Destinations, with the distance by road from your city |
| ![A destination](docs/screenshots/destination-detail.jpg)<br>A destination | ![Map of India](docs/screenshots/map.jpg)<br>Map of India |
| ![Itinerary planner](docs/screenshots/itinerary.jpg)<br>Itinerary planner | ![Tours](docs/screenshots/tours.jpg)<br>Tours |
| ![Eco-guides](docs/screenshots/eco-guides.jpg)<br>Eco-guides | ![Reading a guide](docs/screenshots/eco-guide.jpg)<br>Reading a guide |
| ![Events](docs/screenshots/events.jpg)<br>Events | ![An event](docs/screenshots/event.jpg)<br>An event |

### Community and admin

| | |
|---|---|
| ![SafarGram](docs/screenshots/safargram.jpg)<br>SafarGram | ![Chat](docs/screenshots/chat.jpg)<br>Chat |
| ![Forum](docs/screenshots/forum.jpg)<br>Forum | ![Admin overview](docs/screenshots/admin.jpg)<br>Admin overview |

### On a phone

![Home, a destination, the map, events, a guide and SafarGram on a phone](docs/screenshots/phones.jpg)

The people, posts, messages and events in these pictures are sample data.

## What's in it

### Plan a trip
- **Destinations** — browse eco-friendly places across India with categories, best time to visit,
  permits, sustainability notes, traveller reviews, and the distance and driving time by road from your city.
- **Map of India** (`/map`) — every destination on a map drawn from Survey of India boundaries.
- **Itinerary planner** (`/itinerary`) — tell it how many days you have, when you're travelling,
  your pace and what you enjoy, and a rule-based planner builds a day-by-day route from the
  destinations in the database (no AI, no external API — it scores destinations by season fit,
  interest match and geographic closeness so the route doesn't zig-zag across the country). The
  plan is fully editable (reorder stops, add/remove activities, add your own destinations) and can
  be saved to your account.
- **Events** — eco-tourism events (clean-up drives, workshops, festivals) with registration,
  capacity limits, a calendar file to download, and a notification for everyone registered when an event
  is moved or cancelled. A list of well-known festivals through the year sits below them.
- **Eco-guides** — short articles on permits, homestays, wildlife and waste, with headings, a contents menu,
  likes and comments. Admins write them with a live preview.
- **Travel blogs** — write and read trip stories with cover images.

### SafarGram — the social side
- Photo/video posts with hashtags, categories and destination tags.
- Discover / Following feed, likes, comments, a private **Bucket List**, profile grids.
- **Stories** — 24-hour photo/video stories with a viewer ring, progress bars and view counts,
  visible to the people you follow (expired stories clean themselves up, including their stored
  media).
- **Explore** — search people, hashtags, places and posts; trending and suggested-people panels.
- **Gallery** — a public photo wall plus a per-profile photo album, separate from SafarGram posts.
- **Community Forum** — threaded discussions by category, accepted answers, saved threads, and
  admin moderation (pin/lock).
- **Chat** — one-to-one and group messaging with photos, typing/online indicators, unread badges,
  message requests from strangers, and blocking — all over Socket.IO.
- **Notifications** — a live bell for likes, comments, follows, forum replies and event changes, with per-type
  on/off switches in Settings.

### Account & trust
- Registration/login with hashed passwords, password reset by email, account lockout after
  repeated failed logins, and rate-limited auth endpoints. (An email-verification flow exists in
  the code but isn't switched on yet — new accounts are marked verified immediately.)
- **Settings** — notification preferences, password change, "sign out of every other device",
  blocked-user list, account deactivation.
- **Reporting** — anyone can report a forum thread/reply, gallery photo or SafarGram post for
  review.
- **Admin area** (`/admin`, admin role required) — a dashboard of real counts, user management
  (suspend/reactivate/promote with an audit log), a report review queue, the contact/feedback
  inbox, and content management for destinations, events, eco-guides and curated itinerary
  templates.

### Not finished, commented out in the code
Search the code for `NOT FINISHED` to find every line.
- **Tour booking and payment:** the pages, models and routes are written, but payments are only
  simulated. They stay commented out until a real payment gateway is connected. The tour page
  tells visitors to write in instead.
- **Google/Facebook login:** only a first draft of the server code exists, and it cannot run yet.

## Tech stack

| | |
|---|---|
| **Client** | React 18 · Vite · React Router 7 · Redux Toolkit · SCSS · Leaflet/React-Leaflet · socket.io-client · lucide-react |
| **Server** | Node.js (ESM) · Express 4 · MongoDB + Mongoose 8 · Socket.IO 4 · JWT auth · Helmet, `express-rate-limit`, `express-mongo-sanitize`, `xss-clean` |
| **Services** | MongoDB Atlas · Cloudinary (photos/video) · Nodemailer (Gmail, for password reset) |
| **Testing** | `node:test` + Supertest against an in-memory MongoDB (`mongodb-memory-server`) — the test suite never touches a real database; client logic is covered by plain `node:test` unit tests, plus ESLint and a production build check |

## Project structure

```
Safarnama/
├── Server/                      Express API + Socket.IO
│   ├── Routes/ Controllers/     One pair per feature (auth, safargram, chat, forum, events, ...)
│   ├── Models/                  Mongoose schemas
│   ├── Middleware/               Auth, uploads, rate limits, error handling
│   ├── services/                 Cloudinary, chat/notification logic, the itinerary generator
│   ├── utils/                    Input validation, security helpers, env checks
│   └── tests/                    node:test + Supertest, one file per feature
│
└── client/                      React app (Vite)
    └── src/
        ├── Pages/ Components/    Older, page-routed areas (destinations, blogs, booking, auth)
        ├── features/             Newer, self-contained feature folders, each with its own
        │   │                     api.js, components, pages, utils (+ tests) and styles:
        │   ├── safargram/  chat/  stories/  notifications/
        │   ├── events/  ecoguides/  itinerary/  gallery/  forum/
        │   ├── settings/  admin/  reports/  profile/
        ├── store/                Redux slices
        └── config/               Feature flags, the shared axios client, session handling
```

## Running it locally

**Requirements:** Node.js 20+, a MongoDB database (Atlas's free tier is fine), and a free
[Cloudinary](https://cloudinary.com) account (for photo/video uploads).

```bash
# 1. install the root, Server and client dependencies
npm run install-all

# 2. configure both apps (copy the examples and fill in your own values —
#    never commit the real .env files)
cp Server/.env.example Server/.env
cp client/.env.example client/.env

# 3. start the API (port 5000) and the website (port 5173) together
npm run dev
```

Create an admin account (needed for the `/admin` area and for publishing events/eco-guides):

```bash
cd Server
ADMIN_PASSWORD='<a strong password>' npm run create-admin
```

Fill an empty Eco-guides page with six starter guides, published under the admin's name (safe to run twice):

```bash
cd Server
npm run starter-guides    # or GUIDE_AUTHOR=<username> npm run starter-guides
```

Road distances and driving times are looked up when a destination is created or moved. To fill in places
that have none yet (slow on purpose, the free OpenStreetMap routing server allows one request a second):

```bash
cd Server
npm run roads          # add -- --all to look every place up again
```

### Environment variables

Both `Server/.env.example` and `client/.env.example` are fully commented — copy them rather than
retyping. The ones worth knowing about up front:

- `Server/.env`: `MONGO_DB`, `JWT_SECRET_KEY` and `CLOUDINARY_*` are required; the server refuses
  to start and explains why if they're missing. `EMAIL_USERNAME`/`EMAIL_PASSWORD` are a Gmail
  address and an **app password** (not your login password), used for password-reset emails.
- `client/.env`: `VITE_API_URL` points at the server. The `VITE_ENABLE_*` flags turn whole sections
  of the UI on or off (events, eco-guides, gallery, forum) without a code change.

## Tests and checks

```bash
cd Server && npm test        # server tests (in-memory MongoDB, nothing real is touched)
cd client  && npm test        # client logic tests (node:test, no browser needed)
cd client  && npm run lint    # ESLint
cd client  && npm run build   # production build (catches anything tests/lint miss)
```

## Deploying

See [DEPLOYMENT.md](DEPLOYMENT.md) for a free-tier walkthrough (Render for the API, Vercel for the
client, Atlas + Cloudinary for storage) — including why the API needs a long-running host (it
holds WebSocket connections) rather than a serverless one.

## Design

Colours, type, spacing and the shared components are described in
[docs/DESIGN.md](docs/DESIGN.md).

## Credits

Map boundaries: Survey of India, via [DataMeet](https://github.com/datameet/maps),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Known limitations

- A destination only appears on the map, and only shows a distance, once its latitude and longitude
  are filled in (Admin → Destinations → Edit).

- Tour booking, payment and social login are not finished and are commented out (see above).
- Chat/presence state lives in the server's memory, so run a single server instance (see
  `DEPLOYMENT.md` if you need to scale that out).
- The itinerary planner is only as good as the destination data behind it — thin or missing
  activity/season data on a destination means a thinner suggestion for it.
