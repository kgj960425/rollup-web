# 백엔드 아키텍처

## 1. 분리 이유

| 이유 | 설명 |
|---|---|
| 보안 | 게임 룰 검증을 서버에서. 클라이언트 조작 차단 |
| 처리 속도 | 복잡한 게임 로직을 한곳에서 빠르게 |
| 비공개 정보 통제 | 손패, 비공개 카드를 클라이언트에 흘리지 않음 |
| 결정론 보장 | 셔플 / 주사위를 서버가 결정 |

## 2. 스택

| 영역 | 기술 |
|---|---|
| 언어 | Python 3.12 |
| 프레임워크 | FastAPI |
| ASGI 서버 | Uvicorn |
| 데이터 검증 | Pydantic v2 |
| DB 클라이언트 | supabase-py |
| 인증 | Supabase JWT 검증 (PyJWT) |
| 패키지 관리 | pip + requirements.txt (Render 친화) |
| 배포 | **Render (Free tier)** |

## 3. 백엔드 책임

### 담당
- 게임 룰 검증 (액션 합법성)
- 게임 상태 갱신 (game_states UPDATE)
- 결정론 셔플 / 주사위
- 비공개 정보 분배 (각자 손패만)
- 시스템 메시지 발행
- 게임 결과 산정

### 비담당 (Supabase 직접)
- 인증 (Supabase Auth)
- 채팅 (chat_messages 직접 INSERT)
- 룸 생성 / 입장 (RLS로 충분)
- Realtime 구독 (프론트 ↔ Supabase)

## 4. 통신 흐름

```
[Frontend]                [Backend]              [Supabase]
    |                         |                      |
    |--- 로그인 ---------------|--------------------->|
    |<-- JWT ------------------|----------------------|
    |                         |                      |
    |--- 룸 생성 (직접) -------------------------------|
    |--- 채팅 (직접) ----------------------------------|
    |                         |                      |
    |--- 게임 액션 (POST) ---->|                      |
    |     + JWT 헤더           |--- 상태 조회 ------->|
    |                         |    (서비스 키)       |
    |                         |--- 룰 검증           |
    |                         |--- 상태 갱신 ------->|
    |                         |--- 액션 로그 ------->|
    |<-- 결과 응답 ------------|                      |
    |                         |                      |
    |<-- Realtime 이벤트 -----------------------------|
    |    (다른 클라이언트도)                          |
```

## 5. 인증

### Supabase JWT 검증

프론트가 Supabase Auth로 로그인 후 받은 JWT를 백엔드 요청 헤더에 포함:

```
Authorization: Bearer eyJhbGc...
```

백엔드는 Supabase JWT secret으로 서명 검증 후 `user_id` 추출.

### 권한 체크
- 액션 요청자가 룸 참가자인지
- 본인 차례인지
- 비공개 정보에 본인만 접근

## 6. 데이터 접근

### Supabase 서비스 키

백엔드는 **service_role** 키로 Supabase 접근. RLS 우회 가능.
- 환경변수에 저장
- 절대 프론트로 노출 금지

```python
from supabase import create_client
supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_SERVICE_KEY")
)
```

## 7. API 설계

### 게임 액션 (메인)

```
POST /games/action
Authorization: Bearer <JWT>
{
  "room_id": "...",
  "action_type": "PLAY_CARDS",
  "payload": { ... }
}

→ 200 { "success": true, "state_summary": {...} }
→ 400 { "error": "INVALID_ACTION", "reason": "..." }
```

### 게임 시작

```
POST /games/start
{ "room_id": "..." }
```

호스트만 호출 가능. 초기 상태 생성 + 시드 결정.

### 본인 비공개 정보 조회

```
GET /games/private/{room_id}

→ 200 { "hand": [...], "secret_objective": ... }
```

### 헬스체크

```
GET /health
→ 200 { "status": "ok" }
```

## 8. 룰 엔진 구조

게임별 룰 모듈 분리. 각 게임마다 동일한 인터페이스.

```python
# games/lexio/rules.py

def validate_action(state: dict, action: dict, player_seat: int) -> tuple[bool, str | None]:
    """액션 합법성 검증. (성공여부, 실패사유)"""

def apply_action(state: dict, action: dict, player_seat: int) -> dict:
    """액션 적용 후 새 상태 반환. validate 통과 후 호출."""

def initial_state(player_count: int, seed: int, options: dict) -> dict:
    """초기 상태 생성."""

def calculate_score(state: dict) -> dict:
    """점수 계산."""

def is_game_end(state: dict) -> bool:
    """종료 여부."""
```

게임 등록:
```python
# games/registry.py

from app.games import lexio, splendor, splendor_pokemon, splendor_duel

GAMES = {
    'lexio': lexio,
    'splendor': splendor,
    'splendor-pokemon': splendor_pokemon,
    'splendor-duel': splendor_duel,
}
```

## 9. 폴더 구조

