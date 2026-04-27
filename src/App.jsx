import { useState } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore } from './core/store/theme-store'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  Divider,
  Drawer,
  Dropdown,
  EmptyState,
  ErrorBoundary,
  IconButton,
  Input,
  Modal,
  Pagination,
  Radio,
  RadioGroup,
  Select,
  Skeleton,
  Spinner,
  Tabs,
  Textarea,
  ToastContainer,
  Toggle,
  Tooltip,
  toast,
} from './components'

export default function App() {
  return (
    <ErrorBoundary>
      <Demo />
      <ToastContainer />
    </ErrorBoundary>
  )
}

function Demo() {
  const { theme, fontSize, setTheme, setFontSize } = useThemeStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [game, setGame] = useState('yacht')
  const [emailError, setEmailError] = useState('')
  const [notifications, setNotifications] = useState(true)
  const [sounds, setSounds] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('rules')
  const [pillTab, setPillTab] = useState('all')
  const [agree, setAgree] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [mode, setMode] = useState('multi')
  const [filters, setFilters] = useState(['card'])
  const [page, setPage] = useState(1)

  const triggerSkeleton = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }

  const toggleFilter = (id) => {
    setFilters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header className="border-b border-border-default px-6 py-3 flex items-center justify-between sticky top-0 bg-bg-primary z-30">
        <div className="font-bold text-xl">Rollup</div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <span className="text-text-secondary">테마:</span>
            {['light', 'dark', 'system'].map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-2 py-1 rounded transition-colors ${
                  theme === t
                    ? 'bg-accent text-accent-text'
                    : 'hover:bg-bg-tertiary text-text-secondary'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <span className="text-text-secondary">크기:</span>
            {['small', 'medium', 'large'].map((s) => (
              <button
                key={s}
                onClick={() => setFontSize(s)}
                className={`px-2 py-1 rounded transition-colors ${
                  fontSize === s
                    ? 'bg-accent text-accent-text'
                    : 'hover:bg-bg-tertiary text-text-secondary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <Dropdown
            trigger={
              <button className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                <Avatar name="김길동" status="online" />
              </button>
            }
            items={[
              { label: '내 정보', icon: '👤', onClick: () => toast.info('내 정보 이동') },
              { label: '설정', icon: '⚙️', onClick: () => toast.info('설정 이동') },
              { divider: true },
              { label: '로그아웃', icon: '↩', danger: true, onClick: () => toast.warning('로그아웃됨') },
            ]}
          />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold mb-2">Rollup</h1>
          <p className="text-text-secondary">컴포넌트 데모 — Phase 1 + 2 + 3</p>
        </motion.div>

        {/* ============ Phase 1 ============ */}

        <Section title="Button">
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
            <Button loading>Loading</Button>
          </div>
        </Section>

        <Section title="IconButton">
          <div className="flex gap-2">
            <Tooltip content="다크 모드">
              <IconButton icon="🌙" label="다크 모드" />
            </Tooltip>
            <Tooltip content="설정">
              <IconButton icon="⚙️" label="설정" variant="secondary" />
            </Tooltip>
            <Tooltip content="추가">
              <IconButton icon="+" label="추가" size="lg" variant="primary" />
            </Tooltip>
          </div>
        </Section>

        <Section title="Input / Textarea / Select">
          <div className="grid md:grid-cols-2 gap-4 max-w-2xl">
            <Input
              label="닉네임"
              placeholder="닉네임을 입력하세요"
              value={name}
              onChange={setName}
              helperText="2~20자 사이"
            />
            <Input
              label="이메일"
              type="email"
              placeholder="you@example.com"
              error={emailError}
              onChange={(v) =>
                setEmailError(v && !v.includes('@') ? '이메일 형식이 아닙니다' : '')
              }
            />
            <Select
              label="게임 선택"
              value={game}
              onChange={setGame}
              options={[
                { value: 'yacht', label: '요트 다이스' },
                { value: 'lexio', label: '렉시오' },
                { value: 'splendor', label: '스플렌더' },
              ]}
              helperText="플레이할 게임"
            />
            <Textarea
              label="자기소개"
              value={bio}
              onChange={setBio}
              placeholder="간단한 자기소개를 적어주세요"
              rows={4}
            />
          </div>
        </Section>

        <Section title="Card">
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <div className="font-semibold mb-1">Default</div>
              <p className="text-text-secondary text-sm">기본 카드</p>
            </Card>
            <Card variant="elevated">
              <div className="font-semibold mb-1">Elevated</div>
              <p className="text-text-secondary text-sm">그림자 있음</p>
            </Card>
            <Card variant="outlined" onClick={() => toast.info('카드 클릭됨')}>
              <div className="font-semibold mb-1">Outlined (clickable)</div>
              <p className="text-text-secondary text-sm">클릭 가능</p>
            </Card>
          </div>
        </Section>

        <Section title="Modal & Drawer">
          <div className="flex gap-2">
            <Button onClick={() => setModalOpen(true)}>모달 열기</Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
              Drawer 열기 (우측)
            </Button>
          </div>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="룸 만들기"
            footer={
              <>
                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                  취소
                </Button>
                <Button
                  onClick={() => {
                    setModalOpen(false)
                    toast.success('룸이 만들어졌습니다')
                  }}
                >
                  만들기
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <Input label="룸 이름" placeholder="예: 친구들과 한판" />
              <Select
                label="게임"
                value={game}
                onChange={setGame}
                options={[
                  { value: 'yacht', label: '요트 다이스' },
                  { value: 'lexio', label: '렉시오' },
                  { value: 'splendor', label: '스플렌더' },
                ]}
              />
            </div>
          </Modal>
        </Section>

        <Section title="Avatar / Spinner / Toast">
          <div className="flex items-end gap-3">
            <Avatar name="김길동" size="xs" />
            <Avatar name="박철수" size="sm" />
            <Avatar name="이영희" size="md" status="online" />
            <Avatar name="최민수" size="lg" status="away" />
            <Avatar name="정유진" size="xl" status="offline" ring />
          </div>
          <div className="flex items-center gap-4 mt-3">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <Button variant="secondary" size="sm" onClick={() => toast.success('저장됨')}>
              Success
            </Button>
            <Button variant="secondary" size="sm" onClick={() => toast.error('오류')}>
              Error
            </Button>
            <Button variant="secondary" size="sm" onClick={() => toast.warning('주의')}>
              Warning
            </Button>
            <Button variant="secondary" size="sm" onClick={() => toast.info('정보')}>
              Info
            </Button>
          </div>
        </Section>

        {/* ============ Phase 2 ============ */}

        <div className="border-t border-border-subtle pt-8">
          <p className="text-text-tertiary text-sm">— Phase 2 —</p>
        </div>

        <Section title="Toggle">
          <div className="space-y-3 max-w-sm">
            <Toggle label="알림 받기" checked={notifications} onChange={setNotifications} />
            <Toggle label="사운드 효과" checked={sounds} onChange={setSounds} />
            <Toggle label="비활성" checked={false} disabled />
          </div>
        </Section>

        <Section title="Badge">
          <div className="flex flex-wrap gap-2">
            <Badge>기본</Badge>
            <Badge variant="accent">강조</Badge>
            <Badge variant="success">진행 중</Badge>
            <Badge variant="warning">대기</Badge>
            <Badge variant="danger">종료</Badge>
            <Badge variant="info">정보</Badge>
            <Badge variant="success" size="md">2/4 명</Badge>
          </div>
        </Section>

        <Section title="Tooltip">
          <div className="flex gap-3">
            <Tooltip content="위쪽 툴팁" side="top">
              <Button variant="secondary">Top</Button>
            </Tooltip>
            <Tooltip content="아래쪽 툴팁" side="bottom">
              <Button variant="secondary">Bottom</Button>
            </Tooltip>
            <Tooltip content="왼쪽 툴팁" side="left">
              <Button variant="secondary">Left</Button>
            </Tooltip>
            <Tooltip content="오른쪽 툴팁" side="right">
              <Button variant="secondary">Right</Button>
            </Tooltip>
          </div>
        </Section>

        <Section title="Skeleton">
          <Button variant="secondary" onClick={triggerSkeleton}>
            로딩 시뮬레이션 (2초)
          </Button>
          <div className="grid md:grid-cols-2 gap-4 max-w-2xl mt-3">
            {loading ? (
              <>
                <Card>
                  <div className="flex items-center gap-3 mb-3">
                    <Skeleton variant="circle" width={40} height={40} />
                    <div className="flex-1 space-y-2">
                      <Skeleton variant="text" width="60%" />
                      <Skeleton variant="text" width="40%" />
                    </div>
                  </div>
                  <Skeleton variant="rect" height={80} />
                </Card>
                <Card>
                  <Skeleton variant="text" width="50%" className="mb-2" />
                  <Skeleton variant="text" width="80%" className="mb-2" />
                  <Skeleton variant="text" width="70%" />
                </Card>
              </>
            ) : (
              <>
                <Card>
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar name="김길동" />
                    <div>
                      <div className="font-semibold">김길동</div>
                      <div className="text-sm text-text-secondary">호스트</div>
                    </div>
                  </div>
                  <p className="text-sm">스플렌더 #4번방 — 2/4명</p>
                </Card>
                <Card>
                  <div className="font-semibold mb-2">최근 게임</div>
                  <p className="text-sm text-text-secondary">
                    어제 요트 다이스에서 1위를 했습니다.
                  </p>
                </Card>
              </>
            )}
          </div>
        </Section>

        <Section title="Dropdown">
          <div className="flex gap-3">
            <Dropdown
              trigger={
                <Button variant="secondary" iconRight="▾">
                  메뉴 열기
                </Button>
              }
              items={[
                { label: '편집', icon: '✏️', onClick: () => toast.info('편집') },
                { label: '복제', icon: '📋', onClick: () => toast.info('복제') },
                { divider: true },
                { label: '삭제', icon: '🗑️', danger: true, onClick: () => toast.error('삭제됨') },
              ]}
            />
          </div>
        </Section>

        {/* ============ Phase 3 ============ */}

        <div className="border-t border-border-subtle pt-8">
          <p className="text-text-tertiary text-sm">— Phase 3 —</p>
        </div>

        <Section title="Tabs (underline)">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              {
                value: 'rules',
                label: '룰',
                content: <p className="text-text-secondary">게임 룰 설명...</p>,
              },
              {
                value: 'history',
                label: '기록',
                content: <p className="text-text-secondary">최근 게임 기록...</p>,
              },
              {
                value: 'options',
                label: '옵션',
                content: <p className="text-text-secondary">게임 옵션...</p>,
              },
              { value: 'closed', label: '닫힘', disabled: true, content: null },
            ]}
          />
        </Section>

        <Section title="Tabs (pills)">
          <Tabs
            variant="pills"
            value={pillTab}
            onChange={setPillTab}
            tabs={[
              {
                value: 'all',
                label: '전체',
                content: <p className="text-text-secondary">모든 항목</p>,
              },
              {
                value: 'mine',
                label: '내 게임',
                content: <p className="text-text-secondary">내가 한 게임</p>,
              },
              {
                value: 'friends',
                label: '친구',
                content: <p className="text-text-secondary">친구 활동</p>,
              },
            ]}
          />
        </Section>

        <Section title="Checkbox / Radio">
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
            <div>
              <h3 className="text-sm font-medium mb-3">Checkbox</h3>
              <div className="space-y-2">
                <Checkbox
                  label="이용약관 동의"
                  checked={agree}
                  onChange={setAgree}
                />
                <Checkbox
                  label="마케팅 알림 수신"
                  checked={marketing}
                  onChange={setMarketing}
                />
                <Checkbox label="비활성 항목" checked={true} disabled />
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-3">Radio</h3>
              <RadioGroup value={mode} onChange={setMode}>
                <Radio value="single">싱글 플레이</Radio>
                <Radio value="multi">멀티플레이</Radio>
                <Radio value="bot">봇 대전 (준비 중)</Radio>
              </RadioGroup>
            </div>
          </div>
        </Section>

        <Section title="Chip">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-text-secondary mr-2">필터:</span>
            <Chip selected={filters.includes('card')} onClick={() => toggleFilter('card')}>
              카드
            </Chip>
            <Chip selected={filters.includes('dice')} onClick={() => toggleFilter('dice')}>
              주사위
            </Chip>
            <Chip
              selected={filters.includes('strategy')}
              onClick={() => toggleFilter('strategy')}
            >
              전략
            </Chip>
            <Chip selected={filters.includes('quick')} onClick={() => toggleFilter('quick')}>
              빠름
            </Chip>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-text-secondary mr-2">제거 가능:</span>
            <Chip onRemove={() => toast.info('foo 제거')}>foo</Chip>
            <Chip onRemove={() => toast.info('bar 제거')}>bar</Chip>
            <Chip selected onRemove={() => toast.info('baz 제거')}>
              baz (선택됨)
            </Chip>
          </div>
        </Section>

        <Section title="Pagination">
          <div className="space-y-3">
            <Pagination
              currentPage={page}
              totalPages={10}
              onChange={setPage}
            />
            <Pagination currentPage={1} totalPages={3} onChange={() => {}} />
            <Pagination currentPage={50} totalPages={100} onChange={() => {}} />
          </div>
        </Section>

        <Section title="EmptyState">
          <Card padding="none">
            <EmptyState
              icon="📭"
              title="히스토리가 없습니다"
              description="첫 게임을 시작하면 여기에 기록이 쌓입니다"
              action={<Button onClick={() => toast.info('로비로 이동')}>로비로</Button>}
            />
          </Card>
        </Section>

        <Section title="Divider">
          <div className="space-y-4 max-w-md">
            <p>위쪽 콘텐츠</p>
            <Divider />
            <p>중간 콘텐츠</p>
            <Divider label="또는" />
            <p>아래쪽 콘텐츠</p>
          </div>
          <div className="flex items-center gap-4 h-10">
            <span>왼쪽</span>
            <Divider orientation="vertical" />
            <span>가운데</span>
            <Divider orientation="vertical" />
            <span>오른쪽</span>
          </div>
        </Section>

        {/* Drawer (채팅 패널 데모) */}
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          side="right"
          size="320px"
          title="채팅"
        >
          <div className="p-4 space-y-3">
            <div className="text-sm">
              <span className="font-semibold">박철수: </span>
              안녕!
            </div>
            <div className="text-sm">
              <span className="font-semibold">이영희: </span>
              ㅎㅇㅎㅇ
            </div>
            <div className="text-sm text-text-tertiary text-center">
              정유진이 입장했습니다
            </div>
            <div className="text-sm">
              <span className="font-semibold">정유진: </span>
              늦어서 미안해 ㅋㅋ
            </div>
          </div>
        </Drawer>

        {/* 게임 컬러 */}
        <Section title="게임 컬러">
          <div className="flex flex-wrap gap-2">
            {['diamond', 'sapphire', 'emerald', 'ruby', 'onyx', 'gold', 'pearl'].map(
              (g) => (
                <Tooltip key={g} content={g}>
                  <div
                    className={`w-12 h-12 rounded-full border border-border-default bg-gem-${g}`}
                  />
                </Tooltip>
              )
            )}
          </div>
        </Section>
      </main>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  )
}
