# Step 6: 게임 인프라 가이드

전체 단계: [implementation-plan.md](../implementation-plan.md)
관련 아키텍처: [game-engine.md](../architecture/game-engine.md), [sync-strategy.md](../architecture/sync-strategy.md), [score-system.md](../architecture/score-system.md)

---

## 1. 목표

Step 6은 **개별 게임을 구현하기 전 공통 인프라**를 다집니다. 즉, 어떤 게임이든 동작할 수 있는 골격. Step 7에서 첫 게임 (요트 다이스) 을 이 인프라 위에 올립니다.

핵심 책임:
- 백엔드 (FastAPI) 가 룸의 게임 시작 / 액션 처리 / 상태 관리를 담당
- 프론트엔드는 백엔드에 액션을 POST하고, Realtime으로 game_states 갱신을 받음
- 게임별 룰 엔진이 plug-in 식으로 등록되는 구조 (`registry`)
- 첫 게임 (요트) 의 placeholder 룰 엔진으로 전 흐름 검증
- 게임 종료 → finished 처리 + 결과 화면

**완료 기준**:
- 호스트가 시작 버튼 → 백엔드가 game_states 초기화 → 모든 클라이언트가 게임 화면으로 전환
- 플레이어가 액션 (예: 주사위 굴리기) → 백엔드 검증 → game_states 갱신 → 모든 클라이언트 즉시 반영
- 게임 종료 시 finished 상태 + 결과 표시
- (요트 다이스의 진짜 룰은 Step 7에서)

---

## 2. 작업 분할 (5개 서브 스텝)

| 서브 | 이름 | 시간 | 동작 가능 상태 |
|---|---|---|---|
| 6.1 | 백엔드 기반 + Supabase 연결 | 2-3시간 | FastAPI 실행, /health에 인증 OK |
| 6.2 | 게임 인프라 (registry, base 룰 엔진) | 2-3시간 | "더미 게임" 등록 / 시작 / 액션 동작 |
| 6.3 | 시작 흐름 (프론트 → 백엔드) | 2-3시간 | 시작 버튼 → 백엔드 호출 → game_states 초기화 |
| 6.4 | 액션 흐름 + Realtime 게임판 | 3-4시간 | 더미 액션 클릭 → 백엔드 → 양쪽 게임판 갱신 |
| 6.5 | 게임 종료 + 결과 화면 | 2-3시간 | 종료 조건 → finished + 결과 표시 + 로비로 |

총 11-16시간. Step 4보다 약간 큼. 백엔드가 처음 등장하는 단계라서 환경 설정에 시간 걸릴 수 있음.

---

## 3. 큰 그림: 데이터 흐름

```
[호스트가 시작 버튼 클릭]
  ↓
프론트: POST /api/games/start { roomId }
  ↓
백엔드 (FastAPI):
  1. 사용자 검증 (JWT) + 호스트 권한 + 룸 상태 검증
  2. 게임 ID로 룰 엔진 lookup (registry)
  3. 룰 엔진의 init() 호출 → 초기 game_states JSONB 생성
  4. game_states 테이블 INSERT
  5. rooms.status = 'playing' UPDATE
  ↓
Realtime → 모든 클라이언트:
  - rooms 변경 (status='playing') → RoomGameView로 전환
  - game_states 등장 → 게임 보드 렌더
  
─────────────────────────────────────────────

[플레이어가 액션 (주사위 굴리기 등)]
  ↓
프론트: POST /api/games/action { roomId, action: {...} }
  ↓
백엔드:
  1. 사용자 검증 + 본인 차례 검증
  2. 룰 엔진의 apply_action(state, action) 호출
  3. 룰 엔진이 새 state 반환 (또는 에러)
  4. game_states UPDATE (낙관적 락 또는 RPC)
  5. game_actions INSERT (히스토리)
  6. 종료 조건 체크 → 종료면 rooms.status='finished'
  ↓
Realtime → 모든 클라이언트: game_states 갱신, 게임판 즉시 반영
```

핵심 설계: **클라이언트는 절대 game_states를 직접 수정하지 않음**. 모든 변화는 백엔드 API 거침. RLS도 game_states UPDATE는 service_role만 허용.

---

## 4. 서브 스텝별 상세

### 서브 스텝 6.1: 백엔드 기반 + Supabase 연결

**목표**: FastAPI 서버를 띄우고, Supabase에 service_role로 접근. JWT 검증 미들웨어 작성.

