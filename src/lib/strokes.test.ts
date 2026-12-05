import { describe, expect, it } from 'vitest'
import { STROKES } from '../data/strokes'
import { STROKE_TIMING, strokeEndpoints, strokeGlyphs, strokeTimeline, travelLines } from './strokes'

describe('strokeGlyphs', () => {
  it('요음은 큰 글자와 작은 글자로 나눠 순서대로 돌려준다', () => {
    const glyphs = strokeGlyphs('きゃ')
    expect(glyphs.map((g) => g.char)).toEqual(['き', 'ゃ'])
    for (const g of glyphs) expect(g.glyph.strokes.length).toBeGreaterThan(0)
  })

  it('획순 데이터가 없는 글자가 섞이면 빈 배열이다', () => {
    expect(strokeGlyphs('A')).toEqual([])
    expect(strokeGlyphs('あA')).toEqual([])
  })
})

describe('strokeTimeline', () => {
  it('긴 획은 오래, 짧은 획은 짧게 그리되 최소·최대 시간 안에 머문다', () => {
    const { steps } = strokeTimeline([10, 100, 1000])
    expect(steps[0].duration).toBe(STROKE_TIMING.minMs)
    expect(steps[1].duration).toBe(100 * STROKE_TIMING.msPerUnit)
    expect(steps[2].duration).toBe(STROKE_TIMING.maxMs)
  })

  it('각 획은 앞 획이 끝나고 간격만큼 쉰 뒤 시작한다', () => {
    const { steps, total } = strokeTimeline([100, 50])
    expect(steps[0].delay).toBe(0)
    expect(steps[1].delay).toBe(steps[0].duration + STROKE_TIMING.gapMs)
    expect(total).toBe(steps[1].delay + steps[1].duration)
  })

  it('획이 없으면 길이 0인 타임라인이다', () => {
    expect(strokeTimeline([])).toEqual({ steps: [], total: 0 })
  })
})

describe('strokeEndpoints', () => {
  it('M과 상대 곡선 c로 시작점과 끝점을 구한다', () => {
    expect(strokeEndpoints('M10,20c1,1,2,2,3,4c0,0,1,1,5,-6')).toEqual({ start: [10, 20], end: [18, 18] })
    expect(strokeEndpoints('M0,0c1,1,2,2,3,3,1,1,2,2,4,4').end).toEqual([7, 7])
    expect(strokeEndpoints('M1.5.5c0,0,0,0,1,1')).toEqual({ start: [1.5, 0.5], end: [2.5, 1.5] })
    expect(() => strokeEndpoints('M0,0L1,1')).toThrow()
  })

  it('획순 데이터의 모든 획을 읽을 수 있고 끝점이 칸 근처에 있다', () => {
    for (const g of Object.values(STROKES)) {
      for (const d of g.strokes) {
        const { end } = strokeEndpoints(d)
        for (const v of end) {
          expect(v).toBeGreaterThan(-5)
          expect(v).toBeLessThan(114)
        }
      }
    }
  })
})

describe('travelLines', () => {
  it('한 글자 안에서 획 끝점과 다음 획 시작점을 잇는다', () => {
    const a = STROKES['あ']
    const lines = travelLines(a)
    expect(lines).toHaveLength(2)
    expect(lines[0].from).toEqual(strokeEndpoints(a.strokes[0]).end)
    expect(lines[0].to).toEqual(strokeEndpoints(a.strokes[1]).start)
    expect(travelLines(STROKES['つ'])).toEqual([])
  })

  it('점선이 다 나타난 뒤에 다음 획을 시작한다', () => {
    expect(STROKE_TIMING.gapMs).toBeGreaterThanOrEqual(STROKE_TIMING.travelMs + 200)
  })
})
