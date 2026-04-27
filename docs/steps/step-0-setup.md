# Step 0: 인프라 셋업 가이드

K가 직접 따라할 수 있도록 작성한 단계별 가이드.

전체 단계: [implementation-plan.md](../implementation-plan.md)

---

## 0. 사전 준비

| 항목 | 비고 |
|---|---|
| GitHub 계정 | Supabase / Render 가입에 사용 |
| 신용/체크카드 | Supabase는 가입 시 카드 불필요. Render는 $1 인증 (Step 10에서) |
| Node.js 18+ | `node -v`로 확인 |

---

## 1. 작업 분담

| 작업 | 담당 | 상태 |
|---|---|---|
| Supabase 프로젝트 생성 | K | ✓ |
| SQL 마이그레이션 실행 | K | ✓ |
| RLS 정책 적용 | K | ✓ |
| Realtime 활성화 확인 | K | ✓ |
| Auth 설정 | K | ✓ |
| `.env` 작성 | K | ☐ |
| `.env.example` 보강 | Claude (완료) | ✓ |
| `src/lib/supabase.js` 보강 | Claude (완료) | ✓ |
| 마이그레이션 SQL 작성 | Claude (완료) | ✓ |
| 가이드 문서 (이 문서) | Claude (완료) | ✓ |

---

## 2. Supabase 프로젝트 생성

### 2.1 가입

1. https://supabase.com 접속
2. **Start your project** 클릭
3. GitHub 계정으로 가입 (또는 이메일)

### 2.2 새 프로젝트 만들기

대시보드에서 **New project** 클릭. 입력 항목:

| 항목 | 권장값 |
|---|---|
| Organization | 본인 계정 |
| Name | `rollup` (또는 원하는 이름) |
| Database Password | **강력한 비밀번호 생성 후 어딘가에 저장** (잃어버리면 복구 어려움) |
| Region | **Northeast Asia (Seoul)** |
| Pricing Plan | Free |

**Create new project** 클릭. 약 2분 대기.

### 2.3 키 확인

좌측 메뉴 **Settings (⚙️) > API** 또는 **Settings > API Keys** 에서:

| 항목 | 용도 | 보관 |
|---|---|---|
| Project URL | `VITE_SUPABASE_URL` | `.env` |
| Project API keys → `anon` `public` | `VITE_SUPABASE_ANON_KEY` | `.env` |
| Project API keys → `service_role` | 백엔드 전용 | **절대 프론트 노출 금지**. 백엔드 .env에만 |
| JWT Settings → Legacy JWT Secret | 백엔드 JWT 검증 | 백엔드 .env에만 |

> service_role 키와 Legacy JWT Secret는 지금은 메모만 해두고 Step 6 (백엔드 연결) 때 사용.
> Supabase 새 UI에서 JWT는 "JWT Keys" 메뉴 > **Legacy JWT Secret** 탭에 있음.

---

## 3. SQL 마이그레이션 실행

### 3.1 SQL Editor 열기

좌측 메뉴 **SQL Editor** 클릭.

### 3.2 0001_init.sql 실행

1. **+ New query** 클릭
2. 로컬 파일 `supabase/migrations/0001_init.sql` 전체 복사
3. SQL Editor에 붙여넣기
4. 우측 하단 **Run** 클릭 (또는 Ctrl+Enter)
5. 성공 메시지 확인 ("Success. No rows returned")

### 3.3 0002_rls.sql 실행

같은 방식으로 `0002_rls.sql` 실행.

### 3.4 검증

좌측 메뉴 **Table Editor** 에서 다음 9개 테이블이 보이는지 확인:

- profiles
- rooms
- room_players
- game_states
- game_actions
- game_turn_snapshots
- chat_messages
- game_results
- coin_transactions

각 테이블 클릭 시 우측 상단에 **RLS enabled** 표시되어야 함.

---

## 4. Realtime publication 확인

좌측 메뉴 **Database > Publications** 으로 이동.

`supabase_realtime` publication 클릭 → 다음 5개 테이블이 포함되어 있는지 확인:

- rooms
- room_players
- game_states
- game_actions
- chat_messages

`0002_rls.sql`이 자동으로 추가했으므로, 누락된 게 있으면 SQL 다시 실행하거나 UI에서 토글.

---

## 5. Auth 설정

### 5.1 인증 방식

좌측 메뉴 **Authentication > Sign In / Providers** :

- **Email** provider가 **Enabled** 상태인지 확인 (기본 ON)
- 다른 OAuth 제공자는 사용 안 함 (v1)

### 5.2 이메일 자동 확인

같은 페이지의 **User Signups** 영역 :

- **Confirm email** : **OFF로 변경 권장** (친구 5명 환경)
  - 기본은 ON이라 가입 시 이메일 인증 필요
  - 친구들 편의 위해 OFF (보안 약간 희생)
  - 이메일은 비밀번호 초기화 등 기본 기능에만 사용

