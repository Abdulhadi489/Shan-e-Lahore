import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Bike, BookOpen, Clock, MapPin, PhoneCall } from 'lucide-react'
import { localized } from '../../i18n'
import { phoneLabel } from '../../lib/format'
import { menuImageUrl } from '../../lib/images'
import { HoursLine } from '../../app/OpeningHoursList'
import { useBranch } from '../../app/useBranch'
import { ItemDialog } from '../menu/ItemDialog'
import { ItemCard, PillCount, pillClass } from '../menu/MenuPage'
import { useMenu, type MenuItem } from '../menu/useMenu'
import heroKarahi from '../../assets/hero-karahi.webp'
import { ShopVideo } from './ShopVideo'
import { VisitUs } from './VisitUs'

const steps = [
  { title: 'home.stepOrder', body: 'home.stepOrderBody' },
  { title: 'home.stepCall', body: 'home.stepCallBody' },
  { title: 'home.stepDeliver', body: 'home.stepDeliverBody' },
] as const

// The home menu shows one batch; the rest is on /menu, so 100+ cards are never drawn here.
const BATCH = 12

// One heading style for every section keeps the page calm and consistent.
const sectionHeading = 'font-heading text-3xl font-semibold text-ink sm:text-5xl'
const section = 'scroll-mt-(--header-h) pt-10 md:pt-16'

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-medium text-brand-deep ltr:uppercase ltr:tracking-[0.2em]">{children}</p>
}

