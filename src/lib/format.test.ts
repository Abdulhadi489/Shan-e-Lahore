import { expect, it } from 'vitest'
import { dailyHours, fromLahoreInput, toLahoreInput } from './format'

it('converts between database times and Lahore date-time inputs', () => {
  expect(toLahoreInput('2026-10-19T19:00:00+00:00')).toBe('2026-10-20T00:00')
  expect(fromLahoreInput('2026-10-20T00:00')).toBe('2026-10-19T19:00:00.000Z')
  expect(fromLahoreInput(toLahoreInput('2026-12-31T23:30:00Z'))).toBe('2026-12-31T23:30:00.000Z')
})

it('gives one set of hours only when every day of the week has the same', () => {
  const week = Array.from({ length: 7 }, (_, weekday) => ({ weekday, open_time: '04:00:00', close_time: '03:00:00', is_closed: false }))
  expect(dailyHours(week)).toBe(week[0])
  expect(dailyHours(week.slice(1))).toBeNull()
  expect(dailyHours(week.map((day) => (day.weekday === 5 ? { ...day, close_time: '02:00:00' } : day)))).toBeNull()
  expect(dailyHours(week.map((day) => (day.weekday === 0 ? { ...day, is_closed: true } : day)))).toBeNull()
})