**파일**:
| 파일 | 내용 |
|---|---|
| `app/config.py` | env 로드 (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JWT_SECRET) |
| `app/deps.py` | get_supabase(), get_current_user() 의존성 |
| `app/api/health.py` | /health (인증 없이) + /health/auth (인증 필요) |
| `app/main.py` | FastAPI 앱 + CORS + 라우터 등록 |
| `requirements.txt` | fastapi, uvicorn, supabase-py, pyjwt 등 |
| `.env.example` | 환경 변수 템플릿 |
| `rollup_v2-core/.env` | 실제 값 (gitignore) |

**환경 변수 (.env)**:
```
SUPABASE_URL=https://wpjhprnptanblspbjwuc.supabase.co
SUPABASE_ANON_KEY=...           # anon key (검증용 JWT)
SUPABASE_SERVICE_ROLE_KEY=...   # service role (쓰기용)
JWT_SECRET=...                  # Supabase Project Settings > API > JWT Secret
ALLOWED_ORIGINS=http://localhost:5173
```

**JWT 검증 흐름**:
1. 클라이언트가 supabase.auth 의 access_token 을 Authorization 헤더로 전송
2. FastAPI가 JWT_SECRET으로 검증 → user_id 추출
3. 의존성 `get_current_user`가 인증된 user_id 반환

**핵심 코드 패턴** (deps.py):
```python
import jwt
from fastapi import HTTPException, Depends, Request
from supabase import create_client

def get_supabase():
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

def get_current_user(request: Request) -> str:
    auth = request.headers.get("authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(401, "인증 필요")
    token = auth[7:]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"], audience="authenticated")
    except jwt.PyJWTError:
        raise HTTPException(401, "유효하지 않은 토큰")
    return payload["sub"]  # user.id
```

**프론트 .env**:
```
VITE_API_BASE_URL=http://localhost:8000
```

**API 클라이언트** (프론트):
```js
// src/lib/api.js
import { supabase } from './supabase'

export async function apiRequest(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  const token = session?.access_token
  
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options.headers,
    },
  })
  
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return { ok: false, error: data.detail || `HTTP ${res.status}` }
  }
  return { ok: true, data }
}
```

**동작 가능 상태**:
- 백엔드 `uvicorn app.main:app --reload` 실행
- `curl http://localhost:8000/health` → "ok"
- 프론트 콘솔에서 `apiRequest('/health/auth')` → 인증 OK 응답

---

### 서브 스텝 6.2: 게임 인프라 (registry + base)

**목표**: 게임 룰 엔진의 공통 인터페이스 정의. "더미 게임" 등록해서 인프라 검증.

**파일**:
| 파일 | 내용 |
|---|---|
| `app/games/base.py` | GameEngine 추상 클래스 (init, apply_action, is_finished, score) |
| `app/games/registry.py` | 게임 ID → 룰 엔진 매핑 |
| `app/games/dummy/__init__.py` | 더미 게임 (테스트용) |
| `app/games/dummy/engine.py` | DummyEngine 구현 |
| `app/schemas/game.py` | Pydantic 모델 (StartGameRequest, ActionRequest 등) |

**GameEngine 인터페이스**:
```python
from abc import ABC, abstractmethod
from typing import Any

class GameEngine(ABC):
    GAME_ID: str  # 'yacht', 'splendor', ...
    
    @abstractmethod
    def init_state(self, *, players: list[dict], options: dict) -> dict:
        """게임 시작 시 초기 state 반환. players=[{user_id, seat, ...}, ...]"""
        ...
    
    @abstractmethod
    def apply_action(self, state: dict, *, user_id: str, action: dict) -> dict:
        """액션 적용 후 새 state 반환. 잘못된 액션이면 ValueError."""
        ...
    
    @abstractmethod
    def is_finished(self, state: dict) -> bool:
        ...
    
    @abstractmethod
    def get_scores(self, state: dict) -> dict[str, int]:
        """{user_id: score} 반환. is_finished=True 일 때만 호출."""
        ...
    
    def get_current_player(self, state: dict) -> str | None:
        """현재 차례인 user_id. 자유 게임이면 None."""
        return state.get("current_player")
```

**더미 게임**:
- 단순한 클릭 게임. 각 플레이어가 차례로 "+1" 액션 → 점수 증가
- 10점 먼저 도달하면 승리
- Step 7에서 진짜 요트 다이스로 교체

**Registry**:
```python
from .dummy.engine import DummyEngine

ENGINES: dict[str, GameEngine] = {
    DummyEngine.GAME_ID: DummyEngine(),
}

def get_engine(game_id: str) -> GameEngine:
    if game_id not in ENGINES:
        raise ValueError(f"알 수 없는 게임: {game_id}")
    return ENGINES[game_id]
```

