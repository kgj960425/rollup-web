# 채팅 시스템

룸 안에서 참가자들이 텍스트와 이모지로 소통하는 기능.

---

## 1. 범위

| 기능 | v1 | v2+ |
|---|---|---|
| 텍스트 메시지 | ✓ | |
| 채팅창 내 이모지 피커 (유니코드) | ✓ | |
| 시스템 메시지 (입장 / 퇴장 등) | ✓ | |
| 자체 호스팅 이모티콘 / 스티커 (상점 구매) | | ✓ |
| 외부 GIF 검색 (Tenor 등) | (검토 안 함) | |

**v1 디자인 방향**: 카카오톡 / 디스코드처럼 채팅창 안에 😀 버튼 → 클릭하면 이모지 목록 → 선택해서 전송. 외부 의존성(Tenor 등) 없이 유니코드 이모지로만.

**v2 확장**: 상점 도입 시 자체 디자인 이모티콘 / 스티커 (카카오톡 유료 이모티콘 스타일). Supabase Storage에 저장.

---

## 2. 데이터 모델

`chat_messages` 테이블 (data-model.md 참고):

```sql
create table chat_messages (
    id bigserial primary key,
    room_id uuid not null references rooms(id) on delete cascade,
    user_id uuid references profiles(id),       -- null이면 시스템 메시지
    type text not null default 'text',          -- 'text' | 'emoji' | 'sticker' | 'system'
    content text not null,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz not null default now()
);
```

### type별 의미

| type | 발신자 | content 예시 | metadata |
|---|---|---|---|
| `text` | 사용자 | "안녕하세요 🎲" (이모지 인라인 포함) | - |
| `emoji` | 사용자 | "🎉🎲🔥" (큰 이모지로 단독 강조) | - |
| `sticker` | 사용자 (v2) | sticker_id | `{"itemId": "..."}` |
| `system` | 백엔드 (user_id null) | "김길동님이 입장했습니다" | - |

> v1에서는 `text` 하나로 통일해도 무방. 이모지는 텍스트 안에 자연스럽게 포함됨.
> `emoji` type은 단독 이모지 메시지를 크게 표시하고 싶을 때 분리 (선택).

---

## 3. UI 구성

### 3.1 채팅 패널 전체

```
┌──────────────────────────┐
│ 채팅                      │
├──────────────────────────┤
│ 김길동: 안녕! 🎲          │
│ 박철수: ㅎㅇㅎㅇ           │
│ ───────────────────       │
│ 시스템: 이영희가 입장      │
│ ───────────────────       │
│ 이영희: 모여라ㅋㅋ         │
│      🎉🔥           ←단독 │
│       이모지 큼            │
├──────────────────────────┤
│ [입력]        [😀] [전송] │
└──────────────────────────┘
```

### 3.2 이모지 피커

😀 버튼 클릭 시 채팅창 위로 팝업:

```
                      ┌───────────────────────┐
                      │ 자주 쓰는 이모지       │
                      │ 😀 😂 🤣 😊 😍 🥰    │
                      │ 👍 👏 🎉 🔥 ✨ 💯    │
                      ├───────────────────────┤
                      │ 카테고리 [표정][손동작][...]│
                      │                        │
                      │ 😀 😃 😄 😁 😆 😅    │
                      │ 😂 🤣 😊 😇 🙂 🙃    │
                      │ 😉 😌 😍 🥰 😘 😗    │
                      │  ...                   │
                      └───────────────────────┘
┌──────────────────────────────────────────┐
│ [입력]                    [😀] [전송]    │
└──────────────────────────────────────────┘
```

| 영역 | 설명 |
|---|---|
| 자주 쓰는 | 최근 10개 또는 인기 12개 (LocalStorage) |
| 카테고리 탭 | 표정 / 손동작 / 동물 / 음식 / 활동 / 사물 / 기호 |
| 그리드 | 8열 × N행 |
| 검색 (옵션) | v2에 추가 |

### 3.3 메시지 타입별 표시

| type | 정렬 | 스타일 |
|---|---|---|
| 텍스트 (본인) | 우측 | 액센트 배경, 둥근 말풍선 |
| 텍스트 (타인) | 좌측 | 회색 배경 + 닉네임 위에 표시 |
| 단독 이모지 | 좌/우 | 배경 없이 큰 사이즈 (text-3xl) |
| 시스템 | 가운데 | text-tertiary, 작게, 배경 없음 |

### 3.4 입력 인터랙션

- Enter로 전송, Shift+Enter로 줄바꿈
- 😀 버튼 클릭 → 피커 토글
- 피커에서 이모지 클릭 → 입력란에 추가 (커서 위치)
- 빈 입력에 단독 이모지 1~3개만 있고 전송 → `type: emoji` 로 저장 (큰 표시)
- 그 외는 `type: text`

---

## 4. 이모지 데이터

### 4.1 구현 방법 (v1)

라이브러리 없이 자체 데이터로:
- `src/core/chat/emoji-data.js` — 자주 쓰는 이모지 100~200개 정도를 카테고리별로 정의
- 유니코드 문자 그대로 사용 (이미지 X)

