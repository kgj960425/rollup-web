# 스플렌더: 포켓몬 (Splendor: Pokémon)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2-4명 |
| 플레이 시간 | 30분 |
| 복잡도 | 1.8 |
| 구현 난이도 | 하 |
| 진행 상태 | v1 개발 대상 |

스플렌더 본판과 거의 동일한 룰. 보석 → 에너지, 카드 → 포켓몬, 귀족 → 트레이너로 테마 교체.

---

## 2. 본판과의 차이

룰은 동일. 다음만 다름:

| 본판 | 포켓몬 버전 |
|---|---|
| 보석 5색 + 황금 | 에너지 5종 + 무색 (조커) |
| 발전 카드 | 포켓몬 카드 |
| 귀족 | 트레이너 |
| 명성 점수 | 챔피언 포인트 |

추가 / 변형 룰이 있을 수 있음 (포켓몬 진화 등). 룰북 확인 필요. 현재 가정: **본판 룰 동일 + 카드만 교체**.

---

## 3. 구현 전략

### 3.1 코드 재사용

```
games/splendor/         # 본판 (코어 로직)
games/splendor-pokemon/ # 카드 데이터만 다른 버전
```

핵심 룰 (`rules.js`, `state.js`, `scoring.js`)은 splendor 폴더에서 import 또는 공통 모듈로 추출.

```js
// games/splendor-core/index.js (공통 룰)
export * from './rules'
export * from './state'
export * from './scoring'

// games/splendor/index.js
import * as core from '../splendor-core'
import { LEVEL_1, LEVEL_2, LEVEL_3, NOBLES } from './cards/base'
export const initialState = (n, seed, opts) => 
  core.initialState(n, seed, { LEVEL_1, LEVEL_2, LEVEL_3, NOBLES, ...opts })
// ...

// games/splendor-pokemon/index.js
import * as core from '../splendor-core'
import { POKEMON_LEVEL_1, POKEMON_LEVEL_2, POKEMON_LEVEL_3, TRAINERS } from './cards/base'
export const initialState = (n, seed, opts) => 
  core.initialState(n, seed, {
    LEVEL_1: POKEMON_LEVEL_1,
    LEVEL_2: POKEMON_LEVEL_2,
    LEVEL_3: POKEMON_LEVEL_3,
    NOBLES: TRAINERS,
    ...opts
  })
```

### 3.2 카드 데이터

```js
// games/splendor-pokemon/cards/base.js
export const POKEMON_LEVEL_1 = [
  {
    id: 'pkm_l1_001',
    level: 1,
    color: 'fire',           // 본판 'ruby'에 해당
    cost: { water: 1, grass: 1, electric: 1, psychic: 1 },
    points: 0,
    name: '파이리',
    image: '/games/splendor-pokemon/charmander.png'
  },
  // ...
]
```

### 3.3 색 매핑

| 본판 | 포켓몬 |
|---|---|
| diamond | normal (무색) |
| sapphire | water |
| emerald | grass |
| ruby | fire |
| onyx | psychic |
| gold | electric (?) |

(임시 매핑 — 실제 룰북에서 확인 후 수정)

---

## 4. UI 차이

스플렌더 UI를 그대로 쓰되 다음만 교체:
- 색 → 에너지 아이콘
- 카드 일러스트 → 포켓몬 이미지
- 귀족 일러스트 → 트레이너 이미지

```jsx
// 공통 컴포넌트 + 테마 prop
<SplendorBoard theme="pokemon" />
<SplendorBoard theme="default" />
```

theme에 따라 아이콘 / 색상 / 일러스트 매핑 변경.

---

## 5. 변형 룰 (확인 필요)

포켓몬 버전에 다음 같은 변형이 있을 수 있음:
- 진화 메커니즘 (1단계 포켓몬 → 2단계 시 보너스)
- 트레이너 효과
- 특수 에너지 카드

룰북 / BGG 확인 후 본판 룰 위에 추가 모듈로 구현.

```js
// games/splendor-pokemon/rules-extension.js
export function applyPokemonExtensions(state, action) {
  // 진화, 트레이너 효과 등
  return state
}
```

---

## 6. 개발 순서

스플렌더 본판이 완성된 후:

1. 공통 코어 추출 (`splendor-core/`)
2. 본판 게임이 코어 사용하도록 리팩토링
3. 포켓몬 카드 데이터 입력
4. 포켓몬 폴더 생성, 코어 + 카드 조합
5. 테마 (이미지 / 색) 적용
6. 변형 룰 있다면 추가

본판 코드의 80% 이상 재사용 가능. 가장 가성비 좋은 구현.

---

## 7. 개발 체크리스트

- [ ] 본판 완성 후 코어 추출
- [ ] 포켓몬 카드 데이터 입력
- [ ] 포켓몬 이미지 / 아이콘 에셋
- [ ] 색 ↔ 에너지 매핑
- [ ] 변형 룰 조사 / 구현
- [ ] 테마 적용 UI
- [ ] 동기화 검증
