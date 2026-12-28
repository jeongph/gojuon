import { type RefObject, useEffect } from 'react'

/**
 * 화면 키보드가 열려 보이는 영역이 줄었을 때, 포커스한 입력칸이 가려졌으면 보일 만큼만 끌어온다.
 * 입력칸에 focus({ preventScroll: true })로 포커스하면 키보드가 열려도 브라우저가 입력칸을 끌어오지 않아,
 * 첫 글자를 칠 때까지 입력칸이 키보드 뒤에 있었다(Galaxy S23의 Chrome 159에서 확인).
 * 키보드는 창 높이(innerHeight)를 바꾸지 않고 visualViewport만 줄이므로 그 resize를 듣는다.
 * 손가락으로 확대한 동안에는 사용자가 보는 곳을 지키려고 움직이지 않는다.
 */
export function useRevealAboveKeyboard(inputRef: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const reveal = () => {
      const input = inputRef.current
      if (!input || input !== document.activeElement || input.readOnly || viewport.scale > 1) return
      input.scrollIntoView({ block: 'nearest' })
    }
    viewport.addEventListener('resize', reveal)
    return () => viewport.removeEventListener('resize', reveal)
  }, [inputRef])
}
