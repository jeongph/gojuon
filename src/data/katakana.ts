import { HIRAGANA_BASIC, HIRAGANA_DAKUON, HIRAGANA_HANDAKUON, HIRAGANA_YOON } from './hiragana'
import type { Kana, KanaRow } from './types'

/**
 * 가타카나 데이터. 소리(로마자·한국어 발음)와 표 위치는 히라가나와 같으므로
 * 히라가나 행을 코드포인트 변환으로 옮기고, 발음 메모와 예시 단어만 가타카나용으로 따로 둔다.
 */

/** 히라가나(U+3041–U+3096)를 같은 소리의 가타카나(+0x60)로 바꾼다. 그 밖의 글자는 그대로 둔다. */
export function toKatakana(text: string): string {
  return text.replace(/[ぁ-ゖ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60))
}

/**
 * 히라가나 메모를 그대로 옮기면 틀리는 글자만 고친다. 키는 가타카나 글자이고, null은 메모를 두지 않는다는 뜻이다.
 * 표에 없는 글자는 히라가나 메모를 toKatakana로 바꿔 쓴다(공통 메모의 글자 예시가 가타카나로 바뀐다).
 */
export const NOTE_OVERRIDES: Record<string, string | null> = {
  // 히라가나 は·へ 메모는 조사 읽기 설명뿐인데, 조사는 가타카나로 쓰지 않는다.
  ハ: null,
  ヘ: null,
  ヲ: '발음은 オ와 같은 "오". 현대어에서는 거의 쓰지 않는다. 조사 を는 히라가나로 쓴다. 키보드 입력은 wo.',
  ヂ: 'ジ와 소리가 완전히 같다. 표준어에서는 두 글자의 구별이 사라져 로마자도 같은 ji를 쓴다. 가타카나 단어에는 거의 쓰지 않고 보통 ジ를 쓴다. 키보드 입력은 di.',
  ヅ: 'ズ와 소리가 완전히 같다. 표준어에서는 두 글자의 구별이 사라져 로마자도 같은 zu를 쓴다. 가타카나 단어에는 거의 쓰지 않고 보통 ズ를 쓴다. 키보드 입력은 du.',
}

/** 예시 단어. 키는 가타카나 글자. */
export const KATAKANA_EXAMPLES: Record<string, [word: string, reading: string, meaning: string][]> = {}

function noteFor(kata: string, hiraganaNote: string | undefined): string | undefined {
  if (kata in NOTE_OVERRIDES) return NOTE_OVERRIDES[kata] ?? undefined
  return hiraganaNote === undefined ? undefined : toKatakana(hiraganaNote)
}

function toKatakanaRow(row: KanaRow): KanaRow {
  const kana: Kana[] = row.kana.map((h) => {
    const kata = toKatakana(h.kana)
    return {
      ...h,
      id: `k-${h.id.slice(2)}`,
      script: 'katakana',
      kana: kata,
      note: noteFor(kata, h.note),
      examples: (KATAKANA_EXAMPLES[kata] ?? []).map(([word, reading, meaning]) => ({ word, reading, meaning })),
    }
  })
  return { ...row, script: 'katakana', label: toKatakana(row.label), kana }
}

export const KATAKANA_BASIC: KanaRow[] = HIRAGANA_BASIC.map(toKatakanaRow)
export const KATAKANA_DAKUON: KanaRow[] = HIRAGANA_DAKUON.map(toKatakanaRow)
export const KATAKANA_HANDAKUON: KanaRow[] = HIRAGANA_HANDAKUON.map(toKatakanaRow)
export const KATAKANA_YOON: KanaRow[] = HIRAGANA_YOON.map(toKatakanaRow)

export const KATAKANA_ROWS: KanaRow[] = [...KATAKANA_BASIC, ...KATAKANA_DAKUON, ...KATAKANA_HANDAKUON, ...KATAKANA_YOON]

export const KATAKANA: Kana[] = KATAKANA_ROWS.flatMap((r) => r.kana)
