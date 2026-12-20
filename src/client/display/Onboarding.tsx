import { useEffect, useRef, useState } from 'react'
import { scenario } from '../../game/content/scenario'
import { helpers } from '../../game/content/helpers'
import { Badge } from '../Badge'

export function Onboarding({
  mode,
  close,
  start,
  canStart,
  page = 0,
  turn = () => {},
}: {
  mode: 'guide' | 'briefing'
  close: () => void
  start: () => void
  canStart: boolean
  page?: number
  turn?: (direction: 'next' | 'back') => void
}) {
  const [speech, setSpeech] = useState(false)
  const [speechError, setSpeechError] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const available =
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    title.current?.focus()
    return () => previous?.focus()
  }, [])
  useEffect(() => {
    if (!speech || !available || mode !== 'briefing') return
    window.speechSynthesis.cancel()
    try {
      const utterance = new SpeechSynthesisUtterance(scenario.briefing[page])
      utterance.onerror = (event) => {
        if (event.error === 'canceled' || event.error === 'interrupted') return
        setSpeech(false)
        setSpeechError(true)
      }
      window.speechSynthesis.speak(utterance)
    } catch {
      setSpeech(false)
      setSpeechError(true)
    }
    return () => window.speechSynthesis.cancel()
  }, [speech, available, mode, page])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key === 'Tab') {
        const buttons = [
          ...(card.current?.querySelectorAll<HTMLButtonElement>(
            'button:not(:disabled)',
          ) ?? []),
        ]
        if (!buttons.length) return
        const first = buttons[0],
          last = buttons[buttons.length - 1]
        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === title.current)
        ) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])
  return (
    <div
      className="onboarding"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="onboarding-card" ref={card}>
        {mode === 'guide' ? (
          <>
            <h2 id="onboarding-title" ref={title} tabIndex={-1}>
              How to play
            </h2>
            <p>Play solo or team up to load the sleigh before time runs out!</p>
            <div className="guide-grid">
              {[...scenario.buildGuide, ...scenario.guide].map((step) => (
                <div key={step.title} className="guide-step">
                  <span aria-hidden="true">{step.icon}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="explore" onClick={close}>
              Got it!
            </button>
          </>
        ) : (
          <>
            <h2 id="onboarding-title" ref={title} tabIndex={-1}>
              A message from the village
            </h2>
            <div className="briefing-message">
              <Badge helper={helpers[0]} />
              <div>
                <strong>{scenario.speaker}</strong>
                <p role="status" className="subtitle">
                  {scenario.briefing[page]}
                </p>
              </div>
            </div>
            <p className="briefing-count">
              {page + 1} / {scenario.briefing.length}
            </p>
            <div className="briefing-actions">
              {page > 0 && (
                <button
                  className="explore secondary"
                  onClick={() => turn('back')}
                >
                  Back
                </button>
              )}
              {page < scenario.briefing.length - 1 && (
                <button className="explore" onClick={() => turn('next')}>
                  Next
                </button>
              )}
              <button className="explore" disabled={!canStart} onClick={start}>
                {page === scenario.briefing.length - 1
                  ? 'Start building!'
                  : 'Skip & start'}
              </button>
              <button className="explore secondary" onClick={close}>
                Cancel
              </button>
            </div>
            {!canStart && <p>Wake a phone to start.</p>}
            <button
              className="narration"
              disabled={!available || speechError}
              onClick={() => setSpeech(!speech)}
            >
              {speech ? 'Turn narration off' : 'Read aloud'}
            </button>
            {(!available || speechError) && (
              <p className="speech-note">
                Narration unavailable. Read the words above.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
