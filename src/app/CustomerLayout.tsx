import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { useTranslation } from 'react-i18next'
import { House, Mail, PhoneCall, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { InstagramIcon, social, TikTokIcon, WhatsAppIcon } from '../components/SocialIcons'
import { AreaPicker } from '../features/location/AreaPicker'
import { useCart } from '../features/checkout/cart'
import { useMenu } from '../features/menu/useMenu'
import { localized } from '../i18n'
import { phoneLabel } from '../lib/format'
import { trackPageView } from '../lib/adTags'
import laceBand from '../assets/lace-folk-band.webp'
import { CartBar } from './CartBar'
import { CartNotice } from './CartNotice'
import { InfoPanel } from './InfoPanel'
import { HoursLine } from './OpeningHoursList'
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

const headerLinkClass = 'flex min-h-11 items-center border-b-3 px-2 text-[15px] font-medium whitespace-nowrap xl:px-3 xl:text-base'

// Phone tab bar: icon over label, the current page on cream.
const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${isActive ? 'bg-surface' : ''}`

const footerLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center max-md:justify-center ${isActive ? 'font-medium underline underline-offset-4' : 'hover:underline'}`

// Icon-only footer links: a 44 px tap area with the same hover tint as the language button.
const socialLinkClass = 'flex size-11 items-center justify-center rounded-full hover:bg-raised'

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
  const { t, i18n } = useTranslation()
  const cartCount = useCart().reduce((sum, line) => sum + line.quantity, 0)
  const header = useHeaderHeight()
  const branch = useBranch().data
  const phone = branch?.phone
  const whatsapp = branch?.branch_settings?.whatsapp_number
  useSiteFonts()
  const { pathname, hash, key } = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => trackPageView(pathname), [pathname])
  // The cart shortcut and the first-visit area question stay away from where the order is placed or followed.
  const ordering = pathname === '/checkout' || pathname.startsWith('/track/')
  const showCartBar = cartCount > 0 && pathname !== '/cart' && !ordering

  // Parts of the home page; without deals there is no deals link.
  const hasDeals = useMenu().data?.some((category) => category.items.some((item) => item.is_deal))
  const at = pathname === '/' ? hash : null
  const pages = [
    { to: '/', label: t('nav.home'), current: at === '' },
    ...(hasDeals ? [{ to: '/#deals', label: t('home.deals'), current: at === '#deals' }] : []),
    { to: '/#menu', label: t('nav.menu'), current: at === '#menu' || pathname === '/menu' },
    { to: '/#how', label: t('home.how'), current: at === '#how' },
    { to: '/#visit', label: t('home.findUs'), current: at === '#visit' },
  ]

  // A new page starts at its top; a link to a part of a page (#...) scrolls itself, and Back keeps the browser's place.
  useEffect(() => {
    if (navigationType !== 'POP' && !window.location.hash) window.scrollTo(0, 0)
  }, [key, navigationType])

  return (
    <div className="heritage flex min-h-dvh flex-col text-ink">
      <SkylineBackdrop />

      {/* Spans the whole window like a shop's top bar and stays visible; the page below stays in the reading column.
          The lace trim is inside so sticky parts of the page stop below it. */}
      <header ref={header} className="sticky top-0 z-20 [&_:focus-visible]:outline-ink">
        <div className="bg-brand">
          {/* Brand, the home page's parts, then area, language, call and cart. From 768 to 1023 px the links have
              their own row; below 768 px there are none, and the cart and call are in the tab bar at the bottom. */}
          <div className="mx-auto flex min-h-[60px] max-w-[80rem] flex-wrap items-center justify-between gap-x-2 px-(--page-pad) py-2 md:min-h-[76px] lg:flex-nowrap">
            <Link to="/" aria-label={t('brand')} className="inline-flex min-h-11 shrink-0 items-center">
              <Wordmark />
            </Link>
            <nav aria-label={t('nav.main')} className="hidden items-center justify-center md:order-last md:flex md:w-full lg:order-none lg:w-auto">
              {pages.map((page) => (
                <Link
                  key={page.to}
                  to={page.to}
                  aria-current={page.current ? 'page' : undefined}
                  className={`${headerLinkClass} ${page.current ? 'border-ink' : 'border-transparent hover:border-ink/40'}`}
                >
                  {page.label}
                </Link>
              ))}
            </nav>
            <div className="flex min-w-0 items-center justify-end gap-1.5 md:min-w-max xl:gap-3">
              <AreaPicker autoOpen={!ordering}>
                <LanguageSwitch className="rounded-full border border-ink" />
              </AreaPicker>
              <LanguageSwitch className="rounded-full bg-raised text-sm hover:bg-peach" />
              {/* On phones the call button is in the tab bar. The number is written out from 1280 px, an icon below that. */}
              {phone && (
                <a href={`tel:+${phone}`} className="hidden min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-medium hover:bg-surface/50 md:flex xl:px-2">
                  <PhoneCall aria-hidden className="size-5 shrink-0" />
                  <span dir="ltr" className="whitespace-nowrap max-xl:sr-only">{phoneLabel(phone)}</span>
                </a>
              )}
              <NavLink
                to="/cart"
                className={({ isActive }) => `btn min-h-11 bg-espresso px-4 text-raised whitespace-nowrap max-md:hidden ${isActive ? 'ring-2 ring-raised' : ''}`}
              >
                <ShoppingBag aria-hidden className="size-5" />
                <span className="max-lg:sr-only">{t('nav.cart')}</span>
                <span className="flex size-6 items-center justify-center rounded-full bg-raised text-xs text-ink">{cartCount}</span>
              </NavLink>
            </div>
          </div>
        </div>
        <LaceTrim />
      </header>

      <main className="mx-auto w-full max-w-[120rem] flex-1 px-(--page-pad) py-6">
        <Outlet />
      </main>

      {/* The home page has its own "Visit Us" card. */}
      {pathname !== '/' && <InfoPanel />}

      {/* Extra room at the bottom while the cart bar floats there, so it never covers the footer links. */}
      <footer className={`heritage-dark border-t-8 border-dotted border-gold [&_:focus-visible]:outline-ink ${showCartBar ? 'pb-[calc(6rem+env(safe-area-inset-bottom))] max-md:pb-[calc(8.5rem+env(safe-area-inset-bottom))]' : 'pb-[env(safe-area-inset-bottom)] max-md:pb-[calc(4.5rem+env(safe-area-inset-bottom))]'}`}>
        {/* Below 1024 px everything stacks and centres: name with address and hours, links, then the icons. */}
        <div className="mx-auto flex max-w-[80rem] flex-col items-center gap-y-3 px-(--page-pad) py-6 text-center lg:flex-row lg:justify-between lg:gap-x-8 lg:text-start">
          <div>
            <Link to="/" className="inline-flex min-h-11 items-center gap-3">
              {/* The English name in both languages; lang and the fixed font keep it right on Urdu pages. */}
              <span lang="en" className="font-[Cormorant_Garamond] text-xl font-semibold uppercase tracking-[0.12em]">{t('brand', { lng: 'en' })}</span>
              <span lang="ur" dir="rtl" className="font-[Noto_Nastaliq_Urdu]">{t('brand', { lng: 'ur' })}</span>
            </Link>
            {branch && (
              <div className="max-w-sm text-sm text-ink-muted">
                <p>{localized(i18n.language, branch.address_en, branch.address_ur)}</p>
                <p>
                  <HoursLine hours={branch.opening_hours} />
                </p>
              </div>
            )}
          </div>
          <nav aria-label={t('nav.info')} className="grid w-full max-w-sm grid-cols-2 gap-x-4 md:flex md:w-auto md:max-w-none md:flex-wrap md:justify-center md:gap-x-5">
            {infoPages.map((page) => (
              <NavLink key={page.path} to={`/${page.path}`} className={footerLinkClass}>
                {t(page.title)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center">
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
        <p className="border-t border-line px-(--page-pad) py-2 text-center text-sm">
          {t('footer.builtBy')}{' '}
          <a
            href="https://techbrewplus.com/"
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
