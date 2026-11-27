// Shared class recipes. One place decides what a button looks like.

const base =
  'inline-flex min-h-12 items-center justify-center rounded-full px-6 text-base font-semibold ' +
  'transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97]'

export const buttonOnDark = `${base} bg-teal text-noche hover:bg-brillo`
export const buttonOnLight = `${base} bg-tinta text-niebla hover:bg-noche`
export const quietLinkOnDark =
  'inline-flex min-h-12 items-center rounded-full px-4 font-medium text-niebla underline decoration-teal decoration-2 underline-offset-[6px] transition-colors duration-150 hover:text-brillo'

export const sectionTitle = 'text-balance text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[0.95]'
