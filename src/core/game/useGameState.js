import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

/**
 * game_states를 Realtime으로 구독.
 *
 * 동작:
 * 1. 마운트 시 game_states 1회 조회
 * 2. UPDATE 이벤트 구독 (room_id 필터)
 * 3. 이벤트 페이로드의 new.state / version을 즉시 반영
 *
 * 반환:
 * - state: game_states.state (게임마다 구조 다름) 또는 null
 * - version: 낙관적 락 버전
 * - loading: 첫 로드 중
 * - error: 로드 에러 (없으면 null)
 */
export function useGameState(roomId) {
  const [state, setState] = useState(null)
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchState = useCallback(async () => {
    if (!roomId) return

    const { data, error: dbError } = await supabase
      .from('game_states')
      .select('state, version')
      .eq('room_id', roomId)
      .maybeSingle()

    if (dbError) {
      setError(dbError.message || '게임 상태 조회 실패')
      return
    }
    if (!data) {
      // 게임이 아직 시작 안 됐을 수 있음. 에러 아님.
      setState(null)
      setVersion(0)
      return
    }

    setState(data.state)
    setVersion(data.version)
  }, [roomId])

  useEffect(() => {
    if (!roomId) return

    let mounted = true

    const init = async () => {
      setLoading(true)
      await fetchState()
      if (mounted) setLoading(false)
    }
    init()

    // Realtime: game_states UPDATE / INSERT 구독
    const channel = supabase
      .channel(`room:${roomId}:game`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_states',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          if (!mounted) return
          console.log('[useGameState] 이벤트:', payload.eventType)
          // INSERT / UPDATE 모두 new에 최신 데이터
          if (payload.new) {
            setState(payload.new.state)
            setVersion(payload.new.version)
            setError(null)
          }
        }
      )
      .subscribe()

    return () => {
      mounted = false
      supabase.removeChannel(channel)
    }
  }, [roomId, fetchState])

  return { state, version, loading, error, reload: fetchState }
}
