/** 키 하나짜리 단축키로 볼 입력인지. 브라우저 단축키(Cmd+1, Alt+←)와 누르고 있어 반복되는 입력은 뺀다. */
export function isShortcut(e: Pick<KeyboardEvent, 'repeat' | 'ctrlKey' | 'metaKey' | 'altKey'>): boolean {
  return !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey
}

type Press = Pick<KeyboardEvent, 'key' | 'target' | 'repeat' | 'ctrlKey' | 'metaKey' | 'altKey'>

/**
 * 스페이스나 Enter를 어디에 쓸지 정한다.
 * control은 포커스가 있는 버튼이나 링크를 누르는 키, free는 화면이 써도 되는 키, blocked는 아무 데도 쓰지 않을 키다.
 * 누르고 있는 Enter는 브라우저가 반복할 때마다 버튼을 누르므로, 버튼에 포커스가 있어도 막아야 한다.
 */
export function pressUse(e: Press): 'control' | 'free' | 'blocked' {
  const target = e.target as Partial<Pick<Element, 'closest'>> | null
  // 링크는 스페이스로 눌리지 않고, Cmd+Enter는 새 탭으로 연다
  if (e.key === 'Enter' && !e.repeat && target?.closest?.('a[href]')) return 'control'
  if (!isShortcut(e)) return 'blocked'
  return target?.closest?.('button') ? 'control' : 'free'
}
