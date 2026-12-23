import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { localized } from '../../i18n'
import { formatAmount } from '../../lib/money'
import { menuImageUrl } from '../../lib/images'
import { useBranch } from '../../app/useBranch'
import { ItemDialog } from '../menu/ItemDialog'
import { DishPhoto, ItemCard } from '../menu/MenuPage'
import { useMenu, type MenuCategory, type MenuItem } from '../menu/useMenu'
import { HeroVideo } from './HeroVideo'

const photoOf = (category: MenuCategory) => category.items.find((item) => item.image_path)?.image_path

// One heading style for every section keeps the page calm and consistent.
const sectionHeading = 'font-heading text-2xl font-semibold text-ink sm:text-3xl'

export function HomePage() {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const branch = useBranch()
  const menu = useMenu()
  const [selected, setSelected] = useState<MenuItem | null>(null)

  const featured = menu.data?.flatMap((c) => c.items).filter((item) => item.is_featured) ?? []
  const deals = featured.filter((item) => item.is_deal)
  const popular = featured.filter((item) => !item.is_deal)
  // Four category tiles, those with a photo first; otherwise in menu order.
  const tiles = [...(menu.data ?? [])].sort((a, b) => Number(Boolean(photoOf(b))) - Number(Boolean(photoOf(a)))).slice(0, 4)
  const heroDish = [...deals, ...popular].find((item) => item.image_path)

  const settings = branch.data?.branch_settings
  const price = (amount: number) => t('price', { amount: formatAmount(amount) })

  return (
    <div className="mx-auto w-full max-w-[75rem]">
      <title>{t('brand')}</title>
      {/* Hero card: words beside the shop video (above it on phones). */}
      <section className="grid overflow-hidden rounded-card border border-gold bg-raised md:min-h-[23rem] md:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col items-start justify-center gap-2 p-4 sm:p-8 md:gap-4 lg:px-12">
          <p className="text-sm font-medium text-brand-deep">{t('home.kicker')}</p>
          <h1 className="max-w-[11em] font-heading text-[clamp(1.875rem,1.2rem+2.6vw,3.5rem)] leading-[1.1] font-semibold rtl:leading-[1.8]">{t('home.headline')}</h1>
          <p className="max-w-[34rem] text-sm text-ink-muted sm:text-base">{t('home.subhead')}</p>
          {settings && !settings.delivery_enabled && <p className="font-medium text-danger">{t('home.deliveryPaused')}</p>}
          <Link to="/menu" className="flex min-h-11 items-center gap-2 rounded-control bg-brand px-5 font-medium text-ink hover:bg-brand-deep hover:text-raised active:scale-[0.98]">
            {t('home.order')}
            <ArrowRight aria-hidden className="size-5 rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="relative isolate h-44 md:h-auto">
          <HeroVideo poster={heroDish?.image_path ? menuImageUrl(heroDish.image_path, 'full') : undefined} />
        </div>
      </section>

      {tiles.length > 0 && (
        <section className="mt-6 md:mt-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className={sectionHeading}>{t('home.browse')}</h2>
            <Link to="/menu" className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-brand-deep underline underline-offset-4">
              {t('home.fullMenu')}
            </Link>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
            {tiles.map((category) => (
              <li key={category.id}>
                <Link to={`/menu#category-${category.id}`} className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-raised hover:border-brand-deep">
                  <DishPhoto imagePath={photoOf(category)} sizes="(max-width: 48rem) 50vw, 18rem" className="aspect-[7/3] w-full" />
                  <span className="px-3 py-2 font-heading text-lg leading-snug font-semibold">{localized(lng, category.name_en, category.name_ur)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {deals.length > 0 && (
        <section className="mt-6 md:mt-10">
          <h2 className={sectionHeading}>{t('home.deals')}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] sm:gap-5 md:mt-6">
            {deals.map((deal) => (
              <li key={deal.id}>
                {/* Arch-topped tiles echo the printed menu, with a gold hairline and card fill. */}
                <button
                  type="button"
                  onClick={() => setSelected(deal)}
                  className="flex h-full w-full flex-col items-center rounded-t-[5rem] rounded-b-card border border-gold bg-raised px-3 pt-8 pb-4 sm:rounded-t-[10rem] sm:px-6 sm:pt-12 sm:pb-6 text-center shadow-sm hover:border-brand-deep active:scale-[0.99]"
                >
                  <span className="font-heading text-lg leading-snug font-semibold text-ink sm:text-2xl">{localized(lng, deal.name_en, deal.name_ur)}</span>
                  <span className="mt-2 max-w-[38ch] text-sm text-ink-muted max-sm:line-clamp-2">{localized(lng, deal.description_en, deal.description_ur)}</span>
                  <span className="mt-auto pt-2 font-heading text-2xl font-semibold text-brand-deep sm:pt-4 sm:text-3xl">{price(deal.base_price)}</span>
                  <span className="mt-2 rounded-control bg-brand px-5 py-2 sm:mt-4 text-sm font-medium text-raised">{t('item.add')}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {popular.length > 0 && (
        <section className="mt-6 md:mt-10">
          <h2 className={sectionHeading}>{t('home.popular')}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-4">
            {popular.slice(0, 3).map((item) => (
              <li key={item.id}>
                <ItemCard item={item} onSelect={setSelected} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <ItemDialog item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}