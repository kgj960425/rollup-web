import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Button,
  Chip,
  EmptyState,
  Select,
  Spinner,
  toast,
} from '../components'
import { useAuth } from '../core/auth/useAuth'
import { createRoom } from '../core/room/room-actions'
import { useLobby } from '../core/room/useLobby'
import RoomCard from '../core/room/RoomCard'
import CreateRoomModal from '../core/room/CreateRoomModal'
import { getAvailableGames } from '../games-registry'

/**
 * 로비 페이지.
 *
 * 4.2: 룸 목록 + 만들기 + 새로고침으로 갱신
 * 4.4: useLobby로 Realtime 자동 갱신 (현재)
 */
export default function LobbyPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const { rooms, loading } = useLobby()

  // 필터 상태
  const [gameFilter, setGameFilter] = useState([]) // 빈 배열 = 전체
  const [statusFilter, setStatusFilter] = useState('all')

  // 모달
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)

  // 필터 적용
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (gameFilter.length > 0 && !gameFilter.includes(r.game_type)) {
        return false
      }
      if (statusFilter !== 'all' && r.status !== statusFilter) {
        return false
      }
      return true
    })
  }, [rooms, gameFilter, statusFilter])

  const toggleGameFilter = (gameId) => {
    setGameFilter((prev) =>
      prev.includes(gameId)
        ? prev.filter((g) => g !== gameId)
        : [...prev, gameId]
    )
  }

  const handleJoin = (roomId) => {
    navigate(`/room/${roomId}`)
  }

  const handleCreate = async ({ gameType, maxPlayers, options }) => {
    if (!user) return

    setCreating(true)
    const result = await createRoom({
      gameType,
      maxPlayers,
      options,
      hostId: user.id,
    })
    setCreating(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    setCreateOpen(false)
    toast.success('룸이 만들어졌습니다')
    navigate(`/room/${result.roomId}`)
  }

  const availableGames = getAvailableGames()

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">로비</h1>
        <Button onClick={() => setCreateOpen(true)} icon="+">
          새 룸 만들기
        </Button>
      </div>

      {/* 필터 */}
      <div className="flex items-center gap-3 flex-wrap mb-6">
        <span className="text-sm text-text-secondary">필터:</span>
        <Chip
          selected={gameFilter.length === 0}
          onClick={() => setGameFilter([])}
        >
          전체
        </Chip>
        {availableGames.map((g) => (
          <Chip
            key={g.id}
            selected={gameFilter.includes(g.id)}
            onClick={() => toggleGameFilter(g.id)}
          >
            {g.icon} {g.name}
          </Chip>
        ))}

        <div className="ml-auto">
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: '전체 상태' },
              { value: 'waiting', label: '대기 중만' },
              { value: 'playing', label: '진행 중만' },
            ]}
          />
        </div>
      </div>

      {/* 룸 목록 */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : filteredRooms.length === 0 ? (
        <EmptyState
          icon="🎲"
          title={
            rooms.length === 0
              ? '진행 중인 룸이 없습니다'
              : '조건에 맞는 룸이 없습니다'
          }
          description={
            rooms.length === 0
              ? '첫 룸을 만들어보세요'
              : '다른 필터를 선택해보세요'
          }
          action={
            rooms.length === 0 ? (
              <Button onClick={() => setCreateOpen(true)} icon="+">
                새 룸 만들기
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setGameFilter([])
                  setStatusFilter('all')
                }}
              >
                필터 초기화
              </Button>
            )
          }
        />
      ) : (
        <motion.div layout className="space-y-3">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onJoin={handleJoin}
              currentUserId={user?.id}
            />
          ))}
        </motion.div>
      )}

      <CreateRoomModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
        submitting={creating}
      />
    </div>
  )
}
