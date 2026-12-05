import { describe, expect, it } from 'vitest'
import { defaultSelection, rangeGroups, selectedKana } from './range'

describe('rangeGroups', () => {
  it('문자마다 같은 세 묶음을 보여 준다', () => {
    expect(rangeGroups('katakana').map((g) => g.title)).toEqual(['기본(청음)', '탁음·반탁음', '요음'])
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