**동작 가능 상태**:
- pytest로 DummyEngine 단위 테스트
- init_state → apply_action → is_finished → get_scores 순서로 동작

---

### 서브 스텝 6.3: 시작 흐름 (프론트 → 백엔드)

**목표**: 호스트의 시작 버튼이 백엔드 API를 호출. 백엔드가 game_states 초기화. 모든 클라이언트 자동 전환.

**파일**:
| 파일 | 내용 |
|---|---|
| `app/api/games.py` | POST /api/games/start |
| `app/services/game_service.py` | start_game(roomId, userId) |
| `app/services/room_service.py` | get_room, get_players |
| `src/lib/api.js` | apiRequest 헬퍼 (서브 6.1에서 작성) |
| `src/core/room/room-actions.js` | startGame을 백엔드 호출로 교체 |
| `supabase/migrations/0008_game_states_rls.sql` | game_states UPDATE는 service_role만 |

**백엔드 startGame 흐름**:
```
1. 인증된 user_id 확인
2. 룸 조회 (status='waiting' 검증)
3. 호스트 검증
4. 모든 멤버 ready 검증
5. 룰 엔진 lookup
6. init_state(players, options) 호출
7. game_states INSERT (room_id, state, version=1)
8. rooms UPDATE (status='playing')
9. 200 OK
```

**프론트 startGame 변경**:
```js
// 기존: rooms.status='playing' 직접 UPDATE
// 신규: 백엔드 호출
import { apiRequest } from '../../lib/api'

export async function startGame({ roomId }) {
  return apiRequest('/api/games/start', {
    method: 'POST',
    body: JSON.stringify({ room_id: roomId }),
  })
}
```

**RLS 강화** (game_states):
- 기존: `game_states_select_member` (멤버만 조회)
- 추가: `game_states_no_client_write` (아무도 INSERT/UPDATE 불가, service_role만 가능)

```sql
-- INSERT/UPDATE/DELETE 정책 없음 = 모든 일반 사용자에게 거부
-- service_role 키는 RLS 우회하므로 백엔드만 쓸 수 있음
```

**동작 가능 상태**:
- 양쪽 창에서 대기실 → 호스트 시작 클릭
- 백엔드 로그: "[start_game] room=... user=..."
- DB: rooms.status='playing', game_states에 row 추가
- 양쪽 클라이언트: RoomGameView 로 전환 (Step 4의 placeholder 그대로)

---

### 서브 스텝 6.4: 액션 흐름 + Realtime 게임판

**목표**: 플레이어가 액션 → 백엔드 → game_states 갱신 → Realtime으로 모든 클라이언트 즉시 반영.

**파일**:
| 파일 | 내용 |
|---|---|
| `app/api/games.py` | POST /api/games/action |
| `app/services/game_service.py` | apply_action(roomId, userId, action) |
| `src/core/game/useGameState.js` | game_states Realtime 구독 훅 |
| `src/pages/room/RoomGameView.jsx` | 더미 게임판 (DummyGameBoard 사용) |
| `src/games/dummy/DummyGameBoard.jsx` | 더미 게임 UI (점수 + +1 버튼) |
| `src/core/game/game-actions.js` | sendAction 헬퍼 |
| `supabase/migrations/0009_game_actions_rls.sql` | game_actions INSERT는 service_role만 |

**백엔드 apply_action 흐름**:
```
1. 인증된 user_id 확인
2. 룸 조회 (status='playing' 검증)
3. 멤버 검증
4. game_states 조회 (현재 state + version)
5. 룰 엔진의 apply_action(state, user_id, action)
   - 본인 차례 검증, 액션 유효성 검증, state 변환
   - 실패 시 400
6. game_states UPDATE (state, version+1)
7. game_actions INSERT (히스토리)
8. 종료 체크: is_finished → rooms.status='finished' + scores 저장
```

**더미 게임판 UI** (Step 7에서 요트로 교체):
```
┌──────────────────────────────────────┐
│ 더미 게임                              │
│                                       │
│ 점수판:                                │
│   test1234:   3점                      │
│   test12345:  5점                      │
│                                       │
│ 현재 차례: test1234 (당신)             │
│ 목표: 10점 먼저 도달                    │
│                                       │
│            [+1 클릭]                   │
└──────────────────────────────────────┘
```

**useGameState 훅**:
```js
// src/core/game/useGameState.js
export function useGameState(roomId) {
  // 1. 마운트 시 fetch game_states
  // 2. Realtime 구독: game_states UPDATE
  // 3. Returns: { state, version, loading, error }
}
```

