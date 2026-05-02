import { useState } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { Button, Card, toast } from '../../components'
import { sendAction } from '../../core/game/game-actions'

/**
 * 더미 게임 보드.
 *
 * 룰: 차례로 +1 클릭. 10점 먼저 도달하면 승리.
 * 인프라 검증용 placeholder. Step 7에서 진짜 게임으로 교체.
 *
 * Props:
 * - roomId
 * - state: { scores, current_player, turn, winner, player_order }
 * - players: 룸 참가자 목록 (닉네임 표시용)
 * - currentUserId: 본인 user.id
 */
const WINNING_SCORE = 10

export default function DummyGameBoard({ roomId, state, players, currentUserId }) {
  const [submitting, setSubmitting] = useState(false)

  const scores = state?.scores ?? {}
  const currentPlayer = state?.current_player
  const turn = state?.turn ?? 1
  const winner = state?.winner

  const isMyTurn = !winner && currentPlayer === currentUserId

  // user_id → 닉네임 매핑 (참가자에서 추출)
  const nicknameOf = (userId) => {
    const p = (players || []).find((p) => p.user_id === userId)
    return p?.profile?.nickname || '?'
  }

  // seat 순서대로 정렬 (player_order는 user_id 배열)
  const orderedUserIds = state?.player_order ?? []

  const handleIncrement = async () => {
    if (!isMyTurn) {
      toast.warning('본인 차례가 아닙니다')
      return
    }

    setSubmitting(true)
    const result = await sendAction({
      roomId,
      action: { type: 'increment' },
    })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    // 성공 시 Realtime이 자동 갱신
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-6">
      <Card padding="lg">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🧪</div>
          <h1 className="text-xl font-bold mb-1">더미 게임</h1>
          <p className="text-text-tertiary text-sm">
            10점 먼저 도달하면 승리 · {turn}턴
          </p>
        </div>

        {/* 점수판 */}
        <div className="space-y-3 mb-6">
          {orderedUserIds.map((uid, idx) => {
            const score = scores[uid] ?? 0
            const isCurrentTurn = !winner && uid === currentPlayer
            const isMe = uid === currentUserId
            const isWinner = winner === uid
            const pct = Math.min(100, (score / WINNING_SCORE) * 100)

            return (
              <motion.div
                key={uid}
                animate={{ scale: isCurrentTurn ? 1.02 : 1 }}
                className={clsx(
                  'rounded-lg p-3 border transition-colors',
                  isWinner
                    ? 'border-warning bg-warning/10'
                    : isCurrentTurn
                    ? 'border-accent bg-accent/5'
                    : 'border-border-subtle bg-bg-secondary'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {idx + 1}. {nicknameOf(uid)}
                      {isMe && (
                        <span className="text-text-tertiary ml-1">(나)</span>
                      )}
                    </span>
                    {isCurrentTurn && (
                      <span className="text-xs bg-accent text-white px-1.5 py-0.5 rounded">
                        차례
                      </span>
                    )}
                    {isWinner && (
                      <span className="text-xs bg-warning text-white px-1.5 py-0.5 rounded">
                        🏆 승리
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-mono">
                    <span className="font-bold">{score}</span>
                    <span className="text-text-tertiary"> / {WINNING_SCORE}</span>
                  </div>
                </div>
                {/* 진행 바 */}
                <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.3 }}
                    className={clsx(
                      'h-full rounded-full',
                      isWinner ? 'bg-warning' : 'bg-accent'
                    )}
                  />
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 액션 버튼 */}
        <div className="text-center">
          {winner ? (
            <div className="text-center py-4">
              <div className="text-2xl mb-2">🏆</div>
              <div className="font-bold text-lg mb-1">
                {nicknameOf(winner)} 승리!
              </div>
              <div className="text-sm text-text-tertiary">
                Step 6.5에서 결과 화면 추가 예정
              </div>
            </div>
          ) : (
            <Button
              size="lg"
              variant="primary"
              onClick={handleIncrement}
              disabled={!isMyTurn || submitting}
            >
              {isMyTurn ? '+1 (내 차례)' : `${nicknameOf(currentPlayer)} 차례`}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}
