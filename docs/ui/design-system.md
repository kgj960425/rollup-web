# 디자인 시스템

Rollup의 시각적 토대. 컬러 / 폰트 / 간격 / 컴포넌트 토큰 정리.

---

## 1. 디자인 원칙

| 원칙 | 의미 |
|---|---|
| 모던 라이트 (기본) | Notion 풍, 깔끔하고 정돈된 느낌 |
| 라이트 / 다크 토글 | 설정에서 변경. 시스템 설정 따라가기 옵션 |
| 시스템 폰트 | 다운로드 없음, OS 기본 폰트 중 둥근 것 |
| 사용자 조정 가능 | 폰트 크기 설정 (작게 / 보통 / 크게) |
| 절제된 컬러 | 회색 톤 위주 + 액센트 컬러 최소화 |
| 명확한 위계 | 크기 / 굵기 / 색으로 정보 위계 표현 |

---

## 2. 컬러 시스템

### 2.1 토큰 명명

CSS 변수로 정의해 라이트 / 다크 모드 토글 가능. Tailwind에서 임의값 / extend로 사용.

| 토큰 | 용도 |
|---|---|
| `--bg-primary` | 메인 배경 |
| `--bg-secondary` | 카드 / 패널 배경 |
| `--bg-tertiary` | 호버 / 강조 배경 |
| `--bg-elevated` | 모달 / 드롭다운 배경 |
| `--border-default` | 기본 테두리 |
| `--border-subtle` | 옅은 테두리 |
| `--text-primary` | 주요 텍스트 |
| `--text-secondary` | 보조 텍스트 |
| `--text-tertiary` | 약한 텍스트 (placeholder 등) |
| `--text-disabled` | 비활성 |
| `--accent` | 강조 (버튼 / 링크) |
| `--accent-hover` | 강조 호버 |
| `--accent-text` | 강조 위 텍스트 |
| `--success` | 성공 / 승리 |
| `--danger` | 에러 / 패배 |
| `--warning` | 경고 |
| `--info` | 정보 |

### 2.2 라이트 모드 (Notion 풍)

```css
:root,
[data-theme="light"] {
  /* 배경 */
  --bg-primary: #ffffff;
  --bg-secondary: #f7f7f5;        /* Notion 톤 */
  --bg-tertiary: #efefed;
  --bg-elevated: #ffffff;
  
  /* 테두리 */
  --border-default: #e3e2e0;
  --border-subtle: #ededec;
  
  /* 텍스트 */
  --text-primary: #37352f;        /* Notion 본문 */
  --text-secondary: #787774;
  --text-tertiary: #9b9a97;
  --text-disabled: #c3c2c0;
  
  /* 액센트 (절제된 인디고) */
  --accent: #4f46e5;
  --accent-hover: #4338ca;
  --accent-text: #ffffff;
  
  /* 시멘틱 */
  --success: #16a34a;
  --danger: #dc2626;
  --warning: #d97706;
  --info: #2563eb;
  
  /* 그림자 */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.10);
}
```

### 2.3 다크 모드 (모던 다크)

```css
[data-theme="dark"] {
  /* 배경 */
  --bg-primary: #1a1a1a;
  --bg-secondary: #232323;
  --bg-tertiary: #2d2d2d;
  --bg-elevated: #2a2a2a;
  
  /* 테두리 */
  --border-default: #3a3a3a;
  --border-subtle: #2e2e2e;
  
  /* 텍스트 */
  --text-primary: #e8e8e8;
  --text-secondary: #a3a3a3;
  --text-tertiary: #737373;
  --text-disabled: #525252;
  
  /* 액센트 */
  --accent: #6366f1;
  --accent-hover: #818cf8;
  --accent-text: #ffffff;
  
  /* 시멘틱 */
  --success: #22c55e;
  --danger: #ef4444;
  --warning: #f59e0b;
  --info: #3b82f6;
  
  /* 그림자 (다크에선 약하게) */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
}
```

### 2.4 게임 전용 컬러

게임마다 카드 / 보석 색은 별도 팔레트. 라이트/다크 무관하게 동일.

