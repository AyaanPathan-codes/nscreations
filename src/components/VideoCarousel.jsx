import { Play } from 'lucide-react'
import { m } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useEngaged } from '../lib/engaged'
import { cn, ease } from '../lib/utils'
/** Position in an endless row → which clip sits there (…3, 0, 1, 2, 3, 0…). */
export const clipAt = (slot, count) => ((slot % count) + count) % count
// How each card looks by distance from the centre: big and bright in the middle, smaller and faded outwards.
const look = [
  { scale: 1, opacity: 1, shift: 0 },
  { scale: 0.78, opacity: 0.5, shift: 94 },
  { scale: 0.68, opacity: 0.18, shift: 172 },
]
/**
 * Endless row of tall video cards. Only the centre one loads and plays its video (silently); the rest show a still.
 * `slot` can be any whole number, so the row always moves the short way and never rewinds.
 */
export function VideoCarousel({ clips, slot, playing, onMove, onOpen }) {
  const dragged = useRef(false)
  return (
    <div className="relative overflow-hidden py-10 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 50% 50% at center, rgba(214,168,92,.85), rgba(194,145,70,.42) 55%, transparent)',
        }}
      />
      <m.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onPointerDownCapture={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={(_, { offset }) => {
          if (Math.abs(offset.x) > 40) onMove(offset.x < 0 ? 1 : -1)
        }}
        className="relative mx-auto aspect-[9/16] w-[clamp(200px,56vw,290px)] cursor-grab active:cursor-grabbing"
      >
        {[-2, -1, 0, 1, 2].map((d) => {
          const { scale, opacity, shift } = look[Math.abs(d)]
          const clip = clips[clipAt(slot + d, clips.length)]
          const to = { x: `${Math.sign(d) * shift}%`, scale, opacity }
          return (
            <m.div
              key={slot + d}
              className="absolute inset-0"
              style={{ zIndex: 3 - Math.abs(d) }}
              initial={{ ...to, opacity: 0 }}
              animate={to}
              transition={{ duration: 0.9, ease }}
            >
              <Card
                clip={clip}
                active={d === 0}
                playing={playing}
                onClick={() => {
                  if (dragged.current) return
                  if (d === 0) onOpen(clip)
                  else onMove(d)
                }}
              />
            </m.div>
          )
        })}
      </m.div>
    </div>
  )
}
function Card({ clip, active, playing, onClick }) {
  const ref = useRef(null)
  // The clip is attached only once it should play and the visitor has started scrolling, so loading the
  // page downloads no video. A clip that fails to load leaves its still in place.
  const engaged = useEngaged()
  const [failed, setFailed] = useState(false)
  const show = active && engaged && !failed
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (show && playing) setArmed(true)
  }, [show, playing])
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (playing) v.play().catch(() => {})
    else v.pause()
  }, [active, playing, armed])
  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor={active ? 'Play' : 'View'}
      tabIndex={active ? 0 : -1}
      aria-hidden={!active}
      aria-label={`Watch “${clip.title}” with sound`}
      className="relative block h-full w-full overflow-hidden rounded-2xl bg-[#1f1a19] text-left"
    >
      <img
        src={clip.poster}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {show && armed && (
        <video
          ref={ref}
          src={clip.src}
          poster={clip.poster}
          muted
          loop
          playsInline
          preload="none"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <span
        className={cn(
          'absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#F6F2EC]/50 bg-[#120f0e]/35 backdrop-blur-sm transition-opacity duration-500',
          !active && 'opacity-0',
        )}
      >
        <Play size={15} strokeWidth={1.4} fill="currentColor" />
      </span>
    </button>
  )
}
