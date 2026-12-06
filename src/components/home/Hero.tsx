import { heroSentence, site } from '../../content/site'
import { Workshop } from './workshop/Workshop'

/** The sign completes the headline: "Tu idea, dentro del CÓDIGO." Each letter lights up on its own. */
const Sign = () => (
  <span aria-hidden="true" className="sign">
    {[...`${site.hero.sign}.`].map((letter, i) => (
      <span key={i}>{letter}</span>
    ))}
  </span>
)

/** Booking lives in the header, always in reach, so the hero only tells. */
export function Hero() {
  const { lines, lead } = site.hero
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
          <p className="hero-tagline">{site.tagline.join(' • ')}</p>
        </div>
        <Workshop />
      </div>
    </section>
  )
}
