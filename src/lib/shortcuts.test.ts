import { describe, expect, it } from 'vitest'
import { isShortcut, pressUse } from './shortcuts'

const key = (over: Partial<Parameters<typeof isShortcut>[0]> = {}) => ({
  repeat: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...over,
})

/** 테스트 환경에 DOM이 없어, 버튼이나 링크 안인지 묻는 closest만 흉내 낸다 */
const on = (selector: string | null) =>
  ({ closest: (list: string) => (selector && list.split(', ').includes(selector) ? {} : null) }) as unknown as EventTarget

describe('isShortcut', () => {
  it('키 하나를 한 번 누른 것만 단축키로 본다', () => {
    expect(isShortcut(key())).toBe(true)
  })

  it('누르고 있어 반복되는 입력은 답으로 세지 않는다', () => {
    expect(isShortcut(key({ repeat: true }))).toBe(false)
  })

  it('탭 전환(Cmd+1, Ctrl+2)이나 뒤로 가기(Alt+←) 같은 브라우저 단축키는 답으로 세지 않는다', () => {
    expect(isShortcut(key({ metaKey: true }))).toBe(false)
    expect(isShortcut(key({ ctrlKey: true }))).toBe(false)
    expect(isShortcut(key({ altKey: true }))).toBe(false)
  })
})

describe('pressUse', () => {
  const press = (k: ' ' | 'Enter', selector: string | null, over = {}) => pressUse({ ...key(over), key: k, target: on(selector) })

  it('버튼에 포커스가 있으면 스페이스와 Enter는 그 버튼을 누른다', () => {
    expect(press(' ', 'button')).toBe('control')
    expect(press('Enter', 'button')).toBe('control')
  })

  it('링크는 Enter로만 열리고, 새 탭으로 여는 Cmd+Enter도 막지 않는다', () => {
    expect(press('Enter', 'a[href]')).toBe('control')
    expect(press('Enter', 'a[href]', { metaKey: true })).toBe('control')
    expect(press(' ', 'a[href]')).toBe('free')
  })

  it('카드나 빈 곳에 포커스가 있으면 화면이 쓴다', () => {
    expect(press(' ', null)).toBe('free')
    expect(press('Enter', null)).toBe('free')
    expect(pressUse({ ...key(), key: 'Enter', target: null })).toBe('free')
  })

  it('누르고 있거나 다른 키와 함께 누르면 버튼에 포커스가 있어도 막는다', () => {
    for (const selector of ['button', null]) {
      expect(press('Enter', selector, { repeat: true })).toBe('blocked')
      expect(press(' ', selector, { ctrlKey: true })).toBe('blocked')
    }
    expect(press('Enter', 'a[href]', { repeat: true })).toBe('blocked')
  })
})
