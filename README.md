# ai-assist-agriculture-frontend

Next.js web app for the crop calendar ("Crop Guide"). It talks only to itself: `/api/*` is passed on to the
Spring Boot backend in `../ai-assit-agriculture-backend`, so the backend needs no CORS setup.

## Run

Start the backend first (port 8100), then:

```powershell
npm install
npm run dev
```

Open http://localhost:3003. The app's server passes `/api/*` on to the backend (`proxy.ts`), set by two
environment variables, read at run time:

| Variable | Default | What it is |
|---|---|---|
| `BACKEND_URL` | `http://localhost:8100` | The Spring Boot backend |
| `BACKEND_API_KEY` | none | The backend's API key (its `AGRI_API_KEY`), sent as `X-API-Key`. Never sent to browsers |

For local development, put them in `.env.local` (ignored by git). Leave the key out if the backend has none.

A production build: `npm run build`, then `npm start`, which listens on `PORT` (3000 when it is not set).

## Admin
`/admin` (not linked from the app, English only) uploads PDFs into the backend's document library and shows each
upload's progress, with Pause and Resume. Sign in with the backend's admin token (`agri.admin-token`); it is kept for
the browser tab only. It has its own bare layout, without the app's header and menu. Uploads go through the proxy,
whose body limit is raised to 61 MB in `next.config.mjs`.

## Deploy on Render

New → Web Service → this repository, in the same region as the backend:

| Setting | Value |
|---|---|
| Language | Node (`package.json` asks for Node 20.9 or later) |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm start` |
| `BACKEND_URL` | the backend's address, e.g. `https://ai-assisted-agriculture-backend.onrender.com` |
| `BACKEND_API_KEY` | the same value as the backend's `AGRI_API_KEY` |

## Screens

| Page | For | What it does |
|---|---|---|
| `/` Crop guide (home) | Farmer | One tile per stage; opens on the stage the farmer's crop is at, where they can report the next stage. Share a tip for experts to check. `/guide` redirects here |
| `/profile` | Farmer | Name, village, district, language; the crops they grow and the stage each is at. Their name shows at the top right |
| `/today` | Farmer | Alerts for their districts and crops; what is overdue, due now and coming up on every growing crop |
| `/weather` | Farmer | Weather now and for 7 days in each district the farmer has a field in, rain first. Facts only, no farming advice; data from Open-Meteo, through the backend |
| `/crops/new` | Farmer | Start a crop on one of your fields, or on a new field named in the same form |
| `/fields`, `/fields/[id]` | Farmer | Add fields; start a crop (variety, sowing date and method, seed rate, residue) |
| `/crops/[id]` | Farmer | Season bar, task calendar, photo and note records, expert answers, advice feedback, sowing date correction, harvest result |
| Ask (every farmer page) | Farmer | The round Ask button opens the chat: questions answered from the PAU booklets as they are written, with the booklet pages they come from; earlier chats kept. Full screen on a phone |
| `/expert` | Expert | Answer photos waiting for review; approve or retire tips; publish alerts; manage varieties and products |
| `/bulletins` | Farmer, expert, admin | A farmer reads this week's points for their crops from PAU's weekly bulletin. Experts and admins upload PAU's weekly weather bulletin (PDF), check the advice the AI read from it and its Punjabi, then publish or withdraw it. The server reads the PDF after the upload, and the page checks every 3 s until it is done |

English and Punjabi: the button in the header switches, and the choice is kept in a cookie. The Punjabi wording in
`common/i18n/i18n.tsx` is a first draft for a native speaker to check.

## Code layout

Grouped by feature first, then by type, the same way as the backend:

```
app/          Next.js routes only: each page.tsx points at a page in features/
common/       api (fetch client), components (layout, form parts), hooks, i18n, lib (dates)
features/
  field/              fields
  crop/               crops, crop records, task calendar, Today
  ask-expert/         photos and notes, expert answers, advice feedback, harvest
  crop-guide/         the crop guide and the read-only crop cycle page; varieties, products, tips and alerts as read
  expert-desk/        the Expert desk: tips review, alerts, varieties and products as an expert changes them
  weather-forecast/   the district weather forecast
  ask-ai-chat/        the farmer's chat (answers stream in over server-sent events, read with fetch)
  bulletin/           PAU's weekly bulletin: the expert's upload and review, and the farmer's Bulletins page
  problem-report/     a farmer's report that something is wrong with a task, and the reports the expert desk reads
```

Each feature has `api/` (its server calls: names ending in `Path` are read with `useLoad`, the rest send changes),
`model/` (types), `components/` and `pages/`.

## Not done yet

- No sign-in: anyone who can open the app can act as farmer or expert.
- No AI diagnosis: every photo sent with "Ask an expert" waits for a person.
- Chat answers cannot yet be rated, and experts do not yet see them.
- Task titles and stage names come from the crop timeline, which has Punjabi for only a few of them.
