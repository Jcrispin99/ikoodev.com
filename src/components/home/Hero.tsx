import { Link } from 'react-router'
import { heroSentence, site } from '../../content/site'
import { buttonOnDark, ghostOnDark } from '../ui'
import { Play } from '../ui/icons'
import { IntroDialog, useIntroDialog } from './IntroDialog'
import { Workshop } from './workshop/Workshop'

/** The sign completes the headline: "Tu idea, dentro del CÓDIGO." Each letter lights up on its own. */
const Sign = () => (
  <span aria-hidden="true" className="sign">
    {[...`${site.hero.sign}.`].map((letter, i) => (
      <span key={i}>{letter}</span>
    ))}
  </span>
)

export function Hero() {
  const intro = useIntroDialog()
  const { lines, lead, introCta } = site.hero
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-in">
        <h1 id="hero-title" aria-label={heroSentence}>
          <span aria-hidden="true" className="hero-lines">
            {lines.map((text) => (
              <span key={text} className="hero-line">{text}</span>
            ))}
          </span>
          <Sign />
        </h1>
        <div className="hero-side">
          <p className="hero-lead">{lead}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/agendar" className={buttonOnDark}>{site.bookCta}</Link>
            <button type="button" onClick={intro.open} className={ghostOnDark}>
              <Play className="size-4" />
              {introCta}
            </button>
          </div>
          <p className="hero-tagline">{site.tagline.join(' • ')}</p>
        </div>
        <Workshop />
      </div>
      <IntroDialog controller={intro} />
    </section>
  )
}
