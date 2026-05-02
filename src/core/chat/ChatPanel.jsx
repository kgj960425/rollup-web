import { Card, toast } from '../../components'
import { useSettingsStore } from '../store/settings-store'
import { sendSoundMessage, sendTextMessage } from './chat-actions'
import { useChat } from './useChat'
import { useSoundPlayer } from './useSoundPlayer'
import MessageInput from './MessageInput'
import MessageList from './MessageList'

/**
 * 채팅 패널.
 *
 * - 텍스트 / 이모지 / 사운드 / 시스템 메시지 표시
 * - 새 사운드 메시지 도착 시 자동 재생 (Settings에 따라)
 *
 * Props:
 * - roomId
 * - currentUserId
 */
export default function ChatPanel({ roomId, currentUserId }) {
  const { play } = useSoundPlayer()
  const chatSoundAutoplay = useSettingsStore((s) => s.chatSoundAutoplay)

  // Realtime으로 새 메시지 도착 시 호출됨
  const handleNewMessage = (msg) => {
    // 사운드 메시지 자동 재생
    if (msg.type === 'sound') {
      // 본인이 보낸 건 SoundPicker에서 이미 미리듣기 → 중복 재생 방지
      if (msg.user_id === currentUserId) return
      if (!chatSoundAutoplay) return

      const soundId = msg.metadata?.soundId
      if (soundId) play(soundId)
    }
  }

  const { messages, loading, error } = useChat(roomId, {
    onNewMessage: handleNewMessage,
  })

  const handleSendText = async (content) => {
    if (!roomId || !currentUserId) return

    const result = await sendTextMessage({
      roomId,
      userId: currentUserId,
      content,
    })

    if (!result.ok) {
      toast.error(result.error)
    }
  }

  const handleSendSound = async (soundId) => {
    if (!roomId || !currentUserId) return

    // 본인 화면에서 즉시 미리듣기
    play(soundId)

    // 채팅 메시지로 전송
    const result = await sendSoundMessage({
      roomId,
      userId: currentUserId,
      soundId,
    })

    if (!result.ok) {
      toast.error(result.error)
    }
  }

  return (
    <Card padding="none" className="flex flex-col min-h-0 h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-border-subtle flex-shrink-0">
        <h2 className="font-semibold text-sm">채팅</h2>
      </div>

      {error ? (
        <div className="flex-1 flex items-center justify-center px-4 text-center min-h-0">
          <div className="text-text-tertiary text-sm">
            메시지를 불러올 수 없습니다
            <br />
            <span className="text-xs">{error}</span>
          </div>
        </div>
      ) : (
        <MessageList
          messages={messages}
          loading={loading}
          currentUserId={currentUserId}
        />
      )}

      <MessageInput
        onSendText={handleSendText}
        onSendSound={handleSendSound}
        disabled={loading || !!error}
      />
    </Card>
  )
}
