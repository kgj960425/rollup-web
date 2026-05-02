import { Card, Toggle } from '../components'
import { useSettingsStore } from '../core/store/settings-store'
import { useThemeStore } from '../core/store/theme-store'

/**
 * 설정 페이지.
 *
 * 4개 카드:
 * - 화면: 테마 / 글자 크기
 * - 사운드: 음량 / 게임 효과음 / 채팅 자동 재생  ← 5.4에서 추가
 * - 알림: 본인 차례 / 채팅 / 입장 / 알림 사운드
 * - 게임: 흔들기 / 모션 줄이기
 */
export default function SettingsPage() {
  const { theme, setTheme, fontSize, setFontSize } = useThemeStore()

  // settings-store
  const settings = useSettingsStore()
  const setOption = useSettingsStore((s) => s.setOption)

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-4">
      <h1 className="text-2xl font-bold mb-2">설정</h1>

      {/* 화면 */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold mb-4">화면</h2>

        <div className="mb-5">
          <div className="text-sm font-medium mb-2">테마</div>
          <div className="flex gap-2">
            {[
              { value: 'light', label: '라이트' },
              { value: 'dark', label: '다크' },
              { value: 'system', label: '시스템' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  theme === opt.value
                    ? 'bg-accent text-white'
                    : 'bg-bg-secondary text-text-primary hover:bg-bg-tertiary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-sm font-medium mb-2">글자 크기</div>
          <div className="flex gap-2">
            {[
              { value: 'small', label: '작게' },
              { value: 'medium', label: '보통' },
              { value: 'large', label: '크게' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFontSize(opt.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  fontSize === opt.value
                    ? 'bg-accent text-white'
                    : 'bg-bg-secondary text-text-primary hover:bg-bg-tertiary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* 사운드 (Step 5.4 추가) */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold mb-4">사운드</h2>

        {/* 음량 슬라이더 */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium">음량</div>
            <div className="text-sm text-text-secondary tabular-nums">
              {settings.soundVolume}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={settings.soundVolume}
            onChange={(e) => setOption('soundVolume', Number(e.target.value))}
            className="w-full accent-accent"
          />
          <div className="text-xs text-text-tertiary mt-1">
            모든 효과음 (게임 / 채팅) 에 적용됩니다.
          </div>
        </div>

        {/* 게임 효과음 토글 */}
        <div className="flex items-start justify-between gap-4 py-2">
          <div>
            <div className="text-sm font-medium">게임 효과음</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              카드 / 주사위 등 게임 액션 효과음
            </div>
          </div>
          <Toggle
            checked={settings.soundEffects}
            onChange={(v) => setOption('soundEffects', v)}
          />
        </div>

        {/* 채팅 사운드 자동 재생 토글 */}
        <div className="flex items-start justify-between gap-4 py-2 border-t border-border-subtle mt-2 pt-3">
          <div>
            <div className="text-sm font-medium">채팅 사운드 자동 재생</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              다른 사람이 보낸 사운드 효과음 도착 시 자동 재생
            </div>
          </div>
          <Toggle
            checked={settings.chatSoundAutoplay}
            onChange={(v) => setOption('chatSoundAutoplay', v)}
          />
        </div>
      </Card>

      {/* 알림 */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold mb-4">알림</h2>

        <div className="flex items-start justify-between gap-4 py-2">
          <div>
            <div className="text-sm font-medium">본인 차례 알림</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              내 차례가 되면 토스트 / 사운드로 알림
            </div>
          </div>
          <Toggle
            checked={settings.notifyTurn}
            onChange={(v) => setOption('notifyTurn', v)}
          />
        </div>

        <div className="flex items-start justify-between gap-4 py-2 border-t border-border-subtle mt-2 pt-3">
          <div>
            <div className="text-sm font-medium">새 채팅 메시지</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              백그라운드 탭일 때 새 메시지 알림
            </div>
          </div>
          <Toggle
            checked={settings.notifyChat}
            onChange={(v) => setOption('notifyChat', v)}
          />
        </div>

        <div className="flex items-start justify-between gap-4 py-2 border-t border-border-subtle mt-2 pt-3">
          <div>
            <div className="text-sm font-medium">친구 입장 알림</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              룸에 새 참가자 입장 시
            </div>
          </div>
          <Toggle
            checked={settings.notifyJoin}
            onChange={(v) => setOption('notifyJoin', v)}
          />
        </div>

        <div className="flex items-start justify-between gap-4 py-2 border-t border-border-subtle mt-2 pt-3">
          <div>
            <div className="text-sm font-medium">알림 사운드</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              알림 발생 시 짧은 효과음
            </div>
          </div>
          <Toggle
            checked={settings.notifySound}
            onChange={(v) => setOption('notifySound', v)}
          />
        </div>
      </Card>

      {/* 게임 / 인터랙션 */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold mb-4">게임 / 인터랙션</h2>

        <div className="flex items-start justify-between gap-4 py-2">
          <div>
            <div className="text-sm font-medium">화면 흔들기 효과</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              주사위 굴림 / 폭발 등 액션 시 흔들기
            </div>
          </div>
          <Toggle
            checked={settings.shakeEffects}
            onChange={(v) => setOption('shakeEffects', v)}
          />
        </div>

        <div className="flex items-start justify-between gap-4 py-2 border-t border-border-subtle mt-2 pt-3">
          <div>
            <div className="text-sm font-medium">모션 줄이기</div>
            <div className="text-xs text-text-tertiary mt-0.5">
              애니메이션을 최소화 (멀미 / 산만함 방지)
            </div>
          </div>
          <Toggle
            checked={settings.reduceMotion}
            onChange={(v) => setOption('reduceMotion', v)}
          />
        </div>
      </Card>
    </div>
  )
}
