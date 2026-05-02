import { useCallback, useEffect, useRef } from 'react'
import { useSettingsStore } from '../store/settings-store'
import { getSound } from './sound-data'

/**
 * 사운드 재생 훅.
 *
 * - HTMLAudioElement를 사운드 ID별로 재사용 (풀)
 * - settings의 soundVolume 적용 (0~100 → 0.0~1.0)
 * - 동일 사운드 빠르게 여러 번 재생 시: currentTime을 0으로 리셋해서 처음부터
 * - 파일이 없거나 로드 실패 시 무음 (에러 무시)
 *
 * 사용:
 *   const { play } = useSoundPlayer()
 *   play('applause')
 */
export function useSoundPlayer() {
  // 사운드 ID -> Audio 객체
  const audioPoolRef = useRef(new Map())

  const soundVolume = useSettingsStore((s) => s.soundVolume)

  // 음량 변경 시 모든 풀의 Audio에 반영
  useEffect(() => {
    const volume = Math.max(0, Math.min(1, soundVolume / 100))
    audioPoolRef.current.forEach((audio) => {
      audio.volume = volume
    })
  }, [soundVolume])

  // 언마운트 시 정리
  useEffect(() => {
    const pool = audioPoolRef.current
    return () => {
      pool.forEach((audio) => {
        try {
          audio.pause()
          audio.src = ''
        } catch {
          // 무시
        }
      })
      pool.clear()
    }
  }, [])

  /**
   * 사운드 재생.
   *
   * @param {string} soundId
   * @returns {Promise<void>} 재생 시도 (성공 여부와 무관하게 throw 안 함)
   */
  const play = useCallback(
    async (soundId) => {
      const meta = getSound(soundId)
      if (!meta) {
        console.warn('[useSoundPlayer] 알 수 없는 사운드:', soundId)
        return
      }

      const pool = audioPoolRef.current
      let audio = pool.get(soundId)
      if (!audio) {
        audio = new Audio(meta.file)
        audio.preload = 'auto'
        pool.set(soundId, audio)
      }

      const volume = Math.max(0, Math.min(1, soundVolume / 100))
      audio.volume = volume

      try {
        // 이미 재생 중이면 처음부터 다시
        audio.currentTime = 0
        await audio.play()
      } catch (err) {
        // 자동 재생 차단 / 파일 없음 / 디코드 실패 등
        // 사용자에게 노이즈 안 주고 조용히 실패
        console.warn(`[useSoundPlayer] '${soundId}' 재생 실패:`, err.message)
      }
    },
    [soundVolume]
  )

  return { play }
}
