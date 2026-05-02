import { useEffect, useState } from 'react'
import { Button, Checkbox, Modal, Radio, RadioGroup, Select } from '../../components'
import {
  getAvailableGames,
  getDefaultOptions,
  getGameMeta,
  getPlayerRange,
} from '../../games-registry'

/**
 * 룸 만들기 모달.
 *
 * Props:
 * - open: 표시 여부
 * - onClose: 닫기 콜백
 * - onCreate: ({ gameType, maxPlayers, options }) => Promise
 *   생성 성공 시 호출. 호출자가 실제 createRoom + navigate 처리.
 * - submitting: 생성 중 표시
 */
export default function CreateRoomModal({
  open,
  onClose,
  onCreate,
  submitting = false,
}) {
  const availableGames = getAvailableGames()
  const [gameType, setGameType] = useState(availableGames[0]?.id ?? '')
  const [maxPlayers, setMaxPlayers] = useState(null)
  const [options, setOptions] = useState({})

  const meta = getGameMeta(gameType)
  const playerOptions = getPlayerRange(gameType)

  // 게임 변경 시 인원/옵션 기본값 리셋
  useEffect(() => {
    if (!meta) return

    // 최대 인원: 기본값을 최댓값(또는 4 중 더 작은 값)으로
    const defaultMax = Math.min(meta.maxPlayers, 4)
    setMaxPlayers(defaultMax >= meta.minPlayers ? defaultMax : meta.minPlayers)

    // 옵션 기본값
    setOptions(getDefaultOptions(gameType))
  }, [gameType, meta])

  // 모달 열릴 때마다 첫 게임으로 초기화
  useEffect(() => {
    if (open && availableGames.length > 0) {
      setGameType(availableGames[0].id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const handleSubmit = async () => {
    if (!meta) return
    await onCreate?.({
      gameType,
      maxPlayers,
      options,
    })
  }

  const handleOptionChange = (key, value) => {
    setOptions((prev) => ({ ...prev, [key]: value }))
  }

  if (!meta) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="룸 만들기"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            취소
          </Button>
          <Button onClick={handleSubmit} loading={submitting}>
            만들기
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* 게임 선택 */}
        <Select
          label="게임"
          value={gameType}
          onChange={setGameType}
          options={availableGames.map((g) => ({
            value: g.id,
            label: `${g.icon} ${g.name}`,
          }))}
        />

        {/* 게임 설명 */}
        <div className="text-sm text-text-secondary bg-bg-secondary rounded-lg p-3 -mt-2">
          {meta.shortDescription}
          <span className="text-text-tertiary ml-1">
            · {meta.estimatedMinutes}분 · 복잡도 {meta.complexity}
          </span>
        </div>

        {/* 최대 인원 */}
        <div>
          <div className="text-sm font-medium text-text-primary mb-2">
            최대 인원
          </div>
          {playerOptions.length === 1 ? (
            <div className="text-sm text-text-secondary">
              {playerOptions[0]}명 (고정)
            </div>
          ) : (
            <RadioGroup
              value={String(maxPlayers ?? '')}
              onChange={(v) => setMaxPlayers(Number(v))}
              className="flex flex-row flex-wrap gap-3"
            >
              {playerOptions.map((n) => (
                <Radio key={n} value={String(n)}>
                  {n}명
                </Radio>
              ))}
            </RadioGroup>
          )}
        </div>

        {/* 게임별 옵션 */}
        {meta.options.length > 0 && (
          <div>
            <div className="text-sm font-medium text-text-primary mb-2">
              옵션
            </div>
            <div className="space-y-2">
              {meta.options.map((opt) => (
                <OptionRow
                  key={opt.key}
                  option={opt}
                  value={options[opt.key]}
                  onChange={(v) => handleOptionChange(opt.key, v)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

/**
 * 옵션 한 줄 (boolean / number / select 분기).
 */
function OptionRow({ option, value, onChange }) {
  if (option.type === 'boolean') {
    return (
      <div className="flex items-start gap-2">
        <Checkbox
          checked={!!value}
          onChange={onChange}
          label={option.label}
        />
        {option.description && (
          <span className="text-xs text-text-tertiary mt-0.5">
            — {option.description}
          </span>
        )}
      </div>
    )
  }

  // v1엔 boolean 외 사용 안 함. 향후 추가 시 여기 분기.
  return null
}
