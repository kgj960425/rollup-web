import { useRef, useState } from 'react'
import clsx from 'clsx'
import { AnimatePresence } from 'framer-motion'
import { IconButton, Tooltip } from '../../components'
import EmojiPicker from './EmojiPicker'
import SoundPicker from './SoundPicker'

/**
 * 채팅 입력란.
 *
 * 디자인 (한 줄):
 *   [입력란________________________] [😀] [#] [전송]
 *
 * - 😀 클릭 → 이모지 피커 (단일 클릭=입력 / 더블 클릭=즉시 전송)
 * - # 클릭 → 사운드 피커 (클릭=즉시 전송 + 미리듣기)
 * - 두 피커 중 하나만 한 번에 열림 (서로 닫힘)
 *
 * Props:
 * - onSendText: (content: string) => void | Promise<void>
 * - onSendSound: (soundId: string) => void | Promise<void>
 * - disabled
 * - placeholder
 */
const MAX_LENGTH = 500

export default function MessageInput({
  onSendText,
  onSendSound,
  disabled = false,
  placeholder = '메시지를 입력하세요',
}) {
  const [value, setValue] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [soundOpen, setSoundOpen] = useState(false)

  const textareaRef = useRef(null)
  const emojiButtonRef = useRef(null)
  const soundButtonRef = useRef(null)

  const canSend = value.trim().length > 0 && !disabled

  const handleSend = () => {
    const content = value.trim()
    if (!content || disabled) return

    setValue('')
    onSendText?.(content)

    textareaRef.current?.focus()
    queueMicrotask(() => {
      textareaRef.current?.focus()
    })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChange = (e) => {
    const next = e.target.value
    if (next.length > MAX_LENGTH) {
      setValue(next.slice(0, MAX_LENGTH))
    } else {
      setValue(next)
    }
  }

  /** [단일 클릭] 이모지 → 입력란 커서 위치에 삽입 */
  const handleEmojiPick = (emoji) => {
    const ta = textareaRef.current
    if (!ta) {
      setValue((prev) => (prev + emoji).slice(0, MAX_LENGTH))
      return
    }

    const start = ta.selectionStart ?? value.length
    const end = ta.selectionEnd ?? value.length

    const next = (value.slice(0, start) + emoji + value.slice(end)).slice(
      0,
      MAX_LENGTH
    )
    setValue(next)

    const newCursor = start + emoji.length
    queueMicrotask(() => {
      ta.focus()
      ta.setSelectionRange(newCursor, newCursor)
    })
  }

  /** [더블 클릭] 이모지 → 즉시 별도 메시지로 전송 */
  const handleEmojiPickAndSend = (emoji) => {
    if (disabled) return
    onSendText?.(emoji)
    setEmojiOpen(false)
  }

  /** [클릭] 사운드 → 즉시 미리듣기 + 메시지 전송 */
  const handleSoundPick = (soundId) => {
    if (disabled) return
    onSendSound?.(soundId)
    // 피커는 닫지 않음 (연속 사용 가능). 닫고 싶으면 외부 클릭으로
  }

  const toggleEmojiPicker = () => {
    setEmojiOpen((p) => !p)
    setSoundOpen(false)
  }

  const toggleSoundPicker = () => {
    setSoundOpen((p) => !p)
    setEmojiOpen(false)
  }

  return (
    <div className="border-t border-border-subtle bg-bg-primary p-2 flex-shrink-0 relative">
      <div className="flex items-end gap-1">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={clsx(
            'flex-1 resize-none rounded-lg border border-border-default bg-bg-secondary',
            'px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary',
            'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'max-h-32 overflow-y-auto'
          )}
          style={{ minHeight: '36px' }}
        />

        {/* 이모지 버튼 */}
        <div ref={emojiButtonRef}>
          <Tooltip content="이모지 (더블 클릭으로 즉시 전송)">
            <IconButton
              variant={emojiOpen ? 'primary' : 'ghost'}
              onClick={toggleEmojiPicker}
              disabled={disabled}
              label="이모지 선택"
              icon="😀"
            />
          </Tooltip>
        </div>

        {/* 사운드 버튼 */}
        <div ref={soundButtonRef}>
          <Tooltip content="사운드 효과음 (클릭 시 즉시 전송)">
            <IconButton
              variant={soundOpen ? 'primary' : 'ghost'}
              onClick={toggleSoundPicker}
              disabled={disabled}
              label="사운드 효과음"
              icon="#"
            />
          </Tooltip>
        </div>

        {/* 전송 */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={clsx(
            'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
            canSend
              ? 'bg-accent text-white hover:bg-accent-hover'
              : 'bg-bg-tertiary text-text-tertiary cursor-not-allowed'
          )}
        >
          전송
        </button>
      </div>

      {value.length >= MAX_LENGTH * 0.8 && (
        <div className="text-[10px] text-text-tertiary mt-1 text-right pr-1">
          {value.length} / {MAX_LENGTH}
        </div>
      )}

      {/* 이모지 피커 */}
      <AnimatePresence>
        {emojiOpen && (
          <EmojiPicker
            onPick={handleEmojiPick}
            onPickAndSend={handleEmojiPickAndSend}
            onClose={() => setEmojiOpen(false)}
            anchorRef={emojiButtonRef}
          />
        )}
      </AnimatePresence>

      {/* 사운드 피커 */}
      <AnimatePresence>
        {soundOpen && (
          <SoundPicker
            onPickAndPlay={handleSoundPick}
            onClose={() => setSoundOpen(false)}
            anchorRef={soundButtonRef}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