```css
:root {
  /* 스플렌더 보석 */
  --gem-diamond: #ffffff;
  --gem-sapphire: #2563eb;
  --gem-emerald: #16a34a;
  --gem-ruby: #dc2626;
  --gem-onyx: #1f2937;
  --gem-gold: #f59e0b;
  --gem-pearl: #fbbf24;
  
  /* 렉시오 슈트 */
  --suit-black: #1f2937;
  --suit-red: #dc2626;
  --suit-yellow: #eab308;
  --suit-green: #16a34a;
  
  /* 요트 다이스 */
  --dice-bg: #ffffff;
  --dice-border: #1f2937;
  --dice-pip: #1f2937;
  
  /* 게임 결과 */
  --rank-gold: #f59e0b;
  --rank-silver: #94a3b8;
  --rank-bronze: #b45309;
}

[data-theme="dark"] {
  /* 다크 모드에서 일부 색 조정 */
  --suit-black: #6b7280;       /* 너무 어두우면 안 보임 */
  --gem-onyx: #4b5563;
  --dice-bg: #2a2a2a;
  --dice-border: #e8e8e8;
  --dice-pip: #e8e8e8;
}
```

---

## 3. 타이포그래피

### 3.1 폰트 패밀리

OS 기본 폰트 중 모서리가 둥근 것을 우선 사용. 다운로드 없음.

```css
:root {
  --font-sans:
    'Apple SD Gothic Neo',          /* macOS / iOS - 둥글고 부드러움 */
    'Segoe UI Variable',             /* Windows 11 */
    'Segoe UI',                      /* Windows - 둥근 라틴 */
    'Malgun Gothic',                 /* Windows - 한글 */
    'Helvetica Neue',
    -apple-system,
    BlinkMacSystemFont,
    system-ui,
    sans-serif;
  
  --font-mono:
    'SF Mono',
    'Consolas',
    'Liberation Mono',
    Menlo,
    monospace;
}
```

### 3.2 폰트 크기 (사용자 조정)

설정에서 작게 / 보통 / 크게 선택. body의 base font-size를 변경하면 rem 단위 모두 비율 유지.

```css
:root {
  --font-size-base: 16px;     /* 기본값 */
}

[data-font-size="small"] {
  --font-size-base: 14px;
}

[data-font-size="medium"] {
  --font-size-base: 16px;
}

[data-font-size="large"] {
  --font-size-base: 18px;
}

html {
  font-size: var(--font-size-base);
}
```

### 3.3 사이즈 토큰 (rem 기준)

| 토큰 | 크기 (medium 기준) | 용도 |
|---|---|---|
| `text-xs` | 0.75rem (12px) | 보조 정보 |
| `text-sm` | 0.875rem (14px) | 작은 본문 |
| `text-base` | 1rem (16px) | 본문 (기본) |
| `text-lg` | 1.125rem (18px) | 강조 본문 |
| `text-xl` | 1.25rem (20px) | 작은 제목 |
| `text-2xl` | 1.5rem (24px) | 섹션 제목 |
| `text-3xl` | 1.875rem (30px) | 페이지 제목 |
| `text-4xl` | 2.25rem (36px) | 큰 제목 |
| `text-5xl` | 3rem (48px) | 영웅 |

폰트 크기 설정 변경 시 모든 값이 비율 유지하며 변경.

### 3.4 폰트 굵기

| 토큰 | 값 | 용도 |
|---|---|---|
| `font-normal` | 400 | 본문 기본 |
| `font-medium` | 500 | 강조 본문 |
| `font-semibold` | 600 | 작은 제목 |
| `font-bold` | 700 | 큰 제목, 버튼 |

산세리프 모던에서는 굵기 차이로 위계 표현. 너무 가는 (300) 굵기는 가독성 위해 회피.

### 3.5 줄 높이 (line-height)

| 토큰 | 값 | 용도 |
|---|---|---|
| `leading-tight` | 1.25 | 큰 제목 |
| `leading-snug` | 1.375 | 작은 제목 |
| `leading-normal` | 1.5 | 본문 |
| `leading-relaxed` | 1.625 | 긴 본문 |

---

## 4. 간격 (Spacing)

Tailwind 기본 spacing 사용. 4px 단위.

