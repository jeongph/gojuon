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

/** 요소의 위쪽과 아래쪽 위치 */
type Edges = { top: number; bottom: number }

/**
 * 화면 키보드 위로 입력칸을 끌어올 때 입력칸 아래에 남길 여백.
 * - margin: 입력칸 아래에 늘 두고 싶은 여백
 * - visible: 키보드 위로 보이는 높이
 * 문제가 입력칸보다 아래에서 끝나면(좌우로 놓인 낮은 가로 화면) 문제 아래쪽까지 보이게 늘리고,
 * 자리가 모자라면 문제와 입력칸의 위쪽이 밀려나지 않을 만큼만 남긴다. 그래도 모자라면 여백 없이 입력칸을 먼저 보인다.
 */
export function marginAboveKeyboard(margin: number, visible: number, prompt: Edges, input: Edges): number {
  const wanted = Math.max(margin, prompt.bottom - input.bottom)
  const spare = visible - (input.bottom - Math.min(prompt.top, input.top))
  return Math.max(0, Math.min(wanted, spare))
}
