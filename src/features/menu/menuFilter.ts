// The printed menu writes a deal as "Serves 2-3. 2 mutton boti, ..., biryani rice." (Urdu: "2-3 افراد کے لیے۔ ...").
// A description written any other way gives no serving size and no list, so the site shows it as it is.
export function dealParts(description: string) {
  const [, english, urdu, rest = ''] =
    /^\s*(?:Serves\s+(\d+(?:\s*[-–]\s*\d+)?)\.|(\d+(?:\s*[-–]\s*\d+)?)\s*افراد کے لیے۔)(.*)$/s.exec(description) ?? []
  const parts = rest.split(/[,،]/).map((part) => part.replace(/[.۔]\s*$/, '').trim()).filter(Boolean)
  return { serves: english ?? urdu ?? null, contents: parts.length > 1 && /^\d/.test(parts[0] ?? '') ? parts : [] }
}

type Named = { name_en: string; name_ur: string | null }

// The menu page's category chips and search box. A dish matches by its own name or its category's, in either language.
export function filterMenu<C extends Named & { id: string; items: Named[] }>(categories: C[], categoryId: string | undefined, search: string) {
  const term = search.trim().toLowerCase()
  return categories
    .filter((category) => !categoryId || category.id === categoryId)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) =>
        [item.name_en, item.name_ur, category.name_en, category.name_ur].some((name) => name?.toLowerCase().includes(term)),
      ),
    }))
    .filter((category) => category.items.length > 0)
}
