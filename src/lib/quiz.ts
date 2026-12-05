import { areSimilar } from '../data/similar'
import type { Kana } from '../data/types'
import { type FontChoice, type KanaFont, assignFonts } from './fonts'

export type QuizMode = 'kana-to-reading' | 'reading-to-kana' | 'typing'

export interface Question {
  mode: QuizMode
  answer: Kana
  /** 선택형에서만 채워진다. 입력형은 빈 배열. */
  choices: Kana[]
  /** 문제 글자(소리 보고 고르기는 선택지 글자)를 보여 줄 글꼴. */
  font: KanaFont
}

export interface BuildOptions {
  count: number
  mode: QuizMode
  rng?: () => number
  /** 오답 후보 풀. 없으면 출제 풀을 쓴다. '틀린 글자만 다시'는 처음 범위를 넘겨 선택지 수를 지킨다. */
  distractorPool?: readonly Kana[]
  /** 기본값은 손글씨. */
  font?: FontChoice
}

export const CHOICE_COUNT = 4

/** 테스트 재현을 위한 시드 기반 난수 (mulberry32). */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * 오답 선택지를 고른다. 후보 순서는 닮은 글자 → 같은 행·단 → 나머지이고, 각 무리 안에서는 섞는다.
 * 닮은 글자(シ/ツ 등)를 먼저 넣으면 초심자가 헷갈리는 짝을 퀴즈에서 직접 가려내게 된다.
 * 같은 행 또는 같은 단의 글자는 모양·소리가 비슷한 것끼리 섞여 변별 연습이 된다.
 * 닮은 글자도 pool 안에서만 고른다(범위 밖 글자는 내지 않는다).
 * 로마자가 같은 글자(じ/ぢ, ず/づ)는 둘 다 정답이 되므로 제외한다.
 */
export function pickDistractors(
  answer: Kana,
  pool: readonly Kana[],
  n: number,
  rng: () => number = Math.random,
): Kana[] {
  const usedRomaji = new Set([answer.romaji])
  const candidates = pool.filter((k) => k.id !== answer.id)
  const isRelated = (k: Kana) => k.row === answer.row || k.col === answer.col
  const similar = shuffle(candidates.filter((k) => areSimilar(answer, k)), rng)
  const rest = candidates.filter((k) => !areSimilar(answer, k))
  const related = shuffle(rest.filter(isRelated), rng)
  const others = shuffle(rest.filter((k) => !isRelated(k)), rng)

  const picked: Kana[] = []
  for (const k of [...similar, ...related, ...others]) {
    if (picked.length >= n) break
    if (usedRomaji.has(k.romaji)) continue
    usedRomaji.add(k.romaji)
    picked.push(k)
  }
  return picked
}

export function buildQuestions(pool: readonly Kana[], opts: BuildOptions): Question[] {
  const rng = opts.rng ?? Math.random
  const count = Math.min(opts.count, pool.length)
  const answers = shuffle(pool, rng).slice(0, count)
  const distractorPool = opts.distractorPool ?? pool

  const questions = answers.map((answer) => {
    const choices =
      opts.mode === 'typing'
        ? []
        : shuffle([answer, ...pickDistractors(answer, distractorPool, CHOICE_COUNT - 1, rng)], rng)
    return { mode: opts.mode, answer, choices }
  })
  // 글꼴은 선택지를 다 만든 뒤에 정한다. 그래야 같은 시드의 문제·선택지 순서가 글꼴 옵션과 상관없이 같다.
  const fonts = assignFonts(questions.length, opts.font ?? 'hand', rng)
  return questions.map((q, i) => ({ ...q, font: fonts[i] }))
}
