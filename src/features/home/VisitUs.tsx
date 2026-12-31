import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, Clock, Mail, MapPin, PhoneCall } from 'lucide-react'
import { localized } from '../../i18n'
import { dailyHours, phoneLabel } from '../../lib/format'
import { HoursLine, OpeningHoursList } from '../../app/OpeningHoursList'
import { useBranch } from '../../app/useBranch'
import { social, WhatsAppIcon } from '../../components/SocialIcons'

function Detail({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-peach text-brand-deep">
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium text-brand-deep ltr:uppercase ltr:tracking-[0.18em]">{label}</h3>
        {children}
      </div>
    </div>
  )
}

// Where the restaurant is, when it is open and how to reach it, all from the database.
export function VisitUs() {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const b = useBranch().data
  if (!b) return null
  const address = localized(lng, b.address_en, b.address_ur)
  const whatsapp = b.branch_settings?.whatsapp_number

  return (
    <section id="visit" className="scroll-mt-(--header-h) pt-10 pb-4 md:pt-16">
      <div className="grid overflow-hidden rounded-card border border-line bg-raised shadow-sm md:grid-cols-2">
        <div className="flex flex-col gap-5 p-4 sm:p-8">
          <h2 className="font-heading text-3xl font-semibold sm:text-5xl">{t('home.findUs')}</h2>
          <Detail icon={MapPin} label={t('info.address')}>
            <p>{address}</p>
          </Detail>
          <Detail icon={Clock} label={t('info.hours')}>
            {/* One line when every day is the same, else the whole week. */}
            {dailyHours(b.opening_hours) ? <p><HoursLine hours={b.opening_hours} /></p> : <OpeningHoursList hours={b.opening_hours} />}
          </Detail>
          <Detail icon={Mail} label={`${t('info.email')} · ${t('info.phone')}`}>
            <a href={`mailto:${social.email}`} className="flex min-h-11 items-center break-all underline">
              <span dir="ltr">{social.email}</span>
            </a>
            <a href={`tel:+${b.phone}`} className="inline-flex min-h-11 items-center font-medium underline">
              <span dir="ltr">{phoneLabel(b.phone)}</span>
            </a>
          </Detail>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:+${b.phone}`} className="btn-primary">
              <PhoneCall aria-hidden className="size-5" />
              {t('home.call')}
            </a>
            {whatsapp && (
              <a href={`https://wa.me/${encodeURIComponent(whatsapp)}`} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                <WhatsAppIcon className="size-5" />
                {t('home.whatsapp')}
              </a>
            )}
          </div>
        </div>
        <div className="flex items-center justify-center bg-surface p-4 sm:p-8">
          <div className="flex w-full max-w-sm flex-col items-center gap-2 rounded-card border border-line bg-raised p-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-peach text-brand-deep">
              <MapPin aria-hidden className="size-6" />
            </span>
            <p lang="ur" dir="rtl" className="font-[Noto_Nastaliq_Urdu] text-xl leading-[2]">{t('brand', { lng: 'ur' })}</p>
            <p lang="en" dir="ltr" className="font-[Cormorant_Garamond] text-2xl font-semibold">{t('brand', { lng: 'en' })}</p>
            <p className="text-sm text-ink-muted">{address}</p>
            <a
              href={`https://maps.google.com/?q=${b.lat},${b.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary mt-2"
            >
              {t('home.openMaps')}
              <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
