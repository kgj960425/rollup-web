/**
 * 사운드 효과음 정적 데이터.
 *
 * 파일 위치: public/sounds/*.mp3
 * 클라이언트가 정적 자산으로 로드.
 *
 * v1: 10종. v2에서 추가 / 카테고리화.
 *
 * 파일이 아직 없을 수도 있음 (K가 나중에 채울 예정).
 * 파일 없을 때 재생은 무음 또는 에러 무시.
 */

/**
 * @typedef {Object} SoundDef
 * @property {string} id        - 고유 ID (DB metadata.soundId에 저장)
 * @property {string} name      - 한글 이름
 * @property {string} icon      - 이모지 아이콘 (피커 / 메시지 표시용)
 * @property {string} file      - 정적 자산 경로 (public 기준)
 * @property {string} [description] - 설명 (옵션)
 */

export const SOUNDS = [
  {
    id: 'applause',
    name: '박수',
    icon: '👏',
    file: '/sounds/applause.mp3',
  },
  {
    id: 'cheer',
    name: '환호',
    icon: '🎉',
    file: '/sounds/cheer.mp3',
  },
  {
    id: 'laugh',
    name: '폭소',
    icon: '😂',
    file: '/sounds/laugh.mp3',
  },
  {
    id: 'scream',
    name: '비명',
    icon: '😱',
    file: '/sounds/scream.mp3',
  },
  {
    id: 'drumroll',
    name: '드럼롤',
    icon: '🥁',
    file: '/sounds/drumroll.mp3',
  },
  {
    id: 'bell',
    name: '종소리',
    icon: '🔔',
    file: '/sounds/bell.mp3',
  },
  {
    id: 'boom',
    name: '폭발',
    icon: '💥',
    file: '/sounds/boom.mp3',
  },
  {
    id: 'tick',
    name: '시간초과',
    icon: '⏰',
    file: '/sounds/tick.mp3',
  },
  {
    id: 'siren',
    name: '경고',
    icon: '🚨',
    file: '/sounds/siren.mp3',
  },
  {
    id: 'huh',
    name: '의문',
    icon: '❓',
    file: '/sounds/huh.mp3',
  },
]

// 빠른 lookup용 Map
const SOUND_MAP = new Map(SOUNDS.map((s) => [s.id, s]))

/**
 * ID로 단일 사운드 메타 조회.
 */
export function getSound(id) {
  return SOUND_MAP.get(id)
}

/**
 * 사운드 이름 (없으면 ID).
 */
export function getSoundName(id) {
  return SOUND_MAP.get(id)?.name ?? id
}

/**
 * 사운드 아이콘 (없으면 🔊).
 */
export function getSoundIcon(id) {
  return SOUND_MAP.get(id)?.icon ?? '🔊'
}
