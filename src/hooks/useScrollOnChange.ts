import { type RefObject, useLayoutEffect, useRef } from 'react'
import { revealScrollDelta } from '../lib/scroll'

/*
 * 이 앱은 주소(해시)나 화면 상태만 바꿔 내용을 갈아 끼우므로, 브라우저가 이전 화면의 스크롤 위치를
 * 새 문서 높이에 맞춰 잘라 낸 채로 남긴다. 휴대폰에서 긴 설정 화면 아래쪽의 '시작'을 누르면
 * 새 화면 윗부분(문제 글자 등)이 고정된 상단 막대 밑에 가려지던 원인이다.
 * 아래 두 훅은 key가 바뀐 렌더에서만 스크롤을 고친다(첫 렌더에서는 그대로 둔다).
 * 그리기 전에 고쳐야 가려진 화면이 한 번 보였다가 튀지 않으므로 layout effect를 쓴다.
 * 같은 렌더에서 포커스를 옮기면 브라우저가 포커스한 요소를 화면 가운데로 끌어와 여기서 맞춘 위치를 흐트러뜨린다.
 * 그래서 그런 포커스는 focus({ preventScroll: true })로 하고, 보여야 할 범위는 useRevealOnChange가 정한다.
 * (autoFocus와 focusIntoView는 이 훅보다 먼저 돌아 여기서 덮어쓰게 되니 key가 바뀌는 렌더에는 쓰지 않는다.)
 */
function useLayoutEffectOnKeyChange(key: string, effect: () => void) {
  const previous = useRef(key)
  useLayoutEffect(() => {
    if (previous.current === key) return
    previous.current = key
    effect()
    // effect는 key가 바뀐 그 렌더의 것을 쓰면 되므로 의존성에 넣지 않는다
  }, [key])
}

/**
 * 요소가 화면에 붙을 때 포커스를 옮기고, 가려져 있으면 보일 만큼만 스크롤한다. ref에 바로 건다.
 * autoFocus는 브라우저가 요소를 화면 가운데로 끌어와, 휴대폰에서 틀렸을 때 문제와 선택지가 상단 막대 밑으로 밀려났다.
 * 위에서 가려지는 높이는 CSS scroll-margin-top, 아래 여백은 scroll-margin-bottom으로 정한다.
 */
export function focusIntoView(element: HTMLElement | null) {
  if (!element) return
  element.focus({ preventScroll: true })
  element.scrollIntoView({ block: 'nearest' })
}

/** key가 바뀌면 창을 맨 위로 올린다. 새 화면으로 바뀔 때 쓴다. */
export function useScrollTopOnChange(key: string) {
  useLayoutEffectOnKeyChange(key, () => window.scrollTo(0, 0))
}

/** refs 가운데 가장 위에 놓인 요소의 위쪽 위치와, 그 위에서 가려지는 높이(CSS scroll-margin-top) */
export function topmostEdge(refs: RefObject<HTMLElement | null>[]): { top: number; reserved: number } | undefined {
  const [element] = refs
    .flatMap((ref) => ref.current ?? [])
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  if (!element) return undefined
  return {
    top: element.getBoundingClientRect().top,
    reserved: parseFloat(getComputedStyle(element).scrollMarginTop) || 0,
  }
}

/**
 * key가 바뀌었을 때 topRefs 가운데 가장 위에 놓인 요소의 위쪽이 가려져 있으면 보일 만큼만 위로 올린다.
 * 어느 것이 위인지는 배치에 따라 다르다: 퀴즈는 세로로 쌓으면 문제가, 좌우로 놓으면 답이 더 위에서 시작한다.
 * bottomRef(포커스한 입력칸 등)가 있으면, 그 요소가 화면 아래로 나갔을 때 위쪽 요소가 가려지지 않는 만큼만 내린다.
 * 이미 보이면 그대로 둔다. 퀴즈의 새 문제에 쓴다: 낮은 화면에서 선택지를 보려고 내려 둔 위치는 지키고,
 * 오답 뒤 '다음' 버튼으로 내려간 위치처럼 새 문제가 가려지는 경우만 고친다.
 * 위에서 가려지는 높이는 그 요소의 CSS scroll-margin-top, 아래 여백은 bottomRef의 scroll-margin-bottom으로 정한다.
 */
export function useRevealOnChange(
  key: string,
  topRefs: RefObject<HTMLElement | null>[],
  bottomRef?: RefObject<HTMLElement | null>,
) {
  useLayoutEffectOnKeyChange(key, () => {
    const edge = topmostEdge(topRefs)
    if (!edge) return
    const bottomEl = bottomRef?.current
    const below = bottomEl
      ? {
          bottom: bottomEl.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(bottomEl).scrollMarginBottom) || 0),
          viewport: window.innerHeight,
        }
      : undefined
    const delta = revealScrollDelta(edge.top, edge.reserved, below)
    if (delta !== 0) window.scrollBy(0, delta)
  })
}
