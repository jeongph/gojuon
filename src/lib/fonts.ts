import { ALL_KANA } from '../data/scripts'

/** 가나를 보여 줄 글꼴. 손글씨(Klee One)는 획순 도안과 같은 붓 흐름, 고딕·명조는 인쇄물에서 만나는 모양이다. */
export type KanaFont = 'hand' | 'gothic' | 'mincho'
export type FontChoice = KanaFont | 'mix'

export const KANA_FONTS: readonly KanaFont[] = ['hand', 'gothic', 'mincho']

export const FONT_LABELS: Record<FontChoice, string> = {
  hand: '손글씨',
  gothic: '고딕',
  mincho: '명조',
  mix: '섞기',
}

export function fontClass(font: KanaFont): string {
  return `font-${font}`
}

/** 항목마다 글꼴을 정한다. '섞기'면 항목마다 세 글꼴 중 하나를 고르고, 그 밖에는 모두 같은 글꼴이다. */
export function assignFonts(count: number, choice: FontChoice, rng: () => number = Math.random): KanaFont[] {
  if (choice !== 'mix') return Array.from({ length: count }, () => choice)
  return Array.from({ length: count }, () => KANA_FONTS[Math.floor(rng() * KANA_FONTS.length)])
}

/** 앱에 나오는 가나 글자(요음은 낱자로 나눔)를 겹치지 않게 모아 정렬한 문자열. 글꼴 파일을 이 글자만 받는 데 쓴다. */
export const PRINT_FONT_CHARS: string = [...new Set(ALL_KANA.flatMap((k) => Array.from(k.kana)))].sort().join('')

export function printFontsHref(chars: string): string {
  return (
    'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400&family=Noto+Serif+JP:wght@400&display=swap&text=' +
    encodeURIComponent(chars)
  )
}

const PRINT_FONTS_ID = 'print-fonts'

/** 고딕·명조 글꼴을 한 번만 불러온다. 첫 화면 렌더를 막지 않도록 effect 안에서만 부른다. */
export function ensurePrintFonts(): void {
  if (typeof document === 'undefined' || document.getElementById(PRINT_FONTS_ID)) return
  const link = document.createElement('link')
  link.id = PRINT_FONTS_ID
  link.rel = 'stylesheet'
  link.href = printFontsHref(PRINT_FONT_CHARS)
  document.head.append(link)
}
