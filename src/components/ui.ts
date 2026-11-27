// Shared class recipes. One place decides what a button looks like.

const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold ' +
  'transition-[background-color,color,box-shadow] duration-200 ease-out'

/** Primary action on dark surfaces. */
export const buttonOnDark = `${base} bg-teal text-abismo hover:bg-brillo hover:shadow-[0_0_32px_-4px_rgb(111_227_232/0.6)]`
/** Primary action on light surfaces. */
export const buttonOnLight = `${base} bg-tinta text-niebla hover:bg-abismo`
/** Secondary action on dark surfaces. */
export const ghostOnDark = `${base} text-niebla ring-1 ring-white/20 hover:bg-white/10 hover:ring-white/40`

export const sectionTitle = 'text-[clamp(2.5rem,6vw,5rem)]'
export const eyebrowNum = 'text-sm font-medium tabular-nums text-teal'
