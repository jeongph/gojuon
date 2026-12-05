import { useMemo } from 'react'
import type { Script } from '../data/types'
import { rangeGroups, selectedKana, type RangeOption } from '../lib/range'

type Props = {
  script: Script
  selection: Set<string>
  onChange: (next: Set<string>) => void
}

/** 학습·퀴즈 범위 선택. 선택 상태는 선택지 key 집합으로 들고, 실제 글자 풀은 selectedKana()로 꺼낸다. */
export function RangePicker({ script, selection, onChange }: Props) {
  const groups = useMemo(() => rangeGroups(script), [script])
  const total = useMemo(() => selectedKana(script, selection).length, [script, selection])

  const toggle = (key: string) => {
    const next = new Set(selection)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    onChange(next)
  }

  const setGroup = (options: RangeOption[], on: boolean) => {
    const next = new Set(selection)
    options.forEach((o) => (on ? next.add(o.key) : next.delete(o.key)))
    onChange(next)
  }

  return (
    <div className="range">
      {groups.map((group) => {
        const count = new Set(group.options.flatMap((o) => o.kana.map((k) => k.id))).size
        return (
          <div className="range__group" key={group.title}>
            <div className="range__group-head">
              <span className="range__group-title">{group.title}</span>
              <span className="range__group-count">{count}자</span>
              <span className="range__group-actions">
                <button type="button" className="range__text-button" onClick={() => setGroup(group.options, true)}>
                  모두 선택
                </button>
                <button type="button" className="range__text-button" onClick={() => setGroup(group.options, false)}>
                  해제
                </button>
              </span>
            </div>
            <div className="range__chips">
              {group.options.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className="chip"
                  aria-pressed={selection.has(option.key)}
                  onClick={() => toggle(option.key)}
                >
                  <span className="chip__kana">{option.chip}</span>
                  {option.suffix}
                </button>
              ))}
            </div>
          </div>
        )
      })}
      <p className="range__summary">
        선택한 글자 <strong>{total}자</strong>
      </p>
    </div>
  )
}
