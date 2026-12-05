import { describe, expect, it } from 'vitest'
import { formatHash, parseHash } from './location'

describe('parseHash', () => {
  it('예전 주소는 히라가나로 읽는다', () => {
    expect(parseHash('#/quiz')).toEqual({ route: 'quiz', script: 'hiragana' })
    expect(parseHash('')).toEqual({ route: 'chart', script: 'hiragana' })
    expect(parseHash('#/nope')).toEqual({ route: 'chart', script: 'hiragana' })
  })

  it('script=katakana일 때만 가타카나다', () => {
    expect(parseHash('#/learn?script=katakana')).toEqual({ route: 'learn', script: 'katakana' })
    expect(parseHash('#/learn?script=foo').script).toBe('hiragana')
    expect(parseHash('#/chart?script=KATAKANA&x=1').script).toBe('hiragana')
    expect(parseHash('#/chart?x=1&script=katakana').script).toBe('katakana')
  })
})

describe('formatHash', () => {
  it('히라가나 주소는 지금과 같고, 읽고 쓰면 원래대로 돌아온다', () => {
    expect(formatHash({ route: 'chart', script: 'hiragana' })).toBe('#/chart')
    expect(formatHash({ route: 'quiz', script: 'katakana' })).toBe('#/quiz?script=katakana')
    for (const route of ['chart', 'learn', 'quiz'] as const) {
      for (const script of ['hiragana', 'katakana'] as const) {
        expect(parseHash(formatHash({ route, script }))).toEqual({ route, script })
      }
    }
  })
})
