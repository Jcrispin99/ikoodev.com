// The 3D scene behind the stage's text (KodyStage.tsx), loaded on its own.
// Every frame it works out how far down the beats the visitor is (the blocks
// are measured once, then only scrollY is read), eases toward it, asks
// lib/stage.ts for the scene there and copies it onto the meshes. It renders
// only while on screen, and drops the glow and the pixel density if the
// device cannot keep up.
//
// Where the hero hands its street over (workshop.css), the stage first lies
// under the hero's last screen: it measures where the hero has drawn Kody and
// the rooms, and films its own Kody and cards from there, exactly on them, so
// the hero fades into the same street. Then the camera flies to the stage's
// own shot.
import { PerformanceMonitor, RoundedBox, Sparkles } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { AdditiveBlending, Color, ConeGeometry, DoubleSide, Fog, GridHelper, Group, MathUtils, Mesh, MeshBasicMaterial, ShaderMaterial } from 'three'
import { meetingTypes } from '../../content/booking'
import { site } from '../../content/site'
import { handoverSelector, litRooms, stage } from '../../content/stage'
import { workshopRooms } from '../../content/workshop'
import {
  beatNear,
  beatPosition,
  CARD,
  shotAt,
  STAGE_FOV,
  stageAt,
  stageFrame,
  stageOf,
  stageShot,
  streetCards,
  streetShot,
  TILE_SIZE,
  type Box,
  type Scene,
  type Shot,
  type Tile as Spot,
} from '../../lib/stage'
import { INK } from '../home/workshop/Drawings'
import { glow, Kody3D, useKodyRig, type KodyRig } from './Kody3D'
import { cardTexture, glyphTexture } from './textures'

const NIGHT = '#08202f'
/** The visitor reads in the middle of the screen. */
const READ_AT = 0.5
const TEAL = new Color(INK.teal)
const BRILLO = new Color(INK.brillo)

/** Whether the hero hands its street over to the stage: where the page plays the hero on scroll (workshop.css). */
const HANDED_OVER = CSS.supports('animation-timeline: view()')
/** How far the stage moves from the street before what the hero drew is left behind: its screen stops staying put soon after. */
const STREET_HELD = 0.2

/**
 * Whether the element shows on screen. Under the hero, which hides it until it fades, it only counts from when it
 * reaches the top half: soon enough to be drawn when the hero starts fading, without drawing all the while.
 */
function useOnScreen(element: RefObject<HTMLElement | null>): boolean {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const target = element.current
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), { rootMargin: HANDED_OVER ? '0px 0px -50% 0px' : '0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [element])
  return seen
}

/** The box of an element on the page, from the top left of `canvas`. */
const boxIn = (canvas: DOMRect, element: Element): Box => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { left: left - canvas.left, top: top - canvas.top, width, height }
}

/** The street the hero has drawn, as the stage films it: the shot that sees its Kody and a card on each room. Null if there is none. */
function streetDrawn(canvas: HTMLCanvasElement): { shot: Shot; cards: Spot[] } | null {
  const kody = document.querySelector(handoverSelector('kody'))
  if (!HANDED_OVER || !kody) return null
  const frame = canvas.getBoundingClientRect()
  const screen = { width: frame.width, height: frame.height }
  const shot = streetShot(boxIn(frame, kody), screen)
  const rooms = [...document.querySelectorAll(handoverSelector('room'))].map((room) => boxIn(frame, room))
  return { shot, cards: streetCards(rooms, shot, screen) }
}