**동작 가능 상태**:
- 양쪽 창에서 더미 게임 진행 중
- 본인 차례에만 [+1] 활성
- 클릭 시 백엔드로 전송 → game_states 업데이트 → 양쪽 점수 즉시 반영
- 차례가 다음 사람으로 넘어감

---

### 서브 스텝 6.5: 게임 종료 + 결과 화면

**목표**: 종료 조건 → finished 상태 → 결과 화면 → 로비로 돌아가기.

**파일**:
| 파일 | 내용 |
|---|---|
| `app/services/game_service.py` | apply_action 끝에 종료 체크 + finalize |
| `src/pages/room/RoomFinishedView.jsx` | 결과 화면 (순위 + 코인 + 다시 하기) |
| `src/pages/RoomPage.jsx` | status='finished' 분기 추가 |
| `supabase/migrations/0010_game_results.sql` | (게임 결과 테이블 또는 컬럼 추가, Step 8 미리) |

**finalize 흐름** (백엔드):
```python
def finalize_if_finished(state, room):
    if not engine.is_finished(state):
        return False
    
    scores = engine.get_scores(state)
    
    # rooms 갱신
    supabase.table("rooms").update({
        "status": "finished",
        "finished_at": "now()",
    }).eq("id", room["id"]).execute()
    
    # game_states에 finalScores 저장
    supabase.table("game_states").update({
        "state": {**state, "finalScores": scores},
    }).eq("room_id", room["id"]).execute()
    
    # 코인 지급 (Step 8에서 본격) — 일단 placeholder
    # await grant_coins(scores)
    
    return True
```

**결과 화면**:
```
┌──────────────────────────────────────┐
│            🏆 게임 종료                │
│                                       │
│ 더미 게임                              │
│                                       │
│ ┌─ 1위 🥇 ──────────────────────┐    │
│ │ 👤 test12345    10점 +50 🪙   │    │
│ └────────────────────────────────┘    │
│ ┌─ 2위 🥈 ──────────────────────┐    │
│ │ 👤 test1234     7점  +10 🪙   │    │
│ └────────────────────────────────┘    │
│                                       │
│            [로비로 돌아가기]           │
└──────────────────────────────────────┘
```

코인 지급은 v1 일관성 있는 규칙: 1등 50, 2등 10, 그 외 5. 진짜 코인 시스템 (DB UPDATE) 은 Step 8에서.

**동작 가능 상태**:
- 더미 게임 종료 (10점 도달)
- finished 상태로 자동 전환
- 결과 화면 표시 (순위 + 점수)
- "로비로 돌아가기" 클릭 → 로비

---

## 5. 의존성 그래프

```
6.1 백엔드 기반 + 인증
  ↓
6.2 게임 인프라 (registry + 더미)
  ↓
6.3 시작 흐름 (프론트 → 백엔드)
  ↓
6.4 액션 흐름 + 게임판
  ↓
6.5 종료 + 결과 화면
```

각 서브가 명확히 검증 가능. 6.1에서 막히면 6.2 진행 불가.

---

## 6. 백엔드 환경 준비

### 사전 작업 (K가 6.1 시작 전)

1. **Python 3.12 설치** (이미 있으면 스킵)
2. **rollup_v2-core 폴더 위치 확인**: `C:\Users\kgj96\IdeaProjects\rollup_v2-core`
3. **터미널 두 개**:
   - 프론트: `cd rollup_v2-web && npm run dev`
   - 백엔드: `cd rollup_v2-core && uvicorn app.main:app --reload`
4. **VS Code / IntelliJ에서 Python 인터프리터 설정** (가상환경 권장)

### 가상환경 (권장)

```bash
cd rollup_v2-core
python -m venv .venv

# 활성화 (Windows)
.venv\Scripts\activate

# 또는 (macOS/Linux)
source .venv/bin/activate

pip install -r requirements.txt
```

### 환경 변수 (.env)

`.env.example`을 복사해서 `.env` 생성. K가 Supabase Dashboard에서 다음 값 복사:

| 변수 | 위치 |
|---|---|
| `SUPABASE_URL` | Project Settings > API > Project URL |
| `SUPABASE_ANON_KEY` | Project Settings > API > anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings > API > service_role secret |
| `JWT_SECRET` | Project Settings > API > JWT Settings > JWT Secret |

⚠️ **service_role 키는 매우 민감**. .env 절대 깃에 올리지 않기 (이미 .gitignore에 있음).

---

## 7. 데이터 모델 활용

### game_states 테이블 (이미 정의됨)

```sql
create table game_states (
    room_id uuid primary key references rooms(id) on delete cascade,
    state jsonb not null,        -- 게임 전체 상태
    version integer default 1,    -- 낙관적 락
    updated_at timestamptz default now()
);
```

