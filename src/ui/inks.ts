/**
 * Every prompt is printed in two inks. Where the plates overlap the browser
 * multiplies them, so `mix` is the third colour, for text that sits on top.
 */
export interface Inks {
  a: string
  b: string
  mix: string
}

export const PAPER = '#f5f6f3'
export const INK = '#2f2748'

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

export function multiply(...colours: string[]): string {
  const mixed = [0, 1, 2].map((i) => colours.reduce((v, hex) => v * (channels(hex)[i]! / 255), 1) * 255)
  return '#' + mixed.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

const pair = (a: string, b: string): Inks => ({ a, b, mix: multiply(PAPER, a, b) })

/** In the order a day uses them. */
export const INK_PAIRS: readonly Inks[] = [
  pair('#ffc533', '#55a3e4'),
  pair('#ff97ae', '#3fbfac'),
  pair('#ff9650', '#ab9ff2'),
  pair('#84ccf3', '#f57ba8'),
  pair('#f57a55', '#d78fd4'),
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
