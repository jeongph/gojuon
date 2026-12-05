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

  it('안내에 적은 획 수가 획순 데이터와 같다', () => {
    const COUNT: Record<string, number> = { 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6 }
    for (const [key, note] of Object.entries(FONT_NOTES)) {
      const word = note.match(/(두|세|네|다섯|여섯) 획으로 씁니다/)?.[1]
      expect(word, key).toBeDefined()
      expect(COUNT[word!], key).toBe(STROKES[key].strokes.length)
    }
  })
})
