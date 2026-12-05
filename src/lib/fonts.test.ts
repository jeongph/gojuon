import { describe, expect, it } from 'vitest'
import { PRINT_FONT_CHARS, assignFonts, printFontsHref } from './fonts'
import { createRng } from './quiz'

describe('assignFonts', () => {
  it('섞기가 아니면 모두 같은 글꼴이다', () => expect(assignFonts(3, 'gothic')).toEqual(['gothic', 'gothic', 'gothic']))

  it('섞기는 시드가 같으면 같은 결과이고, 세 글꼴이 모두 나온다', () => {
    const a = assignFonts(30, 'mix', createRng(5))
    expect(a).toEqual(assignFonts(30, 'mix', createRng(5)))
    expect(new Set(a)).toEqual(new Set(['hand', 'gothic', 'mincho']))
  })
})

describe('printFontsHref', () => {
  it('글꼴 주소는 두 글꼴과 앱의 가나 글자만 담는다', () => {
    const url = new URL(printFontsHref(PRINT_FONT_CHARS))
    expect(url.searchParams.getAll('family')).toEqual(['Noto Sans JP:wght@400', 'Noto Serif JP:wght@400'])
    const text = url.searchParams.get('text')!
    expect(new Set(text).size).toBe(Array.from(text).length)
    for (const ch of ['り', 'ン', 'ャ']) expect(text).toContain(ch)
  })
})
