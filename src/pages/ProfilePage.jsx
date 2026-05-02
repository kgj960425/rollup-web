import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  Input,
  Modal,
  Tabs,
  toast,
} from '../components'
import { useAuth } from '../core/auth/useAuth'
import { signOut } from '../core/auth/auth-actions'
import { fetchUserStats, updateNickname, updatePassword } from '../lib/profile'

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const [tab, setTab] = useState('stats')

  if (!user) return null

  const nickname = profile?.nickname || user.email.split('@')[0]
  const createdAt = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('ko-KR')
    : '-'

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold mb-6">내 정보</h1>

      {/* 헤더 카드 */}
      <Card variant="elevated" padding="lg" className="mb-6">
        <div className="flex items-center gap-4">
          <Avatar name={nickname} size="xl" ring />
          <div className="flex-1 min-w-0">
            <div className="text-2xl font-bold">{nickname}</div>
            <div className="text-text-secondary text-sm truncate">
              {user.email}
            </div>
            <div className="text-text-tertiary text-xs mt-1">
              가입: {createdAt} · 보유 코인: 💰 {profile?.coins ?? 0}
            </div>
          </div>
        </div>
      </Card>

      {/* 탭 */}
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'stats', label: '통계', content: <StatsTab userId={user.id} /> },
          { value: 'edit', label: '프로필 수정', content: (
            <EditTab
              userId={user.id}
              currentNickname={nickname}
              onSaved={refreshProfile}
            />
          ) },
          { value: 'account', label: '계정', content: (
            <AccountTab email={user.email} />
          ) },
        ]}
      />
    </div>
  )
}

/* ================ 통계 탭 ================ */

