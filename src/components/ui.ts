// Shared class recipes. One place decides what a button looks like.
// Chunky, square-ish and bold, as in Reeleando: it presses down when clicked.

const base =
  'inline-flex min-h-[3.375rem] items-center justify-center gap-2 rounded-[10px] px-7 text-base font-bold leading-tight whitespace-nowrap ' +
  'transition-[background-color,color,transform] duration-150 ease-out active:translate-y-0.5'

/** Primary action on dark surfaces. */
export const buttonOnDark = `${base} bg-teal text-abismo hover:bg-brillo`
/** Primary action on light surfaces. */
export const buttonOnLight = `${base} bg-tinta text-white hover:bg-abismo`
/** Secondary action on dark surfaces. */
export const ghostOnDark = `${base} text-niebla ring-2 ring-inset ring-white/30 hover:bg-white/10 hover:ring-white/60`

/** Section headings: heavy, tight, one weight. */
export const sectionTitle = 'text-[clamp(2.125rem,4.4vw,3.25rem)] font-extrabold leading-[1.06] tracking-[-0.01em]'
