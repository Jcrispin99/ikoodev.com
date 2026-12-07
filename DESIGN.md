# ikoodev, design system

Values live in `src/styles/index.css` (`@theme`) and, for the hero, `src/styles/workshop.css`. This file explains the reasons behind them. If the two disagree, the CSS is right and this file needs updating.

## Direction (v3)

The landing takes the language of **Reeleando**'s landing page (another ikoodev product), in ikoodev's colours:

- A flat drawing, not a photo or a glow. Shapes are solid colours with a dark ink outline (`abismo`).
- Heavy type, Rubik at 800–900, short lines, Spanish with *tú*.
- Sections are solid colour blocks: night, white, mist, night, mist, white, cyan.
- Chunky square-ish buttons that press down.
- Motion only moves or fades things (`transform`, `opacity`), so a cheap phone does not stutter.

The hero opens with **our logo**, `<ikoo Dev>`, big over **the night workshop**: a row of lit rooms, one per thing ikoodev does (web, apps, code, tutorials, systems, deployment). Scrolling opens it while it stays on screen: the `<` and the `>` part to the sides, the name gives way to the offer between them, **"Tu idea, dentro del código."** (literally inside the code's brackets, "código" in teal, with the lead under it), and the rooms part too, three to each side, leaving Kody and the robot in the middle of the street. The client asked for this instead of the intro film and the giant CÓDIGO sign; booking lives in the header, so the hero has no buttons. Its still picture is the opened one: the offer between the brackets and the rooms in a row. That is what visitors who ask for less motion, and browsers without scroll-driven animation, see.

- **The logo's "i" is Kody hiding in it.** The client asked for this: the i's dot already looked like Kody's antenna light. At rest, every 8 s the i opens Kody's eyes and looks around. When the logo opens, the i stands up as Kody: the stem widens into its body, the dot shrinks into the antenna light, and Kody waves. As the offer comes in, Kody jumps down in front of the rooms and lands on the sidewalk under where the i was. Then, as the rooms part, it walks to the middle beside the robot. The street's Kody is hidden until it lands, so there is only ever one Kody. In the still picture (reduced motion, no scroll-driven animation), Kody is simply on the street.
- **One Kody, one scene: the hero hands its street over to the stage.** The client asked for no scroll between the hero and the stage, and for the i to become the big Kody the rooms gather around. Where the 3D stage is shown, the street's own Kody stays away: the i's Kody lands on the street and walks to its middle as the rooms part. Then the hero, still on screen, fades into the stage, which has slid under it and shows the same street in 3D, its Kody and cards measured onto the drawn ones. From there the camera flies in, so Kody grows into the big one, and the rooms rise into an arc around it. By day the light sky fades into the stage's night, like the lights going down for the show.
- In the **Código** room someone programs, seated in profile with the street people's proportions (short legs drawn as rounded bars, like `Person`): the knees go under the desk's overhang, the forearm rests on the keyboard, and the trousers are teal with white trainers so the legs read on the dark glass. Every 10 s they turn to you and wave.
- Every room's window is a button that does the room's thing and says so in a bubble (`reaction` in `content/workshop.ts`). The coder's is "Saludar a quien programa": they face you, wave and say "¡Hola! Gracias por pasar."
- Rooms take turns popping a bubble with a small joy of the trade ("Tests en verde"). A visitor walks up to the Web room and jumps for joy.
- **Kody** is ikoodev's mascot: a robot a little taller than people, with a screen for a face and the logo's `>` on its chest. It strolls the sidewalk with a delivery robot that carries a **v1.0**, which is what ikoodev delivers. The client picked Kody, the robot and the drone on a design canvas.
- The **drone** works: it goes from business to business with a package. It hovers over a room and lowers the package on a cable, someone steps out of the business and takes it in, and the room shows the version it now runs and does its thing. Each round brings the next version (v1.0, v1.1 …). The client asked for this: a drone that flew straight across and dropped its box on the floor meant nothing.
- **Kody keeps the visitor company on every page.** Below the workshop, and on the booking, project, legal and 404 pages, it stands in the bottom right corner and does one thing per scene. There is only ever one Kody on screen: while the street or the closing is visible, the companion stays away.
- The page notices the visitor: every pair of drawn eyes follows the pointer, and pointing at a room turns its people toward you.

**The sky is the visitor's.** The client found the night background flat and asked for a sun or a moon by the hour, then for the weather too. The client picked the options on a design canvas. The hero's sky takes the visitor's hour and weather:

- **The hour** gives one of four skies, each a set of flat colour bands down to the top of the rooms. **Night** has the moon, stars and lit windows. **Dawn** and **dusk** have a low sun half behind the city, with dusk's horizon in brand teal. **Day** has a pale cyan sky and a white sun with turning rays; the words turn navy (`tinta`) and the logo's teal turns `teal-texto`.
- **Night details:** a `</>` constellation, a shooting star every 15 s, a satellite crossing slowly, and an antenna on the roofs that sends a signal.
- **The weather** adds clouds, rain, snow, fog or a storm (rain and a lightning bolt). Under cover there is no sun or moon, the day turns grey and the horizon loses its glow.
- **Where it comes from:** the page sends only the device's time zone. Our server asks MET Norway for the weather at that zone's main city and works out the sun's times for its date (`lib/sun.ts`). Dawn and dusk move with the seasons. There is no location prompt, and nothing is stored. The footer credits MET Norway, as its licence asks.
- A line under the tagline says it in words ("Es de noche y llueve donde estás."). With `?cielo=noche|amanecer|dia|atardecer` and `?clima=despejado|nubes|nublado|niebla|lluvia|nieve|tormenta` any sky can be shown on purpose, without asking the server. If the weather does not arrive, the sky is the hour's, clear.

**Kody on stage (v4).** Right after the hero, a 3D Kody tells what ikoodev does while the page scrolls, on night blue, as in a reel the client brought: there a hand pointed at floating icons; the client asked for our mascot instead, in our colours. The text scrolls on the left (at the bottom on phones), one block per beat, and the scene plays each beat:

- **The street:** where the hero fades into it, the stage is the hero's street exactly: Kody on the sidewalk, small as drawn, waving, and our six room cards on the rooms, filmed straight on from where they were drawn. Each card is the room's front as the street draws it (Web, Apps, Código, Tutoriales, Sistemas, Despliegue), with its sign in the brand's font and a teal rim. Without the hero's hand-over (no scroll-driven animation), the cards stand on the floor, three on each side.
- **Hello:** as the visitor scrolls on, the camera flies in to the stage's own shot, Kody grows big, and the cards rise and gather in an arc around it, all softly lit; Kody waves.
- **Each pillar:** its rooms come forward, grow and light up (Código: web, apps, systems; Tutoriales: tutorials; Tecnología: code, deployment); Kody points at the lit ones on each side with that side's arm and looks up at them.
- **Each step:** a grid floor appears, the cards step back and dim, and Kody raises its arm with the step's number on its screen, turning a little to one side, then the other.
- **Meetings:** the rooms stay back and three new tiles grow in a row over Kody, the meeting types (a globe, a chat bubble, a "?"); Kody opens both arms.

Kody is built from rounded boxes with the drawing's measures, toon shaded with the dark ink outline, so it is still the drawn Kody. Its eyes, antenna light and the `>` on its chest glow. Cones of teal light come from above and turn bright cyan toward the meetings; a few specks float. The pillars, steps and meetings are the same words as the drawn sections (`PillarText`, `MeetingList`), which come back whenever the stage is not shown.

The earlier v2 particle story (`<i>` → `</>`) now lives only on the 404 page.

## Colour

| Token | Hex | Use |
|---|---|---|
| `abismo` | `#041119` | Footer; the ink outline of every drawing |
| `noche` | `#08202F` | Header, the hero's night sky, the steps section |
| `noche-2` | `#0C2A3D` | Raised surface on dark (other pages) |
| `tinta` | `#112E43` | Brand navy: text on light, buttons on light |
| `teal` | `#20A3AB` | Brand teal: the sign, primary buttons. **Text only on dark** |
| `teal-texto` | `#127880` | Teal for text on light |
| `brillo` | `#6FE3E8` | Light cyan: accents on dark, and the closing block (with `tinta` text) |
| `niebla` | `#EEF4F5` | Light sections (cool white, never cream) |
| `hielo` | `#DFF1F2` | Tinted cards and drawings on light |
| `agua` | `#8FD8DC` | Drawings: light teal |
| `bruma` | `#9DB4C0` | Secondary text on dark |
| `pizarra` | `#4A6577` | Secondary text on light |
| `error` | `#B3261E` | Form errors on light |

The sky's bands, the city behind the rooms and the clouds have their own shades per hour, in `workshop.css` (`.hero.sky-*`, `.is-covered`). The day sky runs from `#9FDDE1` at the top to `#E6F6F7` at the horizon. Dusk's horizon is the brand teal.

The workshop adds a few drawing-only shades in `workshop.css` and in each room in `content/workshop.ts`. The sidewalk is `#B9D3D8`, the asphalt `#061A26`, the deep teal wall `#1D4F69` and the sign's extrusion `#0A4F55`. Skin and hair tones are natural colours, and the camera's recording dot is the one small red.

Text pairs, measured (WCAG AA needs 4.5:1):

| Pair | Ratio |
|---|---|
| niebla on noche | 15.0 |
| bruma on noche | 7.7 |
| teal on noche | 5.5 |
| abismo on teal (buttons, Web sign) | 6.3 |
| tinta on brillo (closing) | 9.2 |
| tinta on white / on hielo | 14.0 / 12.0 |
| pizarra on white / niebla / hielo | 6.1 / 5.5 / 5.3 |
| pizarra on the meeting tints `#CDEEF0` / `#E1ECF3` | 5.0 / 5.1 |
| teal-texto on white / niebla | 5.2 / 4.7 |
| room signs: white on tinta, `#127880`, `#1D4F69`; tinta on agua | 14.0, 5.2, 8.8; 8.7 |
| hero text by hour (words, soft line), at the lowest band text sits on | night 14.1, 7.2; dawn 6.9, 5.1; day 10.9, 7.7; dusk 6.3, 4.9; grey day 9.5, 6.7 |
| "código" in the offer (large text, needs 3:1) | night teal 5.1; dawn and dusk brillo 5.0, 4.6; day teal-texto 4.1; grey day 3.5 |
| **teal on niebla** | **2.7. Do not use for text.** |

## Type

- **Rubik Variable** (`@fontsource-variable/rubik`, self-hosted) is the only typeface, as in Reeleando.
- Headings are a single weight: 800 for sections, 900 for the giant words (the sign, the closing). The `Headline = { light, bold }` content is rendered as one sentence.
- Headings use `text-balance`; paragraphs use `text-pretty`.

## Interaction inventory

| Where | What happens | Implementation |
|---|---|---|
| Header | Solid night bar, links underline, the teal "Agendar reunión" presses down | `SiteHeader` |
| Hero opens | While the hero stays on screen for a screen and a bit of scrolling, the logo's brackets part to beside the offer, the name fades out, the offer and the lead fade in between them, and the rooms part one room each way (the cornice parts with them). The i turns into Kody, jumps down and walks along the street (above). With the 3D stage, the hero then fades into it while still on screen, the stage pulled up under its last stretch (above). CSS scroll-driven animation only (`view-timeline`), transform and opacity; the workshop's pause button does not stop it. Without support, or with reduced motion, the hero is the still, opened picture | `.hero`, `.mark-*`, `.i-*`, `.part-left` / `.part-right`, `kody-from-i`, `kody-lands`, `.is-staged`, `kody-to-street` and `hero-hands-over` in `workshop.css`; the logo's pieces, where Kody stands over the i and the i's eyes come from `lib/logo.ts` (`logoParts`, `kodyOverI`, `eyesOnI`) |
| Sky | The sky of the visitor's hour and weather (above). When the weather arrives, a moment after the page, the colours blend into it over 1.2 s instead of jumping. The clock is read again every 5 minutes. Loops: stars twinkle, the moon breathes, the sun's rays turn once a minute, the shooting star and the satellite cross, clouds drift, rain and snow fall, the bolt flashes, the antenna's signal pulses. They pause with the workshop (off screen or paused) and stop with reduced motion. Decoration only (`aria-hidden`); the line under the tagline says it | `Sky.tsx` (`useSkyReading`, `Sky`), `content/sky.ts`, `lib/sky.ts`, `lib/sun.ts`, `GET /api/clima` (`server/weather.ts`); the low suns and the city in `Skyline` (`Workshop.tsx`) |
| Workshop | Each room loops its own drawing (page builds, notifications, typing, recording, bars, a deploy pipeline with a rocket lifting off). Bubbles take turns on an 18 s loop. A visitor jumps, the cat sleeps. | `components/home/workshop/*`, `content/workshop.ts`, motion in `workshop.css` |
| Coder | Every 10 s turns to you and waves | `.coder` keyframes |
| Rooms (click) | Each window is a button: the page publishes, the phone gets a notification, the coder waves, the presenter greets the camera, the bars jump, the cat wakes up. A `role="status"` bubble says what happened; it plays even in a paused scene | `Reaction.tsx` (`useReaction`, `Answer`), `.is-reacting` |
| Rooms (hover, focus) | Whoever is in the room turns to look at you; the cat peeks | `.sees-you`, Person's `.face-front` |
| Street | Kody strolls and idles, the robot rolls. Pointing at one (or focusing it) stops it; a click makes Kody wave with "¡Hola!" on its screen and the robot open its lid on the v1.0. The drone says what it carries | `Street.tsx`, `street` in `content/workshop.ts` |
| Drone round | The drone glides to a business (`arriving`), lowers its package on a cable while someone steps out, arm up (`lowering`), they take it in (`collected`), and the room pops its version chip and plays its click answer (`upgraded`). Then the next room; after the last, back to the first with the next version. The round stops while the workshop is paused or off screen, and with reduced motion | `lib/delivery.ts`, `useDelivery` in `Workshop.tsx`, `.receiver`, `.upgrade`, `.drone-load` |
| Eyes | Every `.eyes` in a live scene follows the pointer: one frame per pointer move, all reads before writes, off when paused, off screen or with reduced motion | `useGaze` in `LiveScene.tsx`, `lookToward` in `lib/gaze.ts` |
| Workshop on phones | Wider than the screen and scrolls sideways; starts with the coder in the middle. The street clips its movers, so the drone off screen never widens the scroll | `.scroller`, measured once on mount; `.street` |
| Pillars | Each card's room window loops as in the workshop, looks at you, and answers a click like its room | `PillarWindow`: `LiveScene` + `RoomWindow` + `Answer` |
| Pause | Every live scene (the workshop, each pillar window) has its own round button, and pauses itself off screen | `LiveScene` (IntersectionObserver), `.is-still` |
| Cards (projects, meetings) | Lift 2–4 px and get a navy ring on hover and focus. A project card's generated cover moves while pointed at or focused | Tailwind `hover:` / `focus-visible:`, `.wakes` |
| Process cards | Pointing at a step lifts its card and plays it: the chat reply slides in, the screens grow, the bar fills, the graph rises | `group` + `can-hover:group-hover:` |
| Kody keeps company | Fixed in the bottom right corner on every page. Sections and pages mark themselves as scenes (`kodyScene`); when the visitor reads one (the line 60% down the screen), Kody walks in and does its act once: says its line, shows a picture on its screen instead of its eyes (a chart, a calendar, a "?" …) and moves (points, jumps, nods, thinks, waves). After 5 s it just looks at you. It bobs while the page scrolls. A click makes it wave and tell the scene again. It stays away where no scene is marked and while a drawn Kody is on screen (`kodyStage`). Decoration only (`aria-hidden`) | `KodyCompanion.tsx` in `SiteLayout`, `lib/companion.ts`, `kodyActs` in `content/workshop.ts`, `.companion` |
| Closing | Kody stands on the right of the call to action (beside the button on phones), its arm pointing at "Agendar reunión". It looks at you, waves when you point at the button (or at it), says hello when clicked; its bubble opens to the left | `ClosingKody`, `.closing-kody` |
| FAQ | One answer open at a time; the chevron turns, the answer opens smoothly | `<details name="faq">` with `::details-content` |
| Buttons | Press down 2 px | `ui.ts` |
| Kody's stage | Scrolling plays the beats (above), easing toward where the visitor is. On the street it measures where the hero drew Kody and the rooms (`data-handover`) until the hero's screen stops staying put, and films them from there (`streetShot`, `streetCards`, `shotAt`); following the pointer comes in after the street. Kody's head and eyes follow the pointer, it bobs, it waves on hello; the cards and tiles float. The canvas fades in once it has drawn, renders only while on screen, draws at most 1.5 pixels per CSS pixel, and drops the glow and pixel density if the device cannot keep up while it is drawing. If the scene cannot load, the stage goes on without it: the text tells everything on the night background. Decoration only (`aria-hidden`): the text says it all | `components/stage/*`, `lib/stage.ts` |
| 404 | The `<i>` particles react to the pointer | `ParticleStage` (v2) |

The pillar cards and the generated project covers reuse the room drawings (`RoomWindow`), so the whole page speaks one visual language. The pillar windows move, because they sit in a `LiveScene`; a cover moves while its card is pointed at, and on its project page. Automatización covers show a back room that is not on the street (`backRooms` in `content/workshop.ts`): spreadsheets ride a belt into a machine and a finished report comes out.

## Motion rules

- **Animate:** only `transform` and `opacity`. Everything loops in CSS keyframes or transitions between CSS states. The one JavaScript motion is the eyes following the pointer (`useGaze`), because it follows input; it writes only `transform`. Kody's company (`lib/companion.ts`) and the drone's round (`lib/delivery.ts`) are state machines; the components only set state classes (and the drone's `--at`), and CSS moves things.
- **Still = finished:** every drawing's resting state is its complete picture (bubbles shown, code typed, the visitor in place). With `prefers-reduced-motion` all animation is off and nothing is missing, and the pause buttons are hidden.
- **The sky:** its loops live in the hero, outside a live scene, and pause with the workshop (`.hero:has(.workshop.is-still)`), so the pause button and leaving the screen stop them too.
- **Scope:** loops only run inside a live scene (`.live`, rendered by `LiveScene`: the workshop, the pillar windows, a project page's cover), or in a project card being pointed at (`.wakes`). Each live scene pauses when it leaves the screen and has its own pause button. To make another drawing move, wrap it in `LiveScene`; never copy the keyframes. The loops sit under `:where(…)`, so any answer to a click (`.is-reacting`) wins over them.
- **Answers:** a click's answer is a state (`.is-reacting`) with a still picture of its own, so with reduced motion the answer snaps into place and nothing is missing.
- **Units:** the workshop is one 1280-wide drawing; everything in it is measured in `--u`. Never animate `--u` itself.

## Deliberate exceptions to baseline-ui

These are deliberate. Do not "fix" them.

- **Rich motion in the hero:** the client asked for movement ("que alguien programando nos vea y nos salude"), and for the logo to open on scroll.
- **A hero that holds while it opens:** it stays on screen for about a screen of scrolling. The client asked for the logo and the rooms to part as the visitor scrolls; it is CSS only, and the still picture is complete.
- **3D, glow and light cones on Kody's stage:** the client asked for a real-time 3D scene like the reel. They stay inside the stage, in the brand's teal and cyan; the rest of the page is still flat. Its render loop is the second JavaScript motion (after the eyes): it reads only `scrollY` per frame (the text blocks are measured once and on resize) and writes only to WebGL. With reduced motion or without WebGL the drawn sections are shown instead, so nothing is missing.
- **Custom easing curves**, from emil-design-eng.
- **No gradients.** The "Construimos" progress bar is a track and a fill. The sky's bands are hard stops, flat blocks of colour, not a blend.
- **Colour that moves, once:** when the weather or the hour changes, the sky's colours (registered with `@property`) blend over 1.2 s. It is a paint transition on the hero, but it happens about once per visit, so it is not a loop.
- **Brand tokens** and a custom display scale (`clamp()` sizes) replace the Tailwind defaults.

## Don'ts

- Cream backgrounds, terracotta, purple or multicolour gradients.
- ALL-CAPS eyebrow labels above headings. (Room signs in the drawing are signage, not labels.)
- Numbers on content that is not a sequence. The process is a sequence, so it is numbered.
- Stats, clients or testimonials that ikoodev hasn't confirmed. Workshop bubbles are joys of the trade, never results.
- Vehicles on the street. A delivery scooter, a van and a truck were all tried: none of them says anything about a technology and software company, and a vehicle drawn under the people looked wrong. What moves on the street is tech, chosen by the client on a design canvas: **Kody** (the mascot), a delivery robot and a drone that delivers upgrades. They move in front of the visitors, never behind.
