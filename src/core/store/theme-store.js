import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 테마 / 폰트 크기 설정 스토어
 * localStorage에 자동 저장.
 *
 * 사용법:
 *   const { theme, setTheme } = useThemeStore()
 *   setTheme('dark')
 */
export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'system',     // 'light' | 'dark' | 'system'
      fontSize: 'medium',  // 'small' | 'medium' | 'large'

      setTheme: (theme) => {
        set({ theme })
        applyTheme(theme)
      },

      setFontSize: (size) => {
        set({ fontSize: size })
        applyFontSize(size)
      },
    }),
    { name: 'rollup-theme' }
  )
)

/**
 * data-theme attribute를 html에 적용.
 * 'system' 이면 OS 설정 따름.
 */
export function applyTheme(theme) {
  const actual =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme
  document.documentElement.dataset.theme = actual
}

export function applyFontSize(size) {
  document.documentElement.dataset.fontSize = size
}

/**
 * 앱 시작 시 한 번 호출.
 * - 저장된 설정 복원
 * - OS 테마 변경 자동 감지
 */
export function initTheme() {
  const { theme, fontSize } = useThemeStore.getState()
  applyTheme(theme)
  applyFontSize(fontSize)

  // OS 테마 변경 감지 (theme이 'system'일 때만 반영)
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = () => {
    if (useThemeStore.getState().theme === 'system') {
      applyTheme('system')
    }
  }
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}
