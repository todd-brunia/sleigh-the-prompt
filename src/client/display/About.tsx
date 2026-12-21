import { useEffect, useRef, useState } from 'react'
import license from '../../../LICENSE?raw'

const root = 'https://github.com/todd-brunia/sleigh-the-prompt'
const pages = ['Our story', 'Credits', 'License', 'Contribute'] as const

export function About({ close }: { close: () => void }) {
  const [page, setPage] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    title.current?.focus()
    return () => previous?.focus()
  }, [])
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab') return
      const controls = Array.from(card.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])
      if (!controls.length) return
      if (event.shiftKey && (document.activeElement === controls[0] || document.activeElement === title.current)) {
        event.preventDefault(); controls.at(-1)?.focus()
      } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
        event.preventDefault(); controls[0].focus()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [close])
  return <div className="onboarding about-overlay" role="dialog" aria-modal="true" aria-labelledby="about-title">
    <div className="onboarding-card about-card" ref={card}>
      <p className="about-eyebrow">Holly’s village scrapbook · {page + 1} / {pages.length}</p>
      <h2 id="about-title" ref={title} tabIndex={-1}>About the app</h2>
      <h3>{pages[page]}</h3>
      <div className="about-copy" key={page}>
        {page === 0 && <>
          <p>“It started with a walk, a podcast and a rather merry question: could a software engineer who had never made a game build a Christmas adventure with AI?”</p>
          <p>“Now we have a snowy village, a shared TV and phones for the whole family. Come see how the idea became our little sleigh ride!” — Holly</p>
          <p><a href={`${root}/blob/main/docs/journey/THE_STORY.md`} target="_blank" rel="noreferrer">Read the full story</a> · <a href={root} target="_blank" rel="noreferrer">Visit the GitHub repository</a></p>
        </>}
        {page === 1 && <>
          <p>“Every village needs a crew!”</p>
          <p>Created and guided by <a href="https://github.com/todd-brunia" target="_blank" rel="noreferrer">@todd-brunia</a>, with inspiration, ideas and playtesting from his family, credited here with love and without names.</p>
          <p>Made with OpenAI ChatGPT and Codex. The project story records ChatGPT GPT-6.2 Sol (Medium) for planning and Codex GPT-6.3 Astra (High) for implementation, alongside other models noted in the journey. This About update was implemented with Codex GPT-6.1 Terra.</p>
          <p>Our open-source helpers include React, Three.js, React Three Fiber, Socket.IO, Electron, Vite, Zod, sirv and qrcode.react. <a href="/third-party-notices.txt" target="_blank" rel="noreferrer">Read bundled third-party notices</a>.</p>
        </>}
        {page === 2 && <>
          <p>“A little paperwork keeps the sleigh flying.” Original project code and content use the MIT License. Third-party components have their own licenses.</p>
          <pre className="about-license" tabIndex={0}>{license}</pre>
          <p><a href="/third-party-notices.txt" target="_blank" rel="noreferrer">Third-party license notices</a></p>
        </>}
        {page === 3 && <>
          <p>“Have a bright idea? There’s room in the workshop!”</p>
          <p>Open a pull request for a game enhancement or bug fix. Have an idea but no code? Submit an enhancement issue: Todd may spend some of his AI tokens bringing it to life.</p>
          <p><a href={`${root}/blob/main/.github/CONTRIBUTING.md`} target="_blank" rel="noreferrer">Contribution guide</a> · <a href={`${root}/issues/new`} target="_blank" rel="noreferrer">Suggest an idea</a> · <a href={`${root}/pulls`} target="_blank" rel="noreferrer">Pull requests</a></p>
          <p><a href={`${root}#readme`} target="_blank" rel="noreferrer">README and installation</a> · <a href={`${root}/blob/main/docs/journey/THE_STORY.md`} target="_blank" rel="noreferrer">The story</a></p>
          <p>External links need internet and open in your browser.</p>
        </>}
      </div>
      <div className="briefing-actions">
        <button className="explore secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Back</button>
        <button className="explore" disabled={page === pages.length - 1} onClick={() => setPage(page + 1)}>Next</button>
        <button className="explore secondary" onClick={close}>Close</button>
      </div>
    </div>
  </div>
}
