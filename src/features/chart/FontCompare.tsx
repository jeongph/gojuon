import { useEffect } from 'react'
import { FONT_NOTES } from '../../data/fontNotes'
import type { Kana } from '../../data/types'
import { FONT_LABELS, KANA_FONTS, ensurePrintFonts, fontClass } from '../../lib/fonts'

/** 같은 글자를 손글씨·고딕·명조로 나란히 보여 준다. 쓰는 모양(획순)과 읽을 때 만나는 인쇄 모양을 이어 주려는 것이다. */
export function FontCompare({ kana }: { kana: Kana }) {
  // 고딕·명조 글꼴은 상세를 처음 열 때 한 번만 받는다. 첫 화면 렌더를 막지 않도록 effect에서 부른다.
  useEffect(() => {
    ensurePrintFonts()
  }, [])

  const note = FONT_NOTES[kana.kana]
  const wide = Array.from(kana.kana).length > 1

  return (
    <div className="detail__block">
      <span className="detail__block-title">인쇄 글꼴마다 모양 — 읽을 때는 이렇게도 보여요</span>
      <ul className={wide ? 'font-compare font-compare--wide' : 'font-compare'}>
        {KANA_FONTS.map((font) => (
          <li key={font} className="font-compare__cell">
            <span className={`font-compare__glyph kana ${fontClass(font)}`} lang="ja">
              {kana.kana}
            </span>
            <span className="font-compare__label">{FONT_LABELS[font]}</span>
          </li>
        ))}
      </ul>
      {note && <p className="detail__text font-compare__note">{note}</p>}
    </div>
  )
}
