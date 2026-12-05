import { motion } from 'motion/react'
import { kodyScene } from '../content/workshop'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { entity, legalDocs, type LegalBlock } from '../content/legal'
import { NotFoundPage } from './NotFoundPage'

export function LegalPage() {
  const { slug } = useParams()
  const doc = legalDocs.find((d) => d.slug === slug)
  const [hovered, setHovered] = useState<string | null>(null)
  if (!doc) return <NotFoundPage />

  return (
    <div {...kodyScene('legal')}>
      <title>{`${doc.title} · ikoodev`}</title>
      <section className="bg-abismo pb-16 pt-32 text-niebla md:pt-40">
        <div className="wrap">
          {/* Segmented switch between the three documents; a highlight follows the pointer. */}
          <nav aria-label="Documentos legales" className="inline-flex rounded-full bg-white/5 p-1 ring-1 ring-white/10" onMouseLeave={() => setHovered(null)}>
            {legalDocs.map((d) => {
              const current = d.slug === doc.slug
              return (
                <Link
                  key={d.slug}
                  to={`/legal/${d.slug}`}
                  aria-current={current ? 'page' : undefined}
                  onMouseEnter={() => setHovered(d.slug)}
                  className={`relative inline-flex min-h-10 items-center rounded-full px-4 text-sm transition-colors ${current ? 'text-abismo' : 'text-bruma hover:text-niebla'}`}
                >
                  {current && <motion.span layoutId="legal-current" className="absolute inset-0 rounded-full bg-teal" transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />}
                  {!current && hovered === d.slug && <motion.span layoutId="legal-hover" className="absolute inset-0 rounded-full bg-white/10" />}
                  <span className="relative">{d.title.replace('Política de ', '').replace(/^\w/, (c) => c.toUpperCase())}</span>
                </Link>
              )
            })}
          </nav>
          <h1 className="mt-10 text-balance text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[0.98]">{doc.title}</h1>
          <p className="mt-6 max-w-[52ch] text-pretty text-lg text-bruma">{doc.summary}</p>
          <p className="mt-4 text-sm text-bruma/70">Última actualización: {entity.updated}</p>
        </div>
      </section>

      <section className="bg-niebla py-20 text-tinta">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <nav aria-label="En esta página" className="lg:col-span-3">
            <ol className="sticky top-28 space-y-2 text-sm">
              {doc.sections.map((s, i) => (
                <li key={s.heading}>
                  <a href={`#s-${i}`} className="group flex gap-3 text-pizarra transition-colors hover:text-tinta">
                    <span className="tabular-nums text-teal-texto">{String(i + 1).padStart(2, '0')}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1">{s.heading}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-[68ch] lg:col-span-8 lg:col-start-5">
            {doc.sections.map((s, i) => (
              <section key={s.heading} id={`s-${i}`} className="border-t border-tinta/15 py-8 first:border-t-0 first:pt-0">
                <h2 className="text-2xl font-semibold">{s.heading}</h2>
                <div className="mt-4 space-y-4 text-pretty text-lg leading-relaxed text-pizarra">
                  {s.blocks.map((b, j) => (
                    <Block key={j} block={b} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === 'string') return <p><Highlighted text={block} /></p>
  return (
    <ul className="chevron-list space-y-2">
      {block.list.map((item) => (
        <li key={item}><Highlighted text={item} /></li>
      ))}
    </ul>
  )
}

/** "[completar: …]" placeholders stand out until the real data is filled in. */
function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[completar: [^\]]+\])/).map((part, i) =>
        part.startsWith('[completar') ? (
          <mark key={i} className="rounded bg-teal/15 px-1 text-teal-texto">{part}</mark>
        ) : (
          part
        ),
      )}
    </>
  )
}
