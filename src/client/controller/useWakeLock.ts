import { useEffect } from 'react'

// Request from an explicit phone setting. A denial leaves presence recovery in charge.
export function useWakeLock(enabled: boolean, unavailable: () => void) {
  useEffect(() => {
    if (!enabled || !navigator.wakeLock) return
    let stopped = false
    let lock: WakeLockSentinel | undefined
    async function acquire() {
      if (document.hidden || (lock && !lock.released)) return
      try {
        const acquired = await navigator.wakeLock.request('screen')
        if (stopped) await acquired.release()
        else lock = acquired
      } catch {
        if (!stopped && !document.hidden) unavailable()
      }
    }
    void acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', acquire)
      void lock?.release().catch(() => {})
    }
  }, [enabled, unavailable])
}
