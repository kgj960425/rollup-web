# Step 5: 채팅 (텍스트 + 이모지 + 사운드) 가이드

전체 단계: [implementation-plan.md](../implementation-plan.md)
관련 아키텍처: [chat-system.md](../architecture/chat-system.md)

---

## 1. 목표

- 룸 안에서 텍스트 채팅
- 카카오톡 모바일 스타일 입력란: `[input][😀][#][전송]`
- 인앱 이모지 피커 (5개 카테고리, 150+개)
- **사운드 효과음 시스템** (👏 박수, 🎉 환호 등 10종)
- 시스템 메시지 (입장 / 퇴장 / 호스트 변경 / 게임 시작)
- Realtime 동기화

**완료 기준**:
- 두 창에서 같은 룸에 있을 때 채팅 즉시 동기화
- 이모지 / 사운드 피커 동작
- 사운드 메시지 도착 시 자동 재생 (설정 ON)
- Step 4의 채팅 placeholder가 실제 ChatPanel로 교체됨

---

## 2. 작업 분할 (5개 서브 스텝)

| 서브 | 이름 | 시간 | 동작 가능 상태 |
|---|---|---|---|
| 5.1 | 데이터 + 액션 + RLS 보강 | 1-2시간 | chat-actions, emoji-data, sound-data, RLS 정책 |
| 5.2 | 텍스트 채팅 + Realtime | 3-4시간 | 양쪽 창 텍스트 채팅 즉시 동기화 |
| 5.3 | 이모지 피커 | 2시간 | 카카오톡 스타일 이모지 피커 |
| 5.4 | 사운드 효과음 | 2-3시간 | 사운드 피커 + 재생 + Settings 추가 |
| 5.5 | 시스템 메시지 | 1-2시간 | 입장/퇴장/호스트변경/시작 자동 메시지 |

총 9-13시간. 각 서브마다 동작 검증.

---

## 3. 서브 스텝별 상세

### 서브 5.1: 데이터 + 액션 + RLS 보강

**목표**: 채팅 관련 정적 데이터 정의 + DB 액션 함수 작성 + RLS 보강.

**파일**:
| 파일 | 내용 |
|---|---|
| `supabase/migrations/0006_chat_message_types.sql` | RLS의 type 허용 목록 갱신 |
| `src/core/chat/chat-actions.js` | sendText, sendSound, sendSystem, fetchRecentMessages |
| `src/core/chat/emoji-data.js` | 5개 카테고리, 150+개 이모지 |
| `src/core/chat/sound-data.js` | 10개 효과음 메타 |
| `public/sounds/*.mp3` | 사운드 파일 (10개) |

**RLS 갱신 핵심**:
```sql
drop policy if exists chat_insert_member on chat_messages;
create policy chat_insert_member on chat_messages
    for insert with check (
        user_id = auth.uid()
        and type in ('text', 'sound', 'system')
        and is_room_member(room_id, auth.uid())
    );
```

**chat-actions 핵심**:
```js
async function sendTextMessage({ roomId, userId, content }) { ... }
async function sendSoundMessage({ roomId, userId, soundId }) { ... }
async function sendSystemMessage({ roomId, userId, content, event }) {
  // v1: 클라이언트가 본인 명의로 INSERT (type='system')
  // 즉, 본인이 일으킨 사건만 시스템 메시지로 발행
}
async function fetchRecentMessages(roomId, limit=100) { ... }
```

**sound-data 구조**:
```js
export const SOUNDS = [
  { id: 'applause', name: '박수', icon: '👏', file: '/sounds/applause.mp3' },
  { id: 'cheer',    name: '환호', icon: '🎉', file: '/sounds/cheer.mp3' },
  // ...
]
```

**사운드 파일 준비**:
- v1은 정적 자산. `public/sounds/` 에 mp3 10개 배치
- 각 1-3초, 50-200KB
- **K가 직접 준비** 또는 Claude가 무료 효과음 사이트 추천 (Pixabay, freesound 등)

**동작 가능 상태**:
- SQL 적용됨
- 데이터 / 액션 함수 사용 가능
- 사운드 파일 배치됨 (개별 파일 재생 테스트만)

---

### 서브 5.2: 텍스트 채팅 + Realtime

