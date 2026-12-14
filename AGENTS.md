# ikoodev web

This is ikoodev's presentation platform ("Código • Tutoriales • Tecnología"), a frontend-only project. It presents the company, shows the systems ikoodev has built, takes meeting requests and publishes its policies.

Stack: React 19, Vite, TypeScript (strict), Tailwind CSS v4, React Router, Motion, Vitest and Testing Library, Stryker.

## Commands

| | |
|---|---|
| `npm run dev` | Dev server. Draft projects are visible here. |
| `npm test` | All tests |
| `npm run typecheck` | `tsc -b`. It also type-checks the `.mjs` scripts through JSDoc. |
| `npm run test:mutation` | Stryker on `scripts/`, `src/lib` and the server's store, mail and weather. Keep it at 100%; mark only true equivalents with `Stryker disable` and a reason. |
| `npm run build` | Production build into `dist/`. Drafts are excluded. |
| `npm run video:build` | Rebuilds the intro film, its poster and `public/og-image.jpg` from `video/`. Needs ffmpeg. |
| `npm run skills:sync` | Reinstalls the UI skills from `skills.manifest.json` |

## Pages

| Route | File |
|---|---|
| `/` | `pages/HomePage.tsx`: hero with our logo over the night workshop, which opens on scroll (the brackets part around the offer, the rooms part, the logo's "i" turns into Kody and jumps down into the street; with the 3D stage the hero then fades, still on screen, into the stage's same street), **Kody's 3D stage** (pillars, process and meeting types), projects, FAQ, closing. Without WebGL or with reduced motion the stage gives way to the drawn sections: pillars, projects, process, meeting types |
| `/proyectos/:slug` | `pages/ProjectPage.tsx` |
| `/agendar` (`?tipo=proyecto\|consultoria\|mentoria`) | `pages/BookingPage.tsx` |
| `/legal/privacidad`, `/legal/terminos`, `/legal/cookies` | `pages/LegalPage.tsx` |
| anything else | `pages/NotFoundPage.tsx` |

**Deploy:** it is a single-page app, so the host must serve `index.html` for every path. `public/_redirects` (Netlify) and `vercel.json` (Vercel) already do that.

The production VPS runs CloudPanel, with the site user `ikoodev` and the repo in `~/htdocs/ikoodev.com`:

- **Node:** Vite needs Node 20.19+ (or 22.12+). Install it for the site user with nvm (`nvm install 22`); the distro's Node is too old.
- **Update:** as the site user (`su - ikoodev`, not root), run `cd ~/htdocs/ikoodev.com && git pull && npm ci && npm run build`. Then, as root, run `systemctl restart ikoodev-api`.
- **Vhost:** serves `dist/` statically. The site's root is `…/ikoodev.com/dist` and `location /` uses `try_files $uri $uri/ /index.html;`.
- **Proxy only `/api/` and `/admin`** to the app port (3000). The rest of the site is static: proxying `/` would hide it and give a 502 whenever the API is down.

## Where things live

