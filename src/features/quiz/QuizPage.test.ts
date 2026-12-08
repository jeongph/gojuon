import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HIRAGANA } from '../../data/hiragana'
import { SCRIPTS } from '../../data/scripts'
import type { Question, QuizMode } from '../../lib/quiz'
import { Choices, Feedback, keysHint, quizQuestionKey, quizScreenKey } from './QuizPage'

const find = (kana: string) => HIRAGANA.find((k) => k.kana === kana)!

function render(mode: QuizMode, chosen: string | null) {
  const q: Question = { mode, answer: find('ちゅ'), choices: ['ちゅ', 'ぎゅ', 'ひゅ', 'ちょ'].map(find), font: 'hand' }
  const answered = chosen ? { chosen: find(chosen), typed: '', correct: chosen === 'ちゅ' } : null
  return renderToStaticMarkup(createElement(Choices, { q, answered, onPick: () => {} }))
}

const reveals = (html: string) => html.match(/<span class="choice__reveal[^"]*"[^>]*>/g) ?? []

describe('선택지의 오답 짝 표시', () => {
  it('답하기 전에도 모든 선택지에 짝 표시 자리를 잡아 둔다 (답한 뒤 버튼 높이가 바뀌지 않게)', () => {
    expect(reveals(render('kana-to-reading', null))).toHaveLength(4)
    expect(reveals(render('reading-to-kana', null))).toHaveLength(4)
  })

  it('가타카나 입력 퀴즈의 오답 안내는 가타카나로 한다', () => {
    const shi = SCRIPTS.katakana.all.find((k) => k.kana === 'シ')!
    const q: Question = { mode: 'typing', answer: shi, choices: [], font: 'hand' }
    const html = renderToStaticMarkup(
      createElement(Feedback, { q, answered: { chosen: null, typed: 'tsu', correct: false }, onNext: () => {} }),
    )
    expect(html).toContain('ツ')
    expect(html).not.toContain('つ')
  })

  it('고른 오답의 짝만 드러나고 나머지는 숨긴다', () => {
    const html = render('kana-to-reading', 'ぎゅ')
    const shown = reveals(html).filter((tag) => !tag.includes('aria-hidden="true"'))
    expect(shown).toHaveLength(1)
    expect(html).toMatch(/choice is-wrong[\s\S]*?<span class="choice__reveal[^"]*"[^>]*>ぎゅ<\/span>/)
  })
})

describe('닮은 글자 비교 블록', () => {
  const kfind = (c: string) => SCRIPTS.katakana.all.find((k) => k.kana === c)!
  const fb = (mode: QuizMode, answer: string, chosen: string | null, typed = '') =>
    renderToStaticMarkup(
      createElement(Feedback, {
        q: { mode, answer: kfind(answer), choices: [], font: 'hand' },
        answered: { chosen: chosen ? kfind(chosen) : null, typed, correct: false },
        onNext: () => {},
      }),
    )

  it('닮은 글자를 고르면 비교 블록이 나온다', () => {
    expect(fb('kana-to-reading', 'シ', 'ツ')).toContain('닮은 글자 구별하기')
    expect(fb('reading-to-kana', 'マ', 'ア')).toContain('닮은 글자 구별하기')
    expect(fb('typing', 'シ', null, 'tsu')).toContain('닮은 글자 구별하기')
  })

  it('다음 버튼이 비교 블록보다 앞에 있어, 다음에 포커스가 갈 때 화면이 비교 블록 끝까지 내려가지 않는다', () => {
    const html = fb('kana-to-reading', 'シ', 'ツ')
    expect(html.indexOf('다음')).toBeGreaterThan(-1)
    expect(html.indexOf('다음')).toBeLessThan(html.indexOf('닮은 글자 구별하기'))
  })

  it('닮지 않은 글자를 고르면 비교 블록이 없다', () => {
    expect(fb('kana-to-reading', 'シ', 'サ')).not.toContain('닮은 글자 구별하기')
    expect(fb('typing', 'シ', null, 'sa')).not.toContain('닮은 글자 구별하기')
  })
})

