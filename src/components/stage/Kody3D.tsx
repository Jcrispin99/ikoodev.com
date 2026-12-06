// Kody in 3D, built from rounded boxes as it is drawn (Street.tsx): a head with
// a screen for a face, an antenna, a teal body with the logo's ">" on its
// chest, short dark arms with round hands, dark legs and teal feet. Toon
// shading and a dark ink outline keep it in the page's flat drawing style; its
// eyes, antenna light and chevron glow. Measures follow the drawing (1 unit of
// the drawing = 0.02 here), so it is about 2.4 tall, as lib/stage.ts expects.
// It holds no state: StageCanvas moves the parts through the rig every frame.
import { Outlines, RoundedBox } from '@react-three/drei'
import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { Color, DataTexture, Group, Mesh, NearestFilter, RedFormat } from 'three'
import { SHOULDERS } from '../../lib/stage'
import { INK } from '../home/workshop/Drawings'
import { DARK } from '../home/workshop/Person'
import { numberTexture } from './textures'

/** Three flat tones of shade, like a drawing. */
const ramp = (() => {
  const texture = new DataTexture(new Uint8Array([120, 195, 255]), 3, 1, RedFormat)
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
})()

/** Brighter than white, so the bloom picks it up. */
export const glow = (hex: string, strength: number) => new Color(hex).multiplyScalar(strength)
const LIT = glow(INK.brillo, 2.4)
const SCREEN = '#071722'

const Toon = ({ color }: { color: string }) => <meshToonMaterial color={color} gradientMap={ramp} />
const Ink = () => <Outlines thickness={0.035} color={DARK} />

/** A rounded box in a flat colour with an ink outline. */
function Block({ size, radius, color, position }: { size: [number, number, number]; radius: number; color: string; position: [number, number, number] }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={4} position={position}>
      <Toon color={color} />
      <Ink />
    </RoundedBox>
  )
}

export type KodyRig = {
  /** Turns the whole of Kody. */
  readonly root: RefObject<Group | null>
  /** Everything above the legs: it bobs. */
  readonly body: RefObject<Group | null>
  /** Pivots at the neck. */
  readonly head: RefObject<Group | null>
  readonly eyes: RefObject<Group | null>
  readonly light: RefObject<Mesh | null>
  /** Pivot at each shoulder; an arm hangs straight down at rest. */
  readonly arms: { readonly left: RefObject<Group | null>; readonly right: RefObject<Group | null> }
  /** The numbers 1 to 4 on the screen, all hidden while Kody shows its eyes. */
  readonly numbers: RefObject<(Mesh | null)[]>
}

export function useKodyRig(): KodyRig {
  const [root, body, head, eyes, light] = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Mesh>(null)]
  const [left, right] = [useRef<Group>(null), useRef<Group>(null)]
  const numbers = useRef<(Mesh | null)[]>([])
  return useMemo(() => ({ root, body, head, eyes, light, arms: { left, right }, numbers }), [root, body, head, eyes, light, left, right])
}

function Arm({ side, rig }: { side: keyof typeof SHOULDERS; rig: KodyRig }) {
  const { x, y, z } = SHOULDERS[side]
  return (
    <group ref={rig.arms[side]} position={[x, y, z]}>
      <mesh position={[0, -0.27, 0]}>
        <capsuleGeometry args={[0.075, 0.4, 4, 12]} />
        <Toon color={DARK} />
      </mesh>
      <mesh position={[0, -0.56, 0]}>
        <sphereGeometry args={[0.12, 20, 16]} />
        <Toon color={INK.hielo} />
        <Ink />
      </mesh>
    </group>
  )
}

function Glowing({ children, position, rotation }: { children: ReactNode; position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <mesh position={position} rotation={rotation}>
      {children}
      <meshBasicMaterial color={LIT} toneMapped={false} />
    </mesh>
  )
}

export function Kody3D({ rig }: { rig: KodyRig }) {
  const numbers = useMemo(() => [1, 2, 3, 4].map(numberTexture), [])
  return (
    <group ref={rig.root}>
      {/* legs and feet stay on the ground */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.21, 0.32, 0]}>
            <boxGeometry args={[0.22, 0.4, 0.26]} />
            <Toon color={DARK} />
          </mesh>
          <Block size={[0.42, 0.2, 0.5]} radius={0.08} color={INK.teal} position={[side * 0.23, 0.1, 0.06]} />
        </group>
      ))}

      <group ref={rig.body}>
        <Block size={[0.96, 0.8, 0.62]} radius={0.22} color={INK.teal} position={[0, 0.8, 0]} />
        {/* the logo's ">" on the chest */}
        <Glowing position={[-0.02, 0.89, 0.315]} rotation={[0, 0, -0.73]}>
          <boxGeometry args={[0.32, 0.07, 0.03]} />
        </Glowing>
        <Glowing position={[-0.02, 0.71, 0.315]} rotation={[0, 0, 0.73]}>
          <boxGeometry args={[0.32, 0.07, 0.03]} />
        </Glowing>
        <mesh position={[0, 1.24, 0]}>
          <boxGeometry args={[0.2, 0.16, 0.2]} />
          <Toon color={DARK} />
        </mesh>

        <group ref={rig.head} position={[0, 1.3, 0]}>
          <Block size={[1.12, 0.8, 0.7]} radius={0.22} color={INK.hielo} position={[0, 0.38, 0]} />
          <RoundedBox args={[0.86, 0.54, 0.06]} radius={0.1} smoothness={4} position={[0, 0.38, 0.33]}>
            <meshBasicMaterial color={SCREEN} />
          </RoundedBox>
          <group ref={rig.eyes} position={[0, 0.4, 0.37]}>
            {[-1, 1].map((side) => (
              <Glowing key={side} position={[side * 0.16, 0, 0]}>
                <capsuleGeometry args={[0.065, 0.12, 4, 12]} />
              </Glowing>
            ))}
          </group>
          {numbers.map((texture, i) => (
            <mesh key={i} ref={(mesh) => void (rig.numbers.current[i] = mesh)} position={[0, 0.38, 0.37]} visible={false}>
              <planeGeometry args={[0.5, 0.5]} />
              <meshBasicMaterial map={texture} color={LIT} transparent toneMapped={false} />
            </mesh>
          ))}
          <mesh position={[0, 0.89, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.24, 10]} />
            <Toon color={DARK} />
          </mesh>
          <mesh ref={rig.light} position={[0, 1.02, 0]}>
            <sphereGeometry args={[0.09, 20, 16]} />
            <meshBasicMaterial color={LIT} toneMapped={false} />
          </mesh>
        </group>

        <Arm side="left" rig={rig} />
        <Arm side="right" rig={rig} />
      </group>
    </group>
  )
}
