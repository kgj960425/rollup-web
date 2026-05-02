import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Avatar, Button, Card } from '../../components'
import { useGameState } from '../../core/game/useGameState'
import { getGameMeta } from '../../games-registry'

/**
 * 게임 종료 후 결과 화면.
 *
 * status='finished'일 때 RoomPage가 렌더.
 *
 * 표시:
 * - 게임 메타 (이름 / 아이콘)
 * - 순위 (점수 내림차순)
 * - 본인 / 1등 강조
 * - 코인 보상 (v1: 1등 50, 2등 10, 그 외 5 → placeholder, 실제 지급은 Step 8)
 * - "로비로 돌아가기" 버튼
 *
 * Props:
 * - room
 * - currentUserId
 */
const COIN_REWARDS = [50, 10, 5, 5, 5, 5, 5, 5]  // 1등~8등

export default function RoomFinishedView({ room, currentUserId }) {
  const navigate = useNavigate()
  const { state, loading } = useGameState(room.id)
  const meta = getGameMeta(room.game_type)

  // game_states.state.finalScores 사용 (백엔드가 종료 시 저장)
  // 없으면 state.scores에서 폴백
  const scores = state?.finalScores || state?.scores || {}

  // 닉네임 매핑
  const nicknameOf = (userId) => {
    const p = (room.players || []).find((p) => p.user_id === userId)
    return p?.profile?.nickname || '?'
  }
  const avatarOf = (userId) => {
    const p = (room.players || []).find((p) => p.user_id === userId)
    return p?.profile?.avatar_url
  }

  // 순위 계산: 점수 내림차순
  const ranking = Object.entries(scores)
    .map(([userId, score]) => ({ userId, score }))
    .sort((a, b) => b.score - a.score)

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="max-w-xl mx-auto px-6 py-8">
      <Card padding="lg">
        {/* 헤더 */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="text-5xl mb-2"
          >
            🏆
          </motion.div>
          <h1 className="text-2xl font-bold mb-1">게임 종료</h1>
          <p className="text-text-secondary text-sm">
            {meta?.icon} {meta?.name || room.game_type}
          </p>
        </div>

        {/* 순위 */}
        {loading ? (
          <div className="text-center py-8 text-text-tertiary">
            결과를 불러오는 중...
          </div>
        ) : ranking.length === 0 ? (
          <div className="text-center py-8 text-text-tertiary">
            점수 정보가 없습니다
          </div>
        ) : (
          <div className="space-y-2 mb-6">
            {ranking.map((entry, idx) => {
              const isMe = entry.userId === currentUserId
              const isFirst = idx === 0
              const medal = medals[idx]
              const coins = COIN_REWARDS[idx] ?? 5

              return (
                <motion.div
                  key={entry.userId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`rounded-lg p-3 border flex items-center gap-3 ${
                    isFirst
                      ? 'border-warning bg-warning/10'
                      : isMe
                      ? 'border-accent/40 bg-accent/5'
                      : 'border-border-subtle bg-bg-secondary'
                  }`}
                >
                  {/* 순위 */}
                  <div className="flex-shrink-0 w-10 text-center">
                    {medal ? (
                      <div className="text-2xl">{medal}</div>
                    ) : (
                      <div className="text-sm text-text-secondary font-medium">
                        {idx + 1}위
                      </div>
                    )}
                  </div>

                  {/* 아바타 + 닉네임 */}
                  <Avatar
                    name={nicknameOf(entry.userId)}
                    src={avatarOf(entry.userId)}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {nicknameOf(entry.userId)}
                      {isMe && (
                        <span className="text-text-tertiary text-xs ml-1">
                          (나)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 점수 + 코인 */}
                  <div className="text-right">
                    <div className="font-bold">{entry.score}점</div>
                    <div className="text-xs text-text-tertiary">
                      +{coins} 🪙
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* 코인 안내 (v1 placeholder) */}
        <div className="text-center text-xs text-text-tertiary mb-4">
          코인 지급은 Step 8에서 본격 구현됩니다
        </div>

        {/* 액션 */}
        <div className="text-center">
          <Button onClick={() => navigate('/')} size="lg">
            로비로 돌아가기
          </Button>
        </div>
      </Card>
    </div>
  )
}
