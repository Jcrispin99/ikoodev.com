import { site } from '../content/site'
import { buttonOnLight, sectionTitle } from './ui'

type Props = {
  /** Where the tutorials live. Without it, a "coming soon" note replaces the link. */
  url: string | undefined
}

export function Tutorials({ url }: Props) {
  const { title, body, cta, pending } = site.tutorials
  return (
    <section id="tutoriales" aria-labelledby="tutoriales-title" className="py-24 md:py-32">
      <div className="wrap grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 id="tutoriales-title" className={sectionTitle}>
            {title}
          </h2>
          <p className="mt-6 max-w-[40ch] text-pretty text-lg leading-relaxed text-pizarra">{body}</p>
          {url ? (
            <a href={url} className={`${buttonOnLight} mt-10`}>
              {cta}
            </a>
          ) : (
            <p className="mt-10 font-medium text-teal-texto">{pending}</p>
          )}
        </div>
        <CodeSample className="md:col-span-7" />
      </div>
    </section>
  )
}

/** A real, runnable first lesson. Colours follow the brand, not a stock theme. */
function CodeSample({ className }: { className: string }) {
  const kw = 'text-brillo'
  const fn = 'text-niebla'
  const str = 'text-teal'
  const muted = 'text-bruma'
  return (
    <figure className={`${className} overflow-hidden rounded-2xl bg-noche text-[0.8rem] ring-1 sm:text-[0.95rem] ring-tinta/10`}>
      <figcaption className="border-b border-white/10 px-6 py-3 font-mono text-sm text-bruma">hola.js</figcaption>
      <pre className="overflow-x-auto px-6 py-6 font-mono leading-7">
        <code>
          <span className={kw}>function</span> <span className={fn}>saludar</span>
          <span className={muted}>(</span>
          <span className={fn}>nombre</span>
          <span className={muted}>{') {'}</span>
          {'\n  '}
          <span className={kw}>return</span> <span className={str}>{'`Hola, ${nombre}. Bienvenido a ikoodev.`'}</span>
          {'\n'}
          <span className={muted}>{'}'}</span>
          {'\n\n'}
          <span className={fn}>saludar</span>
          <span className={muted}>(</span>
          <span className={str}>{"'mundo'"}</span>
          <span className={muted}>)</span>
          {'\n'}
          <span className={muted}>{'// "Hola, mundo. Bienvenido a ikoodev."'}</span>
        </code>
      </pre>
    </figure>
  )
}
