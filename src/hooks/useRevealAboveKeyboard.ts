import { type RefObject, useEffect } from 'react'
import { marginAboveKeyboard, revealScrollDelta } from '../lib/scroll'
import { topmostEdge } from './useScrollOnChange'

/**
 * 화면 키보드가 열려 보이는 영역이 줄면, 포커스한 입력칸을 문제(promptRef)와 함께 보이게 맞춘다. 자리가 모자라면 입력칸을 먼저 보인다.
 * 입력칸에 focus({ preventScroll: true })로 포커스하면 키보드가 열려도 브라우저가 입력칸을 끌어오지 않아,
 * 첫 글자를 칠 때까지 입력칸이 키보드 뒤에 있었다(Galaxy S23의 Chrome 159에서 확인).
 * - 먼저 문제나 답(answerRef)이 상단 막대 밑에 있으면 막대 아래로 내리고, 문제가 보이는 영역 위로 밀려나 있으면 끌어온 뒤
 *   입력칸을 키보드 위로 끌어온다. 앞의 두 경우는 키보드를 연 채 화면을 돌리면 생긴다.
 * - 키보드를 연 채 화면을 돌리면 브라우저가 입력칸을 보이려고 페이지를 크게 내려 두기도 한다. 그 위치가 키보드를 닫은 뒤에도 남아
 *   다시 돌렸을 때 입력칸이 화면 밖에 있게 되므로, 돌린 뒤 처음 맞출 때는 페이지 맨 위에서 다시 시작한다.
 * - 이때 키보드는 창 높이를 바꾸지 않고 visualViewport만 줄인다. 키보드 없이 창 크기를 바꾸거나 화면을 돌릴 때도 같은 resize가
 *   오지만 둘의 높이가 같고, 키보드가 닫힐 때는 높이가 늘어난다. 두 경우 모두 사용자가 둔 위치를 지킨다.
 *   키보드가 창 높이까지 줄이는 환경(일부 앱 안 브라우저)에서는 구분할 수 없어 움직이지 않는다.
 * - 손가락으로 확대한 동안에도 사용자가 보는 곳을 지키려고 움직이지 않는다.
 */
export function useRevealAboveKeyboard(
  promptRef: RefObject<HTMLElement | null>,
  answerRef: RefObject<HTMLElement | null>,
  inputRef: RefObject<HTMLInputElement | null>,
) {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const page = document.documentElement
    let last = { width: page.clientWidth, height: viewport.height }
    let turned = false
    const reveal = () => {
      const widthChanged = page.clientWidth !== last.width
      const closing = !widthChanged && viewport.height >= last.height
      turned ||= widthChanged
      last = { width: page.clientWidth, height: viewport.height }
      if (closing || viewport.scale > 1 || viewport.height >= page.clientHeight - 1) return
      const input = inputRef.current
      const prompt = promptRef.current
      if (!input || !prompt || input !== document.activeElement || input.readOnly) return

      if (turned) window.scrollTo(0, 0)
      turned = false
      const edge = topmostEdge([promptRef, answerRef])
      const delta = edge ? revealScrollDelta(edge.top, edge.reserved) : 0
      if (delta !== 0) window.scrollBy(0, delta)
      if (prompt.getBoundingClientRect().top < viewport.offsetTop) prompt.scrollIntoView({ block: 'nearest' })

      const margin = parseFloat(getComputedStyle(input).scrollMarginBottom) || 0
      // scrollIntoView는 여백을 인자로 받지 않으므로 부르는 동안만 인라인 스타일로 바꾼다
      input.style.scrollMarginBottom = `${marginAboveKeyboard(margin, viewport.height, prompt.getBoundingClientRect(), input.getBoundingClientRect())}px`
      input.scrollIntoView({ block: 'nearest' })
      input.style.scrollMarginBottom = ''
    }
    viewport.addEventListener('resize', reveal)
    return () => viewport.removeEventListener('resize', reveal)
  }, [promptRef, answerRef, inputRef])
}
