import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FONT_NOTES } from '../../data/fontNotes'
import { HIRAGANA } from '../../data/hiragana'
import { KanaDetail } from './KanaDetail'

const find = (kana: string) => HIRAGANA.find((k) => k.kana === kana)!
const render = (kana: string) => renderToStaticMarkup(createElement(KanaDetail, { kana: find(kana) }))

describe('표 상세의 글꼴 비교', () => {
  it('り 상세에 고딕·명조 칸과 안내 문구가 있다', () => {
    const html = render('り')
    expect(html).toContain('font-gothic')
    expect(html).toContain('font-mincho')
    expect(html).toContain(FONT_NOTES['り'])
  })

  it('획순 블록이 글꼴 비교 블록보다 앞에 나온다', () => {
    const html = render('り')
    const stroke = html.indexOf('획순 — 쓸 때는 이 순서로')
    const fonts = html.indexOf('인쇄 글꼴마다 모양')
    expect(stroke).toBeGreaterThan(-1)
    expect(fonts).toBeGreaterThan(stroke)
  })
})
