import topVideo from '../../assets/topvideo.mp4'
import topVideoMobile from '../../assets/topvideo-mobile.mp4'

// Visitors who ask for less motion or for less data (Save-Data) get the poster instead of the video; phones get a
// smaller 540p copy of it (under 1 MB instead of 5 MB).
const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || saveData
const video = window.matchMedia('(max-width: 767px)').matches ? topVideoMobile : topVideo

// Decorative: the shop's video filling its side of the hero. The poster shows until the video plays,
// stays if autoplay is blocked, and replaces the video for the visitors above.
export function HeroVideo({ poster }: { poster: string | undefined }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 bg-espresso">
      {reducedMotion ? (
        poster && <img src={poster} alt="" className="size-full object-cover" />
      ) : (
        <video src={video} poster={poster} autoPlay muted loop playsInline preload="metadata" className="size-full object-cover" />
      )}
    </div>
  )
}
