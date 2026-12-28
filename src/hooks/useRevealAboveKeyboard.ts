import { type RefObject, useEffect } from 'react'
import { marginAboveKeyboard } from '../lib/scroll'

/**
 * 화면 키보드가 열려 보이는 영역이 창보다 작아지면, 포커스한 입력칸을 아래 여백(scroll-margin-bottom)까지 보일 만큼만 끌어온다.
 * 입력칸에 focus({ preventScroll: true })로 포커스하면 키보드가 열려도 브라우저가 입력칸을 끌어오지 않아,
 * 첫 글자를 칠 때까지 입력칸이 키보드 뒤에 있었다(Galaxy S23의 Chrome 159에서 확인).
 * - 문제(promptRef)와 입력칸이 함께 들어갈 자리가 있으면 여백을 줄여 문제를 밀어내지 않는다.
 * - 이때 키보드는 창 높이를 바꾸지 않고 visualViewport만 줄인다. 창 크기를 바꾸거나 화면을 돌리거나 키보드를 닫을 때도
 *   같은 resize가 오지만, 그때는 둘의 높이가 같으므로 사용자가 둔 위치를 지킨다.
 *   키보드가 창 높이까지 줄이는 환경(일부 앱 안 브라우저)에서는 구분할 수 없어 움직이지 않는다.
 * - 손가락으로 확대한 동안에도 사용자가 보는 곳을 지키려고 움직이지 않는다.
 */
export function useRevealAboveKeyboard(
  promptRef: RefObject<HTMLElement | null>,
  inputRef: RefObject<HTMLInputElement | null>,
) {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const reveal = () => {
      const input = inputRef.current
      if (!input || input !== document.activeElement || input.readOnly || viewport.scale > 1) return
      if (viewport.height >= document.documentElement.clientHeight - 1) return
      const { top, bottom } = input.getBoundingClientRect()
      const promptTop = promptRef.current?.getBoundingClientRect().top ?? top
      const margin = parseFloat(getComputedStyle(input).scrollMarginBottom) || 0
      // scrollIntoView는 여백을 인자로 받지 않으므로 부르는 동안만 인라인 스타일로 바꾼다
      input.style.scrollMarginBottom = `${marginAboveKeyboard(margin, viewport.height, bottom - Math.min(top, promptTop))}px`
      input.scrollIntoView({ block: 'nearest' })
      input.style.scrollMarginBottom = ''
    }
    viewport.addEventListener('resize', reveal)
    return () => viewport.removeEventListener('resize', reveal)
  }, [promptRef, inputRef])
}
