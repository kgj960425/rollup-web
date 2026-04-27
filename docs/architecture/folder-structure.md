# 폴더 구조

## 1. 전체 트리

```
rollup_v2-web/
├── docs/                       # 문서
├── public/                     # 정적 파일
│   └── favicon.svg
├── src/
│   ├── core/                   # 게임 공통 인프라
│   ├── games/                  # 게임별 구현
│   ├── components/             # 공통 UI
│   ├── hooks/                  # 공통 훅
│   ├── lib/                    # 외부 서비스, 유틸
│   ├── pages/                  # 라우트 페이지
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── .env.example
├── .gitignore
├── firebase.json
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 2. src 상세

### 2.1 src/core/

게임 종류와 무관한 공통 인프라.

```
core/
├── auth/
│   ├── AuthProvider.jsx        # Context, Supabase 세션 관리
│   ├── useAuth.js              # 훅
│   ├── LoginForm.jsx
│   └── SignupForm.jsx
├── room/
│   ├── RoomList.jsx            # 룸 목록
│   ├── RoomLobby.jsx           # 대기실
│   ├── CreateRoomModal.jsx
│   ├── useRoom.js              # 룸 상태 관리 훅
│   └── room-actions.js         # 룸 생성/입장 함수
├── chat/
│   ├── ChatPanel.jsx
│   ├── MessageList.jsx
│   ├── MessageInput.jsx
│   ├── GifPicker.jsx
│   └── EmojiPicker.jsx
├── turn/
│   ├── TurnManager.js          # 턴 진행, 타임아웃
│   └── useTurn.js
├── game/
│   ├── GameRunner.jsx          # 게임 종류별 컴포넌트 라우팅
│   ├── GameStateProvider.jsx
│   └── useGameState.js
├── store/
│   ├── auth-store.js
│   ├── room-store.js
│   ├── game-store.js
│   └── chat-store.js
└── games-registry.js           # 게임 메타 모음
```

### 2.2 src/games/

각 게임의 구현. 게임마다 동일한 표준 구조.

```
games/
├── lexio/
├── splendor/
├── splendor-pokemon/
├── splendor-duel/
└── (향후 추가될 게임들)
```

### 2.3 src/components/

여러 곳에서 재사용되는 UI 컴포넌트.

```
components/
├── Button.jsx
├── Card.jsx                    # 일반 카드 컴포넌트 (게임 카드 아님)
├── Modal.jsx
├── Avatar.jsx
├── Loading.jsx
├── ErrorBoundary.jsx
└── Toast.jsx
```

### 2.4 src/hooks/

공통 커스텀 훅.

```
hooks/
├── useShake.js                 # 흔들기 효과
├── useCountUp.js               # 점수 카운트업
├── useDebounce.js
├── useLocalStorage.js
└── useRealtimeChannel.js       # Supabase 채널 추상화
```

### 2.5 src/lib/

외부 서비스 클라이언트, 순수 유틸 함수.

```
lib/
├── supabase.js                 # Supabase 클라이언트
├── tenor.js                    # Tenor API 래퍼
├── shuffle.js                  # 결정론 셔플
├── rng.js                      # 시드 기반 난수
├── format.js                   # 시간/숫자 포맷
└── constants.js                # 상수
```

### 2.6 src/pages/

라우트 단위 페이지 컴포넌트.

```
pages/
├── HomePage.jsx                # / (홈)
├── LoginPage.jsx               # /login
├── SignupPage.jsx              # /signup
├── LobbyPage.jsx               # /lobby (룸 목록)
├── RoomPage.jsx                # /room/:roomId (대기실 + 게임)
├── ProfilePage.jsx             # /profile
├── HistoryPage.jsx             # /history (전적)
└── NotFoundPage.jsx            # 404
```

라우팅:

```jsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="/signup" element={<SignupPage />} />
  <Route element={<ProtectedRoute />}>
    <Route path="/lobby" element={<LobbyPage />} />
    <Route path="/room/:roomId" element={<RoomPage />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/history" element={<HistoryPage />} />
  </Route>
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

---

## 3. 게임 폴더 표준

모든 게임이 따라야 할 구조.

```
games/[게임명]/
├── meta.js                     # 메타데이터
├── rules.js                    # 룰 검증
├── state.js                    # 초기 상태, 상태 전이
├── scoring.js                  # 점수 계산
├── actions.js                  # 액션 타입 / 핸들러
├── cards/                      # 카드 데이터 (필요 시)
│   ├── base.js
│   └── expansions/
│       └── [확장명].js
├── components/                 # 게임 전용 UI
│   ├── Board.jsx
│   ├── Card.jsx
│   ├── PlayerArea.jsx
│   └── ...
├── Game.jsx                    # 메인 게임 화면
└── index.js                    # 외부 노출
```

### 3.1 meta.js 예시

```js
export const meta = {
  id: 'splendor',
  name: '스플렌더',
  englishName: 'Splendor',
  minPlayers: 2,
  maxPlayers: 4,
  estimatedMinutes: 30,
  complexity: 1.81,
  description: '르네상스 시대 보석상이 되어 명성을 쌓는 게임',
  thumbnail: '/games/splendor/thumb.png',
  expansions: ['cities', 'trading_posts', 'orient']
}
```

### 3.2 index.js 예시

```js
export { meta } from './meta'
export { initialState } from './state'
export { validateAction, applyAction } from './rules'
export { calculateScore, isGameEnd } from './scoring'
export { default as Game } from './Game'
```

### 3.3 games-registry.js

게임을 일괄 관리.

```js
import * as lexio from './games/lexio'
import * as splendor from './games/splendor'
import * as splendorPokemon from './games/splendor-pokemon'
import * as splendorDuel from './games/splendor-duel'

export const GAMES = {
  lexio,
  splendor,
  'splendor-pokemon': splendorPokemon,
  'splendor-duel': splendorDuel
}

export function getGame(id) {
  return GAMES[id]
}

export function getAllGameMetas() {
  return Object.values(GAMES).map(g => g.meta)
}
```

---

## 4. 네이밍 규칙

| 종류 | 규칙 | 예시 |
|---|---|---|
| 컴포넌트 파일 | PascalCase.jsx | `RoomLobby.jsx` |
| 훅 파일 | camelCase.js, `use` 접두사 | `useShake.js` |
| 유틸 / 일반 모듈 | kebab-case.js | `room-actions.js` |
| 폴더 | kebab-case | `splendor-duel/` |
| 게임 ID | kebab-case | `splendor-pokemon` |
| 액션 타입 | UPPER_SNAKE | `PLAY_CARD` |
| Zustand 스토어 | `useXxxStore` | `useGameStore` |

---

## 5. 의존성 방향

```
pages → core → lib
       ↓
    games → core (직접 사용 OK)
       ↓
    games → lib (직접 사용 OK)
       ↓
   components, hooks (모두에서 사용 OK)
```

규칙:
- core는 games를 import 하지 않음 (games-registry는 예외)
- games끼리 import 하지 않음 (게임 간 독립성)
- pages는 game 직접 import 하지 않고 GameRunner를 통해
