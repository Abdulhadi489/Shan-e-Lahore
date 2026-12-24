import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, MapPin } from 'lucide-react'
import { localized } from '../../i18n'
import { areas, chooseArea, skipArea, useArea, useAreaChoice } from './areas'

const selectClass = 'min-h-11 w-full rounded-control border border-ink-muted bg-raised px-3'

// The header's area button and its dialog. With autoOpen the dialog also shows by itself on a first visit;
// closing it any way (Skip, Escape) counts as skipped, so it never blocks ordering. children: the language
// switch, because the header's own can't be reached while the dialog is open.
export function AreaPicker({ autoOpen, children }: { autoOpen: boolean; children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const choice = useAreaChoice()
  const area = useArea()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (autoOpen && choice === null) dialog.current?.showModal()
  }, [autoOpen, choice])

  function confirm(event: FormEvent<HTMLFormElement>) {
    // Closed here, not by method="dialog": saving the choice remounts the form before the browser would close it.
    event.preventDefault()
    chooseArea(String(new FormData(event.currentTarget).get('area')))
    dialog.current?.close()
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full text-sm font-medium hover:bg-surface/50 max-[399px]:text-xs lg:gap-2 lg:text-[1.1875rem] lg:font-bold lg:text-raised lg:rtl:text-2xl"
      >
        <MapPin aria-hidden className="size-4 shrink-0 min-[360px]:max-[419px]:hidden md:size-5" />
        <span className="sr-only">{t('area.current')}: </span>
        <span className="max-w-32 truncate max-[359px]:sr-only">
          {area ? localized(lng, area.name_en, area.name_ur) : t('area.choose')}
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0" />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="area-title"
        onClose={(event) => {
          event.currentTarget.querySelector('form')?.reset()
          skipArea()
        }}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-card border border-gold bg-raised p-5 text-ink backdrop:bg-ink/60"
      >
        {/* Remounted on a new choice, so the select starts from it. */}
        <form key={choice} onSubmit={confirm} className="flex flex-col gap-3">
          <h2 id="area-title" className="font-heading text-2xl font-semibold">{t('area.title')}</h2>
          <p className="text-sm text-ink-muted">{t('area.help')}</p>
          <label className="flex flex-col gap-1 font-medium">
            {t('area.city')}
            <select name="city" className={selectClass}>
              <option value="lahore">{t('area.lahore')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 font-medium">
            {t('area.area')}
            <select name="area" required defaultValue={area?.id ?? ''} className={selectClass}>
              <option value="" disabled>{t('area.select')}</option>
              {areas.map((option) => (
                <option key={option.id} value={option.id}>{localized(lng, option.name_en, option.name_ur)}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="mt-1 min-h-11 rounded-control bg-brand px-5 font-medium text-ink hover:bg-peach">
            {t('area.confirm')}
          </button>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 font-medium underline underline-offset-4">
              {t('area.skip')}
            </button>
            {children}
          </div>
        </form>
      </dialog>
    </>
  )
}
