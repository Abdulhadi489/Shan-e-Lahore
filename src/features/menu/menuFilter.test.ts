import { expect, test } from 'vitest'
import { filterMenu } from './menuFilter'

const menu = [
  { id: 'k', name_en: 'Karahi', name_ur: 'کڑاہی', items: [{ name_en: 'Chicken Karahi', name_ur: null }, { name_en: 'Mutton Handi', name_ur: null }] },
  { id: 'r', name_en: 'Rice', name_ur: null, items: [{ name_en: 'Chicken Biryani', name_ur: 'چکن بریانی' }] },
]
const names = (categoryId: string | undefined, search: string) =>
  filterMenu(menu, categoryId, search).flatMap((category) => category.items.map((item) => item.name_en))

test('filters by category, dish name and category name, and drops empty categories', () => {
  expect(names(undefined, '')).toHaveLength(3)
  expect(names('r', '')).toEqual(['Chicken Biryani'])
  expect(names(undefined, ' CHICKEN ')).toEqual(['Chicken Karahi', 'Chicken Biryani'])
  expect(names(undefined, 'karahi')).toEqual(['Chicken Karahi', 'Mutton Handi'])
  expect(names(undefined, 'بریانی')).toEqual(['Chicken Biryani'])
  expect(filterMenu(menu, 'r', 'karahi')).toEqual([])
})
