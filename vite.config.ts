import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Cloudflare Web Analytics 사이트 토큰. 페이지 소스에 그대로 공개되는 값이라 비밀이 아니다.
const CLOUDFLARE_ANALYTICS_TOKEN = 'd52c9b57d1f442e89bdfa2f2151aac5f'

/**
 * 방문 통계·로딩 성능 수집용 Cloudflare Web Analytics 비콘을 넣는다.
 * 쿠키·브라우저 저장소를 쓰지 않고 주소의 # 뒷부분은 보내지 않는다.
 * 개발 서버 방문이 통계에 섞이지 않도록 빌드 결과물에만 넣는다.
 * spa: false로 앱 안 화면·문자 전환은 페이지뷰로 세지 않는다. 기본값이면 Navigation API가 있는
 * 브라우저에서 해시 전환마다 페이지뷰가 하나씩 더 잡히고, 없는 구형 브라우저는 못 잡아 수치가
 * 브라우저 버전마다 달라진다. 게다가 # 뒷부분은 설정과 상관없이 지워져 어느 화면인지 남지 않는다.
 * 수집 범위가 바뀌면 README '방문 통계' 문단과 App.tsx 푸터 문구도 함께 고친다.
 */
function cloudflareWebAnalytics(token: string): Plugin {
  return {
    name: 'gojuon:cloudflare-web-analytics',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: {
            type: 'module',
            src: 'https://static.cloudflareinsights.com/beacon.min.js',
            'data-cf-beacon': JSON.stringify({ token, spa: false }),
          },
          injectTo: 'body',
        },
      ]
    },
  }
}

// GitHub Pages는 https://jeongph.github.io/gojuon/ 경로로 서빙되므로 base를 레포명으로 둔다.
export default defineConfig({
  plugins: [react(), cloudflareWebAnalytics(CLOUDFLARE_ANALYTICS_TOKEN)],
  base: '/gojuon/',
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
