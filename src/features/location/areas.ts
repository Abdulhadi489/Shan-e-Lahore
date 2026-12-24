import { useSyncExternalStore } from 'react'

// Well-known areas of Lahore, used only to open the checkout map nearby; the customer's pin still decides the
// delivery charge. The centres are approximate and need checking by the restaurant.
export const areas = [
  { id: 'iqbal-town', name_en: 'Allama Iqbal Town', name_ur: 'علامہ اقبال ٹاؤن', lat: 31.512, lng: 74.285 },
  { id: 'anarkali', name_en: 'Anarkali', name_ur: 'انارکلی', lat: 31.5697, lng: 74.311 },
  { id: 'bahria-town', name_en: 'Bahria Town', name_ur: 'بحریہ ٹاؤن', lat: 31.368, lng: 74.185 },
  { id: 'cantt', name_en: 'Cantt', name_ur: 'کینٹ', lat: 31.52, lng: 74.39 },
  { id: 'cavalry-ground', name_en: 'Cavalry Ground', name_ur: 'کیولری گراؤنڈ', lat: 31.503, lng: 74.369 },
  { id: 'dha-1-4', name_en: 'DHA Phase 1 to 4', name_ur: 'ڈی ایچ اے فیز 1 تا 4', lat: 31.478, lng: 74.387 },
  { id: 'dha-5-8', name_en: 'DHA Phase 5 to 8', name_ur: 'ڈی ایچ اے فیز 5 تا 8', lat: 31.466, lng: 74.43 },
  { id: 'faisal-town', name_en: 'Faisal Town', name_ur: 'فیصل ٹاؤن', lat: 31.479, lng: 74.304 },
  { id: 'garden-town', name_en: 'Garden Town', name_ur: 'گارڈن ٹاؤن', lat: 31.503, lng: 74.32 },
  { id: 'garhi-shahu', name_en: 'Garhi Shahu', name_ur: 'گڑھی شاہو', lat: 31.565, lng: 74.348 },
  { id: 'gulberg', name_en: 'Gulberg', name_ur: 'گلبرگ', lat: 31.5102, lng: 74.3441 },
  { id: 'gulshan-e-ravi', name_en: 'Gulshan-e-Ravi', name_ur: 'گلشنِ راوی', lat: 31.55, lng: 74.28 },
  { id: 'ichhra', name_en: 'Ichhra', name_ur: 'اچھرہ', lat: 31.531, lng: 74.319 },
  { id: 'johar-town', name_en: 'Johar Town', name_ur: 'جوہر ٹاؤن', lat: 31.4697, lng: 74.2728 },
  { id: 'mall-road', name_en: 'Mall Road', name_ur: 'مال روڈ', lat: 31.559, lng: 74.323 },
  { id: 'model-town', name_en: 'Model Town', name_ur: 'ماڈل ٹاؤن', lat: 31.4834, lng: 74.326 },
  { id: 'mughalpura', name_en: 'Mughalpura', name_ur: 'مغلپورہ', lat: 31.565, lng: 74.375 },
  { id: 'sabzazar', name_en: 'Sabzazar', name_ur: 'سبزہ زار', lat: 31.524, lng: 74.273 },
  { id: 'samanabad', name_en: 'Samanabad', name_ur: 'سمن آباد', lat: 31.539, lng: 74.297 },
  { id: 'shadman', name_en: 'Shadman', name_ur: 'شادمان', lat: 31.539, lng: 74.329 },
  { id: 'shahdara', name_en: 'Shahdara', name_ur: 'شاہدرہ', lat: 31.62, lng: 74.29 },
  { id: 'thokar', name_en: 'Thokar Niaz Baig', name_ur: 'ٹھوکر نیاز بیگ', lat: 31.472, lng: 74.242 },
  { id: 'township', name_en: 'Township', name_ur: 'ٹاؤن شپ', lat: 31.451, lng: 74.306 },
  { id: 'valencia', name_en: 'Valencia Town', name_ur: 'ویلنشیا ٹاؤن', lat: 31.405, lng: 74.259 },
  { id: 'walled-city', name_en: 'Walled City', name_ur: 'اندرون لاہور', lat: 31.582, lng: 74.323 },
  { id: 'wapda-town', name_en: 'Wapda Town', name_ur: 'واپڈا ٹاؤن', lat: 31.432, lng: 74.266 },
]

// The stored value is an area id, or "skipped" once the picker was closed without choosing.
export function parseAreaChoice(saved: string | null) {
  return saved === 'skipped' || areas.some((area) => area.id === saved) ? saved : null
}

const storageKey = 'area'
const listeners = new Set<() => void>()

function readSavedChoice() {
  try {
    return parseAreaChoice(localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

let choice = readSavedChoice()

export function chooseArea(value: string) {
  choice = parseAreaChoice(value)
  try {
    localStorage.setItem(storageKey, value)
  } catch {
    // Not remembered, but still used for this visit.
  }
  listeners.forEach((notify) => notify())
}

export function skipArea() {
  if (choice === null) chooseArea('skipped')
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useAreaChoice() {
  return useSyncExternalStore(subscribe, () => choice)
}

export function useArea() {
  const id = useAreaChoice()
  return areas.find((area) => area.id === id)
}
