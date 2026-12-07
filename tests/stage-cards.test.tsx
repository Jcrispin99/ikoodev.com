import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RoomFacade, roomSign } from '../src/components/home/workshop/Workshop'
import { facadeFile } from '../src/components/stage/textures'
import { workshopRooms } from '../src/content/workshop'

describe('a room card on the stage', () => {
  it.each(workshopRooms.map((room) => [room.id, room] as const))(
    'shows the %s room as the street draws it, without its sign',
    async (_, room) => {
      const file = new DOMParser().parseFromString(await facadeFile(room), 'image/svg+xml')
      const card = file.documentElement
      const street = render(<RoomFacade room={room} signed={false} />).container.querySelector('svg')!

      expect(file.querySelector('parsererror')).toBeNull()
      expect(card.namespaceURI).toBe('http://www.w3.org/2000/svg')
      expect([card.getAttribute('width'), card.getAttribute('height')]).toEqual(['384', '540'])
      expect(card.getAttribute('viewBox')).toBe(street.getAttribute('viewBox'))
      expect(card.querySelectorAll(':not(style)').length).toBe(street.querySelectorAll('*').length)
      expect(card.querySelector('style')?.textContent).toContain('.face-front')
      expect(card.textContent).not.toContain(roomSign(room).label)
    },
  )
})
