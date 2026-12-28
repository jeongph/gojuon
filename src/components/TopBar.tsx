import type { Script } from '../data/types'
import type { Route } from '../hooks/useHashRoute'
import { hrefFor } from '../hooks/useHashRoute'
import type { Theme } from '../hooks/useTheme'
import { MoonIcon, SunIcon } from './Icons'
import { ScriptSwitch } from './ScriptSwitch'

const NAV: { route: Route; label: string }[] = [
  { route: 'chart', label: '표' },
  { route: 'learn', label: '학습' },
  { route: 'quiz', label: '퀴즈' },
]

type Props = {
  route: Route
  script: Script
  theme: Theme
  onToggleTheme: () => void
  onScriptChange: (script: Script) => void
}

export function TopBar({ route, script, theme, onToggleTheme, onScriptChange }: Props) {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <a className="wordmark" href={hrefFor('chart', script)}>
          <span className="wordmark__ko">오십음</span>
          <span className="wordmark__ja">ごじゅうおん</span>
        </a>
        {/* 넓은 화면과 낮은 가로 화면에서만 보인다. 그 밖에는 App이 상단 막대 아래 줄에 따로 둔다. */}
        <ScriptSwitch className="topbar__script" script={script} onChange={onScriptChange} />
        <nav className="nav" aria-label="주요 화면">
          {NAV.map((item) => (
            <a
              key={item.route}
              className="nav__link"
              href={hrefFor(item.route, script)}
              aria-current={route === item.route ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="icon-button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  )
}