| 토큰 | px | 용도 |
|---|---|---|
| `0` | 0 | |
| `0.5` | 2 | 미세 조정 |
| `1` | 4 | 매우 좁음 |
| `2` | 8 | 좁음 |
| `3` | 12 | 작은 간격 |
| `4` | 16 | 기본 간격 |
| `5` | 20 | |
| `6` | 24 | 섹션 안쪽 |
| `8` | 32 | 섹션 사이 |
| `10` | 40 | |
| `12` | 48 | 큰 섹션 |
| `16` | 64 | 페이지 가로 패딩 |
| `20` | 80 | 매우 큰 간격 |

### 4.1 가이드라인

- 카드 안쪽 패딩: 4-6 (16-24px)
- 버튼 안쪽: 가로 4 (16px), 세로 2 (8px)
- 입력 필드: 가로 3 (12px), 세로 2 (8px)
- 섹션 사이: 6-8 (24-32px)
- 페이지 좌우 여백: 6-8 (24-32px) 모바일 기준 (PC는 더 큼)

---

## 5. 둥근 모서리 (Border Radius)

| 토큰 | px | 용도 |
|---|---|---|
| `rounded-none` | 0 | |
| `rounded-sm` | 2 | 매우 미세 |
| `rounded` | 4 | 기본 |
| `rounded-md` | 6 | 입력 / 작은 요소 |
| `rounded-lg` | 8 | 버튼, 카드 |
| `rounded-xl` | 12 | 큰 카드 |
| `rounded-2xl` | 16 | 모달 |
| `rounded-3xl` | 24 | 매우 큰 카드 |
| `rounded-full` | 9999px | 원형 (아바타, 토큰) |

전반적으로 `rounded-lg` (8px) 위주. 모달 / 큰 컨테이너는 `rounded-xl` ~ `rounded-2xl`.

---

## 6. 그림자

CSS 변수로 정의 (모드별 다름).

| 토큰 | 용도 |
|---|---|
| `shadow-sm` | 입력, 작은 카드 |
| `shadow-md` | 일반 카드, 드롭다운 |
| `shadow-lg` | 모달, 토스트 |

라이트 모드: 옅은 회색 그림자
다크 모드: 검정 그림자 (덜 보임, 약함)

---

## 7. 모션 / 애니메이션

| 토큰 | duration | 용도 |
|---|---|---|
| `transition-fast` | 150ms | 호버, 토글 |
| `transition-base` | 200ms | 기본 |
| `transition-slow` | 300ms | 모달 등장, 페이지 전환 |
| `transition-game` | 500-700ms | 카드 이동, 주사위 굴림 |

이징:
- 일반 UI: `ease-out` 또는 `ease-in-out`
- 게임 액션: `ease-out` (자연스러운 감속)
- 강조: `cubic-bezier(0.34, 1.56, 0.64, 1)` (살짝 튕김)

---

## 8. Tailwind 설정 통합

