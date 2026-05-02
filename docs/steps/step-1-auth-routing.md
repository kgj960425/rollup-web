# Step 1: 인증 + 라우팅 가이드

전체 단계: [implementation-plan.md](../implementation-plan.md)
와이어프레임: [login.md](../ui/wireframes/login.md), [signup.md](../ui/wireframes/signup.md) (작성 예정)

---

## 1. 목표

- 회원가입 / 로그인 / 로그아웃 동작
- 로그인 안 한 사용자는 보호 페이지 접근 차단
- React Router 셋업
- profiles 테이블에 신규 사용자 자동 INSERT
- 헤더에 본인 닉네임 / 로그아웃 표시

**완료 기준**: 회원가입 → 자동 로그인 → 임시 홈 화면 → 로그아웃 → 로그인 페이지로 자동 이동.

---

## 2. 작업 파일 목록

```
src/
├── App.jsx                           # 라우터 셋업으로 교체
├── main.jsx                          # AuthProvider 추가
├── core/
│   └── auth/
│       ├── AuthProvider.jsx          # Context + 세션 관리
│       ├── useAuth.js                # 훅
│       ├── ProtectedRoute.jsx        # 비로그인 차단
│       └── auth-actions.js           # signIn / signUp / signOut 함수
├── lib/
│   └── profile.js                    # 닉네임 중복 체크 / INSERT
└── pages/
    ├── LoginPage.jsx
    ├── SignupPage.jsx
    └── HomePage.jsx                  # 임시 홈 (로그인 후)
```

---

## 3. 작업 분담

| 작업 | 담당 | 상태 |
|---|---|---|
| 가이드 문서 (이 문서) | Claude | ✓ |
| 코드 작성 (위 파일들) | Claude | ✓ |
| `npm install react-router-dom` | K | ☐ |
| 동작 확인 (회원가입 / 로그인) | K | ☐ |

---

## 4. 의존성

`react-router-dom` 추가. 이미 package.json에 있을 수 있음:

```bash
cd C:\Users\kgj96\IdeaProjects\rollup_v2-web
npm install react-router-dom@6
```

---

## 5. 인증 흐름

### 5.1 회원가입

```
사용자 입력 (이메일 / 비밀번호 / 닉네임 / 약관 동의)
  ↓
클라이언트 검증 (이메일 형식, 비번 6자, 닉네임 2-20자)
  ↓
닉네임 중복 체크 (profiles.select)
  ↓
supabase.auth.signUp({ email, password })
  ↓
성공 → user.id 받음
  ↓
profiles INSERT { id: user.id, nickname }
  ↓
세션 자동 저장 (Supabase가 처리)
  ↓
AuthProvider 세션 감지 → / 로 리다이렉트
```

### 5.2 로그인

```
사용자 입력 (이메일 / 비밀번호)
  ↓
supabase.auth.signInWithPassword({ email, password })
  ↓
성공 → 세션 저장
  ↓
AuthProvider 감지 → / 로 리다이렉트
```

### 5.3 로그아웃

```
헤더에서 "로그아웃" 클릭
  ↓
supabase.auth.signOut()
  ↓
AuthProvider 세션 감지 → /login 으로 리다이렉트
```

---

## 6. 라우트 구조

```
/                   → HomePage          (보호)
/login              → LoginPage         (공개, 로그인되어 있으면 / 리다이렉트)
/signup             → SignupPage        (공개, 로그인되어 있으면 / 리다이렉트)

(향후 추가)
/profile            → ProfilePage       (보호)
/settings           → SettingsPage      (보호)
/lobby              → LobbyPage         (보호)
/room/:id           → RoomPage          (보호)
...
```

---

## 7. AuthProvider 동작

전역 React Context로 세션 / 사용자 정보 공유.

```
앱 시작
  ↓
supabase.auth.getSession()       (저장된 세션 복원)
  ↓
session 있으면 → user 상태 설정
session 없으면 → 비로그인
  ↓
supabase.auth.onAuthStateChange  (이벤트 구독)
  ↓
SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED 등 자동 반영
```

---

## 8. 보호 페이지 (ProtectedRoute)

```jsx
<Route element={<ProtectedRoute />}>
  <Route path="/" element={<HomePage />} />
  <Route path="/profile" element={<ProfilePage />} />
  // ...
</Route>
```

