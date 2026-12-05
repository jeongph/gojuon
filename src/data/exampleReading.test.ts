import { describe, expect, it } from 'vitest'
import { exampleToRomaji } from './exampleReading'
import { SCRIPTS } from './scripts'

const H = SCRIPTS.hiragana.all
const K = SCRIPTS.katakana.all

describe('exampleToRomaji', () => {
  it('촉음은 다음 자음을 겹치고 ch 앞에서는 t를 겹친다', () => {
    expect(exampleToRomaji('きって', H)).toBe('kitte')
    expect(exampleToRomaji('マッチ', K)).toBe('matchi')
  })

  it('장음 ー는 앞 모음을 겹쳐 적는다', () => {
    expect(exampleToRomaji('コーヒー', K)).toBe('koohii')
    expect(exampleToRomaji('シャーク', K)).toBe('shaaku')
  })

  it('を는 o로 읽는다', () => {
    expect(exampleToRomaji('ほんをよむ', H)).toBe('honoyomu')
  })

  it('표에 없는 글자는 오류다', () => {
    expect(() => exampleToRomaji('ティ', K)).toThrow()
    expect(() => exampleToRomaji('ーア', K)).toThrow()
  })

  it('다른 문자의 특수 글자는 받지 않는다', () => {
    expect(() => exampleToRomaji('キって', K)).toThrow()
    expect(() => exampleToRomaji('すーぷ', H)).toThrow()
  })
})
