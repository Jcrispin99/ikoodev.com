import { Link } from 'react-router'
import { kodyScene } from '../content/workshop'
import { ParticleStage } from '../components/particles/ParticleStage'
import { buttonOnDark, ghostOnDark } from '../components/ui'
import type { StageScene } from '../components/particles/engine'

const MARK: StageScene[] = [{ id: 'mark', placement: { cx: 0.72, cy: 0.5, size: 0.5 } }]

export function NotFoundPage() {
  return (
    <section {...kodyScene('lost')} className="relative isolate flex min-h-dvh items-center overflow-hidden bg-abismo text-niebla">
      <title>Página no encontrada · ikoodev</title>
      <ParticleStage scenes={MARK} progress={0} className="absolute inset-0 -z-10 size-full" />
      <div className="wrap py-32">
        <p className="text-sm tabular-nums text-teal">Error 404</p>
        <h1 className="mt-4 max-w-[14ch] text-balance text-[clamp(2.5rem,6vw,5rem)] leading-[0.98]">
          <span className="block font-light">No encontramos</span> <span className="block font-bold">esa página.</span>
        </h1>
        <p className="mt-6 max-w-[40ch] text-lg text-bruma">Puede que el enlace haya cambiado. Mientras tanto, mueve el cursor sobre la i.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/" className={buttonOnDark}>Volver al inicio</Link>
          <Link to="/#proyectos" className={ghostOnDark}>Ver proyectos</Link>
        </div>
      </div>
    </section>
  )
}
