import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fetchRoom, joinRoom } from './room-actions'

/**
 * 단일 룸을 Realtime으로 구독.
 *
 * 동작:
 * 1. 마운트 시 fetchRoom으로 초기 로드
 * 2. 본인이 멤버 아니면 자동 입장 시도 (한 roomId+userId 조합당 1회만)
 * 3. rooms / room_players 변화 구독 (room_id 필터)
 * 4. 이벤트 발생 시 디바운스 후 재조회
 *
 * 반환:
 * - room: 룸 + 참가자
 * - loading: 첫 로드 / 자동 입장 중
 * - error: 에러 메시지 (없으면 null)
 * - reload: 수동 재조회
 */
export function useRoom(roomId, userId) {
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const debounceRef = useRef(null)

  // 같은 roomId+userId 조합으로 join 중복 시도 방지.
  // React StrictMode + 핫 리로드로 useEffect가 두 번 호출될 때 race 회피.
  const joinAttemptKeyRef = useRef(null)

  const reload = useCallback(async () => {
    if (!roomId) return
    const result = await fetchRoom(roomId)
    if (!result.ok) {
      setError(result.error)
      setRoom(null)
    } else {
      setError(null)
      setRoom(result.room)
    }
  }, [roomId])

  const scheduleReload = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      reload()
    }, 150)
  }, [reload])

  useEffect(() => {
    if (!roomId || !userId) return

    let mounted = true
    const attemptKey = `${roomId}:${userId}`

    const init = async () => {
      setLoading(true)
      setError(null)

      // 1. 조회
      const result = await fetchRoom(roomId)
      if (!mounted) return

      if (!result.ok) {
        setError(result.error)
        setLoading(false)
        return
      }

      let r = result.room

      // 2. 멤버 아니면 자동 입장 (단, 같은 키로는 한 번만)
      const isMember = (r.players || []).some((p) => p.user_id === userId)
      if (!isMember && joinAttemptKeyRef.current !== attemptKey) {
        joinAttemptKeyRef.current = attemptKey

        const joinResult = await joinRoom({ roomId, userId })
        if (!mounted) return

        if (!joinResult.ok) {
          setError(joinResult.error)
          setLoading(false)
          return
        }

        // 입장 후 재조회 (Realtime 이벤트 오기 전에 즉시 반영)
        const reloaded = await fetchRoom(roomId)
        if (!mounted) return
        if (reloaded.ok) {
          r = reloaded.room
        }
      }

      setRoom(r)
      setLoading(false)
    }

    init()

    // Realtime 구독
    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rooms',
          filter: `id=eq.${roomId}`,
        },
        (payload) => {
          console.log('[useRoom] rooms 이벤트:', payload.eventType)
          if (payload.eventType === 'DELETE') {
            if (mounted) {
              setError('룸이 삭제되었습니다')
              setRoom(null)
            }
          } else {
            scheduleReload()
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'room_players',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          console.log('[useRoom] room_players 이벤트:', payload.eventType)
          scheduleReload()
        }
      )
      .subscribe()

    return () => {
      mounted = false
      if (debounceRef.current) clearTimeout(debounceRef.current)
      supabase.removeChannel(channel)
    }
  }, [roomId, userId, scheduleReload])

  return { room, loading, error, reload }
}