```
rollup_v2-core/
├── app/
│   ├── main.py                # FastAPI 진입점
│   ├── config.py              # 환경변수 로드
│   ├── deps.py                # 의존성 주입 (auth, db)
│   ├── api/
│   │   ├── __init__.py
│   │   ├── games.py
│   │   └── health.py
│   ├── core/
│   │   ├── auth.py            # JWT 검증
│   │   ├── supabase_client.py
│   │   ├── shuffle.py         # 결정론 셔플
│   │   ├── rng.py             # 시드 기반 난수
│   │   └── exceptions.py
│   ├── games/
│   │   ├── __init__.py
│   │   ├── registry.py
│   │   ├── base.py            # 공통 인터페이스
│   │   ├── lexio/
│   │   ├── splendor/
│   │   ├── splendor_pokemon/
│   │   └── splendor_duel/
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── action.py
│   │   ├── game.py
│   │   └── room.py
│   └── services/
│       ├── game_service.py
│       └── room_service.py
├── tests/
├── docs/
├── .env.example
├── .gitignore
├── pyproject.toml
├── requirements.txt
├── render.yaml                # Render 배포 설정
└── README.md
```

## 10. 프론트와 룰 코드 공유 (한계)

Python 백엔드 + JS 프론트라서 룰 코드를 **공유할 수 없음**.

대안:
- **클라이언트 사전 검증**: 간단한 룰만 JS로 (UX 빠름). 진짜 검증은 서버.
- **서버 단독 검증**: 모든 룰은 서버에. 클라이언트는 UX만. **권장**.

## 11. Render 배포

### 11.1 무료 티어 한도 (2026.04 기준)

| 항목 | 한도 |
|---|---|
| RAM | 512MB |
| CPU | 0.1 (shared) |
| 대역폭 | 100GB/월 |
| 빌드 분 | 500/월 |
| 운영 시간 | 750시간/월 (풀타임 가능) |
| 슬립 | 15분 미사용 시 슬립, 첫 요청 시 약 1분 콜드 스타트 |

5명 친구 사용엔 충분.

### 11.2 배포 방식

**옵션 A: render.yaml (Infrastructure as Code)**
- 레포에 `render.yaml` 두면 자동 인식

**옵션 B: 대시보드 수동 설정**
- Render 대시보드에서 "New > Web Service" → GitHub 레포 연결

### 11.3 render.yaml 예시

```yaml
services:
  - type: web
    name: rollup-v2-core
    runtime: python
    region: singapore       # 서울에서 가까움
    plan: free
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn app.main:app --host 0.0.0.0 --port $PORT
    healthCheckPath: /health
    envVars:
      - key: SUPABASE_URL
        sync: false         # 대시보드에서 별도 입력
      - key: SUPABASE_SERVICE_KEY
        sync: false
      - key: SUPABASE_JWT_SECRET
        sync: false
      - key: ALLOWED_ORIGINS
        value: https://rollup-v2-web.web.app,http://localhost:5173
      - key: PYTHON_VERSION
        value: 3.12.0
```

### 11.4 Render 슬립 회피 (선택)

UptimeRobot으로 5분마다 `/health` 핑 → 슬립 방지.
- 단, 750시간/월 한도 안에서만 (한 달이 31일이면 744시간이라 빠듯)
- 친구들 안 쓸 땐 슬립 두고, 게임 시작 시 한 번 깨우는 게 더 안전

### 11.5 첫 배포 절차

1. GitHub에 `rollup_v2-core` 레포 푸시
2. Render 가입 (https://render.com), 신용카드 등록 ($1 인증)
3. New > Web Service → GitHub 연동 → 레포 선택
4. 자동으로 `render.yaml` 인식 또는 수동 설정
5. Environment Variables에서 Supabase 키 입력
6. Deploy
7. 약 5-10분 후 `https://rollup-v2-core.onrender.com` 같은 주소 발급

## 12. 환경 변수

```
# .env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...   # service_role 키 (절대 비공개)
SUPABASE_JWT_SECRET=...        # JWT 검증용
ALLOWED_ORIGINS=http://localhost:5173,https://rollup-v2-web.web.app
LOG_LEVEL=INFO
```

## 13. 보안 체크리스트

- [ ] CORS 설정: 허용된 origin만
- [ ] 서비스 키는 환경변수로만, 코드에 하드코딩 금지
- [ ] JWT 만료 / 서명 검증
- [ ] 입력 검증 (Pydantic)
- [ ] SQL 인젝션 방지 (supabase-py 사용)
- [ ] Rate limiting (slowapi)
- [ ] 에러 메시지에 민감 정보 노출 금지

## 14. 개발 단계

### Phase 0: 기본 인프라 (진행 중)
프로젝트 셋업, FastAPI hello world, Supabase 연결 확인.

### Phase 1: 인증 + 헬스체크 (1주)
JWT 검증 미들웨어, /health, /me

### Phase 2: 게임 시작 / 액션 라우터 (1-2주)
공통 라우터, 게임 등록 시스템

### Phase 3: 렉시오 룰 엔진 (2-3주)
첫 게임. 룰 / 상태 / 점수 구현 + 테스트

### Phase 4: 스플렌더 시리즈 (4-6주)
본판 → 포켓몬 → 대결

### Phase 5: 안정화 (지속)
Rate limiting, 로깅, 모니터링
