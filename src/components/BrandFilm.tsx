import { site } from '../content/site'
import { sectionTitle } from './ui'

export function BrandFilm() {
  const { title, body, description, src, poster } = site.film
  return (
    <section aria-labelledby="film-title" className="bg-noche py-24 text-niebla md:py-32">
      <div className="wrap grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 id="film-title" className={sectionTitle}>
            {title}
          </h2>
          <p className="mt-6 max-w-[34ch] text-pretty text-lg leading-relaxed text-bruma">{body}</p>
        </div>
        <figure aria-labelledby="film-title" className="md:col-span-8">
          <video
            className="aspect-video w-full rounded-2xl bg-noche-2 shadow-[0_30px_80px_-30px_rgb(32_163_171/0.45)] ring-1 ring-white/10"
            src={src}
            poster={poster}
            controls
            muted
            playsInline
            preload="none"
            aria-describedby="film-description"
          />
          <p id="film-description" className="sr-only">
            {description}
          </p>
        </figure>
      </div>
    </section>
  )
}