### 8.1 tailwind.config.js

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--bg-tertiary)',
          elevated: 'var(--bg-elevated)',
        },
        border: {
          default: 'var(--border-default)',
          subtle: 'var(--border-subtle)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
          disabled: 'var(--text-disabled)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          text: 'var(--accent-text)',
        },
        success: 'var(--success)',
        danger: 'var(--danger)',
        warning: 'var(--warning)',
        info: 'var(--info)',
        // 게임 전용
        gem: {
          diamond: 'var(--gem-diamond)',
          sapphire: 'var(--gem-sapphire)',
          emerald: 'var(--gem-emerald)',
          ruby: 'var(--gem-ruby)',
          onyx: 'var(--gem-onyx)',
          gold: 'var(--gem-gold)',
          pearl: 'var(--gem-pearl)',
        },
        suit: {
          black: 'var(--suit-black)',
          red: 'var(--suit-red)',
          yellow: 'var(--suit-yellow)',
          green: 'var(--suit-green)',
        },
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        mono: 'var(--font-mono)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-md)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
      },
      animation: {
        'shake': 'shake 0.5s ease-in-out',
        'dice-roll': 'dice-roll 0.6s ease-out',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-8px)' },
          '75%': { transform: 'translateX(8px)' },
        },
        'dice-roll': {
          '0%': { transform: 'rotate(0deg) scale(1)' },
          '50%': { transform: 'rotate(180deg) scale(1.1)' },
          '100%': { transform: 'rotate(360deg) scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
```

### 8.2 index.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root,
  [data-theme="light"] {
    /* 라이트 모드 토큰 */
  }
  
  [data-theme="dark"] {
    /* 다크 모드 토큰 */
  }
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  html {
    font-size: var(--font-size-base, 16px);
  }
  
  body {
    font-family: var(--font-sans);
    background-color: var(--bg-primary);
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}
```

---

## 9. 사용 예시

### 9.1 사용 권장

```jsx
// 토큰 사용 (반응형 / 테마 자동)
<div className="bg-bg-secondary text-text-primary border border-border-default rounded-lg p-4">
  <h2 className="text-2xl font-semibold mb-2">제목</h2>
  <p className="text-text-secondary">설명</p>
  <button className="bg-accent text-accent-text px-4 py-2 rounded-lg hover:bg-accent-hover transition-colors">
    확인
  </button>
</div>
```

### 9.2 비권장 (하드코딩)

```jsx
// 색을 직접 쓰면 다크 모드 안 됨
<div className="bg-white text-black">    // ❌
```

### 9.3 게임 색은 직접 사용 OK

게임 카드 색은 라이트/다크 무관하게 동일.

```jsx
<div className="bg-gem-sapphire text-white">사파이어 토큰</div>  // ✓
```

---

## 10. 테마 전환 구현

### 10.1 Zustand 스토어

```js
// src/core/store/theme-store.js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useThemeStore = create(persist(
  (set) => ({
    theme: 'light',           // 'light' | 'dark' | 'system'
    fontSize: 'medium',       // 'small' | 'medium' | 'large'
    
    setTheme: (theme) => {
      set({ theme })
      applyTheme(theme)
    },
    setFontSize: (size) => {
      set({ fontSize: size })
      document.documentElement.dataset.fontSize = size
    },
  }),
  { name: 'rollup-theme' }
))

function applyTheme(theme) {
  const actual = theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme
  document.documentElement.dataset.theme = actual
}
```

### 10.2 초기 적용

```js
// src/main.jsx 또는 App.jsx
useEffect(() => {
  const { theme, fontSize } = useThemeStore.getState()
  applyTheme(theme)
  document.documentElement.dataset.fontSize = fontSize
}, [])
```

### 10.3 시스템 변경 감지

theme이 'system'일 때 OS 변경 자동 반영:

```js
useEffect(() => {
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = () => {
    if (useThemeStore.getState().theme === 'system') {
      applyTheme('system')
    }
  }
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}, [])
```

---

## 11. 설정 화면 UI

`/settings` 페이지에 두 항목 노출:

```
┌─ 설정 ──────────────────────────────────┐
│                                          │
│  테마                                    │
│  ○ 라이트   ○ 다크   ● 시스템 설정 따라  │
│                                          │
│  글자 크기                               │
│  ○ 작게   ● 보통   ○ 크게                │
│                                          │
│  미리보기                                │
│  ┌────────────────────────────────────┐ │
│  │ 가나다 ABC 123                      │ │
│  │ 본문 텍스트는 이렇게 보입니다.       │ │
│  └────────────────────────────────────┘ │
│                                          │
└──────────────────────────────────────────┘
```

선택 즉시 반영. 저장 버튼 불필요 (Zustand persist가 localStorage 자동 저장).

---

## 12. 접근성

| 항목 | 기준 |
|---|---|
| 본문 대비 | WCAG AA (4.5:1) 이상 |
| 큰 텍스트 대비 | 3:1 이상 |
| 호버 / 포커스 | 시각적으로 명확 |
| 키보드 탐색 | tab으로 모든 인터랙티브 요소 접근 |
| 모션 줄이기 | `prefers-reduced-motion` 존중 |

라이트/다크 모드 모두 위 기준 만족하도록 컬러 선정. Notion 컬러는 이미 검증되어 있음.

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 13. 체크리스트

- [ ] CSS 변수 정의 (라이트 / 다크)
- [ ] tailwind.config.js 토큰 연결
- [ ] index.css 셋업
- [ ] theme-store.js (Zustand persist)
- [ ] /settings 페이지에 토글 UI
- [ ] 시스템 테마 감지
- [ ] 폰트 크기 3단계
- [ ] prefers-reduced-motion
- [ ] 모든 컴포넌트 토큰 기반으로 작성
