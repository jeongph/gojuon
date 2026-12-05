import type { Kana, Script } from './types'

/**
 * 생김새가 닮아 초심자가 자주 헷갈리는 글자 묶음.
 * 일본어 교재가 가타카나에서 짝으로 묶어 가르치는 シツソン, マア만 둔다. 히라가나는 묶음이 없다.
 * key는 범위 선택의 선택지 key로도 쓰므로 행 id와 겹치지 않게 'sim-'으로 시작한다.
 */
export type SimilarGroup = { key: string; script: Script; chars: string[] }

export const SIMILAR_GROUPS: SimilarGroup[] = [
  { key: 'sim-shi-tsu-so-n', script: 'katakana', chars: ['シ', 'ツ', 'ソ', 'ン'] },
  { key: 'sim-ma-a', script: 'katakana', chars: ['マ', 'ア'] },
]

/**
 * 글자마다 구별 단서. 획의 위치·방향으로 적고, 방향은 KanjiVG 획 데이터와 맞는지 similar.test.ts가 확인한다.
 */
export const SIMILAR_HINTS: Record<string, string> = {
  シ: '점 두 개를 왼쪽에 위아래로 찍고, 마지막 획은 아래에서 오른쪽 위로 올려 긋는다',
  ツ: '점 두 개를 위에 나란히 찍고, 마지막 획은 위에서 왼쪽 아래로 내려 긋는다',
  ソ: '점 하나를 찍고, 마지막 획은 위에서 왼쪽 아래로 내려 긋는다',
  ン: '점 하나를 찍고, 마지막 획은 아래에서 오른쪽 위로 올려 긋는다',
  マ: '둘째 획은 가운데에 짧게, 오른쪽 아래로 찍는다',
  ア: '둘째 획은 가운데에서 왼쪽 아래로 길게 내려 긋는다',
}

/** 두 글자가 같은 문자의 같은 닮은 글자 묶음에 있는 서로 다른 글자인지 */
export function areSimilar(a: Kana, b: Kana): boolean {
  if (a.id === b.id || a.script !== b.script) return false
  return SIMILAR_GROUPS.some((g) => g.script === a.script && g.chars.includes(a.kana) && g.chars.includes(b.kana))
}
