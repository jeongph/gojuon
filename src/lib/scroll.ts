/**
 * 요소를 보이게 하려면 창을 얼마나 스크롤해야 하는지(음수면 위로, 양수면 아래로).
 * - top: 화면 위에서 꼭 보여야 할 요소(문제나 답) 위쪽까지의 거리
 * - reserved: 화면 위에서 가려지는 높이(고정된 상단 막대)
 * - below: 함께 보이면 좋은 아래 요소(입력칸)의 아래쪽 위치와 화면 높이
 * 위쪽이 가려졌으면 막대 바로 아래까지 올린다. 그다음 아래 요소가 화면 밖이면 위쪽이 다시 가려지지 않는
 * 만큼만 내린다. 그 밖에는 사용자가 둔 위치를 지키려고 움직이지 않는다.
 */
export function revealScrollDelta(top: number, reserved: number, below?: { bottom: number; viewport: number }): number {
  if (top < reserved) return top - reserved
  if (below && below.bottom > below.viewport) return Math.min(below.bottom - below.viewport, top - reserved)
  return 0
}
