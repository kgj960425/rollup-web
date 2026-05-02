import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fetchActiveRooms } from './room-actions'

/**
 * 로비 룸 목록을 Realtime으로 구독.
 *
 * 동작:
 * 1. 마운트 시 fetchActiveRooms로 초기 로드
 * 2. rooms / room_players 테이블 INSERT/UPDATE/DELETE 이벤트 구독
 * 3. 이벤트 발생 시 디바운스 후 다시 fetch (간단/안전)
 *
 * 왜 다시 fetch하는가:
 * - room_players에 join된 profile 정보까지 다시 받아야 함
 * - INSERT/UPDATE 이벤트만 받으면 join이 안 들어옴
 * - 단순/안전 우선 (5명 환경이라 부하 신경 안 써도 됨)
 *
 * 반환:
 * - rooms: 룸 배열
 * - loading: 첫 로드 중
 * - reload: 수동 재조회
 */
export function useLobby() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)

  // 디바운스 타이머 ref
  const debounceRef = useRef(null)

  const reload = useCallback(async () => {
    const result = await fetchActiveRooms()
    if (result.ok) {
      setRooms(result.rooms)
    }
  }, [])

  // 디바운스: 짧은 시간에 여러 이벤트 와도 한 번만 fetch
  const scheduleReload = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      reload()
    }, 150)
  }, [reload])

  useEffect(() => {
    let mounted = true

    // 초기 로드
    fetchActiveRooms().then((result) => {
      if (!mounted) return
      if (result.ok) {
        setRooms(result.rooms)
      }
      setLoading(false)
    })

    // Realtime 구독
    const channel = supabase
      .channel('lobby')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rooms' },
        (payload) => {
          console.log('[useLobby] rooms 이벤트:', payload.eventType)
          scheduleReload()
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'room_players' },
        (payload) => {
          console.log('[useLobby] room_players 이벤트:', payload.eventType)
          scheduleReload()
        }
      )
      .subscribe()

    return () => {
      mounted = false
      if (debounceRef.current) clearTimeout(debounceRef.current)
      supabase.removeChannel(channel)
    }
  }, [scheduleReload])

  return { rooms, loading, reload }
}