function StatsTab({ userId }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    fetchUserStats(userId).then((s) => {
      if (mounted) {
        setStats(s)
        setLoading(false)
      }
    })
    return () => { mounted = false }
  }, [userId])

  if (loading) {
    return <div className="py-8 text-center text-text-tertiary">불러오는 중...</div>
  }

  const hasGames = stats.totalGames > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* 큰 숫자 4개 */}
      <Card padding="lg" className="mb-4">
        <h2 className="text-sm font-medium text-text-secondary mb-4">
          전체 통계
        </h2>
        <div className="grid grid-cols-4 gap-4 text-center">
          <Stat label="판" value={stats.totalGames} />
          <Stat label="승" value={stats.wins} />
          <Stat
            label="승률"
            value={hasGames ? `${stats.winRate}%` : '-'}
          />
          <Stat label="누적 점수" value={stats.totalScore.toLocaleString()} />
        </div>
      </Card>

      {/* 게임별 전적 */}
      <Card padding="lg">
        <h2 className="text-sm font-medium text-text-secondary mb-4">
          게임별 전적
        </h2>
        {stats.byGame.length === 0 ? (
          <EmptyState
            icon="🎲"
            size="sm"
            title="아직 전적이 없습니다"
            description="첫 게임을 플레이해보세요"
          />
        ) : (
          <ul className="space-y-2">
            {stats.byGame.map((g) => {
              const winRate =
                g.games > 0 ? Math.round((g.wins / g.games) * 100) : 0
              return (
                <li
                  key={g.gameType}
                  className="flex items-center justify-between text-sm py-2 border-b border-border-subtle last:border-0"
                >
                  <span className="font-medium">{g.gameType}</span>
                  <span className="text-text-secondary">
                    {g.games}판 · {g.wins}승 ({winRate}%)
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </motion.div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-3xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-text-tertiary mt-1">{label}</div>
    </div>
  )
}

/* ================ 프로필 수정 탭 ================ */

function EditTab({ userId, currentNickname, onSaved }) {
  const [nickname, setNickname] = useState(currentNickname)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const changed = nickname.trim() !== currentNickname

  const handleSave = async () => {
    setError('')
    setSaving(true)
    const result = await updateNickname({ userId, nickname })
    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }
    toast.success('닉네임이 변경되었습니다')
    onSaved?.()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card padding="lg">
        <h2 className="text-sm font-medium text-text-secondary mb-4">
          프로필 수정
        </h2>

        <div className="space-y-4 max-w-md">
          <Input
            label="닉네임"
            value={nickname}
            onChange={(v) => {
              setNickname(v)
              setError('')
            }}
            error={error}
            helperText="2~20자, 다른 사용자에게 표시됩니다"
          />

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              loading={saving}
              disabled={!changed || saving}
            >
              저장
            </Button>
            {changed && (
              <Button
                variant="ghost"
                onClick={() => {
                  setNickname(currentNickname)
                  setError('')
                }}
              >
                취소
              </Button>
            )}
          </div>

          <p className="text-text-tertiary text-xs">
            아바타 이미지 변경은 v2에서 추가될 예정입니다.
          </p>
        </div>
      </Card>
    </motion.div>
  )
}

/* ================ 계정 탭 ================ */

function AccountTab({ email }) {
  const [pwModalOpen, setPwModalOpen] = useState(false)
  const [delModalOpen, setDelModalOpen] = useState(false)

  const handleLogout = async () => {
    const result = await signOut()
    if (!result.ok) toast.error(result.error)
    else toast.success('로그아웃되었습니다')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card padding="lg" className="mb-4">
        <h2 className="text-sm font-medium text-text-secondary mb-4">계정</h2>

        <div className="space-y-4">
          <div>
            <div className="text-sm font-medium mb-1">이메일</div>
            <div className="font-mono text-sm">{email}</div>
            <div className="text-text-tertiary text-xs mt-1">
              이메일은 변경할 수 없습니다
            </div>
          </div>

          <Divider />

          <div>
            <div className="text-sm font-medium mb-2">비밀번호</div>
            <Button variant="secondary" onClick={() => setPwModalOpen(true)}>
              비밀번호 변경
            </Button>
          </div>
        </div>
      </Card>

      <Card padding="lg">
        <h2 className="text-sm font-medium text-danger mb-4">위험 영역</h2>
        <div className="flex gap-2 flex-wrap">
          <Button variant="secondary" onClick={handleLogout}>
            로그아웃
          </Button>
          <Button variant="danger" onClick={() => setDelModalOpen(true)}>
            계정 삭제
          </Button>
        </div>
      </Card>

      <ChangePasswordModal
        open={pwModalOpen}
        onClose={() => setPwModalOpen(false)}
        email={email}
      />

      <DeleteAccountModal
        open={delModalOpen}
        onClose={() => setDelModalOpen(false)}
      />
    </motion.div>
  )
}

/* ================ 비밀번호 변경 모달 ================ */

function ChangePasswordModal({ open, onClose, email }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const reset = () => {
    setCurrent('')
    setNext('')
    setConfirm('')
    setErrors({})
  }

  const handleClose = () => {
    if (submitting) return
    reset()
    onClose()
  }

  const handleSubmit = async () => {
    const newErrors = {}
    if (!current) newErrors.current = '현재 비밀번호를 입력하세요'
    if (!next || next.length < 6) newErrors.next = '6자 이상 입력하세요'
    if (next !== confirm) newErrors.confirm = '새 비밀번호가 일치하지 않습니다'
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    const result = await updatePassword({
      email,
      currentPassword: current,
      newPassword: next,
    })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success('비밀번호가 변경되었습니다')
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="비밀번호 변경"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={submitting}>
            취소
          </Button>
          <Button onClick={handleSubmit} loading={submitting}>
            변경하기
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="현재 비밀번호"
          type="password"
          value={current}
          onChange={setCurrent}
          error={errors.current}
          autoComplete="current-password"
          autoFocus
        />
        <Input
          label="새 비밀번호"
          type="password"
          value={next}
          onChange={setNext}
          error={errors.next}
          helperText="6자 이상"
          autoComplete="new-password"
        />
        <Input
          label="새 비밀번호 확인"
          type="password"
          value={confirm}
          onChange={setConfirm}
          error={errors.confirm}
          autoComplete="new-password"
        />
      </div>
    </Modal>
  )
}

/* ================ 계정 삭제 모달 ================ */

function DeleteAccountModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="계정 삭제"
      size="sm"
      footer={
        <Button onClick={onClose}>확인</Button>
      }
    >
      <div className="space-y-3 text-sm">
        <Badge variant="warning">v2 예정</Badge>
        <p className="text-text-primary">
          계정 삭제 기능은 현재 준비 중입니다.
        </p>
        <p className="text-text-secondary">
          삭제가 필요한 경우 관리자에게 문의해주세요.
        </p>
      </div>
    </Modal>
  )
}