`state` JSONB 구조는 게임마다 다름. 더미 게임 예:
```json
{
  "scores": {"user-id-1": 5, "user-id-2": 3},
  "current_player": "user-id-1",
  "turn": 4,
  "winner": null
}
```

### game_actions 테이블

```sql
create table game_actions (
    id bigserial primary key,
    room_id uuid not null references rooms(id) on delete cascade,
    user_id uuid references profiles(id),
    action jsonb not null,
    created_at timestamptz default now()
);
```

히스토리 / 디버깅 / 리플레이 (v2) 용. 모든 액션 기록.

---

## 8. RLS 강화

### 추가 정책 (Step 6.3에서)

```sql
-- game_states: 멤버만 SELECT (이미 있음)
-- INSERT/UPDATE 정책 없음 → 일반 사용자 차단
-- service_role은 RLS 우회

-- game_actions: 멤버만 SELECT (이미 있음)
-- INSERT 정책 없음 → 일반 사용자 차단
```

이미 0001/0002에서 정책이 비어있으면 자동으로 거부됩니다. 명시적으로 확인만 하면 됨.

---

## 9. UI 와이어프레임 (Step 6 결과)

### 게임 진행 중 (더미)
```
┌──────────────────────────────────────────────────────┐
│ [← 나가기] 🎮 더미 게임 #abc123 · 진행 중   👤test12 │
├──────────────────────────────────────────────────────┤
│                                       │              │
│  점수판                                │ 채팅          │
│  ─────                                │              │
│  1. test12345  ████░░░░░░  5/10        │ ─ 시작 ─    │
│  2. test1234   ███░░░░░░░  3/10        │ test12345  │
│                                       │ ㅎㅎ        │
│  현재 차례: test1234 (당신)            │              │
│                                       │              │
│         [+1 클릭]                      │              │
│                                       │              │
└──────────────────────────────────────────────────────┘
```

### 게임 종료 (결과)
```
┌──────────────────────────────────────────────────────┐
│ [← 나가기] 🎮 더미 게임 #abc123 · 종료     👤test12   │
├──────────────────────────────────────────────────────┤
│              🏆 게임 종료                              │
│                                                       │
│  ┌─ 🥇 1위 ──────────────────────────┐               │
│  │ 👤 test12345    10점     +50 🪙   │               │
│  └────────────────────────────────────┘               │
│  ┌─ 🥈 2위 ──────────────────────────┐               │
│  │ 👤 test1234      7점     +10 🪙   │               │
│  └────────────────────────────────────┘               │
│                                                       │
│              [로비로 돌아가기]                         │
└──────────────────────────────────────────────────────┘
```

---

## 10. 트러블슈팅 예상

| 상황 | 대응 |
|---|---|
| FastAPI 시작 시 "module not found" | 가상환경 활성화 + `pip install -r requirements.txt` |
| CORS 에러 | main.py의 `allow_origins`에 `http://localhost:5173` 추가 |
| JWT 검증 실패 ("Invalid audience") | `audience='authenticated'` 옵션 추가 |
| service_role로 INSERT 했는데 안 됨 | supabase 클라이언트가 service_role 키로 만들어졌는지 확인 |
| Realtime 이벤트 안 옴 (game_states) | publication에 game_states 등록 확인 |
| 백엔드 호출 시 401 | 프론트 access_token 만료. 새로고침 또는 자동 refresh |
| 액션 후 다른 클라이언트 화면 안 바뀜 | useGameState의 구독 + filter 확인 |

---

## 11. 작업 분담

| 항목 | 담당 |
|---|---|
| 가이드 문서 (이 문서) | Claude |
| 백엔드 코드 (Python) | Claude |
| 프론트엔드 코드 | Claude |
| 백엔드 실행 + 검증 | K |
| 양쪽 창 테스트 | K |
| .env 값 입력 | K (서브 6.1) |

---

## 12. v1에서 다루지 않는 것 (v2)

- 재접속 시 게임 상태 복원 (현재는 항상 최신 game_states를 fetch하므로 자연스럽게 OK)
- 액션 취소 (Undo)
- 리플레이 / 관전 모드
- AI 플레이어 (인원 부족 시 봇)
- 게임 도중 중단 / 일시정지
- 액션 시간 제한 (타이머)

---

## 13. 다음 단계

Step 7: 첫 게임 (요트 다이스)
- DummyEngine을 진짜 YachtEngine으로 교체
- 주사위 굴리기 / 점수표 채우기 UI
- 12라운드 진행 → 최종 점수 합산
