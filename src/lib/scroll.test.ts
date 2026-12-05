import { describe, expect, it } from 'vitest'
import { revealScrollDelta } from './scroll'

describe('revealScrollDelta', () => {
  it('요소 위쪽이 가려진 영역(상단 막대 아래 여백까지)에 들어가면 보일 만큼만 위로 올린다', () => {
    // 화면 위에서 -74px에 있고 가려진 영역이 71px이면 145px 위로
    expect(revealScrollDelta(-74, 71)).toBe(-145)
    expect(revealScrollDelta(40, 71)).toBe(-31)
  })

  it('이미 보이면 움직이지 않는다', () => {
    expect(revealScrollDelta(71, 71)).toBe(0)
    expect(revealScrollDelta(141, 71)).toBe(0)
  })

  it('아래쪽에 있어도 내려가지 않는다 (사용자가 올려 둔 위치를 지킨다)', () => {
    expect(revealScrollDelta(900, 71)).toBe(0)
  })
})
