# 게임 화폐 시스템

게임 플레이로 코인 적립 → 상점에서 사용 (상점은 v1 이후 도입).

---

## 1. 화폐 단위

| 이름 | 설명 |
|---|---|
| 코인 | 게임 보상으로 획득 |

이름은 변경 가능 (Gold, Gem 등). 일단 코인으로 표기.

---

## 2. 데이터 모델

### profiles 확장

```sql
alter table profiles add column coins int not null default 0;
```

### 거래 로그

```sql
create table coin_transactions (
  id bigserial primary key,
  user_id uuid not null references profiles(id),
  amount int not null,                  -- 양수: 획득, 음수: 사용
  reason text not null,                 -- 'game_reward', 'purchase', 'admin_grant' 등
  reference_id uuid,                    -- game_result_id 등 (있다면)
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_coin_tx_user on coin_transactions(user_id, created_at desc);
```

거래 내역 추적용. 없어도 동작은 하지만 정산 / 디버그에 유용.

---

## 3. 적립 정책 (v1 초안)

### 기본 보상

| 조건 | 코인 |
|---|---|
| 게임 참가 (완주) | +5 |
| 1위 | +25 |
| 2위 | +10 |
| 3위 | +5 |
| 4위 이하 | +0 |

### 보너스

| 조건 | 코인 |
|---|---|
| 게임 시간 보너스 | +1 / 5분 (최대 +10) |
| 첫 플레이 (그 게임 처음) | +20 (일회성) |

### 페널티

| 조건 | 코인 |
|---|---|
| 도중 이탈 | -10 또는 0 (이탈은 음수 적립 대신 0으로 처리 권장) |

세부 수치는 운영하면서 조정. 처음엔 후하게 풀어야 모이는 재미.

---

## 4. 계산 로직 (백엔드)

게임 종료 시 백엔드에서 계산 + 분배:

```python
# app/services/coin_service.py

def calculate_rewards(
    game_type: str,
    scores: list[dict],          # [{seat, user_id, rank, score}, ...]
    duration_seconds: int,
    is_first_time: dict[str, bool],
) -> dict[str, int]:
    """user_id → coin amount"""
    rewards = {}
    
    rank_bonus = {1: 25, 2: 10, 3: 5}
    time_bonus = min(duration_seconds // 300, 10)
    
    for s in scores:
        user_id = s["user_id"]
        amount = 5  # 참가
        amount += rank_bonus.get(s["rank"], 0)
        amount += time_bonus
        if is_first_time.get(user_id, False):
            amount += 20
        rewards[user_id] = amount
    
    return rewards


def grant_rewards(supabase, rewards: dict[str, int], game_result_id: str):
    for user_id, amount in rewards.items():
        # profiles.coins += amount
        supabase.rpc('add_coins', {'p_user_id': user_id, 'p_amount': amount}).execute()
        # 거래 로그
        supabase.table('coin_transactions').insert({
            'user_id': user_id,
            'amount': amount,
            'reason': 'game_reward',
            'reference_id': game_result_id,
        }).execute()
```

### Postgres RPC (atomic update)

```sql
create or replace function add_coins(p_user_id uuid, p_amount int)
returns void
language plpgsql
security definer
as $$
begin
  update profiles set coins = coins + p_amount where id = p_user_id;
end;
$$;
```

---

## 5. UI 표시

### 5.1 상단 네비

```
... [상점]   💰 120  👤김길동 ▼
```

코인 아이콘 + 보유량.

### 5.2 게임 종료 결과 모달

```
┌─────────────────────────────┐
│      🎉 게임 종료            │
├─────────────────────────────┤
│ 1위 김길동(나) 21점  +35코인 │
│ 2위 박철수    18점  +20코인 │
├─────────────────────────────┤
│  당신의 보유 코인: 155       │
│                              │
│ [히스토리 보기] [로비로]     │
└─────────────────────────────┘
```

### 5.3 코인 카운트업 애니메이션

획득 시 숫자 증가 애니메이션 (Framer Motion `useCountUp`).

---

## 6. 상점 (v2 도입 예정)

판매 항목 후보:

| 카테고리 | 예시 | 가격 (코인) |
|---|---|---|
| 프로필 아바타 | 동물, 캐릭터 | 50-200 |
| 채팅 이모티콘 팩 | 시즌별 묶음 | 100-300 |
| 채팅 GIF (자체 호스팅) | 보드게임 짤 | 50-150 |
| 사운드 효과 | 카드 내는 소리 등 | 50-100 |
| 룸 테마 / 스킨 | 게임 보드 색상 | 200-500 |

상점 도입 시 추가 작성 예정.

---

## 7. 보안 / 부정 방지

### 7.1 클라이언트 직접 코인 조작 차단

- profiles 테이블에 RLS: 본인도 직접 UPDATE 불가
- 코인 증감은 RPC (`add_coins`) 또는 백엔드만 가능

### 7.2 게임 결과 위조 차단

- 백엔드가 게임 종료 판정 + 코인 분배
- 프론트는 결과 표시만

### 7.3 친구 간 어뷰징

- 5명 환경이라 큰 문제 아님
- 그래도 게임당 최소 시간 미만 종료 시 보상 0 (예: 1분 이내 끝나면 무효)

---

## 8. 운영 도구 (필요 시)

### 관리자 코인 지급

```sql
-- 운영자 직접 SQL
update profiles set coins = coins + 100 where nickname = '김길동';
insert into coin_transactions (user_id, amount, reason)
values ('user-id', 100, 'admin_grant');
```

### 통계

```sql
select 
  date_trunc('day', created_at) as day,
  sum(amount) as total_granted
from coin_transactions
where amount > 0
group by 1
order by 1 desc;
```

---

## 9. 구현 순서

### v1 단계
1. profiles에 coins 컬럼 추가
2. coin_transactions 테이블 추가
3. add_coins RPC
4. 백엔드 게임 종료 시 보상 계산 / 지급
5. 상단 네비에 코인 표시
6. 결과 모달에 보상 표시

### v2 (상점 도입 시)
- 상점 페이지 구현
- 구매 RPC (atomic 차감 + 인벤토리 추가)
- 인벤토리 테이블

---

## 10. 환경 변수 (선택)

조정 가능한 값들을 환경변수로 빼두면 운영 중 변경 쉬움:

```
COIN_REWARD_PARTICIPATE=5
COIN_REWARD_RANK_1=25
COIN_REWARD_FIRST_TIME=20
COIN_TIME_BONUS_PER_5MIN=1
COIN_TIME_BONUS_MAX=10
```

또는 DB의 `app_settings` 테이블에 저장.

v1: 코드에 상수로 두고, 필요하면 나중에 분리.
