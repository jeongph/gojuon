import { useState } from 'react'
import { ScriptSwitch } from './components/ScriptSwitch'
import { TopBar } from './components/TopBar'
import { ChartPage } from './features/chart/ChartPage'
import { LearnPage } from './features/learn/LearnPage'
import { QuizPage } from './features/quiz/QuizPage'
import { useHashRoute } from './hooks/useHashRoute'
import { useScrollTopOnChange } from './hooks/useScrollOnChange'
import { useTheme } from './hooks/useTheme'
import { emptyStats, type KanaStats } from './lib/session'

export default function App() {
  const [{ route, script }, navigate] = useHashRoute()
  const [theme, toggleTheme] = useTheme()
  // 퀴즈 결과는 세션 동안만 기억한다. 새로고침하면 사라진다.
  const [stats, setStats] = useState<KanaStats>(emptyStats)
  // 표·학습·퀴즈를 오가면 새 화면은 맨 위에서 시작한다. 문자 전환은 같은 화면이라 위치를 그대로 둔다.
  useScrollTopOnChange(route)

  return (
    <>
      <TopBar
        route={route}
        script={script}
        theme={theme}
        onToggleTheme={toggleTheme}
        onScriptChange={(next) => navigate({ route, script: next })}
      />
      {/* 상단 막대 안에 전환이 없는 화면용. sticky 상단 막대 밖에 두어 스크롤하면 함께 올라간다. */}
      <ScriptSwitch className="script-bar" script={script} onChange={(next) => navigate({ route, script: next })} />
      <main className="app-main">
        {route === 'chart' && <ChartPage script={script} />}
        {route === 'learn' && <LearnPage script={script} />}
        {route === 'quiz' && <QuizPage script={script} stats={stats} onStatsChange={setStats} />}
      </main>
      <footer className="app-footer">
        <p>
          획순 도안은 Ulrich Apel의{' '}
          <a href="https://kanjivg.tagaini.net" target="_blank" rel="noreferrer">
            KanjiVG
          </a>{' '}
          데이터를 변환해 만들었으며{' '}
          <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">
            CC BY-SA 3.0
          </a>
          을 따릅니다.
        </p>
        <p>방문 통계는 쿠키 없이 Cloudflare Web Analytics로 수집합니다.</p>
      </footer>
    </>
  )
}
