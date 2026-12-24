import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Bike, PhoneCall, ShoppingBag } from 'lucide-react'
import { localized } from '../../i18n'
import { phoneLabel } from '../../lib/format'
import { formatAmount } from '../../lib/money'
import { menuImageUrl } from '../../lib/images'
import { useBranch } from '../../app/useBranch'
import { ItemDialog } from '../menu/ItemDialog'
import { DishPhoto, ItemCard } from '../menu/MenuPage'
import { useMenu, type MenuCategory, type MenuItem } from '../menu/useMenu'
import heroKarahi from '../../assets/hero-karahi.webp'
import sketch from '../../assets/lahore-sketch.svg'
import { ShopVideo } from './ShopVideo'

const photoOf = (category: MenuCategory) => category.items.find((item) => item.image_path)?.image_path

const steps = [
  { icon: ShoppingBag, title: 'home.stepOrder', body: 'home.stepOrderBody' },
  { icon: PhoneCall, title: 'home.stepCall', body: 'home.stepCallBody' },
  { icon: Bike, title: 'home.stepDeliver', body: 'home.stepDeliverBody' },
] as const

// One heading style for every section keeps the page calm and consistent.
const sectionHeading = 'font-heading text-2xl font-semibold text-ink sm:text-4xl'

export function HomePage() {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const branch = useBranch()
  const menu = useMenu()
  const [selected, setSelected] = useState<MenuItem | null>(null)

  const featured = menu.data?.flatMap((c) => c.items).filter((item) => item.is_featured) ?? []
  const deals = featured.filter((item) => item.is_deal)
  const popular = featured.filter((item) => !item.is_deal)
  const heroDish = [...deals, ...popular].find((item) => item.image_path)

  const settings = branch.data?.branch_settings
  const phone = branch.data?.phone
  const price = (amount: number) => t('price', { amount: formatAmount(amount) })

  return (
    <>
      <title>{t('brand')}</title>
      {/* Hero across the window: the food fades into the cream beside the words (above them on phones).
          The photo is flipped in Urdu, so its faded edge always faces the text. */}
      <section className="relative isolate -mx-(--page-pad) -mt-6 flex flex-col overflow-hidden bg-raised md:min-h-[clamp(24rem,35vw,36rem)] md:justify-center">
        <img
          src={heroKarahi}
          alt=""
          fetchPriority="high"
          className="h-52 w-full object-cover max-md:mask-b-from-80% sm:h-72 md:absolute md:inset-y-0 md:end-0 md:-z-10 md:h-full md:w-[62%] md:mask-l-from-72% rtl:-scale-x-100"
        />
        <div className="relative flex flex-col items-start gap-3 px-(--page-pad) pt-2 pb-6 md:w-1/2 md:py-10 lg:ps-[max(var(--page-pad),calc((100%_-_75rem)/2))]">
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-skyline opacity-40 mask-cover mask-bottom mask-no-repeat" style={{ maskImage: `url(${sketch})` }} />
          <h1 className="font-heading text-[clamp(2.5rem,1rem+5vw,6rem)] leading-none font-semibold rtl:leading-[1.8]">
            {t('home.headline')}{' '}
            <span className="block text-[1.15em] text-brand ltr:font-[Cormorant_Garamond] ltr:italic">{t('home.headlineAccent')}</span>
          </h1>
          <svg aria-hidden viewBox="0 0 300 24" className="-mt-1 w-48 text-brand md:w-72 rtl:-scale-x-100">
            <path d="M3 21C70 8 170 1 297 9C190 8 90 13 3 21Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <p className="max-w-[34rem] text-base text-ink md:text-lg">{t('home.subhead')}</p>
          {settings && !settings.delivery_enabled && <p className="font-medium text-danger">{t('home.deliveryPaused')}</p>}
          <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-2">
            {/* White on this orange passes contrast only as large bold text, so the size stays at 19 px or more. */}
            <Link to="/menu" className="flex min-h-12 items-center gap-3 rounded-control bg-brand px-6 text-[1.1875rem] font-bold text-raised rtl:text-2xl hover:bg-brand-deep active:scale-[0.98]">
              {t('home.order')}
              <ArrowRight aria-hidden className="size-5 rtl:-scale-x-100" />
            </Link>
            {phone && (
              <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 text-lg font-medium">
                <PhoneCall aria-hidden className="size-5" />
                <span dir="ltr">{phoneLabel(phone)}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[75rem]">
        {menu.data && menu.data.length > 0 && (
          <section className="mt-6 md:mt-10">
            <div className="flex items-center justify-between gap-3">
              <h2 className={sectionHeading}>{t('home.browse')}</h2>
              <Link to="/menu" className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-brand-deep sm:text-base">
                <span className="underline underline-offset-4">{t('home.fullMenu')}</span>
                <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>
            {/* Every category in one swipeable row: about two show on phones, four from 1024 px. */}
            <ul className="-mx-(--page-pad) mt-1 flex snap-x scroll-px-(--page-pad) gap-2 overflow-x-auto scrollbar-none px-(--page-pad) py-1 md:gap-4">
              {menu.data.map((category) => (
                <li key={category.id} className="w-[44%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-3rem)/4)]">
                  <Link to={`/menu#category-${category.id}`} className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-raised hover:border-brand-deep">
                    <DishPhoto imagePath={photoOf(category)} sizes="(max-width: 48rem) 50vw, 18rem" className="aspect-[2/1] w-full" />
                    <span className="flex flex-1 items-center justify-between gap-2 px-3 py-2">
                      <span>
                        <span className="block font-heading text-lg leading-snug font-semibold sm:text-xl">{localized(lng, category.name_en, category.name_ur)}</span>
                        <span className="block text-sm text-ink-muted">{t('home.dishCount', { count: category.items.length })}</span>
                      </span>
                      <ArrowRight aria-hidden className="size-5 shrink-0 text-brand rtl:-scale-x-100" />
                    </span>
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
              {popular.map((item) => (
                <li key={item.id}>
                  <ItemCard item={item} onSelect={setSelected} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6 grid overflow-hidden rounded-card border border-gold bg-raised md:mt-10 md:grid-cols-2">
          <div className="flex flex-col items-start justify-center gap-3 p-4 sm:p-8 lg:px-12">
            <h2 className={sectionHeading}>{t('brand')}</h2>
            <p className="text-ink-muted">{t('home.aboutText')}</p>
            <Link to="/about" className="inline-flex min-h-11 items-center gap-2 font-medium text-brand-deep">
              <span className="underline underline-offset-4">{t('pages.about')}</span>
              <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </Link>
          </div>
          <div className="relative isolate aspect-video md:aspect-auto md:min-h-[20rem]">
            <ShopVideo poster={heroDish?.image_path ? menuImageUrl(heroDish.image_path, 'full') : undefined} />
          </div>
        </section>

        <section className="mt-6 rounded-card border border-gold bg-raised p-4 sm:p-8 md:mt-10 lg:px-12">
          <h2 className={sectionHeading}>{t('home.how')}</h2>
          <ol className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(16rem,100%),1fr))] gap-6 md:mt-6">
            {steps.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="block font-medium">{t(title)}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{t(body)}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <ItemDialog item={selected} onClose={() => setSelected(null)} />
      </div>
    </>
  )
}