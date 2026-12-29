import { type Ref, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { KanaPill } from '../../components/KanaPill'
import { Progress } from '../../components/Progress'
import { RangePicker } from '../../components/RangePicker'
import { Segmented } from '../../components/Segmented'
import { SCRIPTS, kanaById } from '../../data/scripts'
import { areSimilar } from '../../data/similar'
import type { Kana, Script } from '../../data/types'
import { useRangeSelection } from '../../hooks/useRangeSelection'
import { useRevealAboveKeyboard } from '../../hooks/useRevealAboveKeyboard'
import { focusIntoView, useRevealOnChange, useScrollTopOnChange } from '../../hooks/useScrollOnChange'
import { FontOption } from '../../components/FontOption'
import { type FontChoice, fontClass } from '../../lib/fonts'
import { buildQuestions, type Question, type QuizMode } from '../../lib/quiz'
import { topicParticle } from '../../lib/korean'
import { selectedKana } from '../../lib/range'
import { SimilarCompare } from './SimilarCompare'
import { findKanaByRomaji, matchesRomaji, normalizeRomaji } from '../../lib/romaji'
import { recordAnswer, weakestKana, type KanaStats } from '../../lib/session'
import { isShortcut, pressUse } from '../../lib/shortcuts'

type Phase = 'setup' | 'run' | 'result'
type CountOption = '10' | '20' | 'all'

/**
 * 지금 보이는 퀴즈 화면을 가리키는 키. 이 값이 바뀌면 창을 맨 위로 올린다.
 * 설정·결과와 판마다 다르다. 같은 판 안의 다음 문제와 답을 골라 피드백이 붙는 것은 같은 화면으로 본다.
 * 새 문제(quizQuestionKey)는 문제나 답이 가려졌을 때만 보일 만큼 맞춘다(useRevealOnChange).
 * 진행 상태가 없으면 아래 렌더처럼 설정 화면이 보이므로 설정으로 본다.
 */
export function quizScreenKey(phase: Phase, run: Pick<Run, 'startedAt'> | null): string {
  if (!run || phase === 'setup') return 'setup'
  if (phase === 'result') return 'result'
  return `run-${run.startedAt}`
}

/** 지금 문제를 가리키는 키(판과 순번). 답을 골라도 바뀌지 않아 피드백이 붙을 때는 스크롤을 건드리지 않는다. */
export function quizQuestionKey(run: Pick<Run, 'startedAt' | 'index'> | null): string {
  return run ? `${run.startedAt}-${run.index}` : ''
}

type Run = {
  questions: Question[]
  index: number
  /** 현재 문제에 대한 답. null이면 아직 답하지 않음 */
  answered: { chosen: Kana | null; typed: string; correct: boolean } | null
  wrong: Kana[]
  /** 처음 시작한 출제 범위. '틀린 글자만 다시'도 오답 선택지는 여기서 고른다. */
  pool: Kana[]
  streak: number
  bestStreak: number
  startedAt: number
  finishedAt: number | null
}

const MODE_OPTIONS: { value: QuizMode; label: string }[] = [
  { value: 'kana-to-reading', label: '가나 보고 소리 고르기' },
  { value: 'reading-to-kana', label: '소리 보고 가나 고르기' },
  { value: 'typing', label: '로마자로 입력하기' },
]

const COUNT_OPTIONS: { value: CountOption; label: string }[] = [
  { value: '10', label: '10문제' },
  { value: '20', label: '20문제' },
  { value: 'all', label: '전부' },
]

const CORRECT_ADVANCE_MS = 650

type Props = {
  script: Script
  stats: KanaStats
  onStatsChange: (next: KanaStats) => void
}

export function QuizPage({ script, stats, onStatsChange }: Props) {
  const [phase, setPhase] = useState<Phase>('setup')
  const [selection, setSelection] = useRangeSelection(script)
  const [mode, setMode] = useState<QuizMode>('kana-to-reading')
  const [countOpt, setCountOpt] = useState<CountOption>('10')
  const [font, setFont] = useState<FontChoice>('hand')
  const [run, setRun] = useState<Run | null>(null)
  const roundAnswers = useRef(0)
  const promptRef = useRef<HTMLSpanElement>(null)
  const answerRef = useRef<HTMLDivElement>(null)
  const typingRef = useRef<HTMLInputElement>(null)

  const pool = useMemo(() => selectedKana(script, selection), [script, selection])
  const count = countOpt === 'all' ? pool.length : Number(countOpt)

  // 퀴즈 도중에 문자를 바꾸면 새 문자의 시작 화면으로 돌아간다. 이전 문자의 진행도 버려서
  // 결과 화면이나 '틀린 글자만 다시'에 두 문자의 문제가 섞이지 않게 한다.
  useEffect(() => {
    setPhase('setup')
    setRun(null)
  }, [script])

  const start = useCallback(
    (cards: Kana[], n: number, distractorPool: Kana[] = cards) => {
      const questions = buildQuestions(cards, { count: n, mode, distractorPool, font })
      setRun({
        questions,
        index: 0,
        answered: null,
        wrong: [],
        pool: distractorPool,
        streak: 0,
        bestStreak: 0,
        startedAt: Date.now(),
        finishedAt: null,
      })
      roundAnswers.current = 0
      setPhase('run')
    },
    [mode, font],
  )

  // 부모 상태(stats) 갱신은 setRun 업데이터 밖에서 해야 렌더 중 setState 경고가 나지 않는다.
  const submit = useCallback(
    (chosen: Kana | null, typed: string) => {
      if (!run || run.answered) return
      const q = run.questions[run.index]
      const correct = chosen ? chosen.id === q.answer.id : matchesRomaji(typed, q.answer)
      onStatsChange(recordAnswer(stats, q.answer.id, correct))
      roundAnswers.current += 1
      const streak = correct ? run.streak + 1 : 0
      setRun({
        ...run,
        answered: { chosen, typed, correct },
        wrong: correct ? run.wrong : [...run.wrong, q.answer],
        streak,
        bestStreak: Math.max(run.bestStreak, streak),
      })
    },
    [run, onStatsChange, stats],
  )

  const next = useCallback(() => {
    setRun((r) => {
      if (!r || !r.answered) return r
      if (r.index + 1 >= r.questions.length) {
        return { ...r, finishedAt: Date.now() }
      }
      return { ...r, index: r.index + 1, answered: null }
    })
  }, [])

  useScrollTopOnChange(quizScreenKey(phase, run))
  // 로마자 입력이면 포커스한 입력칸도 문제와 함께 보이게 한다(입력칸 포커스는 스크롤하지 않는다)
  useRevealOnChange(quizQuestionKey(run), [promptRef, answerRef], typingRef)
  useRevealAboveKeyboard(promptRef, answerRef, typingRef)

  // 정답이면 잠깐 보여 주고 자동으로 넘어간다. 오답은 사용자가 확인하고 넘긴다.
  useEffect(() => {
    if (!run?.answered?.correct || run.finishedAt) return
    const t = window.setTimeout(next, CORRECT_ADVANCE_MS)
    return () => window.clearTimeout(t)
  }, [run?.answered, run?.finishedAt, next])

  // 푸는 중일 때만 결과 화면으로 넘어간다. 마지막 정답 직후 '그만하기'로 시작 화면에 돌아갔는데
  // 자동 넘김 타이머가 끝나 결과 화면이 다시 뜨는 것을 막는다.
  useEffect(() => {
    if (phase === 'run' && run?.finishedAt) setPhase('result')
  }, [phase, run?.finishedAt])

  useEffect(() => {
    if (phase !== 'run' || !run) return
    const q = run.questions[run.index]
    const onKey = (e: KeyboardEvent) => {
      if (!isShortcut(e)) {
        // 답을 낸 Enter를 누르고 있으면 오답 설명을 보기 전에 '다음'까지 눌리므로 막는다
        if (e.key === 'Enter' && pressUse(e) === 'blocked') e.preventDefault()
        return
      }
      if (run.answered) {
        if (e.key === 'Enter' && !run.answered.correct) next()
        return
      }
      if (q.mode === 'typing') return
      const n = Number(e.key)
      if (n >= 1 && n <= q.choices.length) submit(q.choices[n - 1], '')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, run, next, submit])

  if (phase === 'run' && run) {
    const q = run.questions[run.index]
    return (
      <section className="quiz" aria-labelledby="quiz-title">
        <h1 className="visually-hidden" id="quiz-title">
          퀴즈
        </h1>
        <div className="quiz__status">
          <span>
            <strong>{run.index + 1}</strong> / {run.questions.length}
          </span>
          <span className="quiz__status-right">
            {run.streak >= 3 && <span className="quiz__streak">연속 {run.streak}</span>}
            <Button variant="ghost" onClick={() => setPhase('setup')}>
              그만하기
            </Button>
          </span>
        </div>
        <Progress value={run.index + (run.answered ? 1 : 0)} max={run.questions.length} label="퀴즈 진행" />

        <div className="quiz__stage">
          <Prompt q={q} ref={promptRef} />
          {/* 낮은 가로 화면에서 문제 옆에 놓이는 묶음 (quiz.css) */}
          <div className="quiz__answer" ref={answerRef}>
            {q.mode === 'typing' ? (
              <TypingAnswer key={q.answer.id} q={q} inputRef={typingRef} answered={run.answered} onSubmit={(typed) => submit(null, typed)} onNext={next} />
            ) : (
              <Choices q={q} answered={run.answered} onPick={(k) => submit(k, '')} />
            )}
            <Feedback q={q} answered={run.answered} onNext={next} />
            <p className="quiz__keys">{keysHint(q)}</p>
          </div>
        </div>
      </section>
    )
  }

  if (phase === 'result' && run) {
    const total = run.questions.length
    const correct = total - run.wrong.length
    const seconds = Math.max(1, Math.round(((run.finishedAt ?? Date.now()) - run.startedAt) / 1000))
    // 세션 통계는 id로 쌓이므로 두 문자의 글자가 함께 들어 있을 수 있다.
    const sessionWeak = weakestKana(stats)
      .map(kanaById)
      .filter((k): k is Kana => k !== undefined)
    const totalAnswers = Object.values(stats).reduce((n, s) => n + s.correct + s.wrong, 0)
    const showSession = totalAnswers > roundAnswers.current && sessionWeak.length > 0

    return (
      <section className="summary" aria-labelledby="quiz-title">
        <div>
          <h1 className="page-title" id="quiz-title">
            {run.wrong.length === 0 ? '전부 맞혔습니다' : '퀴즈 끝'}
          </h1>
        </div>
        <div>
          <div className="result__ratio">
            {correct}
            <small>/ {total}</small>
          </div>
        </div>
        <div className="result__facts">
          <span>
            정답률 <strong>{Math.round((correct / total) * 100)}%</strong>
          </span>
          <span>
            걸린 시간 <strong>{formatSeconds(seconds)}</strong>
          </span>
          <span>
            최고 연속 <strong>{run.bestStreak}</strong>
          </span>
        </div>
        {run.wrong.length > 0 && (
          <div>
            <p className="summary__section-title">이번에 틀린 글자 {run.wrong.length}자</p>
            <div className="summary__kana-list">
              {run.wrong.map((k) => (
                <KanaPill key={k.id} kana={k} />
              ))}
            </div>
          </div>
        )}
        {showSession && (
          <div>
            <p className="summary__section-title">이 세션에서 자주 틀린 글자</p>
            <div className="summary__kana-list">
              {sessionWeak.slice(0, 8).map((k) => (
                <KanaPill key={k.id} kana={k} />
              ))}
            </div>
          </div>
        )}
        <div className="btn-row">
          {run.wrong.length > 0 && (
            <Button variant="primary" size="large" onClick={() => start(run.wrong, run.wrong.length, run.pool)}>
              틀린 글자만 다시
            </Button>
          )}
          <Button variant={run.wrong.length > 0 ? 'secondary' : 'primary'} size="large" onClick={() => start(pool, count)}>
            같은 설정으로 다시
          </Button>
          <Button variant="ghost" size="large" onClick={() => setPhase('setup')}>
            범위 바꾸기
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="quiz-title">
      <div className="page-head">
        <h1 className="page-title" id="quiz-title">
          퀴즈
        </h1>
        <p className="page-lead">
          고르기로 눈에 익히고, 입력으로 떠올리는 연습까지 하면 외운 것이 오래 갑니다. 이번 판 결과는 다른 화면으로 옮기거나 문자를 바꾸거나 새로고침하면 사라집니다.
        </p>
      </div>
      <div className="setup">
        <div className="setup__section">
          <span className="setup__label">범위</span>
          <RangePicker script={script} selection={selection} onChange={setSelection} />
        </div>
        <div className="setup__section">
          <span className="setup__label">방식</span>
          <Segmented value={mode} onChange={setMode} options={MODE_OPTIONS} aria-label="퀴즈 방식" />
        </div>
        <div className="setup__section">
          <span className="setup__label">문제 수</span>
          <Segmented value={countOpt} onChange={setCountOpt} options={COUNT_OPTIONS} aria-label="문제 수" />
        </div>
        <FontOption value={font} onChange={setFont} />
        <div className="setup__footer">
          <Button variant="primary" size="large" disabled={pool.length < 2} onClick={() => start(pool, count)}>
            {Math.min(count, pool.length)}문제 시작
          </Button>
          {pool.length < 2 && <span className="setup__hint">행을 하나 이상 선택하세요.</span>}
        </div>
      </div>
    </section>
  )
}

/** ref는 문제의 첫 글줄(가나 글자나 로마자)에 건다. 가운데 정렬된 상자 위쪽보다 실제 글자가 가려졌는지가 중요하다. */
function Prompt({ q, ref }: { q: Question; ref?: Ref<HTMLSpanElement> }) {
  if (q.mode === 'reading-to-kana') {
    return (
      <div className="quiz__prompt">
        <span className="quiz__prompt-romaji" ref={ref}>{q.answer.romaji}</span>
        <span className="quiz__prompt-korean">{q.answer.korean}</span>
      </div>
    )
  }
  return (
    <div className="quiz__prompt">
      <span className={`quiz__prompt-glyph kana ${fontClass(q.font)}`} lang="ja" ref={ref}>
        {q.answer.kana}
      </span>
    </div>
  )
}

/** 문제 아래 키 안내. 범위가 작으면 선택지가 4개보다 적으므로 실제 개수까지만 숫자키를 안내한다. */
export function keysHint(q: Question): string {
  return q.mode === 'typing' ? 'Enter로 확인하고 넘어갑니다' : `숫자키(1~${q.choices.length})로 고를 수 있습니다`
}

export function Choices({ q, answered, onPick }: { q: Question; answered: Run['answered']; onPick: (k: Kana) => void }) {
  return (
    <div className="choices" role="group" aria-label="선택지">
      {q.choices.map((c, i) => {
        let state = ''
        if (answered) {
          if (c.id === q.answer.id) state = 'is-correct'
          else if (answered.chosen?.id === c.id) state = 'is-wrong'
          else state = 'is-dim'
        }
        // 고른 오답에는 그 답의 짝(가나면 소리, 소리면 가나)을 한 줄 더 보여 무엇을 골랐는지 알려 준다.
        // 답한 뒤 버튼 높이가 바뀌지 않도록 모든 선택지에 같은 줄을 미리 두고, 고른 오답에서만 드러낸다.
        const hidden = state !== 'is-wrong'
        const reveal =
          q.mode === 'reading-to-kana' ? (
            <span className="choice__reveal" aria-hidden={hidden || undefined}>
              {c.romaji} {c.korean}
            </span>
          ) : (
            <span className="choice__reveal choice__reveal--kana kana" lang="ja" aria-hidden={hidden || undefined}>
              {c.kana}
            </span>
          )
        return (
          <button
            key={c.id}
            type="button"
            className={`choice ${state}`}
            disabled={!!answered}
            onClick={() => onPick(c)}
            aria-label={q.mode === 'reading-to-kana' ? `${c.kana}` : `${c.romaji} ${c.korean}`}
          >
            <span className="choice__key" aria-hidden="true">
              {i + 1}
            </span>
            {q.mode === 'reading-to-kana' ? (
              <span className={`choice__glyph kana ${fontClass(q.font)}`} lang="ja">
                {c.kana}
              </span>
            ) : (
              <>
                <span className="choice__romaji">{c.romaji}</span>
                <span className="choice__korean">{c.korean}</span>
              </>
            )}
            {reveal}
          </button>
        )
      })}
    </div>
  )
}

function TypingAnswer({
  q,
  inputRef,
  answered,
  onSubmit,
  onNext,
}: {
  q: Question
  /** 문제와 함께 보이게 스크롤을 맞출 때 부모가 위치를 읽는다 */
  inputRef: RefObject<HTMLInputElement | null>
  answered: Run['answered']
  onSubmit: (typed: string) => void
  onNext: () => void
}) {
  const [value, setValue] = useState('')

  // 스크롤은 부모(useRevealOnChange)가 맞추므로 포커스만 옮긴다. 그냥 focus()하면 브라우저가 입력칸을
  // 화면 가운데로 끌어와, 낮은 화면에서 문제 글자가 상단 막대 밑에 가려질 수 있다.
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [q, inputRef])

  const state = answered ? (answered.correct ? 'is-correct' : 'is-wrong') : ''

  return (
    <form
      className="typing"
      onSubmit={(e) => {
        e.preventDefault()
        if (answered) {
          if (!answered.correct) onNext()
          return
        }
        if (value.trim()) onSubmit(value)
      }}
    >
      <div className="typing__row">
        <input
          ref={inputRef}
          className={`typing__input ${state}`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="로마자"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          readOnly={!!answered}
          aria-label="로마자 입력"
        />
        {!answered && (
          <Button type="submit" variant="primary" disabled={!value.trim()}>
            확인
          </Button>
        )}
      </div>
    </form>
  )
}

export function Feedback({ q, answered, onNext }: { q: Question; answered: Run['answered']; onNext: () => void }) {
  if (!answered) return <div className="feedback" aria-live="polite" />
  if (answered.correct) {
    return (
      <div className="feedback" aria-live="polite">
        <span className="feedback__text feedback__text--ok">맞았습니다</span>
      </div>
    )
  }
  const picked = pickedKana(q, answered)
  return (
    <div className="feedback" aria-live="polite">
      <span className="feedback__text feedback__text--bad">
        틀렸습니다.{' '}
        <span className="feedback__answer">
          정답은 <span className="kana" lang="ja">{q.answer.kana}</span> {q.answer.romaji} {q.answer.korean}
        </span>
      </span>
      <PickedNote q={q} answered={answered} />
      {/* '다음'은 포커스를 받아 화면이 따라 내려가므로 비교 블록보다 앞에 둔다. 뒤에 두면 블록 높이만큼 더 내려가 문제와 선택지가 가려진다. */}
      <Button variant="primary" onClick={onNext} ref={q.mode === 'typing' ? undefined : focusIntoView}>
        다음
      </Button>
      {picked && areSimilar(q.answer, picked) && <SimilarCompare answer={q.answer} picked={picked} />}
    </div>
  )
}

/** 내가 고른 글자. 입력형이면 입력한 로마자에 맞는 글자를 정답과 같은 문자에서 찾는다(없으면 null). */
export function pickedKana(q: Question, answered: NonNullable<Run['answered']>): Kana | null {
  if (q.mode !== 'typing') return answered.chosen
  return findKanaByRomaji(normalizeRomaji(answered.typed), SCRIPTS[q.answer.script].all)
}

/** 오답일 때 내가 고른(입력한) 답이 무슨 글자·소리였는지 한 줄로 알려 준다. */
function PickedNote({ q, answered }: { q: Question; answered: NonNullable<Run['answered']> }) {
  if (q.mode === 'typing') {
    const typed = normalizeRomaji(answered.typed)
    const match = pickedKana(q, answered)
    if (!match) return <span className="feedback__picked">입력한 {typed}에 맞는 글자는 없습니다</span>
    return (
      <span className="feedback__picked">
        입력한 {typed}
        {topicParticle(match.korean)}{' '}
        <span className="kana" lang="ja">
          {match.kana}
        </span>
        입니다
      </span>
    )
  }
  const picked = pickedKana(q, answered)
  if (!picked) return null
  if (q.mode === 'reading-to-kana') {
    return (
      <span className="feedback__picked">
        고른{' '}
        <span className="kana" lang="ja">
          {picked.kana}
        </span>
        {topicParticle(picked.korean)} {picked.romaji} {picked.korean}입니다
      </span>
    )
  }
  return (
    <span className="feedback__picked">
      고른 {picked.romaji} {picked.korean}
      {topicParticle(picked.korean)}{' '}
      <span className="kana" lang="ja">
        {picked.kana}
      </span>
      입니다
    </span>
  )
}

function formatSeconds(total: number): string {
  const m = Math.floor(total / 60)
  const s = total % 60
  return m > 0 ? `${m}분 ${s}초` : `${s}초`
}
