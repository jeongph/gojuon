import { describe, expect, it } from 'vitest'
import { strokeEndpoints, type Point } from '../lib/strokes'
import { SCRIPTS, SCRIPT_ORDER } from './scripts'
import { SIMILAR_GROUPS, SIMILAR_HINTS, areSimilar } from './similar'
import { STROKES } from './strokes'

const find = (kana: string) => [...SCRIPTS.hiragana.all, ...SCRIPTS.katakana.all].find((k) => k.kana === kana)!
const stroke = (ch: string, i: number) => strokeEndpoints(STROKES[ch].strokes.at(i)!)
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('닮은 글자 묶음', () => {
  it('묶음의 모든 글자가 그 문자의 데이터에 있다', () => {
    for (const g of SIMILAR_GROUPS) {
      const chars = new Set(SCRIPTS[g.script].all.map((k) => k.kana))
      for (const ch of g.chars) expect(chars.has(ch), `${g.key}: ${ch}`).toBe(true)
    }
  })

  it('모든 글자에 구별 단서 문구가 있다', () => {
    for (const ch of SIMILAR_GROUPS.flatMap((g) => g.chars)) {
      expect(SIMILAR_HINTS[ch]?.length, ch).toBeGreaterThan(0)
    }
  })

  it('key는 sim-으로 시작하고 어떤 행 id와도 겹치지 않는다', () => {
    const rowIds = new Set(SCRIPT_ORDER.flatMap((s) => SCRIPTS[s].rows.map((r) => r.id)))
    for (const g of SIMILAR_GROUPS) {
      expect(g.key.startsWith('sim-')).toBe(true)
      expect(rowIds.has(g.key)).toBe(false)
    }
  })
})

describe('구별 단서가 KanjiVG 획 데이터와 맞는다', () => {
  it('シ·ン의 마지막 획은 올라가고, ツ·ソ의 마지막 획은 내려간다', () => {
    for (const ch of ['シ', 'ン']) {
      const { start, end } = stroke(ch, -1)
      expect(end[1], ch).toBeLessThan(start[1])
      expect(SIMILAR_HINTS[ch]).toContain('올려')
    }
    for (const ch of ['ツ', 'ソ']) {
      const { start, end } = stroke(ch, -1)
      expect(end[1], ch).toBeGreaterThan(start[1])
      expect(SIMILAR_HINTS[ch]).toContain('내려')
    }
  })

  it('マ의 둘째 획은 오른쪽으로, ア의 둘째 획은 왼쪽으로 더 길게 간다', () => {
    const ma = stroke('マ', 1)
    const a = stroke('ア', 1)
    expect(ma.end[0]).toBeGreaterThan(ma.start[0])
    expect(a.end[0]).toBeLessThan(a.start[0])
    expect(dist(a.start, a.end)).toBeGreaterThan(dist(ma.start, ma.end))
  })
})

describe('areSimilar', () => {
  it('같은 문자의 같은 묶음에 있는 다른 글자일 때만 참이다', () => {
    expect(areSimilar(find('シ'), find('ツ'))).toBe(true)
    expect(areSimilar(find('シ'), find('シ'))).toBe(false)
    expect(areSimilar(find('シ'), find('サ'))).toBe(false)
    expect(areSimilar(find('し'), find('つ'))).toBe(false)
  })
})
