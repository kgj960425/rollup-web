# 채팅 시스템

룸 안에서 참가자들이 텍스트, 이모지, 사운드 효과음으로 소통하는 기능.

---

## 1. 범위

| 기능 | v1 | v2+ |
|---|---|---|
| 텍스트 메시지 | ✓ | |
| 인앱 이모지 피커 (유니코드) | ✓ | |
| 사운드 효과음 (정적 자산) | ✓ | |
| 시스템 메시지 (입장/퇴장 등) | ✓ | |
| 자체 호스팅 이모티콘 / 스티커 | | ✓ |
| 이미지 첨부 | | (검토) |
| 외부 GIF | | (검토 안 함) |

**v1 디자인 컨셉**: 카카오톡 모바일 입력란 참고. 단순한 한 줄 구조 `[input][😀][#사운드][전송]`. 게임 분위기를 살리는 사운드 효과음이 핵심 차별점.

---

## 2. 입력 영역 디자인

### 2.1 구조 (한 줄)

```
┌──────────────────────────────────────────────────┐
│ [입력란________________________] [😀] [#] [전송] │
└──────────────────────────────────────────────────┘
```

| 영역 | 동작 |
|---|---|
| 입력란 | 텍스트 입력. Enter 전송, Shift+Enter 줄바꿈 |
| 😀 (이모지) | 클릭 시 이모지 피커 토글 |
| # (사운드) | 클릭 시 사운드 피커 토글 |
| 전송 | 클릭 또는 Enter |

### 2.2 이모지 피커 펼친 상태

```
                          ┌────────────────────┐
                          │ 자주 쓰는           │
                          │ 😀 😂 👍 🎉 🔥 ✨  │
                          ├────────────────────┤
                          │ [😀][👋][❤][🎲]   │ ← 카테고리 탭
                          │                    │
                          │ 😀 😃 😄 😁 😆 😅 │
                          │ 😂 🤣 😊 😇 🙂 🙃 │
                          │ ...                │
                          └────────────────────┘
┌──────────────────────────────────────────────────┐
│ [입력란____________________] [😀✓] [#] [전송]   │
└──────────────────────────────────────────────────┘
```

- 입력란 위쪽으로 펼쳐짐
- 이모지 클릭 시 입력란에 추가, 피커는 닫지 않음 (여러 개 연속 선택 가능)
- 외부 클릭 또는 ESC로 닫힘

### 2.3 사운드 피커 펼친 상태

```
                          ┌────────────────────┐
                          │ 사운드 효과음       │
                          ├────────────────────┤
                          │ 👏 박수             │
                          │ 🎉 환호             │
                          │ 😂 폭소             │
                          │ 😱 비명             │
                          │ 🥁 드럼롤           │
                          │ 🔔 종소리           │
                          │ 💥 폭발             │
                          │ ⏰ 시간초과          │
                          │ 🚨 경고             │
                          │ ❓ 의문             │
                          └────────────────────┘
┌──────────────────────────────────────────────────┐
│ [입력란____________________] [😀] [#✓] [전송]   │
└──────────────────────────────────────────────────┘
```

- 사운드 항목 클릭 시:
  1. 즉시 본인 화면에서 재생 (미리듣기)
  2. 채팅에 사운드 메시지로 전송
  3. 다른 사람들에게 도착 → 자동 재생 (설정 ON일 때)
- 한 번 클릭하면 전송. 입력란에 누적되지 않음.

### 2.4 모바일 / 좁은 화면 (v2)

