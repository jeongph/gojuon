import { SCRIPTS } from '../data/scripts'
import type { Kana, KanaRow, Script } from '../data/types'

/**
 * 학습·퀴즈 범위 선택의 선택지. 행 단위 토글이 시장의 공통 패턴이다.
 * chip은 칩에 크게 보이는 가나, suffix는 그 뒤에 붙는 말('행')이다.
 */
export type RangeOption = { key: string; chip: string; suffix: string; kana: Kana[] }
export type RangeGroup = { title: string; options: RangeOption[] }

function rowOption(row: KanaRow): RangeOption {
  return { key: row.id, chip: row.kana[0].kana, suffix: row.id === 'n' ? '' : '행', kana: row.kana }
}

export function rangeGroups(script: Script): RangeGroup[] {
  const data = SCRIPTS[script]
  return [
    { title: '기본(청음)', options: data.basic.map(rowOption) },
    { title: '탁음·반탁음', options: [...data.dakuon, ...data.handakuon].map(rowOption) },
    { title: '요음', options: data.yoon.map(rowOption) },
  ]
}

/** 처음 고른 상태: 그 문자의 청음 행 전체 */
export function defaultSelection(script: Script): Set<string> {
  return new Set(SCRIPTS[script].basic.map((r) => r.id))
}

/** 고른 선택지의 글자를 묶음·선택지 순서대로 모은다. 같은 글자가 여러 선택지에 있어도 한 번만 넣는다. */
export function selectedKana(script: Script, selection: ReadonlySet<string>): Kana[] {
  const seen = new Set<string>()
  const out: Kana[] = []
  for (const group of rangeGroups(script)) {
    for (const option of group.options) {
      if (!selection.has(option.key)) continue
      for (const k of option.kana) {
        if (seen.has(k.id)) continue
        seen.add(k.id)
        out.push(k)
      }
    }
  }
  return out
}
