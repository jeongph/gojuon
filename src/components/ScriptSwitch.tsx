import { SCRIPTS, SCRIPT_ORDER } from '../data/scripts'
import type { Script } from '../data/types'
import { Segmented } from './Segmented'

type Props = {
  script: Script
  onChange: (script: Script) => void
  className?: string
}

const OPTIONS = SCRIPT_ORDER.map((s) => ({ value: s, label: SCRIPTS[s].label }))

/** 앱 전체의 히라가나/가타카나 전환. 넓은 화면은 상단 막대 안에, 좁은 화면은 그 아래 줄에 둔다. */
export function ScriptSwitch({ script, onChange, className = '' }: Props) {
  return (
    <div className={className}>
      <Segmented value={script} options={OPTIONS} onChange={onChange} aria-label="문자" />
    </div>
  )
}