**목표**: 채팅 패널을 RoomWaitingView 우측에 추가. 텍스트 입력 → 전송 → 양쪽 화면 즉시 표시.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/chat/useChat.js` | Realtime 구독 훅 |
| `src/core/chat/ChatPanel.jsx` | 컨테이너 (헤더 + 목록 + 입력) |
| `src/core/chat/MessageList.jsx` | 메시지 목록 + 자동 스크롤 |
| `src/core/chat/MessageInput.jsx` | `[input][😀][#][전송]` (이모지/사운드 버튼은 5.3, 5.4에서) |
| `src/core/chat/TextMessage.jsx` | 텍스트 말풍선 (본인 우측 / 타인 좌측) |
| `src/pages/room/RoomWaitingView.jsx` | placeholder를 ChatPanel로 교체 |

**MessageInput 디자인**:
```jsx
<div className="flex items-end gap-1 p-2 border-t">
  <textarea autoGrow ... />
  <button onClick={...}>😀</button>   {/* 5.3에서 활성화 */}
  <button onClick={...}>#</button>    {/* 5.4에서 활성화 */}
  <button>전송</button>
</div>
```

5.2 시점에서는 😀 / # 버튼은 disabled로 두고 5.3, 5.4에서 활성화.

**동작 가능 상태**:
- 두 창 채팅 즉시 동기화
- 본인 메시지 우측 / 타인 좌측 말풍선
- 자동 스크롤 (하단)

---

### 서브 5.3: 이모지 피커

**목표**: 😀 버튼 클릭 시 카카오톡 스타일 이모지 피커 펼침.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/chat/EmojiPicker.jsx` | 카테고리 탭 + 그리드 |
| `src/core/chat/useRecentEmojis.js` | LocalStorage 최근 16개 |
| `src/core/chat/MessageInput.jsx` | 😀 버튼 활성화 |

**UI**:
- 입력란 위쪽으로 펼침
- 카테고리 탭: 자주 / 표정 / 손동작 / 기호 / 게임
- 이모지 클릭 → 입력란 커서 위치에 추가, 피커는 닫지 않음
- 외부 클릭 또는 ESC로 닫힘
- 같은 시점에 사운드 피커 열려있으면 자동 닫힘

**동작 가능 상태**: 이모지 피커로 텍스트 메시지에 이모지 입력.

---

### 서브 5.4: 사운드 효과음

**목표**: # 버튼 클릭 시 사운드 피커. 클릭 시 즉시 재생 + 메시지 전송 + 다른 사람 자동 재생.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/chat/SoundPicker.jsx` | 사운드 목록 (10개) |
| `src/core/chat/SoundMessage.jsx` | 사운드 메시지 말풍선 (재생 버튼) |
| `src/core/chat/useSoundPlayer.js` | Audio 풀 + 음량/뮤트 제어 |
| `src/core/chat/MessageInput.jsx` | # 버튼 활성화 |
| `src/core/store/settings-store.js` | soundVolume, chatSoundAutoplay 추가 |
| `src/pages/SettingsPage.jsx` | "사운드" 카드 추가 (음량 슬라이더 + 토글) |

**UI**:
- 사운드 피커: 카테고리 탭 없이 단일 목록 (10개)
- 항목 클릭 시 즉시 본인 화면에서 미리듣기 + 메시지 전송
- 메시지에 [▶ 재생] 버튼

**재생 흐름**:
```
SoundPicker에서 "👏 박수" 클릭
  ↓
1. useSoundPlayer.play('applause') → 본인 음량으로 재생
2. sendSoundMessage(roomId, 'applause') → DB INSERT
  ↓
Realtime → 다른 클라이언트
  ↓
3. SoundMessage 컴포넌트 mount
4. 설정 chatSoundAutoplay=ON 이면 useSoundPlayer.play 호출
```

**Settings 추가**:

```
사운드
├─ 음량                    [────●────] 70
├─ 게임 효과음              [ON]    카드/주사위 등
└─ 채팅 사운드 자동 재생    [ON]    다른 사람의 사운드
```

**스팸 방지**: 같은 사용자 3초당 1회 (클라이언트 throttle).

**동작 가능 상태**:
- 사운드 피커로 효과음 전송
- 다른 창에서 자동 재생
- 메시지 [재생] 버튼으로 다시 재생
- Settings에서 음량 / 자동 재생 제어

---

### 서브 5.5: 시스템 메시지

**목표**: 입장 / 퇴장 / 호스트 변경 / 게임 시작 시 자동으로 시스템 메시지.

**파일 / 변경**:
| 파일 | 변경 |
|---|---|
| `src/core/chat/SystemMessage.jsx` | 시스템 메시지 컴포넌트 |
| `src/core/chat/MessageList.jsx` | type='system' 분기 |
| `src/core/room/room-actions.js` | createRoom / joinRoom / leaveRoom / startGame 끝에 sendSystemMessage 호출 |

**시스템 메시지 발행 (v1: 클라이언트가 본인 명의로)**:

| 시점 | 발행 주체 | 메시지 |
|---|---|---|
| 룸 만들기 | 호스트 | "{닉네임}님이 룸을 만들었습니다" |
| 사용자 입장 | 입장한 본인 | "{닉네임}님이 입장했습니다" |
| 사용자 퇴장 | 나가는 본인 | "{닉네임}님이 나갔습니다" |
| 호스트 변경 | (RPC가 알아서 / v1엔 생략 OR 새 호스트가 발행) | (5.5에서 결정) |
| 게임 시작 | 호스트 | "게임이 시작됩니다" |

**SystemMessage 디자인**:
```
─────────────────────────────────────
        test1234님이 입장했습니다
─────────────────────────────────────
```
- 가운데 정렬
- 작은 회색 텍스트
- 양옆에 가로선 (선택)

**동작 가능 상태**: 입장/퇴장/시작 시 양쪽 채팅에 시스템 메시지 즉시 표시.

---

## 4. 의존성 그래프

```
5.1 데이터 + 액션 + RLS
  ↓
5.2 텍스트 채팅 + Realtime
  ↓
5.3 이모지 피커
  ↓
5.4 사운드 효과음
  ↓
5.5 시스템 메시지
```

---

## 5. 작업 분담

| 항목 | 담당 |
|---|---|
| 가이드 문서 (이 문서) | Claude |
| 코드 작성 | Claude |
| **사운드 mp3 파일 준비 (10개)** | **K (또는 Claude가 다운로드 가이드)** |
| 동작 검증 (양쪽 창) | K |

---

## 6. 사운드 파일 준비 안내 (K 작업)

### 옵션 A: K가 직접 준비

무료 효과음 사이트:
- https://pixabay.com/sound-effects/ (저작권 자유, 가입 불필요)
- https://freesound.org/ (가입 필요, CC 라이선스)
- https://mixkit.co/free-sound-effects/

다음 10개 파일을 준비해서 `public/sounds/` 에 배치:
- applause.mp3 (박수)
- cheer.mp3 (환호)
- laugh.mp3 (폭소)
- scream.mp3 (비명)
- drumroll.mp3 (드럼롤)
- bell.mp3 (종소리)
- boom.mp3 (폭발)
- tick.mp3 (시간초과)
- siren.mp3 (경고)
- huh.mp3 (의문)

### 옵션 B: 일단 빈 파일로 시작

5.4 시점에 사운드 파일 없이 코드만 먼저. 사운드 ID로 메시지 전송은 동작하지만 재생은 무음.
실제 mp3 파일은 나중에 추가.

**권장**: 옵션 B. 5.4에서 코드 동작 확인 후, 만족스러우면 K가 천천히 효과음 파일 수집.

---

## 7. 트러블슈팅 예상

| 상황 | 대응 |
|---|---|
| 메시지 INSERT 시 "권한 거부" | 0006 RLS 마이그레이션 적용 확인. type 허용 목록 |
| Realtime 이벤트 안 옴 | publication에 chat_messages 등록 확인 |
| 메시지 도착해도 자동 스크롤 안 됨 | useEffect로 messages.length 감지 + scrollIntoView |
| 사운드 안 들림 | 브라우저 자동 재생 정책. 사용자 첫 인터랙션 후에만 재생 가능 |
| 사운드 여러 개 동시 재생 | useSoundPlayer가 Audio 풀 관리, 동시 재생 OK |
| 이모지가 깨짐 | 시스템 폰트 + UTF-8 (이미 OK일 것) |

---

## 8. 다음 단계

Step 6: 게임 인프라
- 백엔드 (FastAPI) 룸 → 게임 화면 전환 흐름
- game_states 초기화
- 백엔드 룰 엔진 연결
- v1 첫 게임 (요트 다이스) 준비
