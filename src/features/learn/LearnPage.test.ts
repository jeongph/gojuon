import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HIRAGANA } from '../../data/hiragana'
import { Flashcard } from './LearnPage'

const face = (side: 'front' | 'back', flipped: boolean) => {
  const kana = HIRAGANA.find((k) => k.kana === 'あ')!
  const html = renderToStaticMarkup(createElement(Flashcard, { kana, front: 'kana', font: 'hand', flipped, onFlip: () => {} }))
  return html.match(new RegExp(`<div class="card__face card__face--${side}"[^>]*>`))![0]
}

describe('카드의 보이지 않는 면', () => {
  it('앞면이 보이는 동안 뒷면의 듣기와 획순 버튼에 포커스가 가지 않는다 (답이 먼저 드러나지 않게)', () => {
    expect(face('back', false)).toContain('inert')
    expect(face('front', false)).not.toContain('inert')
  })

  it('뒤집으면 뒷면을 쓸 수 있고 앞면은 막힌다', () => {
    expect(face('back', true)).not.toContain('inert')
    expect(face('front', true)).toContain('inert')
  })
})
