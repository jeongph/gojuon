/** 가나 문자 체계. 화면은 이 축으로 문자별 데이터(src/data/scripts.ts)를 골라 쓴다. */
export type Script = 'hiragana' | 'katakana'

/** 오십음도의 세트 구분. 기본(청음) / 탁음 / 반탁음 / 요음 */
export type KanaGroup = 'basic' | 'dakuon' | 'handakuon' | 'yoon'

/** 오십음도의 단(모음 열). 요음은 ya/yu/yo 열을 쓴다. */
export type Vowel = 'a' | 'i' | 'u' | 'e' | 'o' | 'ya' | 'yu' | 'yo'

export interface KanaExample {
  word: string
  reading: string
  meaning: string
}

export interface Kana {
  /** 'h-ka' 같은 안정적인 식별자. script 접두어로 가타카나와 충돌을 피한다. */
  id: string
  script: Script
  group: KanaGroup
  /** 소속 행 id (예: 'ka', 'ga', 'kya') */
  row: string
  col: Vowel
  kana: string
  /** 대표 로마자 (헵번식) */
  romaji: string
  /** 정답으로 인정하는 다른 로마자 표기 (훈령식, 입력 편의 등) */
  alt: string[]
  /** 한국어 발음 표기 */
  korean: string
  /** 발음·용법 메모 */
  note?: string
  /** 예시 단어 0~3개. 고유어가 드문 글자(みゅ 등)는 비어 있을 수 있다. */
  examples: KanaExample[]
}

export interface KanaRow {
  id: string
  script: Script
  group: KanaGroup
  /** 표에 보이는 행 이름 (예: 'か행') */
  label: string
  kana: Kana[]
}

/**
 * 글자 하나의 획순 데이터. 좌표계는 KanjiVG의 109×109 뷰박스.
 * strokes는 획 순서대로의 SVG path d, numbers는 획 번호를 찍을 (x, y).
 */
export interface StrokeGlyph {
  strokes: string[]
  numbers: [number, number][]
}
