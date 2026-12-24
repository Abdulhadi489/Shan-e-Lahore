import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { localized } from '../../i18n'
import { formatAmount } from '../../lib/money'
import { timeLabel } from '../../lib/format'
import { menuImageUrl } from '../../lib/images'
import { ItemDialog } from './ItemDialog'
import { useMenu, type MenuItem } from './useMenu'
import { filterMenu } from './menuFilter'

function isSoldOut(item: MenuItem) {
  return !item.is_available || (item.variants.length > 0 && item.variants.every((v) => !v.is_available))
}

// Rectangular dish photo; the gradient stays where a dish has no photo yet. The photo is decoration (the name is
// beside it). The browser takes the 320 px card copy only where it stays sharp, else the 1200 px pop-up copy.
export function DishPhoto({ imagePath, sizes, className }: { imagePath: string | null | undefined; sizes: string; className: string }) {
  return (
    <span aria-hidden className={`relative block bg-linear-to-b from-brand-deep to-espresso ${className}`}>
      {imagePath && (
        <img
          src={menuImageUrl(imagePath, 'card')}
          srcSet={`${menuImageUrl(imagePath, 'card')} 320w, ${menuImageUrl(imagePath, 'full')} 1200w`}
          sizes={sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  )
}

export function ItemCard({ item, onSelect }: { item: MenuItem; onSelect: (item: MenuItem) => void }) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const soldOut = isSoldOut(item)
  const lowest = item.variants.length > 0 ? Math.min(...item.variants.map((v) => v.price)) : item.base_price
  const price = t('price', { amount: formatAmount(lowest) })

  // The whole card opens the dish; the "+ Add" pill only shows where to tap. On phones the card is a row with the
  // text first and the photo filling the row's height at the end (mirrored in Urdu), so several dishes fit.
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      // Outside its serving hours the dish still opens, so the pop-up can say when it can be ordered.
      disabled={soldOut && !item.servedHours}
      className="flex h-full w-full overflow-hidden rounded-card border border-line bg-raised text-start hover:border-brand-deep disabled:cursor-not-allowed max-sm:min-h-25 max-sm:flex-row-reverse sm:flex-col"
    >
      <DishPhoto imagePath={item.image_path} sizes="(max-width: 40rem) 6.5rem, 24rem" className="max-sm:w-26 max-sm:shrink-0 sm:aspect-[2/1] sm:w-full" />
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-2.5 sm:p-3">
        <span className="font-heading text-lg leading-snug font-semibold sm:text-xl">{localized(lng, item.name_en, item.name_ur)}</span>
        {item.description_en && (
          <span className="text-sm text-ink-muted max-sm:line-clamp-1">{localized(lng, item.description_en, item.description_ur)}</span>
        )}
        {/* Price and button share one row on every card. */}
        <span className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-1 font-medium">
          {item.servedHours ? (
            // Outside its serving hours (Desi Nashta): still on show with its price, but it can't be added yet.
            <>
              {item.variants.length > 1 ? t('menu.from', { price }) : price}
              <span className="text-sm text-ink-muted">
                {t('menu.servedBetween', {
                  from: timeLabel(lng, item.servedHours.from.slice(0, 5)),
                  until: timeLabel(lng, item.servedHours.until.slice(0, 5)),
                })}
              </span>
            </>
          ) : soldOut ? (
            <span className="text-danger">{t('menu.soldOut')}</span>
          ) : (
            <>
              {item.variants.length > 1 ? t('menu.from', { price }) : price}
              <span aria-hidden className="rounded-full bg-brand px-3 py-1 text-sm whitespace-nowrap text-raised">
                + {t('item.addShort')}
              </span>
            </>
          )}
        </span>
      </span>
    </button>
  )
}

export function MenuPage() {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const menu = useMenu()
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const [search, setSearch] = useState('')
  const { hash } = useLocation()
  const top = useRef<HTMLDivElement>(null)
  const loaded = Boolean(menu.data)

  // The address says which category is shown (/menu#category-<id>), so Home's category tiles and Back work.
  const selectedId = menu.data?.find((category) => hash === `#category-${category.id}`)?.id
  const shown = filterMenu(menu.data ?? [], selectedId, search)

  // After a category is picked, bring the start of its list up under the header, and its chip into the swipeable row.
  useEffect(() => {
    if (!loaded || !hash) return
    top.current?.scrollIntoView()
    top.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [loaded, hash])

  const chipClass = (active: boolean) =>
    `flex min-h-11 items-center rounded-control border px-4 text-sm font-medium ${active ? 'border-ink bg-brand text-ink md:border-transparent' : 'border-line bg-raised hover:border-brand-deep md:border-transparent md:bg-transparent md:hover:bg-raised'}`

  return (
    <div className="mx-auto w-full max-w-[75rem]">
      <title>{`${t('pages.menu')} · ${t('brand')}`}</title>
      <div className="-mt-2 rounded-card border border-line bg-raised px-4 py-3 md:mt-0 md:px-7 md:py-6">
        <h1 className="font-heading text-3xl font-semibold md:text-5xl">{t('pages.menu')}</h1>
        {/* Not on phones: in Urdu it pushes the second dish off the first screen. */}
        <p className="text-ink-muted max-md:hidden">{t('menu.intro')}</p>
      </div>

      {/* Tall while loading, so the footer is not on screen to be pushed down when the dishes arrive. */}
      {menu.isPending && <p className="mt-4 min-h-[80svh]">{t('menu.loading')}</p>}
      {menu.isError && (
        <div role="alert" className="mt-4">
          <p>{t('menu.error')}</p>
          <button type="button" onClick={() => void menu.refetch()} className="mt-2 min-h-11 rounded-full border border-ink px-5">
            {t('menu.retry')}
          </button>
        </div>
      )}
      {menu.data?.length === 0 && <p className="mt-4">{t('menu.empty')}</p>}

      {menu.data && menu.data.length > 0 && (
        // Categories: a swipeable row above the dishes on phones, a side column from 768 px.
        <div ref={top} className="mt-2 scroll-mt-(--header-h) md:mt-6 md:grid md:grid-cols-[12rem_minmax(0,1fr)] md:items-start md:gap-7">
          <nav aria-label={t('menu.categories')} className="sticky top-(--header-h) z-10 -mx-(--page-pad) overflow-x-auto scrollbar-none border-b border-line bg-surface px-(--page-pad) py-2 md:top-[calc(var(--header-h)+1rem)] md:-m-1 md:max-h-[calc(100dvh-var(--header-h)-6rem)] md:overflow-y-auto md:scrollbar-thin md:border-0 md:bg-transparent md:p-1">
            <p aria-hidden className="mb-2 px-4 font-medium max-md:hidden">{t('menu.categoriesTitle')}</p>
            <ul className="flex gap-2 whitespace-nowrap md:flex-col md:gap-1 md:whitespace-normal">
              <li>
                <Link to="/menu#all" replace aria-current={selectedId ? undefined : 'true'} className={chipClass(!selectedId)}>
                  {t('menu.all')}
                </Link>
              </li>
              {menu.data.map((category) => (
                <li key={category.id}>
                  <Link to={`/menu#category-${category.id}`} replace aria-current={category.id === selectedId ? 'true' : undefined} className={chipClass(category.id === selectedId)}>
                    {localized(lng, category.name_en, category.name_ur)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <label className="mt-2 flex items-center gap-2 rounded-control border border-line bg-raised px-3 focus-within:outline-2 focus-within:outline-brand-deep md:mt-0">
              <Search aria-hidden className="size-5 shrink-0 text-ink-muted" />
              <span className="sr-only">{t('menu.search')}</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('menu.search')}
                className="min-h-11 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-ink-muted"
              />
            </label>

            <div aria-live="polite">
              {shown.length === 0 && <p className="mt-4">{t('menu.noMatches')}</p>}
            </div>
            {shown.map((category) => (
              <section key={category.id} className="mt-4 md:mt-6">
                <h2 className="font-heading text-2xl font-semibold md:text-3xl">{localized(lng, category.name_en, category.name_ur)}</h2>
                {/* Outside its serving hours a section stays fully readable; each card says when its dish can be ordered. */}
                <ul className="mt-2 grid gap-2 sm:grid-cols-2 sm:gap-4 md:mt-3 lg:grid-cols-3">
                  {category.items.map((item) => (
                    <li key={item.id}>
                      <ItemCard item={item} onSelect={setSelected} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      <ItemDialog item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
