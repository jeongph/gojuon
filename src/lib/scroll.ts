/**
 * 요소를 보이게 하려면 창을 얼마나 스크롤해야 하는지(음수면 위로).
 * top은 화면 위에서 요소 위쪽까지의 거리, reserved는 화면 위에서 가려지는 높이(상단 막대와 여백)다.
 * 위쪽이 가려졌을 때만 보일 만큼 올리고, 그 밖에는 사용자가 둔 위치를 지키려고 움직이지 않는다.
 */
export function revealScrollDelta(top: number, reserved: number): number {
  return Math.min(0, top - reserved)
}
