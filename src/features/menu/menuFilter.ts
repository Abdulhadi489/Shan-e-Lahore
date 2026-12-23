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
