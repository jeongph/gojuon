import { SCRIPTS } from '../data/scripts'
import { SIMILAR_GROUPS } from '../data/similar'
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

/**
 * 범위 선택의 묶음. 행 묶음 셋 뒤에, 그 문자에 닮은 글자 묶음이 있으면 '닮은 글자'를 붙인다(지금은 가타카나만).
 * 닮은 글자 선택지는 행과 같은 모양이라 화면은 고치지 않고, 행과 겹친 글자는 selectedKana가 한 번만 낸다.
 */
export function rangeGroups(script: Script): RangeGroup[] {
  const data = SCRIPTS[script]
  const groups: RangeGroup[] = [
    { title: '기본(청음)', options: data.basic.map(rowOption) },
    { title: '탁음·반탁음', options: [...data.dakuon, ...data.handakuon].map(rowOption) },
    { title: '요음', options: data.yoon.map(rowOption) },
  ]
  const similar = SIMILAR_GROUPS.filter((g) => g.script === script).map(
    (g): RangeOption => ({
      key: g.key,
      chip: g.chars.join(''),
      suffix: '',
      kana: g.chars.map((ch) => data.all.find((k) => k.kana === ch)!),
    }),
  )
  if (similar.length > 0) groups.push({ title: '닮은 글자', options: similar })
  return groups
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
