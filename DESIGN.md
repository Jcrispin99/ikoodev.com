# ikoodev, design system

Values live in `src/styles/index.css` (`@theme`). This file explains the reasons behind them. If the two disagree, the CSS is right and this file needs updating.

## Idea

The logo is an **i between code brackets**. The site reads it as "your idea, inside the code". The intro storyboard (`video/`) goes from night to a flash to white, and the page follows the same arc: a dark hero, light content, a dark close.

Spend the boldness in one place: the glowing symbol in the hero and its single intro sequence. Keep everything else quiet.

## Colour

| Token | Hex | Use |
|---|---|---|
| `noche` | `#08202F` | Dark surfaces (hero, film, contact, footer). A brand-tinted blue, never neutral black. |
| `noche-2` | `#0C2A3D` | Raised surface on `noche` |
| `tinta` | `#112E43` | Brand navy: text on light, the stem of the i |
| `teal` | `#20A3AB` | Brand teal: graphics on any surface; **text only on `noche`** |
| `teal-texto` | `#127880` | Teal for text on light surfaces |
| `brillo` | `#6FE3E8` | Storyboard glow; on `noche` only, sparingly |
| `niebla` | `#EEF4F5` | Light surfaces (a cool white, never cream) |
| `bruma` | `#9DB4C0` | Secondary text on `noche` |
| `pizarra` | `#4A6577` | Secondary text on light surfaces |

Text pairs, measured (WCAG AA needs 4.5:1):

| Pair | Ratio |
|---|---|
| tinta on niebla | 12.6 |
| niebla on noche | 15.0 |
| bruma on noche | 7.7 |
| pizarra on niebla | 5.5 |
| teal on noche, and noche on teal (buttons) | 5.5 |
| teal-texto on niebla / on white | 4.7 / 5.2 |
| **teal on niebla** | **2.7. Do not use for text.** |

## Type

- **Bricolage Grotesque Variable** is used for everything. Its optical-size axis tightens it at display sizes, so letter-spacing is never changed.
- **JetBrains Mono** is used only for real code. It is never used for labels.
- Headings use `text-balance`; paragraphs use `text-pretty`. Body lines stay under about 45ch.

## Layout

- The `.wrap` container is 76rem wide with 1.5rem to 2.5rem padding, on a 12-column grid from `md` up. Everything is left-aligned.
- Services are three rows, each led by one tagline word set huge (Código, Tutoriales, Tecnología). They are not cards.
- Only the process has numbers, because it is a real sequence. The logo's `>` chevron is the list marker and the step connector.

## Motion

- **One orchestrated moment:** the hero intro. The stem rises, the brackets open, the dot drops, and a line of light crosses behind the symbol. It is CSS only and plays once.
- Curves: `--ease-out-strong` and `--ease-drop` for the intro, `linear` for the light line (constant motion), and 150ms for hover and press feedback.
- With `prefers-reduced-motion`, everything fades in and the line is removed.
- The stem uses `clip-path` (a paint animation). It is allowed because the element is small (65×265 units) and the animation runs once.

## Deliberate exceptions to baseline-ui

These are deliberate. Do not "fix" them.

- Custom easing curves, from emil-design-eng, only for the hero intro.
- A single gradient on the intro light line. It is the light falloff from the storyboard.
- Glow only on the brand symbol in the dark hero. It is decoration, never an affordance.
- Brand tokens and a custom display scale (`clamp()` sizes) replace the Tailwind defaults.
- `cn` (clsx + tailwind-merge) is not installed yet. Add it the first time two class lists can conflict.

## Don'ts

- Cream backgrounds, terracotta, purple or multicolour gradients.
- ALL-CAPS eyebrow labels above headings, or mono micro-labels.
- Identical rounded cards with the same grey shadow.
- `→` appended to links and buttons.
- Fade-and-slide-up on every section.
- Stats, clients or testimonials that ikoodev hasn't confirmed.