export function HomePage() {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const branch = useBranch()
  const menu = useMenu()
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const [filter, setFilter] = useState('all')

  // Header links point at parts of this page (/#menu). They are scrolled to once the data above them is in,
  // so the place does not move afterwards.
  const { hash, key } = useLocation()
  const ready = !menu.isPending && !branch.isPending
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [ready, hash, key])

  const items = menu.data?.flatMap((category) => category.items) ?? []
  const deals = items.filter((item) => item.is_deal)
  const popular = items.filter((item) => item.is_featured && !item.is_deal)
  const category = menu.data?.find((c) => c.id === filter)
  const filtered = category?.items ?? (filter === 'popular' ? popular : [...popular, ...items.filter((item) => !popular.includes(item))])
  const poster = [...deals, ...popular].find((item) => item.image_path)?.image_path

  const pills = [
    { id: 'all', label: t('menu.all'), count: items.length },
    ...(popular.length > 0 ? [{ id: 'popular', label: t('home.popular'), count: popular.length }] : []),
    ...(menu.data ?? []).map((c) => ({ id: c.id, label: localized(lng, c.name_en, c.name_ur), count: c.items.length })),
  ]

  const settings = branch.data?.branch_settings
  const phone = branch.data?.phone

  return (
    <>
      <title>{t('brand')}</title>
      {/* Hero across the window: the photo under a dark wash, the words centred on it. */}
      <section className="relative isolate -mx-(--page-pad) -mt-6 flex min-h-[clamp(26rem,72svh,40rem)] flex-col items-center justify-center gap-4 overflow-hidden px-(--page-pad) py-12 text-center text-raised [&_:focus-visible]:outline-raised">
        <img src={heroKarahi} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-espresso/75" />
        <p className="text-sm font-medium ltr:uppercase ltr:tracking-[0.25em]">{t('home.kicker')}</p>
        <p lang="ur" dir="rtl" className="font-[Noto_Nastaliq_Urdu] text-3xl leading-[2] md:text-4xl">{t('brand', { lng: 'ur' })}</p>
        <h1 className="max-w-4xl font-heading text-[clamp(2.5rem,1rem+5vw,5.5rem)] leading-none font-semibold rtl:text-[clamp(1.875rem,1rem+3.5vw,4.5rem)] rtl:leading-[1.8]">
          {t('home.headline')}{' '}
          <span className="block text-brand ltr:font-[Cormorant_Garamond] ltr:italic">{t('home.headlineAccent')}</span>
        </h1>
        <p className="max-w-[36rem] text-base md:text-lg">{t('home.subhead')}</p>
        {settings && !settings.delivery_enabled && (
          <p className="rounded-full bg-raised px-4 py-1 font-medium text-danger">{t('home.deliveryPaused')}</p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/menu" className="btn-primary">
            {t('home.order')}
            <ArrowRight aria-hidden className="size-5 rtl:-scale-x-100" />
          </Link>
          {phone && (
            <a href={`tel:+${phone}`} className="btn bg-raised text-ink hover:bg-peach">
              <PhoneCall aria-hidden className="size-5" />
              {t('home.call')}
              <span dir="ltr">{phoneLabel(phone)}</span>
            </a>
          )}
        </div>
      </section>

      {branch.data && (
        <ul className="-mx-(--page-pad) flex flex-wrap items-center justify-center gap-x-8 gap-y-1 bg-espresso px-(--page-pad) py-3 text-center text-sm text-raised [&_svg]:me-2 [&_svg]:inline [&_svg]:size-4 [&_svg]:text-brand">
          <li>
            <Clock aria-hidden />
            <HoursLine hours={branch.data.opening_hours} />
          </li>
          <li>
            <MapPin aria-hidden />
            {localized(lng, branch.data.address_en, branch.data.address_ur)}
          </li>
          <li>
            <Bike aria-hidden />
            {t('home.promise')}
          </li>
        </ul>
      )}

      <div className="mx-auto w-full max-w-[75rem]">
        {deals.length > 0 && (
          <section id="deals" className={section}>
            <div className="text-center">
              <Eyebrow>{t('home.deals')}</Eyebrow>
              <h2 className={sectionHeading}>{t('home.dealsHeading')}</h2>
            </div>
            <ul className="mx-auto mt-5 grid max-w-5xl gap-3 md:mt-8 md:grid-cols-2 md:gap-6">
              {deals.map((deal) => (
                <li key={deal.id}>
                  <ItemCard item={deal} onSelect={setSelected} large />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="menu" className={section}>
          <Eyebrow>{t('home.menuKicker')}</Eyebrow>
          <h2 className={sectionHeading}>{t('home.menuHeading')}</h2>
          {menu.isPending && <p className="mt-4 min-h-[80svh]">{t('menu.loading')}</p>}
          {menu.isError && <p role="alert" className="mt-4">{t('menu.error')}</p>}
          {menu.data && (
            <>
              {/* One swipeable row on phones; wraps from 768 px, where there is no swipe. */}
              <ul className="-mx-(--page-pad) mt-4 flex gap-2 overflow-x-auto scrollbar-none px-(--page-pad) py-1 whitespace-nowrap md:mx-0 md:flex-wrap md:px-0">
                {pills.map((pill) => (
                  <li key={pill.id} className="shrink-0">
                    <button type="button" aria-pressed={filter === pill.id} onClick={() => setFilter(pill.id)} className={pillClass(filter === pill.id)}>
                      {pill.label}
                      <PillCount active={filter === pill.id} count={pill.count} />
                    </button>
                  </li>
                ))}
              </ul>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {filtered.slice(0, BATCH).map((item) => (
                  <li key={item.id}>
                    <ItemCard item={item} onSelect={setSelected} />
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-center">
                <Link to={category ? `/menu#category-${category.id}` : '/menu'} className="btn-secondary">
                  {t('home.fullMenu')}
                  <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
                </Link>
              </p>

              <div className="surface-panel mt-8">
                <h3 className="flex items-center gap-2 font-heading text-2xl font-semibold">
                  <BookOpen aria-hidden className="size-5 shrink-0 text-brand-deep" />
                  {t('home.directory')}
                </h3>
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {menu.data.map((c) => (
                    <li key={c.id}>
                      <Link to={`/menu#category-${c.id}`} className="flex h-full min-h-11 items-center justify-between gap-2 rounded-control border border-line bg-surface px-3 py-1 text-sm hover:border-brand-deep">
                        {localized(lng, c.name_en, c.name_ur)}
                        <span className="font-medium text-brand-deep">{c.items.length}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>

        <section className="mt-10 grid overflow-hidden rounded-card border border-gold bg-raised md:mt-16 md:grid-cols-2">
          <div className="flex flex-col items-start justify-center gap-3 p-4 sm:p-8 lg:px-12">
            <h2 className={sectionHeading}>{t('brand')}</h2>
            <p className="text-ink-muted">{t('home.aboutText')}</p>
            <Link to="/about" className="btn-secondary">
              {t('pages.about')}
              <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </Link>
          </div>
          <div className="relative isolate aspect-video md:aspect-auto md:min-h-[20rem]">
            <ShopVideo poster={poster ? menuImageUrl(poster, 'full') : undefined} />
          </div>
        </section>

        <section id="how" className={`${section} text-center`}>
          <h2 className={sectionHeading}>{t('home.how')}</h2>
          {/* The line behind the circles joins them when the three stand side by side. */}
          <ol className="relative mt-6 grid gap-8 md:mt-10 md:grid-cols-3">
            <span aria-hidden className="absolute inset-x-[17%] top-10 h-px bg-line max-md:hidden" />
            {steps.map(({ title, body }, index) => (
              <li key={title} className="relative flex flex-col items-center gap-2">
                <span className="flex size-20 items-center justify-center rounded-full border border-line bg-peach font-heading text-3xl font-semibold text-brand-deep">
                  0{index + 1}
                </span>
                <span className="font-heading text-2xl font-semibold">{t(title)}</span>
                <span className="max-w-[32ch] text-sm text-ink-muted">{t(body)}</span>
              </li>
            ))}
          </ol>
        </section>

        <VisitUs />

        <ItemDialog item={selected} onClose={() => setSelected(null)} />
      </div>
    </>
  )
}