| What | Where |
|---|---|
| Copy (home, header, footer, FAQ) | `src/content/site.ts` |
| The night workshop (rooms, bubbles, who stands outside and who comes out for the drone's package, what each answers to a click; Kody, the robot and the drone on the street; what Kody does in each section and page: `kodyActs`) | `src/content/workshop.ts`; drawings in `src/components/home/workshop/`, the companion in `src/components/KodyCompanion.tsx`, motion in `src/styles/workshop.css`. To give a new section or page an act, add it to `kodyActs` and spread `kodyScene('…')` on its element. |
| Projects | `src/content/projects.ts`. Instructions are at the top of the file. Images go in `public/proyectos/<slug>/`. Set `status: 'published'` to show a project on the live site. |
| Meeting types, days, hours, time zone | `src/content/booking.ts` |
| Policies | `src/content/legal.ts`. `entity` holds the company behind ikoodev (legal name, RUC, address, country), as SUNAT's RUC record has it. |
| Kody's 3D stage (Three.js, React Three Fiber, bloom) | Choreography in `src/lib/stage.ts` (beats, the scene at each scroll position, framing, the street taken over from the hero); which rooms each pillar lights, and the meeting tiles' glyphs, in `src/content/stage.ts`; a card per room of the street (the room's front, `RoomFacade`, painted on a canvas) in `src/components/stage/textures.ts` (the words come from `site.ts` and `booking.ts`); the section in `src/components/stage/KodyStage.tsx`; the 3D Kody in `Kody3D.tsx`; the scene in `StageCanvas.tsx`, a chunk of its own loaded after the page |
| The hero's sky (the visitor's hour and weather: sun or moon, stars, clouds, rain, snow, fog, storm; the line that says it) | Which sky for which hour and weather in `src/lib/sky.ts`, the sun's times in `src/lib/sun.ts`; the line and the stars' and clouds' places in `src/content/sky.ts`; the drawing and the fetch in `src/components/home/Sky.tsx`; the low suns and the city in `Skyline` (`Workshop.tsx`); colours and loops in `workshop.css` ("The sky"). Show any sky with `/?cielo=noche\|amanecer\|dia\|atardecer&clima=despejado\|nubes\|nublado\|niebla\|lluvia\|nieve\|tormenta`. |
| Pure logic (tested) | `src/lib/` (particles, booking, projects, gaze, delivery, companion, stage, logo, sky, sun) |
| Brand tokens | `src/styles/index.css` |
| Shared button recipes | `src/components/ui.ts` |
| Design system and interaction inventory | `DESIGN.md`. **Read it before any UI change.** |

Lines marked `VERIFY` are defaults written without real ikoodev data. Confirm them before publishing.

## How meeting requests work

The form validates with `lib/booking.ts`, then POSTs to `/api/solicitudes`. A small Node API in `server/` (built-in `node:http` and `node:sqlite`, no dependencies) checks the request again with the same rules, plus types, length caps and a honeypot field. It stores the request in SQLite.

- Every conversation goes through **hello@ikoodev.com** (`site.contactEmail`). Once a request is stored, the API mails it from that mailbox (`server/notify.ts`, `server/letters.ts`, SMTP in `server/mail/`):
  - the **notice** goes to hello@ikoodev.com, written the same way as the mail fallback. Its Reply-To is the visitor, so you answer with plain Reply.
  - the **receipt** goes to the visitor, with what they sent and that the meeting is confirmed by email. Its Reply-To is hello@ikoodev.com. A visitor gets at most 3 receipts a day to the same address, so nobody can use the form to flood someone else's inbox.
  - The visitor never waits for the mail. A letter that fails is logged (`journalctl -u ikoodev-api`, "No salió el correo…") and not retried: the request is still in `/admin`.
- Mail needs `SMTP_HOST`, `SMTP_USER` and `SMTP_PASSWORD` (all three or none; see `.env.example`). It is the same Dynadot mailbox Reeleando uses: port 465, AUTH LOGIN. Without them, requests are only stored.
- `GET /admin` lists the requests and `GET /admin/solicitudes.csv` exports them. Both use HTTP Basic, user `admin`, password `ADMIN_PASSWORD`.
- If the API can't be reached, the form opens the visitor's mail app with the request written, so no contact is lost.
- Requests are rate-limited per visitor (5 per 10 minutes).

Locally, put the variables in `.env` (git-ignored; copy `.env.example`), then run `npm run build && npm run api` (port 3000). `npm run dev` and `vite preview` proxy `/api` and `/admin` to it.

On the VPS, the API runs as the systemd service `ikoodev-api`, as user `ikoodev`:

- The database is `/home/ikoodev/data/contactos.db`.
- Environment variables live in `/home/ikoodev/.config/ikoodev-api.env`: `ADMIN_PASSWORD`, plus `SMTP_HOST`, `SMTP_USER` and `SMTP_PASSWORD` for mail. After editing it, restart the service. The startup line says `mail from hello@ikoodev.com`, or `mail off`.
- nginx proxies `/api/` and `/admin` to port 3000.
- After `npm run build`, run `systemctl restart ikoodev-api` (as root).

## How the sky gets its weather

The home page sends only the visitor's time zone (`Intl`) to `GET /api/clima?zona=America/Lima`. The API looks up the zone's main city in `server/zones.ts` and asks MET Norway's Locationforecast for the weather there (`server/weather.ts`). It also works out the sun's times for that city's date, and answers `{ symbol, sun: { rise, set } }`, with the times in minutes of the zone's day. `symbol` is `null` when MET fails, and `sun` is `null` in polar day or night. An unknown zone answers 404. Whatever is missing, the page falls back to the hour's sky, clear, with a 6:00 / 18:30 sun.

- MET Norway is free for commercial use under CC BY 4.0: keep the footer's credit (`site.footer.weather`) and the identifying User-Agent.
- One answer per zone is kept for 30 minutes, failures included, so MET is asked at most twice an hour per zone.
- Nothing is stored and no location is asked. The privacy policy says so.
- The VPS needs outbound HTTPS to `api.met.no`. nginx already proxies `/api/`, so after a deploy only `systemctl restart ikoodev-api` is needed.

## UI skills (from ui-skills.com)

The same skills are installed for both agents:

- Codex reads them from `.agents/skills/`.
- Claude Code reads them from `.claude/skills/`.

Pick the smallest set that fits the task, three at most:

| Task | Skills |
|---|---|
| A new section or a visual redesign | `frontend-design`, `landing-page` |
| Polish or cleanup pass | `baseline-ui` |
| Any animation or interaction | `emil-design-eng`, `fixing-motion-performance` |
| Forms, controls, contrast | `fixing-accessibility` |
| Title, meta, Open Graph | `fixing-metadata` |
| React component or performance work | `react-best-practices` |
| Unsure which one applies | `ui-skills-root` |

Where skills disagree, `DESIGN.md` → "Deliberate exceptions to baseline-ui" decides.

To add a skill, add it to `skills.manifest.json` (its repo and path come from https://www.ui-skills.com/skills/registry.txt), then run `npm run skills:sync`.

## Working rules

- Write the failing test first. Tests check what a visitor sees (roles, names, links), not implementation details.
- Put logic in `src/lib` as pure functions with tests; components only render.
- Every hover effect also works on keyboard focus and never hides content on touch screens (`can-hover:`).
- Before calling UI work done, walk the page in a real browser at 390px and 1440px, hovering and scrolling through every scene, and check `prefers-reduced-motion`.
- Do not invent stats, clients, testimonials or contact data.
