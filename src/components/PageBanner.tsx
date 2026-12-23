import type { ReactNode } from 'react'
import type { Banner } from '../assets/banners/banners'

// Small dotted gold rule between the sections of a banner page, echoing the dotted edge of the footer.
export function PanelDivider() {
  return <div aria-hidden className="mx-auto my-8 w-20 border-t-4 border-dotted border-gold" />
}

// About, contact, terms, privacy and cart: a full-width photo under the header with the page title centred on it,
// then one cream panel, overlapping the photo a little, for the text. The photo is decoration (the title says what the
// page is), so it has no alt text. The cart lays out its own content: it passes no children and gets only the
// photo and title, kept short so its lines start high up on a phone.
export function PageBanner({ image, title, children }: { image: Banner; title: string; children?: ReactNode }) {
  return (
    <>
      <div className={`relative isolate -mx-(--page-pad) -mt-6 flex items-center justify-center overflow-hidden px-(--page-pad) text-center ${children === undefined ? 'h-24 md:h-40' : 'h-40 md:h-65'}`}>
        <img
          src={image.large}
          srcSet={`${image.small} 800w, ${image.large} 1600w`}
          sizes="100vw"
          alt=""
          width={1600}
          height={450}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-espresso/55 via-brand-deep/60 to-espresso/80" />
        {/* The shadow keeps the cream title readable on the photo's lightest parts, as on the Home hero. */}
        <h1 className="font-heading text-[clamp(2.25rem,1.75rem+2vw,3.5rem)] leading-tight font-semibold text-raised [text-shadow:0_2px_16px_var(--color-ink)] rtl:leading-[1.9]">
          {title}
        </h1>
      </div>
      {children !== undefined && (
        <div className="surface-panel relative mx-auto -mt-10 max-w-[760px] px-5 py-8 text-center text-base sm:px-10 sm:py-10 ltr:leading-[1.7]">
          {children}
        </div>
      )}
    </>
  )
}