### 5.3 비밀번호 정책

기본값 (6자 이상) 그대로 둬도 됨.

### 5.4 Site URL

**Authentication > URL Configuration** :

- **Site URL**: `http://localhost:5173` (개발용)
- **Redirect URLs** 에 `http://localhost:5173/**` 추가
- (Step 10 배포 후 프로덕션 도메인 추가)

---

## 6. .env 파일 작성

### 6.1 복사

프로젝트 루트에서:

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

### 6.2 값 채우기

`.env` 파일을 에디터로 열고:

```env
VITE_SUPABASE_URL=https://wpjhprnptanblspbjwuc.supabase.co     # 2.3에서 복사
VITE_SUPABASE_ANON_KEY=eyJhbGc...                              # 2.3에서 복사
VITE_API_BASE_URL=http://localhost:8000                         # 그대로
```

### 6.3 .gitignore 확인

`.gitignore`에 `.env`가 있는지 확인. 없으면 추가:

```
.env
.env.local
.env.*.local
```

---

## 7. 의존성 설치 및 동작 확인

### 7.1 설치

```bash
cd C:\Users\kgj96\IdeaProjects\rollup_v2-web
npm install
```

### 7.2 개발 서버 시작

```bash
npm run dev
```

http://localhost:5173 접속 → 컴포넌트 데모 화면 표시되어야 함.

### 7.3 Supabase 연결 테스트

브라우저 개발자 도구 (F12) > Console 탭에서:

```js
// 콘솔에 입력
const { data, error } = await window.supabase
  .from('profiles')
  .select('*')

console.log('data:', data)
console.log('error:', error)
```

> `window.supabase`가 없으면, App.jsx에서 임시로 `window.supabase = supabase`를 추가하거나 다음 단계 (Step 1: 인증)에서 검증.

기대 결과:
- `data: []` (빈 배열) — RLS가 정상 동작 + 테이블 존재
- `error: null`

또는 다음 단계로 바로 넘어가도 됨. Step 1에서 회원가입 해보면 자동 검증됨.

---

## 8. 백엔드 환경변수 (참고)

지금은 입력 안 해도 되지만, Step 6 (백엔드 연결) 때 필요한 값들:

`rollup_v2-core/.env`:

```env
SUPABASE_URL=https://wpjhprnptanblspbjwuc.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGc...                   # 2.3의 service_role 키
SUPABASE_JWT_SECRET=...                            # 2.3의 Legacy JWT Secret
ALLOWED_ORIGINS=http://localhost:5173
LOG_LEVEL=INFO
```

지금 메모해두고 Step 6에서 사용.

---

## 9. 완료 체크리스트

- [x] Supabase 프로젝트 생성 (서울 리전)
- [x] 0001_init.sql 실행 → 9개 테이블 생성 확인
- [x] 0002_rls.sql 실행 → 모든 테이블 RLS enabled
- [x] Realtime publication에 5개 테이블 포함 확인
- [x] Auth: Email 활성화, Confirm email OFF, Site URL 설정
- [ ] `.env` 작성 (3개 값)
- [ ] `npm install` + `npm run dev` 정상 시작
- [ ] (선택) Console에서 supabase 호출 → `data: []` 응답

모두 체크되면 **Step 0 완료**. 다음은 [Step 1: 인증 + 라우팅](./step-1-auth-routing.md) (작성 예정).

---

## 10. 트러블슈팅

### 10.1 SQL 실행 시 "permission denied"
→ Supabase SQL Editor에서 `service_role` 권한으로 실행되므로 발생하지 않아야 함. 발생하면 새 쿼리 창에서 다시 시도.

### 10.2 SQL 실행 시 "relation already exists"
→ 이미 일부 테이블이 만들어진 상태. `0001_init.sql`은 `if not exists` 사용해서 안전. `0002_rls.sql`은 `drop policy if exists`로 멱등.

### 10.3 npm install 실패
→ Node 버전 확인 (`node -v`). 18 이상 필요. nvm 사용 권장.

### 10.4 Console에서 supabase 호출 시 에러
- `relation "profiles" does not exist` → SQL 마이그레이션 미실행
- `JWT expired` → 로그인 안 한 상태에서 RLS 차단됨. 정상 (Step 1에서 해결)
- 네트워크 에러 → URL / 키 오타 확인

### 10.5 .env 변경 후 반영 안 됨
→ `npm run dev` 재시작 필요. Vite는 .env 변경 시 자동 재시작 안 함.

---

## 11. 다음 단계

Step 1: 인증 + 라우팅
- AuthProvider, ProtectedRoute
- /login, /signup 페이지 구현
- profiles 테이블에 신규 사용자 자동 INSERT