/** The middle of each beat's text block, in page pixels: measured once and again when the layout changes. */
function useBeatCenters(track: RefObject<HTMLElement | null>): RefObject<number[]> {
  const centers = useRef<number[]>([])
  useEffect(() => {
    const element = track.current
    if (!element) return
    const measure = () => {
      centers.current = [...element.querySelectorAll<HTMLElement>('[data-beat]')].map((block) => {
        const { top, height } = block.getBoundingClientRect()
        return top + window.scrollY + height / 2
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [track])
  return centers
}

/** Where the pointer is, from -1 to 1 across the window (y up). */
function usePointer(): RefObject<{ x: number; y: number }> {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: 1 - (event.clientY / window.innerHeight) * 2 }
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return pointer
}

type TileParts = { group: Group | null; rim: MeshBasicMaterial | null; icon: MeshBasicMaterial | null }

/** A room's card: the room's front as on the street, on a lit rim. */
function Card({ parts, picture }: { parts: TileParts; picture: ReturnType<typeof cardTexture> }) {
  return (
    <group ref={(group) => void (parts.group = group)}>
      <RoundedBox args={[CARD.width + 0.07, CARD.height + 0.07, 0.05]} radius={0.05} smoothness={4} position={[0, 0, -0.04]}>
        <meshBasicMaterial ref={(material) => void (parts.rim = material)} toneMapped={false} />
      </RoundedBox>
      <mesh>
        <planeGeometry args={[CARD.width, CARD.height]} />
        <meshBasicMaterial ref={(material) => void (parts.icon = material)} map={picture} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** A meeting's glass tile, with a lit rim and its picture. */
function Tile({ parts, picture }: { parts: TileParts; picture: ReturnType<typeof glyphTexture> }) {
  return (
    <group ref={(group) => void (parts.group = group)}>
      <RoundedBox args={[TILE_SIZE + 0.08, TILE_SIZE + 0.08, 0.06]} radius={0.16} smoothness={4} position={[0, 0, -0.05]}>
        <meshBasicMaterial ref={(material) => void (parts.rim = material)} toneMapped={false} />
      </RoundedBox>
      <RoundedBox args={[TILE_SIZE, TILE_SIZE, 0.12]} radius={0.14} smoothness={4}>
        <meshBasicMaterial color="#0f3347" transparent opacity={0.88} />
      </RoundedBox>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[TILE_SIZE * 0.78, TILE_SIZE * 0.78]} />
        <meshBasicMaterial ref={(material) => void (parts.icon = material)} map={picture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

const beamShader = {
  uniforms: { color: { value: new Color() }, strength: { value: 0.6 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying float vFacing;
    void main() {
      vUv = uv;
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      // How squarely the cone faces the camera, 0 at its rims. Lengths are kept off zero: normalize(0) is NaN.
      vec3 n = normalMatrix * normal;
      vFacing = abs(dot(n, -view.xyz)) / max(length(n) * length(view.xyz), 1e-6);
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform float strength;
    varying vec2 vUv;
    varying float vFacing;
    void main() {
      // pow() of anything below zero is NaN on some GPUs (Apple's among them), and interpolation can dip a hair
      // below zero at the cone's base. One NaN pixel is enough for the bloom to spread black squares over the stage.
      float along = pow(clamp(vUv.y, 0.0, 1.0), 2.4);
      float soft = pow(clamp(vFacing, 0.0, 1.0), 2.2);
      gl_FragColor = vec4(color * strength * along * soft, 1.0);
      #include <colorspace_fragment>
    }`,
}

/** Where each beam comes from, high and behind, and where it lands around Kody. */
const BEAMS = [
  { from: [-5, 9, -6], to: [-1.3, 0, 0.6] },
  { from: [-2, 10, -7], to: [-0.5, 0, 0.3] },
  { from: [0.6, 10, -7], to: [0.3, 0, 0.4] },
  { from: [3, 9.5, -6], to: [1.1, 0, 0.3] },
  { from: [5.5, 8.5, -5], to: [1.7, 0, 0.7] },
] as const

function useBeamGeometry() {
  return useMemo(() => {
    const length = 12
    const cone = new ConeGeometry(1.3, length, 40, 1, true)
    cone.translate(0, -length / 2, 0)
    cone.rotateX(-Math.PI / 2)
    return cone
  }, [])
}

/** The spot of light Kody stands in. */
const spotShader = {
  uniforms: { color: { value: new Color() } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    varying vec2 vUv;
    void main() {
      float fall = 1.0 - smoothstep(0.0, 0.5, distance(vUv, vec2(0.5)));
      gl_FragColor = vec4(color * fall * 0.55, 1.0);
      #include <colorspace_fragment>
    }`,
}

function Show({ track }: { track: RefObject<HTMLElement | null> }) {
  const show = useMemo(
    () =>
      stageOf({
        rooms: workshopRooms.length,
        pillars: site.pillars.map((pillar) => litRooms(pillar.id)),
        steps: site.process.steps.length,
        meetings: meetingTypes.length,
      }),
    [],
  )
  // The rooms' cards and the meetings' tiles, as the scene lists them.
  const fronts = useMemo(() => workshopRooms.map(cardTexture), [])
  const glyphs = useMemo(() => meetingTypes.map((type) => glyphTexture(stage.meetingGlyphs[type.id])), [])
  const cards = useMemo<TileParts[]>(() => fronts.map(() => ({ group: null, rim: null, icon: null })), [fronts])
  const tiles = useMemo<TileParts[]>(() => glyphs.map(() => ({ group: null, rim: null, icon: null })), [glyphs])
  const kody = useKodyRig()
  const centers = useBeatCenters(track)
  const pointer = usePointer()
  const beams = useRef<(Mesh | null)[]>([])
  const beamMaterials = useMemo(() => BEAMS.map(() => new ShaderMaterial({ ...beamShader, uniforms: { color: { value: new Color() }, strength: { value: 0.6 } }, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide })), [])
  const spot = useMemo(() => new ShaderMaterial({ ...spotShader, uniforms: { color: { value: new Color() } }, transparent: true, depthWrite: false, blending: AdditiveBlending }), [])
  const grid = useRef<GridHelper>(null)
  const beamGeometry = useBeamGeometry()
  const position = useRef<number | null>(null)
  const street = useRef<ReturnType<typeof streetDrawn>>(null)
  const look = useRef({ x: 0, y: 0 })
  const light = useMemo(() => new Color(), [])
  const { camera, size, gl } = useThree()
  const frame = stageFrame(size.width / size.height)

  useFrame((state, delta) => {
    const target = beatPosition(centers.current, window.scrollY + window.innerHeight * READ_AT)
    position.current = position.current === null ? target : MathUtils.damp(position.current, target, 5, delta)
    // The hero's drawing only holds still while its screen does: measured until then, kept after.
    if (target < STREET_HELD) street.current = streetDrawn(gl.domElement)
    const scene = stageAt(show, position.current, street.current?.cards)
    const shot = shotAt(position.current, stageShot(size.width / size.height), street.current?.shot ?? null)
    // On the street the camera stays exactly on the hero's drawing; following the pointer comes in after it.
    const follow = street.current ? MathUtils.clamp(position.current, 0, 1) : 1
    const near = beatNear(show, position.current)
    const time = state.clock.elapsedTime
    look.current.x = MathUtils.damp(look.current.x, pointer.current.x, 4, delta)
    look.current.y = MathUtils.damp(look.current.y, pointer.current.y, 4, delta)
    light.copy(TEAL).lerp(BRILLO, scene.light)

    pose(kody, scene, time, look.current, near.kind === 'step' ? near.index + 1 : null)

    // A card's front is the room's own colours: lit, it only brightens a little. A tile's glyph glows.
    scene.rooms.forEach((spot, i) => place(cards[i]!, spot, i, time, light, 0.55 + spot.glow * 0.5))
    scene.meetings.forEach((spot, i) => place(tiles[i]!, spot, scene.rooms.length + i, time, light, 0.55 + spot.glow * 1.7))

    beams.current.forEach((beam, i) => {
      if (!beam) return
      const { to } = BEAMS[i]!
      beam.lookAt(to[0] + frame.kodyX + Math.sin(time * 0.35 + i * 1.3) * 0.5, to[1], to[2])
      const material = beamMaterials[i]!
      material.uniforms.color!.value.copy(light)
      material.uniforms.strength!.value = 0.7 + scene.light * 0.35 + Math.sin(time * 0.8 + i) * 0.08
    })
    spot.uniforms.color!.value.copy(light)
    if (grid.current) grid.current.material.opacity = scene.floor * 0.4

    camera.position.set(frame.kodyX + shot.eye.x + look.current.x * 0.3 * follow, shot.eye.y + look.current.y * 0.15 * follow, shot.eye.z)
    camera.lookAt(frame.kodyX + shot.at.x, shot.at.y, shot.at.z)
    // Far things fade into the night, however far the camera stands; Kody and its cards never do.
    if (state.scene.fog instanceof Fog) {
      state.scene.fog.near = shot.eye.z + 3
      state.scene.fog.far = shot.eye.z + 28
    }
  })

  return (
    <>
      <fog attach="fog" args={[NIGHT, frame.distance + 3, frame.distance + 28]} />
      <group position={[frame.kodyX, 0, 0]}>
        <Kody3D rig={kody} />
        {cards.map((parts, i) => (
          <Card key={i} parts={parts} picture={fronts[i]!} />
        ))}
        {tiles.map((parts, i) => (
          <Tile key={i} parts={parts} picture={glyphs[i]!} />
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.2]} material={spot}>
          <circleGeometry args={[1.6, 48]} />
        </mesh>
        <gridHelper
          ref={grid}
          args={[40, 40, INK.teal, INK.teal]}
          onUpdate={({ material }: GridHelper) => {
            material.transparent = true
            material.opacity = 0
            material.depthWrite = false
          }}
        />
        <Sparkles count={60} scale={[9, 5, 5]} position={[0, 2.6, -1]} size={3} speed={0.25} color={INK.brillo} opacity={0.7} />
      </group>
      {BEAMS.map(({ from }, i) => (
        <mesh key={i} ref={(mesh) => void (beams.current[i] = mesh)} position={[from[0] + frame.kodyX, from[1], from[2]]} geometry={beamGeometry} material={beamMaterials[i]} />
      ))}
    </>
  )
}

/** Puts a card or tile where the scene has it, floating a little (`i` keeps each on its own beat), lit by `glow`. */
function place({ group, rim, icon }: TileParts, spot: Spot, i: number, time: number, light: Color, face: number) {
  if (!group) return
  group.visible = spot.scale > 0.01
  group.position.set(spot.x, spot.y + Math.sin(time * 1.3 + i * 2) * 0.06, spot.z)
  group.scale.setScalar(Math.max(spot.scale, 0.01))
  group.rotation.set(Math.sin(time * 0.7 + i) * 0.08, Math.sin(time * 0.5 + i * 1.7) * 0.22, 0)
  rim?.color.copy(light).multiplyScalar(0.45 + spot.glow * 2.6)
  icon?.color.setScalar(face)
}

/** Copies the scene onto Kody, with what lives on top of it: the bob, the wave, following the pointer, the antenna's pulse. */
function pose(kody: KodyRig, scene: Scene, time: number, look: { x: number; y: number }, count: number | null) {
  kody.root.current?.rotation.set(0, scene.turn, 0)
  if (kody.body.current) kody.body.current.position.y = Math.sin(time * 2.2) * 0.025
  kody.head.current?.rotation.set(-scene.head.tilt - look.y * 0.12, scene.head.turn + look.x * 0.25, 0)
  kody.eyes.current?.position.set(look.x * 0.05, 0.4 + look.y * 0.03, 0.37)
  const { left, right } = scene.arms
  kody.arms.left.current?.rotation.set(left.x, 0, left.z)
  kody.arms.right.current?.rotation.set(right.x, 0, right.z + Math.sin(time * 9) * 0.28 * scene.wave)
  kody.light.current?.scale.setScalar(1 + Math.sin(time * 3) * 0.1)
  if (kody.eyes.current) kody.eyes.current.visible = count === null
  kody.numbers.current.forEach((number, i) => {
    if (number) number.visible = count === i + 1
  })
}

/** Tells once the scene has drawn a couple of frames, so the canvas never shows half-ready. */
function Drawn({ onDrawn }: { onDrawn: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 2) onDrawn()
  })
  return null
}

function Glow() {
  const { size } = useThree()
  return (
    <EffectComposer multisampling={size.width < 768 ? 0 : 4}>
      <Bloom mipmapBlur intensity={1.4} luminanceThreshold={0.95} luminanceSmoothing={0.25} />
    </EffectComposer>
  )
}

export default function StageCanvas({ track }: { track: RefObject<HTMLElement | null> }) {
  const holder = useRef<HTMLDivElement>(null)
  const seen = useOnScreen(holder)
  const [rich, setRich] = useState(true)
  const [drawn, setDrawn] = useState(false)
  return (
    <div ref={holder} className={`absolute inset-0 transition-opacity duration-700 ease-out ${drawn ? 'opacity-100' : 'opacity-0'}`}>
      <Canvas
        flat
        dpr={rich ? [1, 1.5] : 1}
        frameloop={seen ? 'always' : 'never'}
        camera={{ fov: STAGE_FOV, near: 0.1, far: 120, position: [0, 2.5, 9] }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        {/* Only while drawing: off screen no frames come, and it would read that pause as a slow device. */}
        {seen && <PerformanceMonitor onIncline={() => setRich(true)} onDecline={() => setRich(false)} flipflops={3} onFallback={() => setRich(false)} />}
        <color attach="background" args={[NIGHT]} />
        <ambientLight intensity={1.2} />
        <directionalLight position={[-4, 6, 6]} intensity={2.2} />
        <directionalLight position={[3, 4, -5]} intensity={1.6} color={glow(INK.brillo, 1)} />
        <Show track={track} />
        <Drawn onDrawn={() => setDrawn(true)} />
        {rich && <Glow />}
      </Canvas>
    </div>
  )
}
