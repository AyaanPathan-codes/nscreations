import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export const cn = (...inputs) => twMerge(clsx(inputs))
/** Resolve a file in /public/media. Swap the files there to replace placeholders. */
export const media = (path) => `${import.meta.env.BASE_URL}media/${path}`
export const ease = [0.2, 0.7, 0.2, 1]
/**
 * Every photo exists in three sizes: -blur (tiny, pre-blurred), -sm (900px) and -lg (1800px).
 * Content stores the -lg path; ask for another size with sized(src, 'sm' | 'blur').
 */
export const sized = (src, size) => src.replace(/-lg\.webp$/, `-${size}.webp`)
export const srcSet = (src) => (src.endsWith('-lg.webp') ? `${sized(src, 'sm')} 900w, ${src} 1800w` : undefined)
