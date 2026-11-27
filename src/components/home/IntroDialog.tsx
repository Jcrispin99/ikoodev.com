import { useRef } from 'react'
import { site } from '../../content/site'
import { Close } from '../ui/icons'

/** Native <dialog>: focus trap, Escape and inert background come for free. */
export function useIntroDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  return {
    ref,
    open: () => {
      ref.current?.showModal()
      // play() returns a promise in modern browsers, undefined in older ones (and jsdom)
      ref.current?.querySelector('video')?.play()?.catch(() => {})
    },
    close: () => ref.current?.close(),
  }
}

type Controller = ReturnType<typeof useIntroDialog>

export function IntroDialog({ controller }: { controller: Controller }) {
  const { title, description, src, poster } = site.film
  return (
    <dialog
      ref={controller.ref}
      aria-labelledby="intro-title"
      onClose={() => controller.ref.current?.querySelector('video')?.pause()}
      onClick={(e) => e.target === e.currentTarget && controller.close()}
      className="intro-dialog m-auto w-[min(64rem,92vw)] overflow-visible bg-transparent p-0 text-niebla"
    >
      <div className="flex items-center justify-between pb-3">
        <h2 id="intro-title" className="text-lg font-semibold">{title}</h2>
        <button
          type="button"
          onClick={controller.close}
          aria-label="Cerrar"
          className="grid size-11 place-items-center rounded-full bg-white/10 transition-[background-color,transform] duration-200 hover:rotate-90 hover:bg-white/20"
        >
          <Close className="size-5" />
        </button>
      </div>
      <video
        className="aspect-video w-full rounded-2xl bg-noche-2 ring-1 ring-white/10"
        src={src}
        poster={poster}
        controls
        muted
        playsInline
        preload="none"
        aria-describedby="intro-description"
      />
      <p id="intro-description" className="sr-only">{description}</p>
    </dialog>
  )
}
