import { describe, expect, it } from 'vitest'
import { FONT_NOTES } from './fontNotes'
import { ALL_KANA } from './scripts'
import { STROKES } from './strokes'

describe('FONT_NOTES', () => {
  const chars = new Set(ALL_KANA.map((k) => k.kana))

  it('모든 키가 앱의 가나 글자다', () => {
    for (const key of Object.keys(FONT_NOTES)) expect(chars, key).toContain(key)
  })

  it('문구가 비어 있지 않고 "공식"·"교과서체"를 쓰지 않는다', () => {
    for (const [key, note] of Object.entries(FONT_NOTES)) {
      expect(note.trim(), key).not.toBe('')
      expect(note, key).not.toMatch(/공식|교과서체/)
    }
  })

  it('り에는 안내가 있다', () => {
    expect(FONT_NOTES['り']).toBeTruthy()
  })

  it('さ·き·ふ 계열은 이음이 보이는 명조를 짚고, ふ 계열은 양쪽 점의 이음도 말한다', () => {
    // 고딕(Noto Sans JP)에서는 이 글자들의 획이 모두 떨어져 있고 명조(Noto Serif JP)에서만 이어진다.
    for (const ch of ['さ', 'ざ', 'き', 'ぎ', 'ふ', 'ぶ', 'ぷ']) expect(FONT_NOTES[ch], ch).toContain('명조')
    for (const ch of ['ふ', 'ぶ', 'ぷ']) expect(FONT_NOTES[ch], ch).toContain('양쪽 점(셋째·넷째 획)')
  })

  it('안내에 적은 획 수가 획순 데이터와 같다', () => {
    const COUNT: Record<string, number> = { 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6 }
    for (const [key, note] of Object.entries(FONT_NOTES)) {
      const word = note.match(/(두|세|네|다섯|여섯) 획으로 씁니다/)?.[1]
      expect(word, key).toBeDefined()
      expect(COUNT[word!], key).toBe(STROKES[key].strokes.length)
    }
  })
})
