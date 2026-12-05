import { HIRAGANA, HIRAGANA_BASIC, HIRAGANA_DAKUON, HIRAGANA_HANDAKUON, HIRAGANA_ROWS, HIRAGANA_YOON } from './hiragana'
import {
  KATAKANA,
  KATAKANA_BASIC,
  KATAKANA_DAKUON,
  KATAKANA_HANDAKUON,
  KATAKANA_ROWS,
  KATAKANA_YOON,
  toKatakana,
} from './katakana'
import type { Kana, KanaRow, Script, Vowel } from './types'

/** 화면이 문자(히라가나/가타카나)를 몰라도 되게, 문자별 데이터를 한 모양으로 묶는다. */
export type ScriptData = {
  script: Script
  /** 상단 전환에 쓰는 이름 */
  label: string
  basic: KanaRow[]
  dakuon: KanaRow[]
  handakuon: KanaRow[]
  yoon: KanaRow[]
  rows: KanaRow[]
  all: Kana[]
  /** 표 열 머리글에 쓰는 가나 */
  colKana: Record<Vowel, string>
}

const HIRAGANA_COLS: Record<Vowel, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お', ya: 'ゃ', yu: 'ゅ', yo: 'ょ' }

export const SCRIPTS: Record<Script, ScriptData> = {
  hiragana: {
    script: 'hiragana',
    label: 'ひらがな 히라가나',
    basic: HIRAGANA_BASIC,
    dakuon: HIRAGANA_DAKUON,
    handakuon: HIRAGANA_HANDAKUON,
    yoon: HIRAGANA_YOON,
    rows: HIRAGANA_ROWS,
    all: HIRAGANA,
    colKana: HIRAGANA_COLS,
  },
  katakana: {
    script: 'katakana',
    label: 'カタカナ 가타카나',
    basic: KATAKANA_BASIC,
    dakuon: KATAKANA_DAKUON,
    handakuon: KATAKANA_HANDAKUON,
    yoon: KATAKANA_YOON,
    rows: KATAKANA_ROWS,
    all: KATAKANA,
    colKana: Object.fromEntries(Object.entries(HIRAGANA_COLS).map(([v, k]) => [v, toKatakana(k)])) as Record<Vowel, string>,
  },
}

export const SCRIPT_ORDER: Script[] = ['hiragana', 'katakana']

/** 두 문자의 모든 글자. 세션 통계처럼 문자와 상관없이 id로 찾을 때 쓴다. */
export const ALL_KANA: Kana[] = SCRIPT_ORDER.flatMap((s) => SCRIPTS[s].all)

const BY_ID = new Map(ALL_KANA.map((k) => [k.id, k]))

export function kanaById(id: string): Kana | undefined {
  return BY_ID.get(id)
}
