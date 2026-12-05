import { describe, expect, it } from 'vitest'
import { defaultSelection, rangeGroups, selectedKana } from './range'

describe('rangeGroups', () => {
  it('문자마다 같은 세 행 묶음으로 시작한다', () => {
    for (const script of ['hiragana', 'katakana'] as const) {
      expect(rangeGroups(script).slice(0, 3).map((g) => g.title)).toEqual(['기본(청음)', '탁음·반탁음', '요음'])
    }
    expect(rangeGroups('katakana')[0].options[1]).toMatchObject({ key: 'ka', chip: 'カ', suffix: '행' })
    expect(rangeGroups('hiragana')[0].options.at(-1)).toMatchObject({ key: 'n', chip: 'ん', suffix: '' })
  })
})

describe('selectedKana', () => {
  it('기본 선택은 그 문자의 청음 46자다', () => {
    const kana = selectedKana('katakana', defaultSelection('katakana'))
    expect(kana).toHaveLength(46)
    expect(kana.every((k) => k.script === 'katakana')).toBe(true)
  })

  it('같은 행 id라도 문자가 다르면 그 문자의 글자를 낸다', () => {
    expect(selectedKana('hiragana', new Set(['ka'])).map((k) => k.kana)).toEqual(['か', 'き', 'く', 'け', 'こ'])
    expect(selectedKana('katakana', new Set(['ka'])).map((k) => k.kana)).toEqual(['カ', 'キ', 'ク', 'ケ', 'コ'])
  })
})

describe('닮은 글자 묶음', () => {
  it('닮은 글자 묶음은 가타카나에만 있다', () => {
    expect(rangeGroups('hiragana').map((g) => g.title)).not.toContain('닮은 글자')
    const sim = rangeGroups('katakana').at(-1)!
    expect(sim.title).toBe('닮은 글자')
    expect(sim.options.map((o) => o.chip)).toEqual(['シツソン', 'マア'])
  })

  it('행과 묶음을 겹쳐 골라도 같은 글자는 한 번만 나온다', () => {
    const kana = selectedKana('katakana', new Set(['sa', 'sim-shi-tsu-so-n']))
    expect(kana.map((k) => k.kana)).toEqual(['サ', 'シ', 'ス', 'セ', 'ソ', 'ツ', 'ン'])
  })

  it('マア만 고르면 2자다', () => {
    expect(selectedKana('katakana', new Set(['sim-ma-a']))).toHaveLength(2)
  })
})
