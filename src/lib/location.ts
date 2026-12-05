import type { Script } from '../data/types'

export type Route = 'chart' | 'learn' | 'quiz'

/** 해시 주소가 담는 앱 위치: 어느 화면을 어느 문자로 보는지 */
export type AppLocation = { route: Route; script: Script }

const ROUTES: Route[] = ['chart', 'learn', 'quiz']
const DEFAULT_ROUTE: Route = 'chart'

/**
 * '#/quiz?script=katakana' 같은 해시를 읽는다.
 * 문자는 정확히 katakana일 때만 가타카나이고, 없거나 모르는 값이면 히라가나다(예전 주소 호환).
 */
export function parseHash(hash: string): AppLocation {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  const name = path.split('/')[0]
  const route = (ROUTES as string[]).includes(name) ? (name as Route) : DEFAULT_ROUTE
  const script: Script = new URLSearchParams(query).get('script') === 'katakana' ? 'katakana' : 'hiragana'
  return { route, script }
}

/** 히라가나는 예전과 같은 '#/chart'를, 가타카나는 '#/chart?script=katakana'를 만든다. */
export function formatHash({ route, script }: AppLocation): string {
  return script === 'katakana' ? `#/${route}?script=katakana` : `#/${route}`
}