```js
// src/core/chat/emoji-data.js
export const EMOJI_CATEGORIES = [
  {
    id: 'recent',
    label: '최근',
    icon: '🕐',
    // LocalStorage에서 동적
  },
  {
    id: 'smileys',
    label: '표정',
    icon: '😀',
    emojis: ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓'],
  },
  {
    id: 'gestures',
    label: '손동작',
    icon: '👋',
    emojis: ['👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','🖕','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏'],
  },
  {
    id: 'symbols',
    label: '기호',
    icon: '✨',
    emojis: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','✨','⭐','🌟','💫','🔥','💥','💢','💯','💢','💦','💨','🎉','🎊','🎁','🎈'],
  },
  {
    id: 'games',
    label: '게임',
    icon: '🎲',
    emojis: ['🎲','🎰','🎯','🃏','🀄','🎴','♠️','♥️','♦️','♣️','♟️','🎮','🕹️','👑','💎','🏆','🥇','🥈','🥉','🎖️','🏅'],
  },
  // ... 더 추가
]
```

게임 사이트 특성에 맞게 **게임 카테고리** 추가 (🎲 🎰 🃏 ♠️ 🏆 등).

### 4.2 라이브러리 검토 (선택)

복잡한 검색 / 피부톤 변형 / 모든 카테고리 필요하면:
- `emoji-mart` — 가장 유명, 풍부한 기능
- `emoji-picker-react` — 가벼움

v1: 자체 구현 (단순, 의존성 없음). 친구 5명에 충분.

### 4.3 자주 쓰는 이모지 (LocalStorage)

```js
// useRecentEmojis.js
const KEY = 'rollup-recent-emojis'
const MAX = 16

export function useRecentEmojis() {
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]') }
    catch { return [] }
  })

  function record(emoji) {
    const next = [emoji, ...recent.filter(e => e !== emoji)].slice(0, MAX)
    setRecent(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  return { recent, record }
}
```

---

## 5. 실시간 동기화

Supabase Realtime으로 `chat_messages` 테이블 INSERT 구독:

```js
const channel = supabase
  .channel(`room:${roomId}:chat`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'chat_messages',
    filter: `room_id=eq.${roomId}`,
  }, (payload) => {
    addMessage(payload.new)
  })
  .subscribe()
```

같은 방에 있는 모든 클라이언트가 새 메시지 수신.

---

## 6. 시스템 메시지 발행 시점

백엔드 또는 클라이언트(트리거 권한 검증 후)가 INSERT:

| 시점 | 메시지 |
|---|---|
| 사용자 입장 | "{닉네임}님이 입장했습니다" |
| 사용자 퇴장 | "{닉네임}님이 나갔습니다" |
| 호스트 변경 | "{닉네임}님이 호스트가 되었습니다" |
| 게임 시작 | "게임이 시작됩니다" |
| 게임 종료 | "게임 종료 - 1위: {닉네임}" |
| 호스트 강퇴 | "{닉네임}님이 강퇴되었습니다" |

`user_id = null`, `type = 'system'`.

---

## 7. 메시지 길이 / 표시 제한

| 항목 | 제한 |
|---|---|
| 텍스트 메시지 | 500자 |
| 한 번에 표시 | 최근 100개 |
| 페이지네이션 | (필요 시 v2) |
| 이모지 단독 메시지 | 최대 5개 글자 (이모지)까지 큰 표시 |

---

## 8. 보안 / RLS

`0002_rls.sql`에 정의:

- 룸 참가자만 채팅 조회 (room_players에 등록되어 있어야)
- 본인 user_id로만 INSERT
- 시스템 메시지(user_id null)는 service_role(백엔드)만 INSERT
- 메시지 수정/삭제 불가 (정책 없음 = 차단됨)

---

## 9. 게임 화면에서 채팅

PC 환경 기준:
- 우측에 항상 보이는 패널 (320-400px)
- 좁아지면 Drawer로 토글 (v2)

상세는 `wireframes/room-game.md` 참고.

---

## 10. 구현 컴포넌트 (Step 5)

```
src/core/chat/
├── ChatPanel.jsx          # 컨테이너
├── MessageList.jsx        # 메시지 목록 + 자동 스크롤
├── MessageInput.jsx       # 입력 + 전송 + 이모지 버튼
├── EmojiPicker.jsx        # 이모지 피커 (카테고리 / 그리드 / 검색)
├── TextMessage.jsx        # 일반 텍스트 메시지
├── EmojiMessage.jsx       # 단독 이모지 메시지 (큰 표시)
├── SystemMessage.jsx      # 시스템 메시지
├── emoji-data.js          # 카테고리별 이모지 데이터
├── useChat.js             # Realtime 구독 + state
└── useRecentEmojis.js     # 최근 사용 이모지 (LocalStorage)
```

---

## 11. 향후 (v2)

상점 도입 시 자체 호스팅 콘텐츠:
- **이모티콘 팩** — 카카오톡 유료 이모티콘 같은 정적/움직이는 이미지
- **스티커** — 큰 이미지 메시지 (배경 없이)
- **사운드 효과음** — 채팅 시 짧은 효과음 재생 (옵션)

`chat_messages.type`에 `sticker` 추가하고 `metadata`에 `itemId` 저장. 클라이언트가 ID로 Supabase Storage에서 이미지 fetch.

```json
{
  "type": "sticker",
  "content": "",
  "metadata": {"itemId": "pack1_sticker_03"}
}
```

이모티콘 팩은 사용자가 코인으로 구매 → `user_inventory`에 저장 → 채팅에서 사용 가능.

외부 GIF 서비스(Tenor 등)는 친구 환경엔 과하므로 검토 안 함.
