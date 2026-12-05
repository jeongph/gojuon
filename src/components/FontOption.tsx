import { useEffect } from 'react'
import { FONT_LABELS, type FontChoice, ensurePrintFonts } from '../lib/fonts'
import { Segmented } from './Segmented'

const FONT_OPTIONS: { value: FontChoice; label: string }[] = (['hand', 'gothic', 'mincho', 'mix'] as const).map((value) => ({
  value,
  label: FONT_LABELS[value],
}))

/** 학습·퀴즈 시작 화면의 글꼴 옵션. 값은 화면 컴포넌트가 들고 있고, 여기서는 고르기와 글꼴 불러오기만 한다. */
export function FontOption({ value, onChange }: { value: FontChoice; onChange: (v: FontChoice) => void }) {
  // 손글씨가 아닌 글꼴을 고를 때만 고딕·명조 글꼴을 받는다.
  useEffect(() => {
    if (value !== 'hand') ensurePrintFonts()
  }, [value])

  return (
    <div className="setup__section">
      <span className="setup__label">글꼴</span>
      <p className="setup__hint">
        읽을 때 만나는 인쇄 글꼴에도 익숙해지도록 바꿔 볼 수 있습니다. 쓰는 순서는 늘 손글씨 획순으로 보여 줍니다.
      </p>
      <Segmented value={value} onChange={onChange} options={FONT_OPTIONS} aria-label="글꼴" />
    </div>
  )
}
