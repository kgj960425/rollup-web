import { useCallback, useState } from 'react'

/**
 * 최근 사용한 이모지를 LocalStorage에 저장.
 *
 * - 최대 16개
 * - 새로 사용한 이모지는 맨 앞으로 (이미 있으면 위치 이동)
 * - 빈 배열일 때는 호출자가 POPULAR_EMOJIS로 폴백 표시
 */

const STORAGE_KEY = 'rollup-recent-emojis'
const MAX_RECENT = 16

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((e) => typeof e === 'string').slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

function saveToStorage(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // localStorage 실패 무시 (시크릿 모드 등)
  }
}

export function useRecentEmojis() {
  const [recent, setRecent] = useState(() => loadFromStorage())

  /**
   * 이모지 사용 기록.
   * 이미 있으면 맨 앞으로 이동. 없으면 추가. 최대 16개.
   */
  const record = useCallback((emoji) => {
    if (!emoji) return
    setRecent((prev) => {
      const filtered = prev.filter((e) => e !== emoji)
      const next = [emoji, ...filtered].slice(0, MAX_RECENT)
      saveToStorage(next)
      return next
    })
  }, [])

  return { recent, record }
}
