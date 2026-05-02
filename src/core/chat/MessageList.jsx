import { useEffect, useRef } from 'react'
import { Spinner } from '../../components'
import SoundMessage from './SoundMessage'
import SystemMessage from './SystemMessage'
import TextMessage from './TextMessage'

/**
 * 메시지 목록 + 자동 스크롤.
 *
 * type별 분기:
 * - text → TextMessage (말풍선)
 * - sound → SoundMessage (사운드 카드)
 * - system → SystemMessage (가운데 가로선 + 텍스트)
 *
 * Props:
 * - messages
 * - loading
 * - currentUserId
 */
export default function MessageList({ messages, loading, currentUserId }) {
  const containerRef = useRef(null)
  const bottomRef = useRef(null)
  const isAtBottomRef = useRef(true)

  const handleScroll = () => {
    const el = containerRef.current
    if (!el) return
    const { scrollTop, scrollHeight, clientHeight } = el
    isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 60
  }

  useEffect(() => {
    if (isAtBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="md" />
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-center px-4">
        <div className="text-text-tertiary text-sm">
          아직 메시지가 없습니다
          <br />
          <span className="text-xs">첫 인사를 건네보세요</span>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-3 py-3 space-y-1"
    >
      {messages.map((msg, i) => {
        // 시스템 메시지는 그룹핑 / isMe 무관
        if (msg.type === 'system') {
          return <SystemMessage key={msg.id} message={msg} />
        }

        const isMe = msg.user_id === currentUserId
        const prev = messages[i - 1]
        const next = messages[i + 1]

        // 그룹핑: 같은 사용자의 1분 이내 같은 타입 메시지
        // (단, 사이에 시스템 메시지 있으면 그룹 끊음)
        const sameGroupAsPrev =
          prev &&
          prev.type !== 'system' &&
          prev.user_id === msg.user_id &&
          prev.type === msg.type
        const sameGroupAsNext =
          next &&
          next.type !== 'system' &&
          next.user_id === msg.user_id &&
          next.type === msg.type

        const showName =
          !isMe && (!sameGroupAsPrev || timeDiffMs(prev, msg) > 60_000)
        const showTime =
          !sameGroupAsNext || timeDiffMs(msg, next) > 60_000

        if (msg.type === 'text') {
          return (
            <TextMessage
              key={msg.id}
              message={msg}
              isMe={isMe}
              showName={showName}
              showTime={showTime}
            />
          )
        }

        if (msg.type === 'sound') {
          return (
            <SoundMessage
              key={msg.id}
              message={msg}
              isMe={isMe}
              showName={showName}
              showTime={showTime}
            />
          )
        }

        // 알 수 없는 타입 → 텍스트로 폴백
        return (
          <TextMessage
            key={msg.id}
            message={{ ...msg, content: msg.content || `[${msg.type}]` }}
            isMe={isMe}
            showName={showName}
            showTime={showTime}
          />
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}

function timeDiffMs(a, b) {
  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
}
