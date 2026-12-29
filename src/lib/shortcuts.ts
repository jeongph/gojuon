/** 키 하나짜리 단축키로 볼 입력인지. 브라우저 단축키(Cmd+1, Alt+←)와 누르고 있어 반복되는 입력은 뺀다. */
export function isShortcut(e: Pick<KeyboardEvent, 'repeat' | 'ctrlKey' | 'metaKey' | 'altKey'>): boolean {
  return !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey
}

/** 포커스가 있는 버튼이나 링크를 누르는 키인지. 버튼은 스페이스와 Enter로, 링크는 Enter로만 눌린다. */
export function pressesControl(e: Pick<KeyboardEvent, 'key' | 'target'>): boolean {
  const target = e.target as Partial<Pick<Element, 'closest'>> | null
  return !!target?.closest?.(e.key === 'Enter' ? 'button, a[href]' : 'button')
}
