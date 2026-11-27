# ikoodev web

This is the presentation site for ikoodev ("Código • Tutoriales • Tecnología"), a frontend-only project.

Stack: React 19, Vite, TypeScript (strict), Tailwind CSS v4, Vitest and Testing Library.

## Commands

| | |
|---|---|
| `npm run dev` | Dev server |
| `npm test` | All tests (site behaviour, plus the skills and video tooling) |
| `npm run typecheck` | `tsc -b`. It also type-checks the `.mjs` scripts through JSDoc. |
| `npm run test:mutation` | Stryker on the tooling logic. Keep it at 100%. |
| `npm run build` | Production build into `dist/` |
| `npm run video:build` | Rebuilds `public/media/ikoodev-intro.mp4`, its poster, and `public/og-image.jpg` from `video/`. Needs ffmpeg. |
| `npm run skills:sync` | Reinstalls the UI skills from `skills.manifest.json` |

## Where things live

- `src/content/site.ts` holds **all copy**. Change words there, not in components. Lines marked `VERIFY` are defaults written without the real ikoodev data. Confirm them before publishing.
- `src/styles/index.css` holds the brand tokens (`@theme`), the hero intro keyframes, and `.wrap`.
- `src/components/ui.ts` holds the shared button and heading class recipes. Reuse them instead of re-typing classes.
- `DESIGN.md` explains the design system and its deliberate exceptions. **Read it before any UI change.**
- `scripts/` holds the build tools. Their pure logic (`skills-plan`, `video-timeline`, `video-camera`) has tests in `tests/`.

## UI skills (from ui-skills.com)

The same skills are installed for both agents:

- Codex reads them from `.agents/skills/`.
- Claude Code reads them from `.claude/skills/`.

Pick the smallest set that fits the task, three at most (rule from `ui-skills-root`):

| Task | Skills |
|---|---|
| A new section or a visual redesign | `frontend-design`, `landing-page` |
| Polish or cleanup pass | `baseline-ui` |
| Any animation or interaction | `emil-design-eng`, `fixing-motion-performance` |
| Interactive controls, forms, contrast | `fixing-accessibility` |
| Title, meta, Open Graph, structured data | `fixing-metadata` |
| React component or performance work | `react-best-practices` |
| Unsure which one applies | `ui-skills-root` |

Where skills disagree, `DESIGN.md` → "Deliberate exceptions to baseline-ui" decides.

To add a skill, add it to `skills.manifest.json` (its repo and path come from https://www.ui-skills.com/skills/registry.txt), then run `npm run skills:sync`.

## Working rules

- Write the failing test first. Tests check what a visitor sees, such as roles, names and links, not implementation details.
- Keep one idea in one place: copy in `site.ts`, tokens in `index.css`, recipes in `ui.ts`.
- Before calling UI work done, look at a screenshot at 390px and 1440px, and check `prefers-reduced-motion`.
- Do not invent stats, clients, testimonials or contact data.
