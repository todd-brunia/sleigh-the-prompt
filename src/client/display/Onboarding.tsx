import { useEffect, useRef, useState } from 'react'
import type { Adventure } from '../adventure'
import { Badge } from '../Badge'

export function Onboarding({
  scenario,
  mode,
  questGuide,
  close,
  start,
  canStart,
  page = 0,
  turn = () => {},
}: {
  scenario: Adventure
  questGuide?: boolean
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
  const supported =
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  const [voice, setVoice] = useState<SpeechSynthesisVoice>()
  useEffect(() => {
    if (!supported) return
    const refresh = () =>
      setVoice(
        window.speechSynthesis
          .getVoices()
          .find((v) => v.localService && /^en(-|$)/i.test(v.lang)),
      )
    refresh()
    window.speechSynthesis.addEventListener('voiceschanged', refresh)
    return () =>
      window.speechSynthesis.removeEventListener('voiceschanged', refresh)
  }, [supported])
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    title.current?.focus()
    return () => previous?.focus()
  }, [])
  useEffect(() => {
    if (!speech || !voice || mode !== 'briefing') return
    window.speechSynthesis.cancel()
    try {
      const utterance = new SpeechSynthesisUtterance(scenario.briefing[page])
      utterance.voice = voice
      utterance.lang = voice.lang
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
  }, [speech, voice, mode, page, scenario])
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
            <p>{questGuide ? 'Scan, pick a helper and let the captain start the quest.' : scenario.objective}</p>
            <div className="guide-grid">
              {(questGuide ? [
                { icon: '✦', title: 'Build together', text: 'Pick a tool and a numbered spot, then tap Build.' },
                { icon: '❄', title: 'Rescue gifts and cookies', text: 'Drag to steer. Touch a pickup and return to the sleigh. Use your power to thaw ice.' },
                { icon: '?', title: 'Ask the room', text: 'Watch for your badge. Ask a guest for advice before you answer, or pass.' },
                { icon: '◆', title: 'Work in pairs', text: 'Describe the ribbon or call the pitch for your partner. Swap jobs next turn.' },
                { icon: '★', title: 'Beat Ditto', text: 'Remember the witness and ribbon. Discuss the clues, vote and let the captain send the order.' },
              ] : [...scenario.buildGuide, ...scenario.guide]).map((step) => (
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
              {scenario.title}
            </h2>
            <div className="briefing-message" key={page}>
              <Badge helper={scenario.helpers[0]} />
              <div>
                <strong>{scenario.speaker}</strong>
                <p role="status" className="subtitle">
                  {scenario.briefing[page]}
                </p>
              </div>
            </div>
            <p className="briefing-count">
              {
                [
                  'The story',
                  'Our goal',
                  'Build together',
                  'Load the sleigh',
                  scenario.ability.name,
                ][page]
              }{' '}
              · {page + 1} / {scenario.briefing.length}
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
              disabled={!voice || speechError}
              onClick={() => setSpeech(!speech)}
            >
              {speech ? 'Turn narration off' : 'Read aloud'}
            </button>
            {(!voice || speechError) && (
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
