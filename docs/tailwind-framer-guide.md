# Tailwind CSS + Framer Motion 가이드

## Tailwind CSS

유틸리티 클래스로 스타일링. CSS 파일 안 쓰고 className에 직접.

### 자주 쓰는 클래스

**레이아웃**
- `flex`, `grid`, `block`, `hidden`
- `items-center` (세로 중앙), `justify-center` (가로 중앙)
- `gap-4` (간격)

**크기**
- `w-full`, `w-1/2`, `w-64` (256px)
- `h-screen` (화면 높이)
- `min-h-screen`

**여백**
- `p-4` (padding 16px), `px-4` (좌우), `py-2` (위아래)
- `m-4`, `mx-auto` (가로 중앙)

**색상**
- 배경: `bg-slate-900`, `bg-indigo-500`
- 글자: `text-white`, `text-slate-300`
- 테두리: `border border-slate-600`

**텍스트**
- `text-sm`, `text-lg`, `text-2xl`, `text-6xl`
- `font-bold`, `font-medium`

**기타**
- `rounded-lg` (모서리)
- `shadow-lg` (그림자)
- `hover:bg-indigo-600` (호버 효과)
- `transition` (부드러운 변화)

### 예시

```jsx
<button className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition">
  클릭
</button>
```

---

## Framer Motion

React 애니메이션 라이브러리.

### 기본 사용

```jsx
import { motion } from 'framer-motion'

<motion.div
  initial={{ opacity: 0, y: -20 }}    // 시작 상태
  animate={{ opacity: 1, y: 0 }}      // 끝 상태
  transition={{ duration: 0.3 }}      // 시간
>
  내용
</motion.div>
```

### 호버/탭 효과

```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  버튼
</motion.button>
```

### 흔들기 (보드게임 효과)

```jsx
const [shake, setShake] = useState(false)

<motion.div
  animate={shake ? {
    x: [0, -10, 10, -10, 10, 0],
    y: [0, 5, -5, 5, -5, 0]
  } : {}}
  transition={{ duration: 0.5 }}
  onAnimationComplete={() => setShake(false)}
>
  화면
</motion.div>

// 잘못된 행동 시
<button onClick={() => setShake(true)}>흔들기</button>
```

### 카드 뒤집기

```jsx
<motion.div
  animate={{ rotateY: flipped ? 180 : 0 }}
  transition={{ duration: 0.4 }}
  style={{ transformStyle: 'preserve-3d' }}
>
  <div style={{ backfaceVisibility: 'hidden' }}>앞면</div>
  <div style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>뒷면</div>
</motion.div>
```

### 카드 드래그 (손패 정렬, 카드 내기)

```jsx
<motion.div
  drag
  dragConstraints={{ left: 0, right: 300, top: 0, bottom: 0 }}
  dragElastic={0.2}
  whileDrag={{ scale: 1.1, zIndex: 10 }}
>
  카드
</motion.div>
```

### 리스트 애니메이션 (카드 등장/사라짐)

```jsx
import { motion, AnimatePresence } from 'framer-motion'

<AnimatePresence>
  {cards.map(card => (
    <motion.div
      key={card.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
    >
      {card.name}
    </motion.div>
  ))}
</AnimatePresence>
```

### 스태거 (순차 등장)

```jsx
const container = {
  animate: {
    transition: { staggerChildren: 0.1 }  // 0.1초씩 늦게
  }
}

const item = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 }
}

<motion.div variants={container} initial="initial" animate="animate">
  {cards.map(c => <motion.div variants={item} key={c.id}>...</motion.div>)}
</motion.div>
```

---

## 보드게임 활용 예시

### 카드 내는 동작

```jsx
<motion.div
  animate={{
    x: targetX,
    y: targetY,
    rotate: 360,
    scale: 1
  }}
  transition={{ duration: 0.5, ease: 'easeOut' }}
>
  카드
</motion.div>
```

### 점수 카운트업

```jsx
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'

const count = useMotionValue(0)
const rounded = useTransform(count, Math.round)

useEffect(() => {
  animate(count, score, { duration: 1 })
}, [score])

<motion.span>{rounded}</motion.span>
```

### 잘못된 액션 피드백

```jsx
<motion.div
  animate={{ x: [0, -10, 10, 0] }}
  transition={{ duration: 0.3 }}
  className="border-2 border-red-500"
>
  카드
</motion.div>
```

---

## 참고

- Tailwind 공식: https://tailwindcss.com
- Framer Motion 공식: https://www.framer.com/motion/
- Tailwind 치트시트: https://nerdcave.com/tailwind-cheat-sheet
