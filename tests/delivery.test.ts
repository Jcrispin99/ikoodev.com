import { firstDelivery, nextDelivery, received, version, type Delivery } from '../src/lib/delivery'

const after = (steps: number, stops: number): Delivery =>
  Array.from({ length: steps }).reduce<Delivery>((delivery) => nextDelivery(delivery, stops), firstDelivery)

describe('the drone delivering to each business', () => {
  it('starts on its way to the first business, with nothing delivered yet', () => {
    expect(firstDelivery).toEqual({ stop: 0, phase: 'arriving', done: 0 })
  })

  it('arrives, lowers the package, has it collected, and the business is upgraded', () => {
    expect(after(1, 3)).toEqual({ stop: 0, phase: 'lowering', done: 0 })
    expect(after(2, 3)).toEqual({ stop: 0, phase: 'collected', done: 0 })
    expect(after(3, 3)).toEqual({ stop: 0, phase: 'upgraded', done: 1 })
  })

  it('then flies on to the next business, and after the last one back to the first', () => {
    expect(after(4, 3)).toEqual({ stop: 1, phase: 'arriving', done: 1 })
    expect(after(8, 3)).toEqual({ stop: 2, phase: 'arriving', done: 2 })
    expect(after(12, 3)).toEqual({ stop: 0, phase: 'arriving', done: 3 })
  })

  it('counts what each business has received', () => {
    expect(received(0, 0, 3)).toBe(0)
    expect(received(1, 0, 3)).toBe(1)
    expect(received(1, 1, 3)).toBe(0)
    expect(received(2, 1, 3)).toBe(1)
    expect(received(3, 2, 3)).toBe(1)
    expect(received(3, 0, 3)).toBe(1)
    expect(received(4, 0, 3)).toBe(2)
    expect(received(4, 1, 3)).toBe(1)
    expect(received(7, 0, 3)).toBe(3)
  })

  it('names each package by its version: the first is v1.0, the next one up, and v2.0 after v1.9', () => {
    expect(version(0)).toBe('v1.0')
    expect(version(1)).toBe('v1.1')
    expect(version(9)).toBe('v1.9')
    expect(version(10)).toBe('v2.0')
    expect(version(25)).toBe('v3.5')
  })
})