좁아지면 [😀]와 [#] 버튼을 [+] 하나로 통합 → 클릭 시 펼침. v1은 PC 전용이라 미고려.

---

## 3. 메시지 표시 디자인

### 3.1 카카오톡 스타일 말풍선

```
┌──────────────────────────────────┐
│ ─── test1234님이 입장 ───        │ ← 시스템 (가운데, 흐림)
│                                   │
│            오늘 좋은 게임 하자 🎮 │ ← 본인 (우측, 액센트 배경)
│                              19:23│
│                                   │
│ test12345                         │ ← 닉네임 (좌측 위)
│ ┌─────────┐                      │
│ │ ㅎㅎ ㅋ │                      │ ← 타인 (좌측, 회색 배경)
│ └─────────┘                      │
│ 19:24                            │
│                                   │
│ test12345                         │
│ ┌──────────────────┐              │
│ │ 👏 박수          │              │ ← 사운드 메시지
│ │ [▶ 재생]        │              │
│ └──────────────────┘              │
└──────────────────────────────────┘
```

| 메시지 종류 | 정렬 | 스타일 |
|---|---|---|
| 본인 텍스트 | 우측 | 액센트 배경, 둥근 말풍선 |
| 타인 텍스트 | 좌측 | 회색 배경 + 닉네임 위 |
| 시스템 | 가운데 | 작은 회색 텍스트, 가로선 강조 (선택) |
| 사운드 (본인) | 우측 | 액센트 배경 + 사운드명 + 재생 버튼 |
| 사운드 (타인) | 좌측 | 회색 배경 + 닉네임 + 사운드명 + 재생 버튼 |

### 3.2 시간 표시

- 메시지 옆에 작게 (HH:MM)
- 같은 사람이 1분 이내 연속 메시지면 시간 생략 (그루핑)
- 시스템 메시지엔 시간 안 붙임

---

## 4. 사운드 효과음 시스템

### 4.1 사운드 종류 (v1)

`public/sounds/` 폴더에 정적 mp3 파일로 포함:

| ID | 이름 | 아이콘 | 파일 |
|---|---|---|---|
| `applause` | 박수 | 👏 | applause.mp3 |
| `cheer` | 환호 | 🎉 | cheer.mp3 |
| `laugh` | 폭소 | 😂 | laugh.mp3 |
| `scream` | 비명 | 😱 | scream.mp3 |
| `drumroll` | 드럼롤 | 🥁 | drumroll.mp3 |
| `bell` | 종소리 | 🔔 | bell.mp3 |
| `boom` | 폭발 | 💥 | boom.mp3 |
| `tick` | 시간초과 | ⏰ | tick.mp3 |
| `siren` | 경고 | 🚨 | siren.mp3 |
| `huh` | 의문 | ❓ | huh.mp3 |

10개 시작. v2에서 추가 가능.

각 파일 1-3초, ~50-200KB. 총 1-2MB.

### 4.2 재생 흐름

```
사용자 A가 사운드 피커에서 "👏 박수" 클릭
  ↓
1. A의 화면: 즉시 본인 음량으로 재생 (미리듣기)
2. chat_messages INSERT (type='sound', metadata.soundId='applause')
  ↓
Realtime 이벤트 → 룸의 다른 모든 클라이언트
  ↓
3. B, C, ... 의 화면:
   - 채팅에 사운드 메시지 추가
   - 설정의 "다른 사람 효과음 듣기" ON이면 자동 재생
   - 메시지의 [▶ 재생] 버튼으로 다시 재생 가능
```

### 4.3 재생 제어

| 설정 | 위치 | 동작 |
|---|---|---|
| 효과음 음량 | settings | 0~100 슬라이더, 모든 효과음에 적용 |
| 게임 효과음 | settings | 카드/주사위 등 게임 액션 효과음 ON/OFF |
| 채팅 사운드 자동 재생 | settings | 다른 사람의 사운드 메시지 도착 시 자동 재생 ON/OFF |

OFF여도 메시지의 [▶ 재생] 버튼은 동작 (수동 재생). 본인이 재생하는 사운드는 항상 들림.

### 4.4 사운드 스팸 방지 (간단)

- 같은 사용자는 3초당 1회만 사운드 메시지 전송 가능 (클라이언트 측 throttle)
- 위반 시 "잠시 후 다시 시도해주세요" Toast
- 서버 측 검증은 v2 (악의적 사용자가 거의 없는 환경)

---

## 5. 데이터 모델

### chat_messages 테이블 (이미 정의됨)

```sql
create table chat_messages (
    id bigserial primary key,
    room_id uuid not null references rooms(id) on delete cascade,
    user_id uuid references profiles(id),
    type text not null default 'text',
    content text not null,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz not null default now()
);
```

### type별 의미

| type | 발신자 | content | metadata |
|---|---|---|---|
| `text` | 사용자 | "안녕하세요 🎲" (이모지 인라인) | `{}` |
| `sound` | 사용자 | "" (빈 문자열) | `{ "soundId": "applause" }` |
| `system` | 클라이언트 (v1) | "test1234님이 입장했습니다" | `{ "event": "join", "userId": "..." }` |

v1에서는 위 3종만. v2에서 `sticker`, `image` 등 추가.

---

## 6. 이모지 데이터

### 6.1 카테고리 (v1)

5개 카테고리:

| ID | 라벨 | 아이콘 | 개수 |
|---|---|---|---|
| `recent` | 최근 | 🕐 | 동적 (LocalStorage 16개) |
| `smileys` | 표정 | 😀 | ~60 |
| `gestures` | 손동작 | 👋 | ~30 |
| `symbols` | 기호 | ✨ | ~40 |
| `games` | 게임 | 🎲 | ~20 |

총 약 150-170개. 라이브러리 의존 없음.

### 6.2 게임 카테고리 특별

플랫폼 특성에 맞게 게임 관련 이모지:
🎲 🎰 🎯 🃏 🀄 🎴 ♠️ ♥️ ♦️ ♣️ ♟️ 🎮 🕹️ 👑 💎 🏆 🥇 🥈 🥉 🎖️ 🏅

### 6.3 자주 쓰는 (LocalStorage)

- `rollup-recent-emojis` 키
- 최대 16개
- 클릭할 때마다 맨 앞으로 이동 + 중복 제거
- 빈 상태에서는 인기 12개 (😀😂👍🎉🔥✨💯🎲❤️🤣😎🥺) 노출

---

## 7. Realtime 동기화

```js
const channel = supabase
  .channel(`room:${roomId}:chat`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'chat_messages',
    filter: `room_id=eq.${roomId}`,
  }, (payload) => {
    handleNewMessage(payload.new)
  })
  .subscribe()
```

새 메시지 도착 시:
1. 메시지 목록에 추가
2. 자동 스크롤 (사용자가 위로 스크롤 안 한 경우)
3. 사운드 메시지면 설정에 따라 재생
4. 페이지가 백그라운드면 알림 사운드 (선택, settings)

---

## 8. RLS / 권한

`0002_rls.sql` + `0003_fix_rls_recursion.sql`:

- `chat_select_member`: 룸 멤버만 조회
- `chat_insert_member`:
  - user_id = auth.uid() (본인 명의)
  - type ∈ ('text', 'gif', 'emoji') 허용 ← **v1에선 'sound', 'system' 추가 필요**

**필요 마이그레이션**: `0006_chat_message_types.sql` (Step 5.1 또는 5.4에서 추가)

```sql
drop policy if exists chat_insert_member on chat_messages;

create policy chat_insert_member on chat_messages
    for insert with check (
        user_id = auth.uid()
        and type in ('text', 'sound', 'system')
        and is_room_member(room_id, auth.uid())
    );
```

---

## 9. UI 위치 / 레이아웃

### 9.1 대기실

- 좌측 (참가자) : flex-1
- 우측 (채팅) : 360px 고정
- ChatPanel이 Step 4의 placeholder 자리 교체

### 9.2 게임 진행 중 (Step 7+)

- 좌측 (게임 보드) : flex-1
- 우측 (채팅) : 320-360px 고정
- 좁은 화면에선 Drawer 토글 (v2)

---

## 10. 구현 컴포넌트

```
src/core/chat/
├── chat-actions.js         # sendTextMessage, sendSoundMessage, sendSystemMessage, fetchRecentMessages
├── ChatPanel.jsx           # 컨테이너 (헤더 + 목록 + 입력)
├── MessageList.jsx         # 메시지 목록 + 자동 스크롤
├── MessageInput.jsx        # [input][😀][#][전송]
├── EmojiPicker.jsx         # 카테고리 탭 + 이모지 그리드
├── SoundPicker.jsx         # 사운드 효과음 목록
├── TextMessage.jsx         # 텍스트 메시지 말풍선
├── SoundMessage.jsx        # 사운드 메시지 (재생 버튼 포함)
├── SystemMessage.jsx       # 시스템 메시지
├── emoji-data.js           # 카테고리별 이모지
├── sound-data.js           # 사운드 효과음 정의
├── useChat.js              # Realtime 구독
├── useRecentEmojis.js      # LocalStorage 최근 이모지
└── useSoundPlayer.js       # HTMLAudioElement 풀, 음량/뮤트 제어
```

---

## 11. Settings 갱신

기존 `settings-store.js`에 추가:

```js
{
  // 기존
  notifyTurn, notifyChat, notifyJoin, notifySound,
  soundEffects,        // (기존: 게임 효과음)
  shakeEffects,
  reduceMotion,

  // 5.x에서 추가
  soundVolume: 70,            // 0~100
  chatSoundAutoplay: true,    // 다른 사람의 사운드 자동 재생
}
```

설정 페이지의 "사운드" 카드 (또는 "게임" 카드 분리):

```
사운드
├─ 음량              [────●────] 70
├─ 게임 효과음        [ON]   카드/주사위 등
└─ 채팅 사운드 자동 재생 [ON]  다른 사람의 사운드
```

---

## 12. 향후 (v2)

- 자체 호스팅 이모티콘 / 스티커 (상점에서 구매)
- 이미지 첨부 (Supabase Storage)
- 멘션 (@닉네임)
- 메시지 검색
- 메시지 길게 눌러서 답장 / 공감
- 음량 슬라이더 룸 안에서 빠른 토글

GIF는 외부 의존성(Tenor 등)이 있고 친구 환경엔 과하므로 검토 안 함.
