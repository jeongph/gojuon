import type { Kana } from './types'

const SOKUON = { hiragana: 'っ', katakana: 'ッ' } as const
const VOWELS = new Set(['a', 'i', 'u', 'e', 'o'])

/**
 * 예시 단어를 글자 표의 대표 로마자로 바꾼다. 데이터 테스트에서 reading 오타를 잡는 데 쓴다.
 * 특수 글자는 표의 문자에 맞는 것만 받는다.
 * - 촉음(っ/ッ)은 다음 소리의 첫 자음을 겹친다(ch 앞에서는 t).
 * - 히라가나 표에서 を는 조사 발음대로 o로 읽는다.
 * - 가타카나 표에서 장음 ー는 앞 모음을 한 번 더 적는다(コーヒー → koohii).
 */
export function exampleToRomaji(word: string, table: readonly Kana[]): string {
  const script = table[0].script
  // 요음(2글자)을 먼저 맞추도록 긴 글자부터 본다
  const sorted = [...table].sort((a, b) => b.kana.length - a.kana.length)
  const unknown = (ch: string) => new Error(`글자 표에 없는 글자: ${ch} (${word})`)

  let out = ''
  let geminate = false
  for (let i = 0; i < word.length; ) {
    const ch = word[i]
    if (ch === SOKUON[script]) {
      geminate = true
      i++
      continue
    }
    if (script === 'hiragana' && ch === 'を') {
      out += 'o'
      i++
      continue
    }
    if (script === 'katakana' && ch === 'ー') {
      const last = out.at(-1)
      if (!last || !VOWELS.has(last)) throw unknown(ch)
      out += last
      i++
      continue
    }
    const k = sorted.find((t) => word.startsWith(t.kana, i))
    if (!k) throw unknown(ch)
    let r = k.romaji
    if (geminate) {
      r = (r.startsWith('ch') ? 't' : r[0]) + r
      geminate = false
    }
    out += r
    i += k.kana.length
  }
  return out
}
