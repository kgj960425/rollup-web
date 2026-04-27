# 피드백 효과

Framer Motion 기반 시각적 피드백 설계.

---

## 1. 효과 카탈로그

| 효과 | 트리거 | 구현 |
|---|---|---|
| 카드 흔들기 | 잘못된 카드 시도 | x축 좌우 진동 |
| 화면 흔들기 | 강한 액션 (피해 등) | 전체 컨테이너 진동 |
| 점수 카운트업 | 점수 획득 | useMotionValue로 보간 |
| 카드 등장 | 새 카드 | scale + opacity |
| 카드 비행 | 손패 → 필드 | x, y, rotate 키프레임 |
| 카드 뒤집기 | 카드 공개 | rotateY 180 |
| 토큰 떨어지기 | 점수 토큰 획득 | y 위에서 아래로 |
| 컨페티 | 승리 | canvas-confetti |
| 펄스 | 현재 차례 표시 | scale 반복 |
| 글로우 | 선택 가능 카드 | box-shadow 애니메이션 |

---

## 2. 공통 훅

### 2.1 useShake

```js
// hooks/useShake.js
import { useState, useCallback } from 'react'

export function useShake(duration = 500) {
  const [shaking, setShaking] = useState(false)
  
  const trigger = useCallback(() => {
    setShaking(true)
    setTimeout(() => setShaking(false), duration)
  }, [duration])
  
  return [shaking, trigger]
}
```

사용:
```jsx
const [shaking, shake] = useShake()

<motion.div
  animate={shaking ? { x: [0, -10, 10, -10, 10, 0] } : {}}
  transition={{ duration: 0.5 }}
>
  ...
</motion.div>

<button onClick={shake}>흔들기 테스트</button>
```

### 2.2 useScreenShake (전역)

```js
// hooks/useScreenShake.js
import { create } from 'zustand'

export const useScreenShake = create((set) => ({
  shaking: false,
  intensity: 1,
  shake: (intensity = 1, duration = 500) => {
    set({ shaking: true, intensity })
    setTimeout(() => set({ shaking: false }), duration)
  }
}))
```

App.jsx에서 전체를 motion.div로 감싸 적용:

```jsx
function App() {
  const { shaking, intensity } = useScreenShake()
  
  return (
    <motion.div
      animate={shaking ? {
        x: [0, -8 * intensity, 8 * intensity, -4 * intensity, 0],
        y: [0, 4 * intensity, -4 * intensity, 0]
      } : {}}
      transition={{ duration: 0.5 }}
    >
      <Routes>...</Routes>
    </motion.div>
  )
}
```

### 2.3 useCountUp

```js
// hooks/useCountUp.js
import { useMotionValue, useTransform, animate } from 'framer-motion'
import { useEffect } from 'react'

export function useCountUp(target, duration = 1) {
  const value = useMotionValue(0)
  const rounded = useTransform(value, Math.round)
  
  useEffect(() => {
    const controls = animate(value, target, { duration })
    return controls.stop
  }, [target, duration])
  
  return rounded
}
```

사용:
```jsx
function Score({ value }) {
  const display = useCountUp(value)
  return <motion.span>{display}</motion.span>
}
```

---

## 3. 카드 애니메이션

### 3.1 손패 → 필드 이동

소스 / 타겟 좌표를 알아야 함. `getBoundingClientRect`로 측정 후 차이 계산.

```jsx
function PlayCardAnimation({ card, fromRect, toRect, onDone }) {
  const dx = toRect.left - fromRect.left
  const dy = toRect.top - fromRect.top
  
  return (
    <motion.div
      initial={{ x: 0, y: 0, scale: 1 }}
      animate={{ x: dx, y: dy, scale: 1.1, rotate: 360 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      onAnimationComplete={onDone}
      style={{ position: 'fixed', top: fromRect.top, left: fromRect.left }}
    >
      <CardComponent card={card} />
    </motion.div>
  )
}
```

### 3.2 카드 뒤집기

```jsx
function FlipCard({ flipped, front, back }) {
  return (
    <div className="relative" style={{ perspective: 1000 }}>
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.4 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div style={{ backfaceVisibility: 'hidden' }}>
          {front}
        </div>
        <div style={{
          backfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          position: 'absolute', top: 0, left: 0
        }}>
          {back}
        </div>
      </motion.div>
    </div>
  )
}
```

### 3.3 카드 등장 (덱에서 뽑기)

```jsx
function DrawnCard({ card }) {
  return (
    <motion.div
      initial={{ scale: 0, rotate: -180, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    >
      <CardComponent card={card} />
    </motion.div>
  )
}
```

### 3.4 손패 정렬 (스태거)

```jsx
const container = {
  animate: { transition: { staggerChildren: 0.05 } }
}

const item = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 }
}

<motion.div variants={container} initial="initial" animate="animate" className="flex gap-2">
  {hand.map(card => (
    <motion.div key={card.id} variants={item}>
      <CardComponent card={card} />
    </motion.div>
  ))}
</motion.div>
```

---

## 4. 토큰 / 점수 효과

### 4.1 점수 획득

```jsx
function ScoreGain({ amount, x, y }) {
  return (
    <motion.div
      initial={{ x, y, opacity: 1, scale: 0.5 }}
      animate={{ y: y - 50, opacity: 0, scale: 1.5 }}
      transition={{ duration: 1 }}
      className="absolute text-yellow-400 font-bold text-2xl"
    >
      +{amount}
    </motion.div>
  )
}
```

### 4.2 토큰 떨어지기

```jsx
<motion.div
  initial={{ y: -100, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{ type: 'spring', stiffness: 100, damping: 10 }}
>
  <Token color="ruby" />
</motion.div>
```

---

## 5. 차례 표시 / 글로우

### 5.1 펄스 (현재 차례 플레이어)

```jsx
<motion.div
  animate={{ scale: [1, 1.05, 1] }}
  transition={{ duration: 1.5, repeat: Infinity }}
  className="ring-4 ring-indigo-400"
>
  <PlayerCard />
</motion.div>
```

### 5.2 선택 가능 카드 글로우

```jsx
<motion.div
  animate={{
    boxShadow: [
      '0 0 0 0 rgba(99, 102, 241, 0)',
      '0 0 20px 4px rgba(99, 102, 241, 0.5)',
      '0 0 0 0 rgba(99, 102, 241, 0)'
    ]
  }}
  transition={{ duration: 1.5, repeat: Infinity }}
>
  ...
</motion.div>
```

---

## 6. 승리 / 패배

### 6.1 컨페티

```bash
npm install canvas-confetti
```

```js
import confetti from 'canvas-confetti'

function celebrate() {
  confetti({
    particleCount: 200,
    spread: 70,
    origin: { y: 0.6 }
  })
}
```

### 6.2 결과 모달 등장

```jsx
<AnimatePresence>
  {gameEnded && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.5, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="bg-slate-800 rounded-2xl p-8"
      >
        <ResultContent />
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
```

---

## 7. 사운드와 결합 (선택)

피드백 효과는 시각만이 아니라 사운드와 함께 강화. v1 이후.

```js
const audio = new Audio('/sounds/card-play.mp3')
audio.play()
```

라이브러리: `howler.js`

---

## 8. 주의사항

### 성능
- 동시에 너무 많은 애니메이션 → 끊김
- 60fps 유지 위해 transform, opacity만 변경 (layout 트리거 피함)

### 접근성
- 사용자가 모션 줄이기 설정 켰을 때 애니메이션 비활성화

```js
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
```

### 일관성
- 같은 종류의 액션은 같은 효과
- 효과 길이 통일 (예: 카드 이동은 항상 0.5초)
