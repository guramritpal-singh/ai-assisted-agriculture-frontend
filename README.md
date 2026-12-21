# ai-assist-agriculture-frontend

Next.js web app for the crop calendar ("Khet Saathi"). It talks only to itself: `/api/*` is passed on to the
Spring Boot backend in `../ai-assit-agriculture-backend`, so the backend needs no CORS setup.

## Run

Start the backend first (port 8100), then:

```powershell
npm install
npm run dev
```

Open http://localhost:3003. To point at a backend elsewhere, set `BACKEND_URL` (default `http://localhost:8100`)
before `npm run dev`, or before `npm run build` for a production build: the address is fixed at build time.

## Screens

| Page | For | What it does |
|---|---|---|
| `/` Crop guide (home) | Farmer | One tile per stage; opens on the stage the farmer's crop is at, where they can report the next stage. Share a tip for experts to check. `/guide` redirects here |
| `/profile` | Farmer | Name, village, district, language; the crops they grow and the stage each is at. Their name shows at the top right |
| `/today` | Farmer | Alerts for their districts and crops; what is overdue, due now and coming up on every growing crop |
| `/crops/new` | Farmer | Start a crop on one of your fields, or on a new field named in the same form |
| `/fields`, `/fields/[id]` | Farmer | Add fields; start a crop (variety, sowing date and method, seed rate, residue) |
| `/crops/[id]` | Farmer | Season bar, task calendar, photo and note records, expert answers, advice feedback, sowing date correction, harvest result |
| `/expert` | Expert | Answer photos waiting for review; approve or retire tips; publish alerts; manage varieties and products |

English and Punjabi: the button in the header switches, and the choice is kept in a cookie. The Punjabi wording in
`common/i18n/i18n.tsx` is a first draft for a native speaker to check.

## Code layout

Grouped by feature first, then by type, the same way as the backend:

```
app/          Next.js routes only: each page.tsx points at a page in features/
common/       api (fetch client), components (layout, form parts), hooks, i18n, lib (dates)
features/
  field/      fields
  crop/       crops, crop records, task calendar, Today
  record/     photos and notes, expert answers, advice feedback, harvest
  knowledge/  crop guide, varieties, products, tips, alerts, expert desk
```

Each feature has `api/` (its server calls: names ending in `Path` are read with `useLoad`, the rest send changes),
`model/` (types), `components/` and `pages/`.

## Not done yet

- No sign-in: anyone who can open the app can act as farmer or expert.
- No AI diagnosis: every photo sent with "Ask an expert" waits for a person.
- Task titles and stage names come from the crop timeline, which has Punjabi for only a few of them.
