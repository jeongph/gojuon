import { type RefObject, useLayoutEffect, useRef } from 'react'
import { revealScrollDelta } from '../lib/scroll'

/*
 * 이 앱은 주소(해시)나 화면 상태만 바꿔 내용을 갈아 끼우므로, 브라우저가 이전 화면의 스크롤 위치를
 * 새 문서 높이에 맞춰 잘라 낸 채로 남긴다. 휴대폰에서 긴 설정 화면 아래쪽의 '시작'을 누르면
 * 새 화면 윗부분(문제 글자 등)이 고정된 상단 막대 밑에 가려지던 원인이다.
 * 아래 두 훅은 key가 바뀐 렌더에서만 스크롤을 고친다(첫 렌더에서는 그대로 둔다).
 * 그리기 전에 고쳐야 가려진 화면이 한 번 보였다가 튀지 않으므로 layout effect를 쓴다.
 * useEffect로 하는 자식의 포커스(로마자 입력칸)는 이보다 뒤에 돌아 필요하면 다시 그 위치로 스크롤한다.
 * 반대로 같은 렌더에서 붙는 autoFocus는 이보다 먼저 돌아 여기서 덮어쓰게 되니 함께 쓰지 않는다.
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

/** key가 바뀌면 창을 맨 위로 올린다. 새 화면으로 바뀔 때 쓴다. */
export function useScrollTopOnChange(key: string) {
  useLayoutEffectOnKeyChange(key, () => window.scrollTo(0, 0))
}

/**
 * key가 바뀌었을 때 ref 요소 위쪽이 가려져 있으면 보일 만큼만 위로 올린다. 이미 보이면 그대로 둔다.
 * 같은 화면에서 내용만 바뀔 때 쓴다(퀴즈의 다음 문제). 낮은 화면에서 선택지를 보려고 내려 둔 위치는 지키고,
 * 오답 뒤 '다음' 버튼으로 내려간 위치처럼 새 내용의 윗부분이 가려지는 경우만 고친다.
 * 가려지는 높이(상단 막대)는 요소의 CSS scroll-margin-top으로 정한다.
 */
export function useRevealOnChange(ref: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffectOnKeyChange(key, () => {
    const el = ref.current
    if (!el) return
    const reserved = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    const delta = revealScrollDelta(el.getBoundingClientRect().top, reserved)
    if (delta !== 0) window.scrollBy(0, delta)
  })
}
