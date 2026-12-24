import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { useTranslation } from 'react-i18next'
import { House, Mail, PhoneCall, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { InstagramIcon, social, TikTokIcon, WhatsAppIcon } from '../components/SocialIcons'
import { AreaPicker } from '../features/location/AreaPicker'
import { useCart } from '../features/checkout/cart'
import { useMenu } from '../features/menu/useMenu'
import { phoneLabel } from '../lib/format'
import { trackPageView } from '../lib/adTags'
import laceBand from '../assets/lace-folk-band.webp'
import { CartBar } from './CartBar'
import { CartNotice } from './CartNotice'
import { InfoPanel } from './InfoPanel'
import { SkylineBackdrop } from './SkylineBackdrop'
import { Wordmark } from './Wordmark'
import { useBranch } from './useBranch'
import { useHeaderHeight } from './useHeaderHeight'
import { useSiteFonts } from './useSiteFonts'

export const infoPages = [
  { path: 'about', title: 'pages.about' },
  { path: 'contact', title: 'pages.contact' },
  { path: 'terms', title: 'pages.terms' },
  { path: 'privacy', title: 'pages.privacy' },
] as const

export const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-bold text-brand-deep underline underline-offset-4' : 'hover:text-brand-deep'

function LanguageSwitch({ className }: { className: string }) {
  const { t, i18n } = useTranslation()
  const other = i18n.language === 'ur' ? 'en' : 'ur'
  return (
    <button
      type="button"
      lang={other}
      onClick={() => void i18n.changeLanguage(other)}
      className={`flex h-11 min-w-11 shrink-0 items-center justify-center px-3 hover:bg-surface/50 ${className}`}
    >
      {t('languageName', { lng: other })}
    </button>
  )
}

// On orange, cream text passes contrast only as large text: bold from 19 px, or 24 px in Urdu (Nastaliq has no bold).
const headerLinkClass = 'flex min-h-11 items-center border-b-3 px-2 text-[1.1875rem] font-bold text-raised lg:px-4 rtl:text-2xl'

// Phone tab bar: icon over label, the current page on cream.
const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${isActive ? 'bg-surface' : ''}`

const footerLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center max-md:justify-center ${isActive ? 'font-medium underline underline-offset-4' : 'hover:underline'}`

// Icon-only footer links: a 44 px tap area with the same hover tint as the language button.
const socialLinkClass = 'flex size-11 items-center justify-center rounded-full hover:bg-surface/50'

// Folk-art border of flowers and birds under the header. The tile is exactly one repeat of the band, so it
// repeats sideways without a seam; it is scaled to the strip's height.
function LaceTrim() {
  return (
    <div
      aria-hidden
      className="h-5 w-full bg-repeat-x bg-[length:auto_100%] sm:h-14"
      style={{ backgroundImage: `url(${laceBand})` }}
    />
  )
}

export function CustomerLayout() {
  const { t } = useTranslation()
  const cartCount = useCart().reduce((sum, line) => sum + line.quantity, 0)
  const header = useHeaderHeight()
  const branch = useBranch().data
  const phone = branch?.phone
  const whatsapp = branch?.branch_settings?.whatsapp_number
  useSiteFonts()
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => trackPageView(pathname), [pathname])
  // The cart shortcut and the first-visit area question stay away from where the order is placed or followed.
  const ordering = pathname === '/checkout' || pathname.startsWith('/track/')
  const showCartBar = cartCount > 0 && pathname !== '/cart' && !ordering

  // "Deals" is the menu opened at the category that holds the deals; without deals there is no link.
  const dealsCategory = useMenu().data?.find((category) => category.items.some((item) => item.is_deal))
  const onDeals = pathname === '/menu' && hash === `#category-${dealsCategory?.id}`
  const pages = [
    { to: '/', label: t('nav.home'), current: pathname === '/' },
    { to: '/menu', label: t('nav.menu'), current: pathname === '/menu' && !onDeals },
    ...(dealsCategory ? [{ to: `/menu#category-${dealsCategory.id}`, label: t('home.deals'), current: onDeals }] : []),
  ]

  // A new page starts at its top; a link to a part of a page (#...) scrolls itself, and Back keeps the browser's place.
  useEffect(() => {
    if (navigationType !== 'POP' && !window.location.hash) window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return (
    <div className="heritage flex min-h-dvh flex-col text-ink">
      <SkylineBackdrop />

      {/* Spans the whole window like a shop's top bar and stays visible; the page below stays in the reading column.
          The lace trim is inside so sticky parts of the page stop below it. */}
      <header ref={header} className="sticky top-0 z-20 [&_:focus-visible]:outline-ink">
        <div className="bg-brand">
          {/* Brand, then the pages in the middle and the cart at the far end. Below 768 px the pages and the cart
              are in the tab bar at the bottom of the screen. */}
          <div className="mx-auto flex min-h-[60px] max-w-[80rem] items-center justify-between gap-2 px-(--page-pad) py-2 md:min-h-[76px]">
            <Link to="/" aria-label={t('brand')} className="inline-flex min-h-11 shrink-0 items-center">
              <Wordmark />
            </Link>
            <nav aria-label={t('nav.main')} className="hidden items-center md:flex lg:gap-4">
              {pages.map((page) => (
                <Link
                  key={page.to}
                  to={page.to}
                  aria-current={page.current ? 'page' : undefined}
                  className={`${headerLinkClass} ${page.current ? 'border-raised' : 'border-transparent hover:border-raised/60'}`}
                >
                  {page.label}
                </Link>
              ))}
            </nav>
            <div className="flex min-w-0 items-center justify-end gap-1.5 md:min-w-max lg:gap-3">
              <AreaPicker autoOpen={!ordering}>
                <LanguageSwitch className="rounded-full border border-ink" />
              </AreaPicker>
              <LanguageSwitch className="rounded-control md:border-s md:border-raised/60 lg:ps-4" />
              {/* On phones the call button is in the tab bar. The number is written out from 1280 px, an icon below that. */}
              {phone && (
                <a href={`tel:+${phone}`} className="hidden min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-medium hover:bg-surface/50 md:flex xl:bg-raised xl:px-4 xl:hover:bg-peach">
                  <PhoneCall aria-hidden className="size-5 shrink-0" />
                  <span dir="ltr" className="whitespace-nowrap max-xl:sr-only">{phoneLabel(phone)}</span>
                </a>
              )}
              <NavLink
                to="/cart"
                className={({ isActive }) => `flex min-h-11 items-center gap-2 rounded-full bg-raised px-3 font-bold whitespace-nowrap hover:bg-peach max-md:hidden lg:px-5 ${isActive ? 'ring-2 ring-ink' : ''}`}
              >
                <ShoppingBag aria-hidden className="size-5" />
                <span className="max-lg:sr-only">{t('nav.cart')}</span> ({cartCount})
              </NavLink>
            </div>
          </div>
        </div>
        <LaceTrim />
      </header>

      <main className="mx-auto w-full max-w-[120rem] flex-1 px-(--page-pad) py-6">
        <Outlet />
      </main>

      <InfoPanel />

      {/* Extra room at the bottom while the cart bar floats there, so it never covers the footer links. */}
      <footer className={`border-t-8 border-dotted border-gold bg-brand [&_:focus-visible]:outline-ink ${showCartBar ? 'pb-[calc(6rem+env(safe-area-inset-bottom))] max-md:pb-[calc(8.5rem+env(safe-area-inset-bottom))]' : 'pb-[env(safe-area-inset-bottom)] max-md:pb-[calc(4.5rem+env(safe-area-inset-bottom))]'}`}>
        {/* Below 1024 px everything stacks and centres: name, links (two even columns on phones), then the icons. */}
        <div className="mx-auto flex min-h-16 max-w-[80rem] flex-col items-center gap-y-3 px-(--page-pad) py-5 text-center lg:flex-row lg:flex-wrap lg:gap-x-6 lg:gap-y-2 lg:py-3 lg:text-start">
          {/* The English wordmark in both languages (no Urdu name here); lang and the fixed font keep it right on Urdu pages. */}
          <Link to="/" lang="en" className="inline-flex min-h-11 items-center font-[Cormorant_Garamond] text-xl font-semibold uppercase tracking-[0.12em]">
            {t('brand', { lng: 'en' })}
          </Link>
          <nav aria-label={t('nav.info')} className="grid w-full max-w-sm grid-cols-2 gap-x-4 md:flex md:w-auto md:max-w-none md:flex-wrap md:justify-center md:gap-x-5 lg:justify-start">
            {infoPages.map((page) => (
              <NavLink key={page.path} to={`/${page.path}`} className={footerLinkClass}>
                {t(page.title)}
              </NavLink>
            ))}
          </nav>
          {/* Centred under the links below 1024 px; at the end of the row from there. */}
          <div className="flex items-center lg:ms-auto">
            {whatsapp && (
              <a href={`https://wa.me/${encodeURIComponent(whatsapp)}`} target="_blank" rel="noopener noreferrer" aria-label={t('info.whatsapp')} className={socialLinkClass}>
                <WhatsAppIcon className="size-5" />
              </a>
            )}
            {([['instagram', InstagramIcon], ['tiktok', TikTokIcon]] as const).map(([name, Icon]) => (
              <a key={name} href={social[name].url} target="_blank" rel="noopener noreferrer" aria-label={t(`info.${name}`)} className={socialLinkClass}>
                <Icon className="size-5" />
              </a>
            ))}
            <a href={`mailto:${social.email}`} aria-label={t('info.email')} className={socialLinkClass}>
              <Mail aria-hidden className="size-5" />
            </a>
          </div>
        </div>
        {/* Credit for the studio that built the site; the company name stays in English on Urdu pages. */}
        <p className="border-t border-ink/20 px-(--page-pad) py-2 text-center text-sm">
          {t('footer.builtBy')}{' '}
          <a
            href="https://techbrewplus.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            lang="en"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
          >
            TechBrewPlus
          </a>
        </p>
      </footer>
      <nav aria-label={t('nav.main')} className="fixed inset-x-0 bottom-0 z-30 flex border-t-4 border-dotted border-gold bg-brand pb-[env(safe-area-inset-bottom)] md:hidden [&_:focus-visible]:outline-ink">
        <NavLink to="/" end className={tabClass}>
          <House aria-hidden className="size-5" />
          {t('nav.home')}
        </NavLink>
        <NavLink to="/menu" className={tabClass}>
          <UtensilsCrossed aria-hidden className="size-5" />
          {t('nav.menu')}
        </NavLink>
        <NavLink to="/cart" className={tabClass}>
          <span className="relative">
            <ShoppingBag aria-hidden className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -end-3 -top-2 min-w-5 rounded-full bg-ink px-1.5 text-center font-[Jost] text-xs leading-5 text-surface">{cartCount}</span>
            )}
          </span>
          {t('nav.cart')}
        </NavLink>
        {phone && (
          <a href={`tel:+${phone}`} className={tabClass({ isActive: false })}>
            <PhoneCall aria-hidden className="size-5" />
            {t('home.call')}
          </a>
        )}
      </nav>
      {showCartBar && <CartBar />}
      <CartNotice />
    </div>
  )
}
