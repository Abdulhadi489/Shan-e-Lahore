import { expect, test } from 'vitest'
import { dealParts, filterMenu } from './menuFilter'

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

test('reads the serving size and contents of a deal only when written the printed way', () => {
  expect(dealParts('Serves 2-3. 2 mutton boti, 1 leg piece, biryani rice.')).toEqual({
    serves: '2-3',
    contents: ['2 mutton boti', '1 leg piece', 'biryani rice'],
  })
  expect(dealParts('2-3 افراد کے لیے۔ 2 چکن بوٹی، 3 چکن چیز کباب۔')).toEqual({ serves: '2-3', contents: ['2 چکن بوٹی', '3 چکن چیز کباب'] })
  expect(dealParts('Serves 4. A platter from the grill, for sharing.')).toEqual({ serves: '4', contents: [] })
  expect(dealParts('A mutton karahi, served as a main dish.')).toEqual({ serves: null, contents: [] })
})
