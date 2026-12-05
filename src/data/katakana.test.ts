import { describe, expect, it } from 'vitest'
import { HIRAGANA } from './hiragana'
import {
  KATAKANA,
  KATAKANA_BASIC,
  KATAKANA_DAKUON,
  KATAKANA_HANDAKUON,
  KATAKANA_YOON,
  NOTE_OVERRIDES,
  toKatakana,
} from './katakana'
import { exampleToRomaji } from './exampleReading'
import { ALL_KANA, SCRIPTS, kanaById } from './scripts'
import type { Kana } from './types'

const flat = (rows: { kana: Kana[] }[]) => rows.flatMap((r) => r.kana)
const find = (kana: string) => KATAKANA.find((k) => k.kana === kana)!

describe('toKatakana', () => {
  it('히라가나만 가타카나로 바꾸고 나머지는 그대로 둔다', () => {
    expect(toKatakana('きゃ행 abc ー')).toBe('キャ행 abc ー')
  })
})

describe('가타카나 데이터', () => {
  it('세트별 글자 수가 히라가나와 같다', () => {
    expect(flat(KATAKANA_BASIC)).toHaveLength(46)
    expect(flat(KATAKANA_DAKUON)).toHaveLength(20)
    expect(flat(KATAKANA_HANDAKUON)).toHaveLength(5)
    expect(flat(KATAKANA_YOON)).toHaveLength(33)
    expect(KATAKANA).toHaveLength(104)
  })

  it('id와 글자가 모두 고유하고, 두 문자를 합쳐도 id가 겹치지 않는다', () => {
    expect(new Set(KATAKANA.map((k) => k.id)).size).toBe(KATAKANA.length)
    expect(new Set(KATAKANA.map((k) => k.kana)).size).toBe(KATAKANA.length)
    expect(ALL_KANA).toHaveLength(208)
    expect(new Set(ALL_KANA.map((k) => k.id)).size).toBe(208)
  })

  it('히라가나 짝과 소리·위치가 같다', () => {
    KATAKANA.forEach((k, i) => {
      const h = HIRAGANA[i]
      expect(k.kana).toBe(toKatakana(h.kana))
      expect(k.script).toBe('katakana')
      expect([k.romaji, k.alt, k.korean, k.row, k.col, k.group]).toEqual([h.romaji, h.alt, h.korean, h.row, h.col, h.group])
    })
  })
})

describe('가타카나 발음 메모', () => {
  it('히라가나 짝에 메모가 있으면 가타카나도 있거나, 일부러 지운 것이다', () => {
    KATAKANA.forEach((k, i) => {
      if (!HIRAGANA[i].note) return
      const removed = NOTE_OVERRIDES[k.kana] === null
      expect(Boolean(k.note) || removed, k.kana).toBe(true)
    })
  })

  it('메모에 히라가나 글자가 없다 (조사 を를 설명하는 ヲ만 예외)', () => {
    for (const k of KATAKANA) {
      if (k.kana === 'ヲ' || !k.note) continue
      expect(k.note, k.kana).not.toMatch(/[ぁ-ゖ]/)
    }
  })

  it('조사 읽기 메모는 가타카나 ハ·ヘ에 두지 않는다', () => {
    expect(find('ハ').note).toBeUndefined()
    expect(find('ヘ').note).toBeUndefined()
  })

  it('공통 메모는 가타카나 글자로 바뀐다', () => {
    expect(find('パ').note).toBe('ハ행에 반탁점(゜)을 붙인 글자. ㅍ 소리.')
    expect(find('キャ').note).toBe('イ단 글자 뒤에 작은 ャ·ュ·ョ를 붙여 한 음절로 읽는다.')
  })
})

