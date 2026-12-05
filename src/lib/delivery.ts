// The drone's round: it flies to a business, lowers a package, someone from the
// business comes out and collects it, the business is upgraded, and the drone
// flies on to the next one. Round after round, each package is a newer version.

export type DeliveryPhase = 'arriving' | 'lowering' | 'collected' | 'upgraded'

/** Where the round is: which business (`stop`), what is happening there, and how many packages are delivered in all. */
export type Delivery = { readonly stop: number; readonly phase: DeliveryPhase; readonly done: number }

const AFTER: { readonly [P in DeliveryPhase]: DeliveryPhase } = {
  arriving: 'lowering',
  lowering: 'collected',
  collected: 'upgraded',
  upgraded: 'arriving',
}

export const firstDelivery: Delivery = { stop: 0, phase: 'arriving', done: 0 }

/** What happens next on a street of `stops` businesses. A package counts as delivered once it upgrades the business. */
export function nextDelivery({ stop, phase, done }: Delivery, stops: number): Delivery {
  const next = AFTER[phase]
  if (next === 'arriving') return { stop: (stop + 1) % stops, phase: next, done }
  return { stop, phase: next, done: next === 'upgraded' ? done + 1 : done }
}

/** How many of the `done` packages went to the business at `stop`: they are handed out in order, one each. */
export function received(done: number, stop: number, stops: number): number {
  return Math.max(0, Math.ceil((done - stop) / stops))
}

/** The name of a business's nth package, counting from 0: v1.0, v1.1 … v1.9, v2.0. */
export function version(nth: number): string {
  return `v${1 + Math.floor(nth / 10)}.${nth % 10}`
}
