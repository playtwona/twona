/** Small synthesised sounds: wooden type on a press bed. No audio files. */
const KEY = 'double-duty-muted'

let context: AudioContext | null = null
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
})()

export const isMuted = () => muted

export function setMuted(next: boolean): void {
  muted = next
  try {
    localStorage.setItem(KEY, next ? '1' : '0')
  } catch {
    // Not remembered, still applied.
  }
}

function audio(): AudioContext | null {
  if (muted || typeof AudioContext === 'undefined') return null
  // Browsers refuse sound before the first tap or key, for instance right after a refresh.
  if (!context && navigator.userActivation?.hasBeenActive === false) return null
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

/** One knock: a pitched body that drops quickly, plus a click of filtered noise. */
function knock(pitch: number, volume: number, delay = 0, length = 0.12): void {
  const ctx = audio()
  if (!ctx) return
  const at = ctx.currentTime + delay
  const body = ctx.createOscillator()
  const gain = ctx.createGain()
  body.type = 'triangle'
  body.frequency.setValueAtTime(pitch * 1.6, at)
  body.frequency.exponentialRampToValueAtTime(pitch, at + 0.02)
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  body.connect(gain).connect(ctx.destination)
  body.start(at)
  body.stop(at + length)

  const click = ctx.createBufferSource()
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.012), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const filter = ctx.createBiquadFilter()
  const clickGain = ctx.createGain()
  filter.type = 'bandpass'
  filter.frequency.value = pitch * 5
  clickGain.gain.value = volume * 0.7
  click.buffer = buffer
  click.connect(filter).connect(clickGain).connect(ctx.destination)
  click.start(at)
}

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880]
const note = (step: number) => SCALE[Math.min(step, SCALE.length - 1)]!

export const sounds = {
  /** Climbs a scale as the player finds more. */
  hit(count: number, sneaky: boolean) {
    knock(note(count), 0.22)
    if (sneaky) {
      knock(note(count) * 1.5, 0.18, 0.08, 0.2)
      knock(note(count) * 2, 0.16, 0.16, 0.35)
    }
    if (typeof navigator.vibrate === 'function') navigator.vibrate(sneaky ? [12, 40, 18] : 12)
  },
  repeat: () => knock(196, 0.12),
  miss: () => knock(98, 0.16, 0, 0.09),
  lastSeconds: () => knock(740, 0.06, 0, 0.05),
  start() {
    knock(147, 0.2, 0.1, 0.18)
    knock(196, 0.2, 0.24, 0.18)
  },
  reveal(count: number) {
    knock(110, 0.24, 0, 0.3)
    for (let i = 0; i < Math.min(count, 12); i++) knock(220 + i * 14, 0.07, 0.35 + i * 0.08, 0.07)
  },
}
