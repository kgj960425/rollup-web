# Step 3: 프로필 + 설정 가이드

전체 단계: [implementation-plan.md](../implementation-plan.md)
와이어프레임: [profile.md](../ui/wireframes/profile.md), [settings.md](../ui/wireframes/settings.md) (작성 예정)

---

## 1. 목표

- 본인 프로필 보기 / 수정 (`/profile`)
- 환경 설정 (`/settings`)
- 닉네임 변경, 비밀번호 변경, 통계 조회

**완료 기준**: /profile에서 닉네임 변경하면 헤더의 닉네임도 즉시 갱신. /settings에서 테마/폰트 토글 즉시 반영 + 알림/사운드 등 옵션 저장.

---

## 2. 작업 파일 목록

```
src/
├── App.jsx                              # /profile, /settings 라우트 연결
├── core/
│   └── store/
│       └── settings-store.js            # 알림 / 사운드 / 모션 설정
├── lib/
│   └── profile.js                       # updateNickname / updatePassword / fetchUserStats 추가
└── pages/
    ├── ProfilePage.jsx                  # 통계 / 수정 / 계정 탭
    └── SettingsPage.jsx                 # 화면 / 알림 / 게임 카드
```

---

## 3. ProfilePage 구조

3개 탭으로 구성:

### 통계 탭
- 전체: 판 / 승 / 승률 / 누적 점수 (큰 숫자)
- 게임별 전적 리스트
- 데이터 없으면 EmptyState

### 프로필 수정 탭
- 닉네임 변경 (변경 후 저장 / 취소)
- 변경 시 중복 체크 → UPDATE
- 아바타 이미지 업로드는 v2

### 계정 탭
- 이메일 표시 (변경 불가)
- 비밀번호 변경 모달
- 로그아웃 / 계정 삭제 (v2 안내)

---

## 4. SettingsPage 구조

4개 카드:

### 화면
- 테마: 라이트 / 다크 / 시스템
- 글자 크기: 작게 / 보통 / 크게
- 미리보기

### 알림
- 본인 차례 알림
- 새 채팅 메시지
- 친구 입장 알림
- 알림 사운드

### 게임 / 인터랙션
- 카드 / 주사위 효과음
- 액션 흔들기 효과
- 모션 줄이기

### 채팅 (v2 추가 예정)
- 자체 이모티콘 자동 재생 등

저장 버튼 없음. 변경 즉시 LocalStorage에 저장 (Zustand persist).

---

## 5. settings-store

테마 / 폰트는 `theme-store.js` (이미 존재).
나머지 환경 설정은 `settings-store.js`.

```js
useSettingsStore() {
  notifyTurn: true,
  notifyChat: false,
  notifyJoin: false,
  notifySound: true,
  soundEffects: true,
  shakeEffects: true,
  reduceMotion: false,
  
  setOption: (key, value) => ...
}
```

---

## 6. 비밀번호 변경 흐름

```
사용자: 현재 비번 + 새 비번 + 확인 입력
  ↓
1. signInWithPassword(현재 비번) → 유효성 검증
  ↓
2. supabase.auth.updateUser({ password: 새 비번 })
  ↓
완료
```

---

## 7. 닉네임 변경 흐름

```
사용자: 새 닉네임 입력
  ↓
1. validateNickname (2-20자, 공백 X, 한글/영문/숫자/_/-)
  ↓
2. isNicknameTaken (본인 제외)
  ↓
3. UPDATE profiles SET nickname WHERE id = userId
  ↓
4. AuthProvider.refreshProfile() → 헤더 갱신
```

---

## 8. 통계 조회 (간이)

`fetchUserStats(userId)`:
- game_results에서 본인이 참여한 row 조회
- totalGames, wins, winRate, totalScore, byGame 계산
- v1은 게임 결과가 거의 없으므로 EmptyState 표시될 가능성 높음
- Step 8 (히스토리)에서 본격 사용

---

## 9. 작업 분담

| 작업 | 담당 | 상태 |
|---|---|---|
| 가이드 문서 (이 문서) | Claude | ✓ |
| settings-store.js | Claude (이미 존재) | ✓ |
| profile.js 보강 | Claude (이미 존재) | ✓ |
| ProfilePage.jsx | Claude (이미 존재) | ✓ |
| SettingsPage.jsx | Claude (이미 존재) | ✓ |
| App.jsx 라우트 연결 | Claude | ✓ |
| 동작 확인 | K | ☐ |

---

## 10. 테스트 시나리오

### 프로필
1. 헤더 → 아바타 → "내 정보" 클릭 → /profile
2. 통계 탭: 게임 0판이라 EmptyState 표시 확인
3. 프로필 수정 탭: 닉네임 변경 → 저장 → Toast → 헤더 닉네임 갱신
4. 계정 탭: 이메일 표시, 비밀번호 변경 모달

### 비밀번호 변경
1. 비밀번호 변경 모달
2. 현재 비번 + 새 비번 (6자 이상) + 확인 입력
3. 변경 클릭 → "비밀번호가 변경되었습니다" Toast
4. 로그아웃 후 새 비번으로 로그인 가능

### 설정
1. 헤더 → 아바타 → "설정" 클릭 → /settings
2. 테마 변경 (라이트 ↔ 다크) → 즉시 반영
3. 글자 크기 변경 → 즉시 반영
4. 알림 토글 변경 → 새로고침해도 유지
5. 모션 줄이기 ON → 모달 / 토스트 등 애니메이션 최소화

---

## 11. 트러블슈팅

### 11.1 닉네임 변경 후 헤더가 안 바뀜
→ updateNickname 후 refreshProfile 호출 확인. ProfilePage에서 `onSaved={refreshProfile}` 전달되어야 함.

### 11.2 비번 변경 시 "현재 비밀번호 올바르지 않음"
→ 입력 그대로인지 확인. 한글 키보드 모드에서 영문이 한글로 변환되는 경우 있음.

### 11.3 설정이 새로고침 시 사라짐
→ Zustand persist 동작 확인. localStorage에 `rollup-settings` 키 있는지.

---

## 12. 다음 단계

Step 4: 룸 시스템
- LobbyPage (룸 목록 / 만들기)
- RoomPage (대기실)
- Realtime 구독
