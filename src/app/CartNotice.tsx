import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { localized } from '../i18n'
import { useLastAdded } from '../features/checkout/cart'
import { useMenu } from '../features/menu/useMenu'

function AddedDish({ itemId }: { itemId: string }) {
  const { t, i18n } = useTranslation()
  const item = useMenu().data?.flatMap((category) => category.items).find((i) => i.id === itemId)
  return (
    item && (
      <p className="rounded-control bg-espresso px-3 py-2 text-sm font-medium text-raised shadow-lg ring-1 ring-gold">
        {t('cart.added', { name: localized(i18n.language, item.name_en, item.name_ur) })}
      </p>
    )
  )
}

// "<dish> added to cart" for two seconds, above the phone tab bar and the cart bar. The status region is always
// on the page so screen readers hear the message arrive.
export function CartNotice() {
  const added = useLastAdded()
  const [expired, setExpired] = useState(added)
  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setExpired(added), 2100)
    return () => clearTimeout(timer)
  }, [added])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] max-md:bottom-[calc(8.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center md:justify-end">
      {added && added !== expired && <AddedDish itemId={added.itemId} />}
    </div>
  )
}
