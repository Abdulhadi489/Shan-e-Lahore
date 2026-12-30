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
import { dealParts, filterMenu } from './menuFilter'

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

// The whole card opens the dish; the "+ Add to cart" pill only shows where to tap. On phones the card is a row with
// the text first and the photo filling the row's height at the end (mirrored in Urdu), so several dishes fit.
// large: the home page's deal cards, photo on top at every width, contents as bullets.
export function ItemCard({ item, onSelect, large = false }: { item: MenuItem; onSelect: (item: MenuItem) => void; large?: boolean }) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const soldOut = isSoldOut(item)
  const lowest = item.variants.length > 0 ? Math.min(...item.variants.map((v) => v.price)) : item.base_price
  const amount = t('price', { amount: formatAmount(lowest) })
  const price = item.variants.length > 1 ? t('menu.from', { price: amount }) : amount
  const description = item.description_en ? localized(lng, item.description_en, item.description_ur) : ''
  const deal = item.is_deal ? dealParts(description) : null
  const badge = deal?.serves ? t('home.serves', { people: deal.serves }) : item.is_featured && !item.is_deal ? t('home.popular') : null

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      // Outside its serving hours the dish still opens, so the pop-up can say when it can be ordered.
      disabled={soldOut && !item.servedHours}
      className={`group flex h-full w-full overflow-hidden rounded-card border border-line bg-raised text-start hover:border-brand-deep disabled:cursor-not-allowed ${large ? 'flex-col' : 'max-sm:min-h-28 max-sm:flex-row-reverse sm:flex-col'}`}
    >
      <span className={`relative flex ${large ? '' : 'max-sm:w-28 max-sm:shrink-0'}`}>
        <DishPhoto
          imagePath={item.image_path}
          sizes={large ? '(max-width: 48rem) 100vw, 32rem' : '(max-width: 40rem) 7rem, 24rem'}
          className={large ? 'aspect-[2/1] w-full md:aspect-[16/10]' : 'w-full sm:aspect-[4/3]'}
        />
        {badge && (
          <span className="absolute start-2 top-2 rounded-full bg-brand-deep px-2 text-xs leading-6 font-medium whitespace-nowrap text-raised rtl:leading-8 ltr:uppercase ltr:tracking-wider">
            {badge}
          </span>
        )}
      </span>
      <span className={`flex min-w-0 flex-1 flex-col gap-1 p-2.5 ${large ? 'sm:p-5' : 'sm:p-4'}`}>
        <span className="flex flex-wrap items-start justify-between gap-x-3">
          <span className={`font-heading leading-snug font-semibold ${large ? 'text-xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>
            {localized(lng, item.name_en, item.name_ur)}
          </span>
          {(item.servedHours || !soldOut) && <span className={`ms-auto font-medium whitespace-nowrap text-brand-deep ${large ? '' : 'max-sm:hidden'}`}>{price}</span>}
        </span>
        {large && deal && deal.contents.length > 0 ? (
          <span className="grid grid-cols-2 gap-x-3 ps-4 text-sm text-ink-muted">
            {deal.contents.map((part) => (
              <span key={part} className="list-item list-disc marker:text-brand-deep">{part}</span>
            ))}
          </span>
        ) : (
          description && <span className="line-clamp-2 text-sm text-ink-muted max-sm:line-clamp-1">{description}</span>
        )}
        {/* On phones the small cards put the price and a short button on one row, so two dishes fit on a screen. */}
        <span className={`mt-auto block pt-1 sm:pt-3 ${large ? '' : 'max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:justify-between max-sm:gap-x-2'}`}>
          {!large && (item.servedHours || !soldOut) && <span className="font-medium whitespace-nowrap text-brand-deep sm:hidden">{price}</span>}
          {item.servedHours ? (
            // Outside its serving hours (Desi Nashta): still on show with its price, but it can't be added yet.
            <span className="text-sm text-ink-muted">
              {t('menu.servedBetween', {
                from: timeLabel(lng, item.servedHours.from.slice(0, 5)),
                until: timeLabel(lng, item.servedHours.until.slice(0, 5)),
              })}
            </span>
          ) : soldOut ? (
            <span className="font-medium text-danger">{t('menu.soldOut')}</span>
          ) : (
            <span
              aria-hidden
              className={`block rounded-full border border-brand-deep px-3 text-center text-xs font-medium ltr:uppercase ltr:tracking-[0.12em] ${large ? 'bg-brand-deep py-3 text-raised group-hover:bg-espresso' : 'py-1.5 max-sm:rtl:py-0 text-brand-deep group-hover:bg-brand-deep group-hover:text-raised sm:py-2.5'}`}
            >
              +{' '}
              {large ? (
                t('item.addWithPrice', { price })
              ) : (
                <>
                  <span className="sm:hidden">{t('item.addShort')}</span>
                  <span className="max-sm:hidden">{t('item.add')}</span>
                </>
              )}
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

// Category pills with a count bubble, shared by the menu page and the home page.
export const pillClass = (active: boolean) =>
  `flex min-h-11 items-center justify-between gap-2 rounded-full border ps-4 pe-2 text-sm font-medium ${active ? 'border-brand-deep bg-brand-deep text-raised' : 'border-line bg-raised hover:border-brand-deep'}`

export function PillCount({ active, count }: { active: boolean; count: number }) {
  return (
    <span className={`min-w-7 shrink-0 rounded-full px-2 text-center text-xs leading-6 ${active ? 'bg-raised text-ink' : 'bg-peach text-ink-muted'}`}>
      {count}
    </span>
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
          <button type="button" onClick={() => void menu.refetch()} className="btn-secondary mt-2">
            {t('menu.retry')}
          </button>
        </div>
      )}
      {menu.data?.length === 0 && <p className="mt-4">{t('menu.empty')}</p>}

      {menu.data && menu.data.length > 0 && (
        // Categories: a swipeable row above the dishes on phones, a side column from 768 px.
        <div ref={top} className="mt-2 scroll-mt-(--header-h) md:mt-6 md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:items-start md:gap-7">
          <nav aria-label={t('menu.categories')} className="sticky top-(--header-h) z-10 -mx-(--page-pad) overflow-x-auto scrollbar-none border-b border-line bg-surface px-(--page-pad) py-2 md:top-[calc(var(--header-h)+1rem)] md:-m-1 md:max-h-[calc(100dvh-var(--header-h)-6rem)] md:overflow-y-auto md:scrollbar-thin md:border-0 md:bg-transparent md:p-1">
            <p aria-hidden className="mb-2 px-4 font-medium max-md:hidden">{t('menu.categoriesTitle')}</p>
            <ul className="flex gap-2 whitespace-nowrap md:flex-col md:gap-1 md:whitespace-normal">
              <li>
                <Link to="/menu#all" replace aria-current={selectedId ? undefined : 'true'} className={pillClass(!selectedId)}>
                  {t('menu.all')}
                  <PillCount active={!selectedId} count={menu.data.reduce((sum, category) => sum + category.items.length, 0)} />
                </Link>
              </li>
              {menu.data.map((category) => (
                <li key={category.id}>
                  <Link to={`/menu#category-${category.id}`} replace aria-current={category.id === selectedId ? 'true' : undefined} className={pillClass(category.id === selectedId)}>
                    {localized(lng, category.name_en, category.name_ur)}
                    <PillCount active={category.id === selectedId} count={category.items.length} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <label className="mt-2 flex items-center gap-2 rounded-full border border-line bg-raised px-4 focus-within:outline-2 focus-within:outline-brand-deep md:mt-0">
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
                <ul className="mt-2 grid gap-3 sm:grid-cols-2 sm:gap-4 md:mt-3 lg:grid-cols-3">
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
