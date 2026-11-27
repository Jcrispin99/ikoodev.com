# ikoodev, design system

Values live in `src/styles/index.css` (`@theme`). This file explains the reasons behind them. If the two disagree, the CSS is right and this file needs updating.

## Direction

The v2 brief combines two references:

- **Sorvine** (horizonx.so) gives the structure and the atmosphere. Everything sits on a near-black canvas made of glowing particles that form shapes, react to the pointer and morph across scroll scenes. Headlines come in two weights, the navigation is a pill, and a stepper tracks progress.
- **Vallora Estate** gives the interaction layer. Lines rise into view, cards react on hover, a cursor label follows the pointer, a marquee rolls the tagline, a deck of cards fans open, and the footer ends on a giant wordmark.

Applied to ikoodev, the logo is an **i between code brackets**, read as "your idea, inside the code". The particles form the full logo. On scroll, the words fall away, the dot of the i drops and its stem tilts into the slash, so `<i>` becomes `</>` (Código). Then come a screen playing a lesson (Tutoriales) and a turning sphere (Tecnología).

## Colour

| Token | Hex | Use |
|---|---|---|
| `abismo` | `#041119` | Deepest surface: the particle hero, header glass, footer |
| `noche` | `#08202F` | Dark sections (projects, booking teaser) |
| `noche-2` | `#0C2A3D` | Raised surface on dark |
| `tinta` | `#112E43` | Brand navy: text on light |
| `teal` | `#20A3AB` | Brand teal: graphics; **text only on dark** |
| `teal-texto` | `#127880` | Teal for text on light |
| `brillo` | `#6FE3E8` | Glow; dark surfaces only |
| `niebla` | `#EEF4F5` | Light sections (a cool white, never cream) |
| `bruma` | `#9DB4C0` | Secondary text on dark |
| `pizarra` | `#4A6577` | Secondary text on light |
| `error` | `#B3261E` | Form errors on light |

Text pairs, measured (WCAG AA needs 4.5:1):

| Pair | Ratio |
|---|---|
| niebla on abismo | 17.2 |
| bruma on abismo | 8.8 |
| teal on abismo, and abismo on teal (buttons) | 6.3 |
| tinta on niebla | 12.6 |
| pizarra on niebla | 5.5 |
| error on niebla | 5.9 |
| teal-texto on niebla | 4.7 |
| **teal on niebla** | **2.7. Do not use for text.** |

## Type

- **Bricolage Grotesque Variable** is used for everything. Its optical-size axis tightens it at display sizes, so letter-spacing is never changed.
- Headlines use two weights: a light line, then a bold one (`Headline = { light, bold }` in `site.ts`).
- Headings use `text-balance`; paragraphs use `text-pretty`.

## Interaction inventory

| Where | What happens | Implementation |
|---|---|---|
| Hero and pillars | Particles form the logo, then `</>`, then a playing screen, then a sphere; they follow the scroll continuously; the pointer pushes them away | `components/particles` (canvas) on top of `lib/particles` (pure, tested): `choreography` (what each particle does per scene and how it travels), `svgPath` (reads the traced logo). Progress comes from Motion `useScroll`. Each stretch holds the shape for its first and last 15%. |
| Idle life | Every particle loops around its place, 7% drift as dust, and the glow breathes. Every 7 s, alternately, a ripple grows from the dot of the i or a band of light sweeps across. | `lib/particles/wander`, `lib/particles/effects`. Off with reduced motion. |
| Headlines | The light and bold lines rise out of a mask | `RevealHeadline`: the heading drives its lines through variants, because a masked line never intersects by itself |
| Primary CTAs | Lean towards the pointer (magnetic), press scale | `MagneticLink` (mouse only) |
| Header and legal switch | A highlight slides to the hovered link | motion `layoutId` |
| Projects bento | Cover zooms, the summary rises, the arrow turns teal, and a "Ver proyecto" label follows the cursor | `ProjectsBento`; on touch screens the summary is always visible (`can-hover:`) |
| Marquee | Tagline rolls, speeds up while you scroll and turns around when you scroll up; eases to a crawl under the pointer; paused off-screen | `Marquee` + `lib/marquee`. Only the speed changes; never change a running CSS animation's duration, because it jumps. |
| Process | A white tint rises in each card; the number turns teal | `.step-card` (`clip-path` on a small card) |
| Booking teaser | A fanned deck opens on hover; the hovered card lifts | `BookingTeaser` (springs); a stacked list below `lg` |
| Booking form | Cards lift on hover, check on select, live summary flips values | Native radios and checkbox |
| FAQ | The question nudges right, plus turns to ×, the answer opens smoothly | Native `<details>` with `::details-content` |
| Footer | Links underline from the left; giant cropped wordmark | `.link-draw` |
| 404 | The `<i>` particles react to the pointer | `ParticleStage` |

## Motion rules

- **Animate:** only `transform` and `opacity`. The exceptions are small `clip-path` reveals on cards and canvas drawing.
- **Easing:** the strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for entrances and hovers; springs for anything that follows the pointer.
- **Off-screen:** the particle loop stops when the canvas leaves the screen or the tab is hidden; the marquee pauses.
- **Reduced motion:** particles are drawn already formed with no loop, headlines fade instead of rising, and the marquee, magnetic pull and cursor label are off.
- **Touch:** hover-only content uses the `can-hover:` variant, so nothing is hidden on touch screens.
- **Keyboard focus:** every hover effect also runs on `:focus-visible`.

## Deliberate exceptions to baseline-ui

These are deliberate. Do not "fix" them.

- **Rich motion:** the client explicitly asked for it ("no hay nada al pasar cursor"). That overrides "never add animation unless requested".
- **Custom easing curves**, from emil-design-eng.
- **Gradients only where they model light or depth:** the particle glow, card shades and the hero vignette. Never as decoration.
- **Brand tokens** and a custom display scale (`clamp()` sizes) replace the Tailwind defaults.

## Don'ts

- Cream backgrounds, terracotta, purple or multicolour gradients.
- ALL-CAPS eyebrow labels above headings.
- Numbers on content that is not a sequence. The process is a sequence, so it is numbered.
- Stats, clients or testimonials that ikoodev hasn't confirmed.
