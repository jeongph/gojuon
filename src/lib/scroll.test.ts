import { describe, expect, it } from 'vitest'
import { marginAboveKeyboard, revealScrollDelta } from './scroll'

// 상단 막대(58px)와 아래 테두리(1px)로 화면 위 59px가 가려진다고 본다
const BAR = 59

describe('revealScrollDelta', () => {
  it('요소 위쪽이 상단 막대 밑에 들어가면 막대 바로 아래까지만 위로 올린다', () => {
    expect(revealScrollDelta(-74, BAR)).toBe(-133)
    expect(revealScrollDelta(40, BAR)).toBe(-19)
  })

  it('이미 보이면 움직이지 않는다', () => {
    expect(revealScrollDelta(BAR, BAR)).toBe(0)
    expect(revealScrollDelta(141, BAR)).toBe(0)
  })

  it('아래쪽에 있어도 내려가지 않는다 (사용자가 올려 둔 위치를 지킨다)', () => {
    expect(revealScrollDelta(900, BAR)).toBe(0)
  })

  it('함께 보여야 할 요소(입력칸)가 화면 아래로 나가면 그만큼 내린다', () => {
    // 예시 값: 화면 높이 375에서 문제 위쪽 248, 함께 보일 범위의 아래쪽 494
    expect(revealScrollDelta(248, BAR, { bottom: 494, viewport: 375 })).toBe(119)
  })

  it('내릴 때도 위쪽 요소가 막대 밑에 들어갈 만큼은 내리지 않는다 (문제가 먼저)', () => {
    expect(revealScrollDelta(100, BAR, { bottom: 600, viewport: 375 })).toBe(41)
  })

  it('함께 보여야 할 요소가 이미 보이면 움직이지 않는다', () => {
    expect(revealScrollDelta(248, BAR, { bottom: 300, viewport: 375 })).toBe(0)
  })

  it('위쪽이 가려졌으면 아래 요소보다 위쪽을 먼저 보인다', () => {
    expect(revealScrollDelta(-74, BAR, { bottom: 900, viewport: 375 })).toBe(-133)
  })
})

describe('marginAboveKeyboard', () => {
  // 예시 값: 폭 360px 세로 화면에서 문제 위쪽부터 입력칸 아래쪽까지 207px, 원래 여백 64px
  it('자리가 넉넉하면 원래 여백을 그대로 쓴다', () => {
    expect(marginAboveKeyboard(64, 365, 207)).toBe(64)
    expect(marginAboveKeyboard(64, 271, 207)).toBe(64)
  })

  it('여백까지는 못 들어가도 문제와 입력칸이 들어가면 남는 만큼만 쓴다', () => {
    expect(marginAboveKeyboard(64, 262, 207)).toBe(55)
    expect(marginAboveKeyboard(64, 207, 207)).toBe(0)
  })

  it('문제와 입력칸이 함께 들어가지 않으면 여백을 남기지 않는다', () => {
    expect(marginAboveKeyboard(64, 34, 207)).toBe(0)
  })
})
