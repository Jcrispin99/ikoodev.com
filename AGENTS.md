# ikoodev web

This is ikoodev's presentation platform ("Código • Tutoriales • Tecnología"), a frontend-only project. It presents the company, shows the systems ikoodev has built, takes meeting requests and publishes its policies.

Stack: React 19, Vite, TypeScript (strict), Tailwind CSS v4, React Router, Motion, Vitest and Testing Library, Stryker.

## Commands

| | |
|---|---|
| `npm run dev` | Dev server. Draft projects are visible here. |
| `npm test` | All tests |
| `npm run typecheck` | `tsc -b`. It also type-checks the `.mjs` scripts through JSDoc. |
| `npm run test:mutation` | Stryker on `scripts/` and `src/lib`. Keep it at 100%; mark only true equivalents with `Stryker disable` and a reason. |
| `npm run build` | Production build into `dist/`. Drafts are excluded. |
| `npm run video:build` | Rebuilds the intro film, its poster and `public/og-image.jpg` from `video/`. Needs ffmpeg. |
| `npm run skills:sync` | Reinstalls the UI skills from `skills.manifest.json` |

## Pages

| Route | File |
|---|---|
| `/` | `pages/HomePage.tsx`: particle hero and pillars, projects bento, marquee, process, booking teaser, FAQ |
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
| Projects | `src/content/projects.ts`. Instructions are at the top of the file. Images go in `public/proyectos/<slug>/`. Set `status: 'published'` to show a project on the live site. |
| Meeting types, days, hours, time zone | `src/content/booking.ts` |
| Policies | `src/content/legal.ts`. Fill `entity`: anything left `null` shows as a highlighted `[completar: …]`. |
| Pure logic (tested) | `src/lib/` (particles, booking, projects, bento) |
| Brand tokens, motion CSS | `src/styles/index.css` |
| Shared button recipes | `src/components/ui.ts` |
| Design system and interaction inventory | `DESIGN.md`. **Read it before any UI change.** |

Lines marked `VERIFY` are defaults written without real ikoodev data. Confirm them before publishing.

## How meeting requests work

The form validates with `lib/booking.ts`, then POSTs to `/api/solicitudes`. A small Node API in `server/` (built-in `node:http` and `node:sqlite`, no dependencies) checks the request again with the same rules, plus types, length caps and a honeypot field. It stores the request in SQLite.

- `GET /admin` lists the requests and `GET /admin/solicitudes.csv` exports them. Both use HTTP Basic, user `admin`, password `ADMIN_PASSWORD`.
- If the API can't be reached, the form opens the visitor's mail app with the request written, so no contact is lost.
- Requests are rate-limited per visitor (5 per 10 minutes).

Locally, run `npm run build && npm run api` (port 3000); `npm run dev` and `vite preview` proxy `/api` and `/admin` to it.

On the VPS, the API runs as the systemd service `ikoodev-api`, as user `ikoodev`:

- The database is `/home/ikoodev/data/contactos.db`.
- Environment variables live in `/home/ikoodev/.config/ikoodev-api.env`.
- nginx proxies `/api/` and `/admin` to port 3000.
- After `npm run build`, run `systemctl restart ikoodev-api` (as root).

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
