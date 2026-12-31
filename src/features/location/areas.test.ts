import { expect, test } from 'vitest'
import { areas, parseAreaChoice } from './areas'

test('only a known area id or "skipped" is read back from storage', () => {
  expect(parseAreaChoice('gulberg')).toBe('gulberg')
  expect(parseAreaChoice('skipped')).toBe('skipped')
  for (const bad of [null, '', 'karachi', 'Gulberg', '{"id":"gulberg"}']) expect(parseAreaChoice(bad)).toBeNull()
  expect(new Set(areas.map((area) => area.id)).size).toBe(areas.length)
})