describe('문제 글꼴', () => {
  it('소리 보고 가나 고르기는 선택지 글자에만 글꼴을 입히고 오답 짝 표시에는 입히지 않는다', () => {
    const q: Question = {
      mode: 'reading-to-kana',
      answer: find('ちゅ'),
      choices: ['ちゅ', 'ぎゅ', 'ひゅ', 'ちょ'].map(find),
      font: 'mincho',
    }
    const answered = { chosen: find('ぎゅ'), typed: '', correct: false }
    const html = renderToStaticMarkup(createElement(Choices, { q, answered, onPick: () => {} }))
    const glyphs = html.match(/<span class="choice__glyph[^"]*"/g) ?? []
    expect(glyphs).toHaveLength(4)
    for (const g of glyphs) expect(g).toContain('font-mincho')
    for (const r of reveals(html)) expect(r).not.toContain('font-mincho')
  })
})

describe('퀴즈 화면 키 (바뀌면 창을 맨 위로 올린다)', () => {
  const run = { index: 0, startedAt: 1000 }

  it('설정, 문제, 결과는 서로 다른 화면이다', () => {
    const keys = [quizScreenKey('setup', null), quizScreenKey('run', run), quizScreenKey('result', run)]
    expect(new Set(keys).size).toBe(3)
  })

  it('답을 고르는 것은 같은 화면이다 (피드백이 나타날 때 맨 위로 튀지 않게)', () => {
    const answered = { ...run, answered: { chosen: null, typed: 'a', correct: false } }
    expect(quizScreenKey('run', answered)).toBe(quizScreenKey('run', run))
  })

  it('다음 문제는 같은 판 화면이다 (낮은 화면에서 맞춰 둔 스크롤 위치를 문제마다 잃지 않게)', () => {
    const next = { ...run, index: 1 }
    expect(quizScreenKey('run', next)).toBe(quizScreenKey('run', run))
  })

  it('새로 시작한 판은 같은 첫 문제라도 새 화면이다', () => {
    expect(quizScreenKey('run', { ...run, startedAt: 2000 })).not.toBe(quizScreenKey('run', run))
  })

  it('문제 키는 답해도 같고 (피드백이 붙을 때 움직이지 않게), 다음 문제나 새 판이면 바뀐다', () => {
    const answered = { ...run, answered: { chosen: null, typed: 'a', correct: false } }
    const next = { ...run, index: 1 }
    const again = { ...run, startedAt: 2000 }
    expect(quizQuestionKey(answered)).toBe(quizQuestionKey(run))
    expect(quizQuestionKey(next)).not.toBe(quizQuestionKey(run))
    expect(quizQuestionKey(again)).not.toBe(quizQuestionKey(run))
  })

  it('진행 상태가 없으면 설정 화면으로 본다 (그때 보이는 화면이 설정이므로)', () => {
    expect(quizScreenKey('run', null)).toBe(quizScreenKey('setup', null))
    expect(quizScreenKey('result', null)).toBe(quizScreenKey('setup', null))
  })
})

describe('키 안내 문구', () => {
  const q = (mode: QuizMode, kana: string[]): Question => ({ mode, answer: find(kana[0]), choices: kana.map(find), font: 'hand' })

  it('고르기 방식은 실제 선택지 개수까지만 숫자키를 안내한다', () => {
    expect(keysHint(q('kana-to-reading', ['あ', 'い', 'う', 'え']))).toBe('숫자키(1~4)로 고를 수 있습니다')
    // 범위가 작으면 선택지가 4개보다 적다 (예: 닮은 글자 マ·ア만 고르면 2개)
    expect(keysHint(q('reading-to-kana', ['あ', 'い']))).toBe('숫자키(1~2)로 고를 수 있습니다')
  })

  it('입력 방식은 Enter를 안내한다', () => {
    expect(keysHint(q('typing', ['あ']))).toBe('Enter로 확인하고 넘어갑니다')
  })
})