describe('가타카나 예시 단어', () => {
  /**
   * 기본·탁음·반탁음 중 예시 3개를 채우지 못하는 글자.
   * ヲ: 현대 가타카나 단어에는 쓰지 않는다(조사 を는 히라가나로 쓴다).
   * ヂ·ヅ: 가타카나 단어는 보통 ジ·ズ로 적어서, 흔한 단어가 거의 없다.
   */
  const FEWER_EXAMPLES = new Set(['ヲ', 'ヂ', 'ヅ'])
  const SMALL_YOON = new Set(['ャ', 'ュ', 'ョ'])

  it('기본 46자와 탁음·반탁음은 예시 단어가 정확히 3개다 (FEWER_EXAMPLES 제외)', () => {
    for (const k of flat([...KATAKANA_BASIC, ...KATAKANA_DAKUON, ...KATAKANA_HANDAKUON])) {
      if (FEWER_EXAMPLES.has(k.kana)) continue
      expect(k.examples, k.kana).toHaveLength(3)
    }
  })

  it('예시 단어는 3개를 넘지 않고, 한 글자 안에서 겹치지 않는다', () => {
    for (const k of KATAKANA) {
      expect(k.examples.length, k.kana).toBeLessThanOrEqual(3)
      expect(new Set(k.examples.map((e) => e.word)).size, k.kana).toBe(k.examples.length)
    }
  })

  it('예시 단어는 그 글자를 실제로 포함한다', () => {
    for (const k of KATAKANA) {
      for (const e of k.examples) expect(e.word, k.kana).toContain(k.kana)
    }
  })

  it('요음이 아닌 글자는 요음의 일부가 아닌 자리에 나온다 (キ 예시가 キャベツ뿐이면 안 됨)', () => {
    for (const k of KATAKANA) {
      if (k.group === 'yoon') continue
      for (const e of k.examples) {
        const chars = Array.from(e.word)
        const plain = chars.some((ch, i) => ch === k.kana && !SMALL_YOON.has(chars[i + 1]))
        expect(plain, `${k.kana}: ${e.word}`).toBe(true)
      }
    }
  })

  it('예시 3개가 모두 같은 자리(첫머리·가운데·끝)에 글자를 두지는 않는다', () => {
    // ヘ·ユ는 단어 가운데나 끝에 오는 쉬운 외래어가 거의 없어 예외로 둔다.
    const POSITION_EXCEPT = new Set(['ヘ', 'ユ'])
    const position = (word: string, kana: string) => {
      const i = word.indexOf(kana)
      if (i === 0) return 'start'
      return i + kana.length === word.length ? 'end' : 'middle'
    }
    for (const k of KATAKANA) {
      if (k.examples.length < 3 || POSITION_EXCEPT.has(k.kana)) continue
      const positions = new Set(k.examples.map((e) => position(e.word, k.kana)))
      expect(positions.size, `${k.kana}: ${k.examples.map((e) => e.word).join(', ')}`).toBeGreaterThan(1)
    }
  })

  it('로마자 읽기가 글자 표와 맞는다 (범위 밖 글자가 있으면 여기서 걸린다)', () => {
    for (const k of KATAKANA) {
      for (const e of k.examples) {
        expect(e.reading.replace(/[\s'-]/g, ''), `${k.kana}: ${e.word}`).toBe(exampleToRomaji(e.word, KATAKANA))
      }
    }
  })

  it('뜻이 비어 있지 않다', () => {
    for (const k of KATAKANA) {
      for (const e of k.examples) expect(e.meaning.trim(), `${k.kana}: ${e.word}`).not.toBe('')
    }
  })
})

describe('문자별 데이터', () => {
  it('열 머리글 가나가 문자를 따른다', () => {
    expect(SCRIPTS.katakana.colKana).toEqual({ a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ', ya: 'ャ', yu: 'ュ', yo: 'ョ' })
    expect(SCRIPTS.hiragana.colKana.ya).toBe('ゃ')
  })

  it('id로 두 문자의 글자를 모두 찾는다', () => {
    expect(kanaById('k-ka-a')?.kana).toBe('カ')
    expect(kanaById('h-ka-a')?.kana).toBe('か')
    expect(kanaById('nope')).toBeUndefined()
  })
})
