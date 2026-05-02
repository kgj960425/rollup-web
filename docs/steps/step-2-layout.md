# Step 2: 공통 레이아웃 가이드

전체 단계: [implementation-plan.md](../implementation-plan.md)

---

## 1. 목표

- 보호 페이지 전체에 적용되는 공통 헤더 (AppHeader) 분리
- 페이지 셸 (AppLayout) 도입 - 헤더 + 본문 영역
- 게임 진행 시 사용할 별도 헤더 (GameHeader) 미리 준비
- 404 페이지 추가
- 라우트 구조를 layout 단위로 정리

**완료 기준**: 어떤 보호 페이지로 이동해도 동일한 헤더가 표시됨. HomePage의 본문만 깔끔하게 변경.

---

## 2. 작업 파일 목록

```
src/
├── App.jsx                           # 라우트에 AppLayout 추가
├── core/
│   └── layout/
│       ├── AppHeader.jsx             # 글로벌 헤더 (메인 네비 + 프로필)
│       ├── AppLayout.jsx             # 보호 페이지 공통 레이아웃
│       └── GameHeader.jsx            # 게임 진행 중 헤더 (미리 준비, 사용은 Step 7)
└── pages/
    ├── HomePage.jsx                  # 임시 헤더 제거, 본문만
    └── NotFoundPage.jsx              # 404
```

---

## 3. AppHeader 구조

와이어프레임 (`docs/ui/wireframes/README.md`) 참고:

```
┌──────────────────────────────────────────────────────────────────┐
│ Rollup    [로비][도감][히스토리][상점]      💰120  👤김길동 ▼    │
└──────────────────────────────────────────────────────────────────┘
                                                          └─ 내 정보
                                                          └─ 설정
                                                          └─ 로그아웃
```

| 영역 | 동작 |
|---|---|
| 좌측 로고 | 클릭 시 `/` |
| 가운데 메뉴 | 로비 / 도감 / 히스토리 / 상점 (NavLink, 활성 강조) |
| 우측 코인 | "💰 120" 텍스트 (profile.coins 표시) |
| 우측 프로필 | Avatar + 닉네임 + 드롭다운 |
| 드롭다운 | 내 정보 / 설정 / 로그아웃 |

v1에서 일부 페이지(/profile, /settings, /lobby 등)는 미구현 상태이므로 이동만 하고 placeholder로.

---

## 4. AppLayout

```
<AppLayout>
  ├─ <AppHeader />
  └─ <Outlet />     ← 자식 라우트 (HomePage 등)
</AppLayout>
```

---

## 5. 라우트 구조 변경

### 변경 전 (Step 1)

```jsx
<Route element={<ProtectedRoute />}>
  <Route path="/" element={<HomePage />} />
</Route>
```

### 변경 후 (Step 2)

```jsx
<Route element={<ProtectedRoute />}>
  <Route element={<AppLayout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/profile" element={<HomePage />} />     {/* 임시: 같은 페이지 */}
    <Route path="/settings" element={<HomePage />} />    {/* 임시 */}
    <Route path="/lobby" element={<HomePage />} />       {/* 임시 */}
    {/* ... */}
  </Route>
</Route>
```

`/profile`, `/settings`, `/lobby`, `/games`, `/history`, `/shop` 등은 Step 3+ 에서 실제 페이지로 교체.
지금은 모두 HomePage로 라우팅만 해두고 헤더 동작만 검증.

---

## 6. 게임 진행 중 헤더 (별도)

게임 화면은 메인 네비를 숨기고 다른 헤더 사용:

```
┌──────────────────────────────────────────────────────────────────┐
│ [← 룸 나가기]   요트 다이스 #4번방            👤김길동           │
└──────────────────────────────────────────────────────────────────┘
```

GameHeader 컴포넌트로 미리 만들어두고, 실제 사용은 Step 7 (요트 다이스)에서.

---

## 7. 작업 분담

| 작업 | 담당 |
|---|---|
| 가이드 문서 (이 문서) | Claude |
| 코드 작성 | Claude |
| 동작 확인 | K |

---

## 8. 테스트 시나리오

Step 2 완료 후 다음 동작 확인:

1. 로그인 후 `/` 접속 → 새로운 헤더(메인 네비) 표시
2. 헤더의 "로비" 클릭 → `/lobby` 이동 (HomePage 본문 표시)
3. "도감" 클릭 → `/games` 이동 (HomePage 본문 표시)
4. 활성 메뉴가 시각적으로 강조 (현재 페이지 표시)
5. 우상단 코인 "💰 0" 표시
6. 우상단 아바타 클릭 → 드롭다운 (내 정보 / 설정 / 로그아웃)
7. 로그아웃 → /login
8. 존재하지 않는 경로 접속 (예: `/nonexistent`) → 404 페이지

---

## 9. 다음 단계

Step 3: 프로필 + 설정
- ProfilePage (통계, 프로필 수정, 계정)
- SettingsPage (테마, 폰트, 알림 등)