ProtectedRoute는:
- 세션 로딩 중 → Spinner
- 비로그인 → `/login` 리다이렉트
- 로그인됨 → `<Outlet />` (자식 라우트 렌더)

---

## 9. profiles INSERT 정책

신규 가입자는 자동으로 profiles 테이블에 row 추가:

```sql
insert into profiles (id, nickname)
values (auth.uid(), '입력받은 닉네임');
```

RLS 정책:
- `profiles_insert_own`: `auth.uid() = id` 만 허용

따라서 가입 직후 본인이 본인 row를 INSERT 할 수 있음.

대안: PostgreSQL trigger로 auth.users INSERT 시 자동 profiles INSERT. v1은 단순함 위해 클라이언트에서 직접 처리.

---

## 10. 닉네임 중복 체크

```js
async function isNicknameTaken(nickname) {
  const { data } = await supabase
    .from('profiles')
    .select('id')
    .eq('nickname', nickname)
    .maybeSingle()
  return !!data
}
```

UI 흐름:
- 닉네임 입력 → blur 시 또는 가입 직전 검증
- 중복이면 Input error 표시
- 가입 시도 직전 한 번 더 체크 (race condition 대비)

---

## 11. 에러 처리

### Supabase Auth 에러

| 에러 코드 | 의미 | 사용자 메시지 |
|---|---|---|
| `invalid_credentials` | 이메일/비밀번호 틀림 | "이메일 또는 비밀번호가 올바르지 않습니다" |
| `email_already_registered` | 이미 가입된 이메일 | "이미 가입된 이메일입니다. 로그인해주세요" |
| `weak_password` | 비번 너무 약함 | "비밀번호는 6자 이상이어야 합니다" |
| 네트워크 / 기타 | - | "네트워크 오류. 잠시 후 다시 시도해주세요" |

화면 표시는 Toast.error.

### profiles INSERT 에러

| 상황 | 처리 |
|---|---|
| nickname unique 충돌 | "이미 사용 중인 닉네임" Toast (race condition) |
| 기타 | 일반 에러 토스트 + auth.signOut() 호출 (가입은 됐는데 profile 실패한 케이스 정리) |

---

## 12. 테스트 시나리오

Step 1 완료 후 다음 동작 확인:

### 가입 흐름
1. http://localhost:5173 접속 → /login 으로 리다이렉트되어야 함
2. /login → "회원가입" 링크 클릭 → /signup
3. 이메일 / 비번 / 닉네임 입력 + 약관 동의 → 가입 클릭
4. 가입 성공 → / 로 자동 이동 + "환영합니다" Toast
5. Supabase Dashboard > Authentication > Users 에 새 row 확인
6. Table Editor > profiles 에 새 row 확인

### 로그인 흐름
1. /login 페이지에서 이메일 / 비번 입력 → 로그인
2. 성공 → / 로 이동
3. 헤더에 본인 닉네임 표시

### 로그아웃 흐름
1. 헤더 우측 아바타 드롭다운 → "로그아웃"
2. /login 으로 자동 이동

### 보호 라우트
1. 로그아웃 상태에서 / 또는 임의 경로 → /login 으로 리다이렉트
2. 로그인 상태에서 /login → / 로 리다이렉트

---

## 13. 트러블슈팅

### 13.1 가입 후 profiles INSERT가 안 됨
→ RLS 정책 확인. `profiles_insert_own` 정책이 있어야 함.
→ Console에 "permission denied" 나오면 0002_rls.sql 재실행.

### 13.2 가입 후 즉시 로그인 안 되고 이메일 인증 요구
→ Authentication > Sign In / Providers > Confirm email 이 OFF인지 확인.

### 13.3 새로고침 시 로그아웃됨
→ supabase 클라이언트의 `persistSession: true` 옵션 확인.
→ localStorage에 `sb-*-auth-token` 키 있는지 확인.

### 13.4 라우트 변경 시 화면 안 바뀜
→ `<BrowserRouter>` 가 main.jsx 또는 App.jsx 최상단에 있는지 확인.
→ Vite 개발 서버는 `/login` 직접 접속 시 404가 안 나야 함 (자동 처리됨).

### 13.5 "Cannot find module 'react-router-dom'"
→ `npm install react-router-dom@6` 실행.

---

## 14. 다음 단계

Step 2: 공통 레이아웃
- AppHeader (메뉴 + 코인 + 프로필 드롭다운)
- AppLayout (헤더 + Outlet)
- 404 페이지
