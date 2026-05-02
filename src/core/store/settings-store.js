import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 환경 설정 (LocalStorage 영속).
 *
 * 카테고리:
 * - 알림
 * - 사운드 (5.4에서 추가)
 * - 게임 / 인터랙션
 *
 * 테마/폰트는 별도 theme-store.js 사용.
 */

const DEFAULTS = {
  // 알림
  notifyTurn: true,
  notifyChat: false,
  notifyJoin: false,
  notifySound: true,

  // 사운드
  soundVolume: 70,           // 0~100
  soundEffects: true,        // 게임 효과음 (카드/주사위 등)
  chatSoundAutoplay: true,   // 다른 사람의 채팅 사운드 자동 재생

  // 게임 / 인터랙션
  shakeEffects: true,
  reduceMotion: false,
}

export const useSettingsStore = create(
  persist(
    (set) => ({
      ...DEFAULTS,

      /**
       * 단일 설정 항목 변경.
       *   setOption('soundVolume', 50)
       *   setOption('chatSoundAutoplay', false)
       */
      setOption: (key, value) =>
        set((state) => ({ ...state, [key]: value })),

      /**
       * 전체 기본값 리셋.
       */
      resetSettings: () => set(DEFAULTS),
    }),
    {
      name: 'rollup-settings',
      // 추후 컬럼 추가 시 마이그레이션 처리하기 쉽도록 version 명시
      version: 2, // v2: 사운드 관련 추가 (Step 5.4)
    }
  )
)
