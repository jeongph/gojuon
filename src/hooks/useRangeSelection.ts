import { useCallback, useState } from 'react'
import type { Script } from '../data/types'
import { defaultSelection } from '../lib/range'

/**
 * 범위 선택을 문자별로 따로 기억한다. 히라가나에서 고른 행은 가타카나로 바꿔도 지워지지 않고,
 * 돌아오면 그대로 남아 있다. 행 id('ka' 등)가 두 문자에서 같아서 한 집합에 섞어 두지 않는다.
 */
export function useRangeSelection(script: Script): [Set<string>, (next: Set<string>) => void] {
  const [selections, setSelections] = useState<Record<Script, Set<string>>>(() => ({
    hiragana: defaultSelection('hiragana'),
    katakana: defaultSelection('katakana'),
  }))
  const setSelection = useCallback(
    (next: Set<string>) => setSelections((prev) => ({ ...prev, [script]: next })),
    [script],
  )
  return [selections[script], setSelection]
}
