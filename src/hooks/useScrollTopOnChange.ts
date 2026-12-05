import { useLayoutEffect, useRef } from 'react'

/**
 * key가 바뀌면 창을 맨 위로 올린다. 첫 렌더에서는 그대로 둔다.
 * 이 앱은 주소(해시)나 화면 상태만 바꿔 내용을 갈아 끼우므로, 브라우저가 이전 화면의 스크롤 위치를
 * 새 문서 높이에 맞춰 잘라 낸 채로 남긴다. 휴대폰에서 긴 설정 화면 아래쪽의 '시작'을 누르면
 * 새 화면 윗부분(문제 글자 등)이 고정된 상단 막대 밑에 가려지던 원인이다.
 * 그리기 전에 올려야 가려진 화면이 한 번 보였다가 튀지 않으므로 layout effect를 쓴다.
 * 자식의 포커스 effect(입력칸 등)는 이보다 뒤에 돌아 필요하면 다시 그 위치로 스크롤한다.
 */
export function useScrollTopOnChange(key: string) {
  const previous = useRef(key)
  useLayoutEffect(() => {
    if (previous.current === key) return
    previous.current = key
    window.scrollTo(0, 0)
  }, [key])
}
