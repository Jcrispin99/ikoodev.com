// Anything drawn that answers a click: a room's window, someone on the street.
// While it answers, its wrapper carries `is-reacting` (the motion lives in
// styles/workshop.css), and a bubble says what happened, for everyone.
import { useCallback, useEffect, useState } from 'react'
import type { Reaction } from '../../../content/workshop'

const ANSWER_MS = 4200

/** Whether the drawing is answering a click right now, and the click that starts it. */
export function useReaction(): [boolean, () => void] {
  const [reacting, setReacting] = useState(false)
  useEffect(() => {
    if (!reacting) return
    const timer = setTimeout(() => setReacting(false), ANSWER_MS)
    return () => clearTimeout(timer)
  }, [reacting])
  return [reacting, useCallback(() => setReacting(true), [])]
}

/** The invisible button over the drawing, and the bubble that answers it. */
export function Answer({ reaction, reacting, onReact }: { reaction: Reaction; reacting: boolean; onReact: () => void }) {
  return (
    <>
      <button type="button" className="react" aria-label={reaction.button} onClick={onReact} />
      <p role="status" className="reply">{reacting ? reaction.reply : ''}</p>
    </>
  )
}
