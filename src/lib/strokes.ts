import { STROKES } from '../data/strokes'
import type { StrokeGlyph } from '../data/types'

export type GlyphStrokes = { char: string; glyph: StrokeGlyph }

/**
 * 가나 문자열을 글자 단위로 나눠 획순 데이터를 붙인다 (요음 きゃ → き, ゃ).
 * 하나라도 데이터가 없으면 빈 배열을 돌려 도안 자체를 숨기게 한다.
 */
export function strokeGlyphs(kana: string): GlyphStrokes[] {
  const out: GlyphStrokes[] = []
  for (const char of Array.from(kana)) {
    const glyph = STROKES[char]
    if (!glyph) return []
    out.push({ char, glyph })
  }
  return out
}

/**
 * 획 그리기 속도. 길이 단위는 KanjiVG 뷰박스 좌표(109 기준).
 * - gapMs: 획과 획 사이. 그 사이에 다음 획으로 넘어가는 점선(travelMs 동안 나타남)을 보고 다음 획이 시작되게 넉넉히 둔다.
 * - travelMs: 획 사이 점선이 나타나는 시간.
 * - travelHoldMs: 마지막 획이 끝난 뒤 점선을 남겨 두는 시간.
 */
export const STROKE_TIMING = { msPerUnit: 7, minMs: 260, maxMs: 900, gapMs: 520, travelMs: 260, travelHoldMs: 800 }

export type StrokeStep = { delay: number; duration: number }

/** 획 길이 목록을 받아 순서대로 이어지는 재생 타임라인을 만든다. */
export function strokeTimeline(lengths: number[], t = STROKE_TIMING): { steps: StrokeStep[]; total: number } {
  const steps: StrokeStep[] = []
  let cursor = 0
  for (const len of lengths) {
    const duration = Math.min(t.maxMs, Math.max(t.minMs, Math.round(len * t.msPerUnit)))
    steps.push({ delay: cursor, duration })
    cursor += duration + t.gapMs
  }
  return { steps, total: steps.length > 0 ? cursor - t.gapMs : 0 }
}

export type Point = [number, number]

/**
 * KanjiVG 획 path의 시작점과 끝점. 데이터는 절대 이동 M과 상대 3차 곡선 c만 쓴다.
 * c 뒤에는 좌표 6개 묶음이 여러 번 이어질 수 있고, 묶음마다 마지막 두 값만큼 현재 점이 움직인다.
 * 숫자 사이 구분자가 생략될 수 있어('1.5.5'는 1.5와 .5) 정규식으로 숫자를 뽑는다.
 * 다른 명령이 나오면 끝점을 틀리게 계산하지 않도록 오류를 던진다.
 */
export function strokeEndpoints(d: string): { start: Point; end: Point } {
  let start: Point | null = null
  let x = 0
  let y = 0
  for (const [, cmd, args] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const nums = (args.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
    if (cmd === 'M' && nums.length === 2) {
      ;[x, y] = nums
      start ??= [x, y]
    } else if (cmd === 'c' && nums.length > 0 && nums.length % 6 === 0) {
      for (let i = 0; i < nums.length; i += 6) {
        x += nums[i + 4]
        y += nums[i + 5]
      }
    } else {
      throw new Error(`지원하지 않는 획 path 명령: ${cmd}${args}`)
    }
  }
  if (!start) throw new Error(`획 path가 M으로 시작하지 않음: ${d}`)
  return { start, end: [x, y] }
}

/**
 * 한 글자 안에서 펜을 떼고 다음 획으로 넘어가는 길. k번째 선은 k번째 획의 끝점에서 k+1번째 획의 시작점까지다.
 * 인쇄 글꼴에서 이어져 보이는 획(り 등)이 실제로는 펜을 떼고 넘어가는 두 획임을 재생 중에 보여 주려는 것이다.
 */
export function travelLines(glyph: StrokeGlyph): { from: Point; to: Point }[] {
  const ends = glyph.strokes.map(strokeEndpoints)
  return ends.slice(1).map((next, k) => ({ from: ends[k].end, to: next.start }))
}
