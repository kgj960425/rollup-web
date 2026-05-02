/**
 * 게임 메타 데이터 레지스트리.
 *
 * 모든 게임의 정적 메타 정보 (이름, 인원, 시간, 옵션 등) 를 한 곳에 정의.
 * 이후 룸 만들기 모달, 로비 카드, 게임 도감, 게임 상세 등에서 참조.
 *
 * 게임 추가 시 이 파일에만 추가하면 자동으로 모든 곳에 반영됨.
 *
 * 참고:
 * - 룰 / 액션 / UI 등 실제 구현은 src/games/[gameId]/ 에 별도
 * - 백엔드 룰 엔진은 rollup_v2-core/app/games/[gameId]/ 에 별도
 */

const GAMES = [
  // ==========================================================================
  // Step 6 검증용 더미 게임 (Step 7 완료 후 'planned'로 옮기거나 유지)
  // ==========================================================================

  {
    id: 'dummy',
    name: '더미 게임',
    englishName: 'Dummy Game',
    icon: '🧪',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '5',
    complexity: 1.0,
    genres: ['test'],
    status: 'available',
    options: [],
    shortDescription: '인프라 테스트용. 차례로 +1 클릭, 10점 먼저 도달하면 승리',
  },

  // ==========================================================================
  // v1 개발 대상 (5개)
  // ==========================================================================

  {
    id: 'yacht',
    name: '요트 다이스',
    englishName: 'Yacht Dice',
    icon: '🎲',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedMinutes: '20-40',
    complexity: 1.2,
    genres: ['dice'],
    status: 'available',
    options: [],
    shortDescription: '주사위 5개로 12라운드 동안 점수표를 채우는 게임',
  },

  {
    id: 'lexio',
    name: '렉시오',
    englishName: 'Lexio',
    icon: '🃏',
    minPlayers: 4,
    maxPlayers: 4,
    estimatedMinutes: '20',
    complexity: 1.5,
    genres: ['card'],
    status: 'available',
    options: [],
    shortDescription: '4인 카드 조합 게임. 손패를 다 비우면 승리',
  },

  {
    id: 'splendor',
    name: '스플렌더',
    englishName: 'Splendor',
    icon: '💎',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '30',
    complexity: 1.81,
    genres: ['card', 'engine-building'],
    status: 'available',
    options: [
      {
        key: 'cities',
        label: '도시 확장',
        type: 'boolean',
        default: false,
        description: 'Cities of Splendor: 도시 카드 추가',
      },
      {
        key: 'tradingPosts',
        label: '무역상의 길 확장',
        type: 'boolean',
        default: false,
        description: 'Cities of Splendor: 무역상 보너스',
      },
      {
        key: 'orient',
        label: '동방의 기적 확장',
        type: 'boolean',
        default: false,
        description: 'Cities of Splendor: 동방 카드',
      },
    ],
    shortDescription: '보석 토큰을 모아 카드를 사고 명성 15점에 도달',
  },

  {
    id: 'splendor-pokemon',
    name: '스플렌더: 포켓몬',
    englishName: 'Splendor: Pokémon',
    icon: '⚡',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '30',
    complexity: 1.8,
    genres: ['card', 'engine-building'],
    status: 'available',
    options: [],
    shortDescription: '스플렌더 룰을 따르는 포켓몬 테마판',
  },

  {
    id: 'splendor-duel',
    name: '스플렌더 대결',
    englishName: 'Splendor Duel',
    icon: '⚔️',
    minPlayers: 2,
    maxPlayers: 2,
    estimatedMinutes: '30',
    complexity: 1.95,
    genres: ['card', 'engine-building', '2-player'],
    status: 'available',
    options: [],
    shortDescription: '2인 전용 스플렌더. 5×5 그리드 + 3가지 승리 조건',
  },

  // ==========================================================================
  // 향후 개발 (10개) - 설계만, 룸 생성 불가
  // ==========================================================================

  {
    id: 'seven-wonders',
    name: '7 원더스',
    englishName: '7 Wonders (2nd Edition)',
    icon: '🏛️',
    minPlayers: 3,
    maxPlayers: 7,
    estimatedMinutes: '30',
    complexity: 2.32,
    genres: ['card', 'drafting'],
    status: 'planned',
    options: [],
    shortDescription: '카드 드래프트로 고대 문명을 발전시키는 게임',
  },

  {
    id: 'seven-wonders-duel',
    name: '7 원더스 대결',
    englishName: '7 Wonders Duel',
    icon: '⚔️',
    minPlayers: 2,
    maxPlayers: 2,
    estimatedMinutes: '30',
    complexity: 2.23,
    genres: ['card', 'drafting', '2-player'],
    status: 'planned',
    options: [],
    shortDescription: '2인 전용 7 원더스. 카드 피라미드와 즉시 승리 조건',
  },

  {
    id: 'white-castle',
    name: '백로성',
    englishName: 'The White Castle',
    icon: '🏯',
    minPlayers: 1,
    maxPlayers: 4,
    estimatedMinutes: '80',
    complexity: 3.04,
    genres: ['dice', 'worker-placement'],
    status: 'planned',
    options: [],
    shortDescription: '주사위로 일꾼을 배치하는 일본 히메지 성 테마',
  },

  {
    id: 'dominion',
    name: '도미니언',
    englishName: 'Dominion',
    icon: '👑',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '30',
    complexity: 2.36,
    genres: ['card', 'deck-building'],
    status: 'planned',
    options: [],
    shortDescription: '덱빌딩 원조. 자기 덱을 강화하며 승점 카드 수집',
  },

  {
    id: 'heart-of-crown',
    name: '하트 오브 크라운',
    englishName: 'Heart of Crown',
    icon: '💖',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '45',
    complexity: 2.5,
    genres: ['card', 'deck-building'],
    status: 'planned',
    options: [],
    shortDescription: '일본판 덱빌딩. 공주를 즉위시켜 계승 점수로 승리',
  },

  {
    id: 'castles-of-burgundy',
    name: '버건디의 성',
    englishName: 'The Castles of Burgundy',
    icon: '🏰',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '30-90',
    complexity: 3.0,
    genres: ['dice', 'tile-placement'],
    status: 'planned',
    options: [],
    shortDescription: '주사위로 보드 타일을 배치하는 영지 발전 게임',
  },

  {
    id: 'puerto-rico',
    name: '푸에르토리코',
    englishName: 'Puerto Rico',
    icon: '🌴',
    minPlayers: 3,
    maxPlayers: 5,
    estimatedMinutes: '90-150',
    complexity: 3.27,
    genres: ['role-selection', 'economy'],
    status: 'planned',
    options: [],
    shortDescription: '역할을 선택하며 식민지를 운영하는 전략 게임',
  },

  {
    id: 'agricola',
    name: '아그리콜라',
    englishName: 'Agricola',
    icon: '🌾',
    minPlayers: 1,
    maxPlayers: 5,
    estimatedMinutes: '30-150',
    complexity: 3.62,
    genres: ['worker-placement', 'farm'],
    status: 'planned',
    options: [],
    shortDescription: '일꾼 놓기 + 농장 경영. 가족을 부양하며 농장을 키움',
  },

  {
    id: 'feast-for-odin',
    name: '오딘을 위하여',
    englishName: 'A Feast for Odin',
    icon: '⚒️',
    minPlayers: 1,
    maxPlayers: 4,
    estimatedMinutes: '30-120',
    complexity: 3.85,
    genres: ['worker-placement', 'puzzle'],
    status: 'planned',
    options: [],
    shortDescription: '일꾼 놓기 + 타일 퍼즐. 60종 액션과 빈 칸 채우기',
  },

  {
    id: 'brass-birmingham',
    name: '브라스: 버밍엄',
    englishName: 'Brass: Birmingham',
    icon: '🏭',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedMinutes: '60-120',
    complexity: 3.93,
    genres: ['network', 'economy'],
    status: 'planned',
    options: [],
    shortDescription: '산업혁명 영국 배경의 네트워크 / 자원 게임',
  },
]

