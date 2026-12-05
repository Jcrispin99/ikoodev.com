# ikoodev, design system

Values live in `src/styles/index.css` (`@theme`) and, for the hero, `src/styles/workshop.css`. This file explains the reasons behind them. If the two disagree, the CSS is right and this file needs updating.

## Direction (v3)

The landing takes the language of **Reeleando**'s landing page (another ikoodev product), in ikoodev's colours:

- A flat drawing, not a photo or a glow. Shapes are solid colours with a dark ink outline (`abismo`).
- Heavy type, Rubik at 800–900, short lines, Spanish with *tú*.
- Sections are solid colour blocks: night, teal, white, mist, night, mist, white, cyan.
- Chunky square-ish buttons that press down.
- Motion only moves or fades things (`transform`, `opacity`), so a cheap phone does not stutter.

The hero reads as one sentence: **"Tu idea, dentro del CÓDIGO."** The last word is a giant teal sign with a deep extrusion, whose letters light up one by one. Under the sign sits **the night workshop**: a row of lit rooms, one per thing ikoodev does (web, apps, code, tutorials, systems, servers).

- In the **Código** room someone programs, seated in profile with the street people's proportions (short legs drawn as rounded bars, like `Person`): the knees go under the desk's overhang, the forearm rests on the keyboard, and the trousers are teal with white trainers so the legs read on the dark glass. Every 10 s they turn to you and wave.
- The whole window is a button, "Saludar a quien programa". Clicking it makes them face you, wave and say "¡Hola! Gracias por pasar."
- Rooms take turns popping a bubble with a small joy of the trade ("Tests en verde"). A visitor walks up to the Web room and jumps for joy, and the ikoodev van (white box with the logo, teal cab) drives in, parks in front of the coder and drives on.

The earlier v2 particle story (`<i>` → `</>`) now lives only on the 404 page.

## Colour

| Token | Hex | Use |
|---|---|---|
| `abismo` | `#041119` | Footer; the ink outline of every drawing |
| `noche` | `#08202F` | Header, hero sky, the steps section |
| `noche-2` | `#0C2A3D` | Raised surface on dark (other pages) |
| `tinta` | `#112E43` | Brand navy: text on light, buttons on light |
| `teal` | `#20A3AB` | Brand teal: the sign, primary buttons, the band after the hero. **Text only on dark** |
| `teal-texto` | `#127880` | Teal for text on light |
| `brillo` | `#6FE3E8` | Light cyan: accents on dark, and the closing block (with `tinta` text) |
| `niebla` | `#EEF4F5` | Light sections (cool white, never cream) |
| `hielo` | `#DFF1F2` | Tinted cards and drawings on light |
| `agua` | `#8FD8DC` | Drawings: light teal |
| `bruma` | `#9DB4C0` | Secondary text on dark |
| `pizarra` | `#4A6577` | Secondary text on light |
| `error` | `#B3261E` | Form errors on light |

The workshop adds a few drawing-only shades in `workshop.css` and in each room in `content/workshop.ts`. The sidewalk is `#B9D3D8`, the asphalt `#061A26`, the deep teal wall `#1D4F69` and the sign's extrusion `#0A4F55`. Skin and hair tones are natural colours, and the camera's recording dot is the one small red.

Text pairs, measured (WCAG AA needs 4.5:1):

| Pair | Ratio |
|---|---|
| niebla on noche | 15.0 |
| bruma on noche | 7.7 |
| teal on noche | 5.5 |
| abismo on teal (band, buttons, Web sign) | 6.3 |
| tinta on brillo (closing) | 9.2 |
| tinta on white / on hielo | 14.0 / 12.0 |
| pizarra on white / niebla / hielo | 6.1 / 5.5 / 5.3 |
| pizarra on the meeting tints `#CDEEF0` / `#E1ECF3` | 5.0 / 5.1 |
| teal-texto on white / niebla | 5.2 / 4.7 |
| room signs: white on tinta, `#127880`, `#1D4F69`; tinta on agua | 14.0, 5.2, 8.8; 8.7 |
| brillo on asphalt (the hint) | 11.7 |
| **teal on niebla** | **2.7. Do not use for text.** |

