import { useTranslation } from 'react-i18next'
import { karachiWeekMinute } from '../../supabase/functions/_shared/opening-hours'
import { dailyHours, dayLabel, timeLabel } from '../lib/format'

type Hours = { weekday: number; open_time: string; close_time: string; is_closed: boolean }[]

// The hours in one line: "Daily: 4:00 am – 3:00 am", or today's when the days differ.
export function HoursLine({ hours }: { hours: Hours }) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const daily = dailyHours(hours)
  const day = daily ?? hours.find((h) => h.weekday === Math.floor(karachiWeekMinute(new Date()) / (24 * 60)))
  if (hours.length === 0) return null
  return (
    <>
      {t(daily ? 'home.daily' : 'home.today')}:{' '}
      <span className="whitespace-nowrap">
        {!day || day.is_closed
          ? t('home.closedDay')
          : `${timeLabel(lng, day.open_time.slice(0, 5))} – ${timeLabel(lng, day.close_time.slice(0, 5))}`}
      </span>
    </>
  )
}

// The week's opening hours, today in bold. Week starts on Monday, as Lahore calendars do.
export function OpeningHoursList({ hours }: { hours: Hours }) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const today = Math.floor(karachiWeekMinute(new Date()) / (24 * 60))
  return (
    <dl>
      {[1, 2, 3, 4, 5, 6, 0].map((weekday) => {
        const day = hours.find((h) => h.weekday === weekday)
        return (
          <div key={weekday} className={`flex items-baseline justify-between gap-4 py-0.5 ${weekday === today ? 'font-bold' : ''}`}>
            <dt>{dayLabel(lng, weekday)}</dt>
            <dd>
              {!day || day.is_closed
                ? t('home.closedDay')
                : `${timeLabel(lng, day.open_time.slice(0, 5))} – ${timeLabel(lng, day.close_time.slice(0, 5))}`}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
