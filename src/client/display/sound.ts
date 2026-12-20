import type { Cue } from './cues'

// Lantern waltz. MIDI pitches for bass, two plucks, melody and optional answer.
const bars = [
  [48, 55, 64, 76, 79],
  [45, 52, 60, 81, 76],
  [41, 48, 57, 77, 72],
  [43, 50, 59, 74],
  [48, 55, 64, 76, 72],
  [41, 48, 57, 77, 76],
  [43, 50, 59, 74, 71],
  [48, 55, 64, 72],
  [45, 52, 60, 69, 72],
  [40, 47, 55, 71, 76],
  [41, 48, 57, 77, 81],
  [48, 55, 64, 79],
  [38, 45, 53, 77, 74],
  [43, 50, 59, 71, 74],
  [48, 55, 64, 76, 79],
  [48, 55, 60, 72],
]
const phrases: Record<Cue, number[]> = {
  join: [72, 79],
  build: [55, 60, 64],
  place: [52, 64, 79],
  launch: [60, 67, 72, 76],
  pickup: [76, 83],
  deliver: [72, 76, 79, 84],
  burst: [88, 93],
  ice: [91, 88, 84],
  bump: [54, 43],
  wave: [72, 76, 79, 84, 88],
  won: [60, 64, 67, 72, 79, 76, 84],
  lost: [67, 64, 60, 62, 60],
}

export function villageSound(includeMusic: boolean) {
  const context = new AudioContext()
  const mixer = context.createDynamicsCompressor()
  mixer.threshold.value = -16
  mixer.connect(context.destination)
  const music = context.createGain()
  music.gain.value = includeMusic ? 0.8 : 0
  music.connect(mixer)
  function note(
    bus: AudioNode,
    pitch: number,
    start: number,
    duration: number,
    volume: number,
    pluck = false,
  ) {
    const tone = context.createOscillator()
    const envelope = context.createGain()
    tone.type = pluck ? 'triangle' : 'sine'
    tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(volume, start + 0.009)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    tone.connect(envelope).connect(bus)
    tone.start(start)
    tone.stop(start + duration)
  }
  // Filtered noise gives the snowburst a short puff.
  const noise = context.createBuffer(
    1,
    context.sampleRate * 3,
    context.sampleRate,
  )
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function snowPuff() {
    const source = context.createBufferSource()
    source.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 2300
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.15, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.42)
    source.connect(filter).connect(gain).connect(mixer)
    source.start()
    source.stop(context.currentTime + 0.45)
  }
  let bar = 0,
    next = context.currentTime + 0.04
  const beat = 0.46
  function schedule() {
    const now = context.currentTime
    if (next < now) next = now + 0.02
    if (next > now + 0.35) return
    const [bass, first, second, lead, answer] = bars[bar % bars.length]
    note(music, bass, next, beat * 4, 0.085, true)
    note(music, first, next + beat, 0.8, 0.048, true)
    note(music, second, next + beat * 2, 0.8, 0.043, true)
    // Rest the lead for the last eight bars of the second pass.
    if (bar < 24) {
      note(music, lead, next, 1.65, 0.075)
      note(music, lead + 12, next, 0.48, 0.019)
      if (answer) note(music, answer, next + beat * 1.5, 0.87, 0.058, bar >= 16)
    }
    if (bar % 8 === 7) note(music, 84, next + 0.25, 2.5, 0.026)
    bar = (bar + 1) % 32
    next += beat * 3
  }
  schedule()
  const timer = window.setInterval(schedule, 150)
  const recent = new Map<Cue, number>()
  function play(cue: Cue) {
    const now = context.currentTime
    if (context.state !== 'running' || now - (recent.get(cue) ?? -1) < 0.16)
      return
    recent.set(cue, now)
    if (cue === 'burst') snowPuff()
    const knock = cue === 'place' || cue === 'bump' || cue === 'build'
    const ending = cue === 'won' || cue === 'lost'
    phrases[cue].forEach((pitch, i) => {
      const start = now + i * (cue === 'lost' ? 0.28 : ending ? 0.18 : 0.085)
      const wood = knock && i < 2
      note(
        mixer,
        pitch,
        start,
        wood ? 0.18 : ending ? 1.65 : 0.6,
        wood ? 0.19 : 0.12,
        wood,
      )
      if (!wood) note(mixer, pitch + 12, start, 0.26, 0.028)
    })
  }
  return {
    play,
    resume: () => context.resume(),
    mix(enabled: boolean, quiet: boolean) {
      music.gain.setTargetAtTime(
        enabled ? (quiet ? 0.17 : 0.8) : 0,
        context.currentTime,
        0.07,
      )
    },
    close() {
      window.clearInterval(timer)
      void context.close()
    },
  }
}
