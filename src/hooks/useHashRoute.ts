import { useCallback, useEffect, useState } from 'react'
import type { Script } from '../data/types'
import { formatHash, parseHash, type AppLocation, type Route } from '../lib/location'

export type { AppLocation, Route }

/**
 * GitHub Pages는 SPA 리라이트를 지원하지 않으므로 해시 라우팅을 쓴다.
 * 화면과 함께 문자(히라가나/가타카나)도 해시에 담아, 브라우저 저장 없이 새로고침해도 유지한다.
 */
export function useHashRoute(): [AppLocation, (next: AppLocation) => void] {
  const [location, setLocation] = useState<AppLocation>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => setLocation(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((next: AppLocation) => {
    window.location.hash = formatHash(next)
  }, [])

  return [location, navigate]
}

export function hrefFor(route: Route, script: Script): string {
  return formatHash({ route, script })
}
