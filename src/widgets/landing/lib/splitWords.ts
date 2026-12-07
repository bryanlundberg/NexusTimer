export type WordPart = { text: string; space: boolean }

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u

export function splitWords(text: string): WordPart[] {
  const chunks = text.split(/\s+/).filter(Boolean)
  return chunks.flatMap((chunk, i) => {
    const last = i === chunks.length - 1
    if (!CJK.test(chunk)) return [{ text: chunk, space: !last }]
    const chars = Array.from(chunk)
    return chars.map((char, k) => ({ text: char, space: !last && k === chars.length - 1 }))
  })
}
