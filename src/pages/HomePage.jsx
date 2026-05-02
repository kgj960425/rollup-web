import { useLocation } from 'react-router-dom'
import { Badge, Card } from '../components'
import { useAuth } from '../core/auth/useAuth'
import { getAvailableGames, getPlannedGames } from '../games-registry'

/**
 * 임시 홈 페이지.
 * Step 4 (룸 시스템) 에서 LobbyPage로 교체 예정.
 *
 * 현재 Step 2에서는 / 외에 /lobby, /games, /history, /shop 등도
 * 모두 이 페이지로 라우팅 (placeholder). 헤더 동작 검증용.
 *
 * 서브 4.1: 게임 메타 데이터 검증용 섹션 추가.
 */
export default function HomePage() {
  const { user, profile } = useAuth()
  const location = useLocation()

  const nickname = profile?.nickname || user?.email?.split('@')[0] || '사용자'

  const pathInfo = {
    '/': { title: '홈', desc: 'Step 4 (룸 시스템)에서 로비 화면으로 교체됩니다.' },
    '/lobby': { title: '로비', desc: 'Step 4.2에서 구현됩니다.' },
    '/games': { title: '게임 도감', desc: 'Step 9에서 구현됩니다.' },
    '/history': { title: '히스토리', desc: 'Step 8에서 구현됩니다.' },
    '/shop': { title: '상점', desc: 'v2에서 도입 예정 (Coming Soon).' },
  }
  const info = pathInfo[location.pathname] || pathInfo['/']

  const available = getAvailableGames()
  const planned = getPlannedGames()

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">{info.title}</h1>
      <p className="text-text-secondary mb-8">{info.desc}</p>

      <Card padding="lg">
        <h2 className="text-lg font-semibold mb-4">현재 상태</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex gap-2">
            <dt className="text-text-secondary w-24 flex-shrink-0">이메일:</dt>
            <dd className="font-mono">{user?.email}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-text-secondary w-24 flex-shrink-0">닉네임:</dt>
            <dd>{nickname}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-text-secondary w-24 flex-shrink-0">코인:</dt>
            <dd>💰 {profile?.coins ?? 0}</dd>
          </div>
        </dl>
      </Card>

      {/* 서브 4.1 검증: 게임 메타 데이터 */}
      <Card padding="lg" className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">게임 레지스트리 (서브 4.1)</h2>
          <span className="text-xs text-text-tertiary">
            총 {available.length + planned.length}종
          </span>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-medium text-text-secondary mb-2">
            사용 가능 ({available.length})
          </h3>
          <ul className="space-y-1.5">
            {available.map((g) => (
              <li
                key={g.id}
                className="flex items-center gap-2 text-sm py-1"
              >
                <span className="text-lg">{g.icon}</span>
                <span className="font-medium">{g.name}</span>
                <span className="text-text-tertiary">
                  · {g.minPlayers === g.maxPlayers
                    ? `${g.minPlayers}명`
                    : `${g.minPlayers}-${g.maxPlayers}명`}
                </span>
                <span className="text-text-tertiary">· {g.estimatedMinutes}분</span>
                <Badge variant="success" size="sm">사용 가능</Badge>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-medium text-text-secondary mb-2">
            준비 중 ({planned.length})
          </h3>
          <ul className="space-y-1.5">
            {planned.map((g) => (
              <li
                key={g.id}
                className="flex items-center gap-2 text-sm py-1 opacity-70"
              >
                <span className="text-lg">{g.icon}</span>
                <span className="font-medium">{g.name}</span>
                <span className="text-text-tertiary">
                  · {g.minPlayers === g.maxPlayers
                    ? `${g.minPlayers}명`
                    : `${g.minPlayers}-${g.maxPlayers}명`}
                </span>
                <Badge size="sm">준비 중</Badge>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card padding="lg" className="mt-6">
        <h2 className="text-lg font-semibold mb-2">진행 상황</h2>
        <ul className="text-sm text-text-secondary space-y-1">
          <li>✓ Step 0: 인프라 셋업</li>
          <li>✓ Step 1: 인증 + 라우팅</li>
          <li>✓ Step 2: 공통 레이아웃</li>
          <li>✓ Step 3: 프로필 + 설정</li>
          <li className="text-text-primary font-medium">
            · Step 4: 룸 시스템 (현재)
            <ul className="ml-4 mt-1 space-y-0.5 text-text-secondary">
              <li className="text-text-primary">✓ 4.1: 게임 메타 데이터 (현재)</li>
              <li>· 4.2: 룸 액션 + 로비 페이지</li>
              <li>· 4.3: 룸 입장 + 대기실</li>
              <li>· 4.4: Realtime 동기화</li>
              <li>· 4.5: 호스트 이양 + 시작 버튼</li>
            </ul>
          </li>
          <li>· Step 5: 채팅</li>
          <li>· Step 6: 게임 인프라</li>
          <li>· Step 7: 첫 게임 (요트 다이스)</li>
          <li>· Step 8: 히스토리 + 코인</li>
          <li>· Step 9: 게임 도감 + 추가 게임</li>
          <li>· Step 10: 안정화 / 배포</li>
        </ul>
      </Card>
    </div>
  )
}
