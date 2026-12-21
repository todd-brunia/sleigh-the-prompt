import { useEffect, useRef, useState } from 'react'
import type { Lobby } from '../../shared/lobby'
import { soundCues } from './cues'
import { villageSound } from './sound'

export function SoundControls({ lobby }: { lobby?: Lobby }) {
  const [enabled, setEnabled] = useState(false)
  const [music, setMusic] = useState(true)
  const [failed, setFailed] = useState(!window.AudioContext)
  const audio = useRef<ReturnType<typeof villageSound>>(undefined)
  const previous = useRef<Lobby>(undefined)
  useEffect(() => {
    if (audio.current && lobby)
      for (const cue of soundCues(previous.current, lobby))
        audio.current.play(cue)
    previous.current = lobby
  }, [lobby])
  const quiet =
    !lobby ||
    lobby.briefingPage !== undefined ||
    !!lobby.mission?.result ||
    (!!lobby.quest && !lobby.build && !lobby.mission)
  useEffect(() => audio.current?.mix(music, quiet), [music, quiet, enabled])
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) {
        audio.current?.close()
        audio.current = undefined
        setEnabled(false)
      }
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      audio.current?.close()
    }
  }, [])
  async function toggle() {
    if (audio.current) {
      audio.current.close()
      audio.current = undefined
      setEnabled(false)
      return
    }
    try {
      const sound = villageSound(music)
      audio.current = sound
      await sound.resume()
      if (audio.current === sound) setEnabled(true)
    } catch {
      audio.current?.close()
      audio.current = undefined
      setFailed(true)
    }
  }
  return (
    <div className="sound">
      {enabled && (
        <button aria-pressed={music} onClick={() => setMusic(!music)}>
          ♫ {music ? 'Music on' : 'Effects only'}
        </button>
      )}
      <button disabled={failed} onClick={toggle}>
        {failed ? 'Sound unavailable' : enabled ? 'Mute' : '♫ Enable sound'}
      </button>
    </div>
  )
}
