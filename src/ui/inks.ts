/**
 * Every prompt is two waters. Where they meet the browser multiplies their
 * colours, so `mix` is the third one, for text that sits on top.
 */
export interface Inks {
  a: string
  b: string
  mix: string
}

export const PAPER = '#fffaf0'
export const INK = '#0a1f4d'

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

export function multiply(...colours: string[]): string {
  const mixed = [0, 1, 2].map((i) => colours.reduce((v, hex) => v * (channels(hex)[i]! / 255), 1) * 255)
  return '#' + mixed.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

const pair = (a: string, b: string): Inks => ({ a, b, mix: multiply(PAPER, a, b) })

export const HOME_INKS = pair('#74cad8', '#4a94e0')

/** In the order a day uses them, from sunlit water down. */
export const INK_PAIRS: readonly Inks[] = [
  pair('#ffcb3d', '#459fd8'),
  pair('#7cd5bd', '#4a96d6'),
  pair('#ffa28a', '#8c9af0'),
  pair('#f793b4', '#62b4e8'),
  pair('#8ea2f2', '#45b8c2'),
]

export const inksFor = (index: number): Inks => INK_PAIRS[index % INK_PAIRS.length]!

export function contrast(one: string, two: string): number {
  const light = (hex: string) => {
    const [r, g, b] = channels(hex).map((v) => {
      const c = v / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const [hi, lo] = [light(one), light(two)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}
