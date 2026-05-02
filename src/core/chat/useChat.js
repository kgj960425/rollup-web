import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fetchRecentMessages } from './chat-actions'

/**
 * 룸의 채팅 메시지를 Realtime으로 구독.
 *
 * 동작:
 * 1. 마운트 시 fetchRecentMessages로 최근 메시지 로드 (이건 onNewMessage 호출 안 함)
 * 2. chat_messages INSERT 이벤트 구독 (room_id 필터)
 * 3. 새 메시지 수신 시 목록에 추가 + onNewMessage 콜백 호출 (사운드 자동 재생 등)
 *
 * 옵션:
 * - onNewMessage(msg): INSERT 이벤트로 들어온 새 메시지에 대해서만 호출
 *   초기 로드 메시지에는 호출 안 함.
 *   콜백은 ref로 보관하여 dep 변화로 채널이 재구독 되지 않도록.
 *
 * 반환:
 * - messages, loading, error
 */
export function useChat(roomId, { onNewMessage } = {}) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const messageIdsRef = useRef(new Set())

  // onNewMessage를 ref로 저장 (콜백 변경 시 재구독 방지)
  const onNewMessageRef = useRef(onNewMessage)
  useEffect(() => {
    onNewMessageRef.current = onNewMessage
  }, [onNewMessage])

  // 새 메시지 추가 (중복 방지 + profile 조회)
  // isFromRealtime: true면 onNewMessage 콜백 호출
  const addMessage = useCallback(async (msg, { isFromRealtime } = {}) => {
    if (messageIdsRef.current.has(msg.id)) return
    messageIdsRef.current.add(msg.id)

    let profile = null
    if (msg.user_id) {
      const { data } = await supabase
        .from('profiles')
        .select('id, nickname, avatar_url')
        .eq('id', msg.user_id)
        .maybeSingle()
      profile = data
    }

    const enriched = { ...msg, profile }
    setMessages((prev) => [...prev, enriched])

    if (isFromRealtime) {
      onNewMessageRef.current?.(enriched)
    }
  }, [])

  useEffect(() => {
    if (!roomId) return

    let mounted = true
    messageIdsRef.current = new Set()

    const init = async () => {
      setLoading(true)
      setError(null)

      const result = await fetchRecentMessages(roomId, 100)
      if (!mounted) return

      if (!result.ok) {
        setError(result.error)
        setLoading(false)
        return
      }

      for (const m of result.messages) {
        messageIdsRef.current.add(m.id)
      }
      setMessages(result.messages)
      setLoading(false)
    }

    init()

    // Realtime 구독
    const channel = supabase
      .channel(`room:${roomId}:chat`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          if (!mounted) return
          console.log('[useChat] 새 메시지:', payload.new.type)
          addMessage(payload.new, { isFromRealtime: true })
        }
      )
      .subscribe()

    return () => {
      mounted = false
      supabase.removeChannel(channel)
    }
  }, [roomId, addMessage])

  return { messages, loading, error }
}
