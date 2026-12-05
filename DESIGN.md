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
- Every room's window is a button that does the room's thing and says so in a bubble (`reaction` in `content/workshop.ts`). The coder's is "Saludar a quien programa": they face you, wave and say "¡Hola! Gracias por pasar."
- Rooms take turns popping a bubble with a small joy of the trade ("Tests en verde"). A visitor walks up to the Web room and jumps for joy.
- **Kody** is ikoodev's mascot: a robot a little taller than people, with a screen for a face and the logo's `>` on its chest. It strolls the sidewalk with a delivery robot, while a drone crosses the sky. Both carry a **v1.0**, which is what ikoodev delivers. The client picked all three on a design canvas.
- The page notices the visitor: every pair of drawn eyes follows the pointer, and pointing at a room turns its people toward you.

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
| Workshop | Each room loops its own drawing (page builds, notifications, typing, recording, bars, blinking servers). Bubbles take turns on an 18 s loop. A visitor jumps, the cat sleeps. | `components/home/workshop/*`, `content/workshop.ts`, motion in `workshop.css` |
| Coder | Every 10 s turns to you and waves | `.coder` keyframes |
| Rooms (click) | Each window is a button: the page publishes, the phone gets a notification, the coder waves, the presenter greets the camera, the bars jump, the cat wakes up. A `role="status"` bubble says what happened; it plays even in a paused scene | `Reaction.tsx` (`useReaction`, `Answer`), `.is-reacting` |
| Rooms (hover, focus) | Whoever is in the room turns to look at you; the cat peeks | `.sees-you`, Person's `.face-front` |
| Street | Kody strolls and idles, the robot rolls, the drone crosses the sky. Pointing at one (or focusing it) stops it; a click makes Kody wave with "¡Hola!" on its screen, the robot open its lid on the v1.0, the drone drop the box | `Street.tsx`, `street` in `content/workshop.ts` |
| Eyes | Every `.eyes` in a live scene follows the pointer: one frame per pointer move, all reads before writes, off when paused, off screen or with reduced motion | `useGaze` in `LiveScene.tsx`, `lookToward` in `lib/gaze.ts` |
| Workshop on phones | Wider than the screen and scrolls sideways; starts with the coder in the middle. The street clips its movers, so the drone off screen never widens the scroll | `.scroller`, measured once on mount; `.street` |
| Pillars | Each card's room window loops as in the workshop, looks at you, and answers a click like its room | `PillarWindow`: `LiveScene` + `RoomWindow` + `Answer` |
| Pause | Every live scene (the workshop, each pillar window) has its own round button, and pauses itself off screen | `LiveScene` (IntersectionObserver), `.is-still` |
| Cards (projects, meetings) | Lift 2–4 px and get a navy ring on hover and focus. A project card's generated cover moves while pointed at or focused | Tailwind `hover:` / `focus-visible:`, `.wakes` |
| Process cards | Pointing at a step lifts its card and plays it: the chat reply slides in, the screens grow, the bar fills, the graph rises | `group` + `can-hover:group-hover:` |
| Kody peeks | Below the workshop, Kody rises once over the edge of a card in each section (the Tutoriales pillar, the second project, step 3, the meeting list, the FAQ) when it is seen, says its line, looks at you and sinks back after 4 s. Pointing at it keeps it out; a click makes it wave and hide. Decoration only (`aria-hidden`); on phones the meeting list and the FAQ get room above so it never covers text | `KodyPeek.tsx`, `lib/peek.ts`, `peekLines` in `content/workshop.ts`, `.peek` |
| Closing | Kody stands on the right of the call to action (beside the button on phones), its arm pointing at "Agendar reunión". It looks at you, waves when you point at the button (or at it), says hello when clicked; its bubble opens to the left | `ClosingKody`, `.closing-kody` |
| FAQ | One answer open at a time; the chevron turns, the answer opens smoothly | `<details name="faq">` with `::details-content` |
| Buttons | Press down 2 px | `ui.ts` |
| 404 | The `<i>` particles react to the pointer | `ParticleStage` (v2) |

The pillar cards and the generated project covers reuse the room drawings (`RoomWindow`), so the whole page speaks one visual language. The pillar windows move, because they sit in a `LiveScene`; a cover moves while its card is pointed at, and on its project page. Automatización covers show a back room that is not on the street (`backRooms` in `content/workshop.ts`): spreadsheets ride a belt into a machine and a finished report comes out.

## Motion rules

- **Animate:** only `transform` and `opacity`. Everything loops in CSS keyframes or transitions between CSS states. The one JavaScript motion is the eyes following the pointer (`useGaze`), because it follows input; it writes only `transform`. Kody's peek is a state machine in `lib/peek.ts`; the component only sets the state class and CSS moves it.
- **Still = finished:** every drawing's resting state is its complete picture (bubbles shown, code typed, the visitor in place). With `prefers-reduced-motion` all animation is off and nothing is missing, and the pause buttons are hidden.
- **Scope:** loops only run inside a live scene (`.live`, rendered by `LiveScene`: the workshop, the pillar windows, a project page's cover), or in a project card being pointed at (`.wakes`). Each live scene pauses when it leaves the screen and has its own pause button. To make another drawing move, wrap it in `LiveScene`; never copy the keyframes. The loops sit under `:where(…)`, so any answer to a click (`.is-reacting`) wins over them.
- **Answers:** a click's answer is a state (`.is-reacting`) with a still picture of its own, so with reduced motion the answer snaps into place and nothing is missing.
- **Units:** the workshop is one 1280-wide drawing; everything in it is measured in `--u`. Never animate `--u` itself.

## Deliberate exceptions to baseline-ui

These are deliberate. Do not "fix" them.

- **Rich motion in the hero:** the client asked for movement ("que alguien programando nos vea y nos salude").
- **Custom easing curves**, from emil-design-eng.
- **No gradients.** The "Construimos" progress bar is a track and a fill.
- **Brand tokens** and a custom display scale (`clamp()` sizes) replace the Tailwind defaults.

## Don'ts

- Cream backgrounds, terracotta, purple or multicolour gradients.
- ALL-CAPS eyebrow labels above headings. (Room signs in the drawing are signage, not labels.)
- Numbers on content that is not a sequence. The process is a sequence, so it is numbered.
- Stats, clients or testimonials that ikoodev hasn't confirmed. Workshop bubbles are joys of the trade, never results.
- Vehicles on the street. A delivery scooter, a van and a truck were all tried: none of them says anything about a technology and software company, and a vehicle drawn under the people looked wrong. What moves on the street is tech, chosen by the client on a design canvas: **Kody** (the mascot), a delivery robot and a drone carrying a v1.0. They walk in front of the visitors, never behind.