const GAME_MAP = new Map(GAMES.map((g) => [g.id, g]))

// ============================================================================
// API
// ============================================================================

export function getAllGames() {
  return GAMES
}

export function getAvailableGames() {
  return GAMES.filter((g) => g.status === 'available')
}

export function getPlannedGames() {
  return GAMES.filter((g) => g.status === 'planned')
}

export function getGameMeta(id) {
  return GAME_MAP.get(id)
}

export function getGameName(id) {
  return GAME_MAP.get(id)?.name ?? id
}

export function getGameIcon(id) {
  return GAME_MAP.get(id)?.icon ?? '❓'
}

export function getPlayerRange(id) {
  const meta = GAME_MAP.get(id)
  if (!meta) return []
  const range = []
  for (let n = meta.minPlayers; n <= meta.maxPlayers; n++) {
    range.push(n)
  }
  return range
}

export function getDefaultOptions(id) {
  const meta = GAME_MAP.get(id)
  if (!meta) return {}
  const defaults = {}
  for (const opt of meta.options || []) {
    defaults[opt.key] = opt.default
  }
  return defaults
}

export function getAllGenres() {
  const set = new Set()
  for (const g of GAMES) {
    for (const genre of g.genres) {
      set.add(genre)
    }
  }
  return Array.from(set)
}

export const GENRE_LABELS = {
  dice: '주사위',
  card: '카드',
  drafting: '카드 드래프트',
  'deck-building': '덱빌딩',
  'engine-building': '엔진 빌딩',
  'worker-placement': '일꾼 놓기',
  'tile-placement': '타일 배치',
  'role-selection': '역할 선택',
  network: '네트워크',
  economy: '경제',
  puzzle: '퍼즐',
  farm: '농장',
  '2-player': '2인 전용',
  test: '테스트',
}

export function getGenreLabel(genre) {
  return GENRE_LABELS[genre] ?? genre
}