## Type

- **Rubik Variable** (`@fontsource-variable/rubik`, self-hosted) is the only typeface, as in Reeleando.
- Headings are a single weight: 800 for sections, 900 for the giant words (the sign, "a medida", the closing). The `Headline = { light, bold }` content is rendered as one sentence.
- Headings use `text-balance`; paragraphs use `text-pretty`.

## Interaction inventory

| Where | What happens | Implementation |
|---|---|---|
| Header | Solid night bar, links underline, the teal "Agendar reunión" presses down | `SiteHeader` |
| Sign | The letters of CÓDIGO light up one by one (once) | `.sign` in `workshop.css` |
| Workshop | Each room loops its own drawing (page builds, notifications, typing, recording, bars, blinking servers). Bubbles take turns on an 18 s loop. A visitor jumps, the van parks at the coder, the cat sleeps. | `components/home/workshop/*`, `content/workshop.ts`, motion in `workshop.css` |
| Coder | Every 10 s turns to you and waves; clicking the window makes them wave and say hello (a `role="status"` bubble) | `.room-codigo .greet`, `.is-greeted` |
| Workshop on phones | Wider than the screen and scrolls sideways; starts with the coder in the middle | `.scroller`, measured once on mount |
| Pillars | Each card's room window loops as in the workshop: the coder types and waves, the presenter talks, the servers blink and the cat dreams | `LiveScene` around `RoomWindow` |
| Pause | Every live scene (the workshop, each pillar window) has its own round button, and pauses itself off screen | `LiveScene` (IntersectionObserver), `.is-still` |
| Cards (projects, meetings) | Lift 2–4 px and get a navy ring on hover and focus | Tailwind `hover:` / `focus-visible:` |
| FAQ | One answer open at a time; the chevron turns, the answer opens smoothly | `<details name="faq">` with `::details-content` |
| Buttons | Press down 2 px | `ui.ts` |
| 404 | The `<i>` particles react to the pointer | `ParticleStage` (v2) |

The pillar cards and the generated project covers reuse the room drawings (`RoomWindow`), so the whole page speaks one visual language. The pillar windows move, because they sit in a `LiveScene`; the covers stay still. Automatización covers show a back room that is not on the street (`backRooms` in `content/workshop.ts`): spreadsheets ride a belt into a machine and a finished report comes out.

## Motion rules

- **Animate:** only `transform` and `opacity`. Everything loops in CSS keyframes; no JavaScript animation on the landing.
- **Still = finished:** every drawing's resting state is its complete picture (bubbles shown, code typed, the visitor in place). With `prefers-reduced-motion` all animation is off and nothing is missing, and the pause buttons are hidden.
- **Scope:** animations only run inside a live scene (`.live`, rendered by `LiveScene`): the workshop and the pillar windows. Each one pauses when it leaves the screen and has its own pause button. To make another drawing move, wrap it in `LiveScene`; never copy the keyframes. The same drawings elsewhere (project covers) are still.
- **Depth:** people stand on the sidewalk; the asphalt in front of it is nearer to you. Anything driving there fits under everyone's feet (the van is 52 units tall, from 384 down) and sits above them in the stacking order, so nothing ever passes behind a person.
- **Units:** the workshop is one 1280-wide drawing; everything in it is measured in `--u`. Never animate `--u` itself.

## Deliberate exceptions to baseline-ui

These are deliberate. Do not "fix" them.

- **Rich motion in the hero:** the client asked for movement ("que alguien programando nos vea y nos salude").
- **Custom easing curves**, from emil-design-eng.
- **No gradients**, except the progress bar in the "Construimos" card, which shows a filled amount.
- **Brand tokens** and a custom display scale (`clamp()` sizes) replace the Tailwind defaults.

## Don'ts

- Cream backgrounds, terracotta, purple or multicolour gradients.
- ALL-CAPS eyebrow labels above headings. (Room signs in the drawing are signage, not labels.)
- Numbers on content that is not a sequence. The process is a sequence, so it is numbered.
- Stats, clients or testimonials that ikoodev hasn't confirmed. Workshop bubbles are joys of the trade, never results.
