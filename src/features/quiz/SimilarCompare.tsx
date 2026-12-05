import { useState } from 'react'
import { StrokeOrder, StrokePlayButton } from '../../components/StrokeOrder'
import { SIMILAR_HINTS } from '../../data/similar'
import type { Kana } from '../../data/types'

/**
 * 닮은 글자를 틀렸을 때 정답(왼쪽)과 고른 글자(오른쪽)를 나란히 보여 준다.
 * 글자는 획순 도안으로 보여 준다. 도안이 곧 손글씨 본보기이고, 같은 자리에서 획순을 재생할 수 있다.
 * 그래서 카드·퀴즈의 글꼴 옵션은 이 블록에 적용하지 않는다.
 */
export function SimilarCompare({ answer, picked }: { answer: Kana; picked: Kana }) {
  const [run, setRun] = useState(0)
  return (
    <section className="similar" aria-label="닮은 글자 구별하기">
      <p className="similar__title">닮은 글자 구별하기</p>
      <div className="similar__pair">
        {[
          { kana: answer, label: '정답' },
          { kana: picked, label: '고른 글자' },
        ].map(({ kana, label }) => (
          <div className="similar__cell" key={kana.id}>
            <span className="similar__label">{label}</span>
            <StrokeOrder kana={kana.kana} size={72} run={run} />
            <span className="similar__reading">
              {kana.romaji} {kana.korean}
            </span>
            <span className="similar__hint">{SIMILAR_HINTS[kana.kana]}</span>
          </div>
        ))}
      </div>
      <StrokePlayButton again={run > 0} onClick={() => setRun((r) => r + 1)} />
    </section>
  )
}
