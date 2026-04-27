# 공통 컴포넌트 명세

`src/components/` 에 위치하는 재사용 컴포넌트들의 명세.

디자인 토큰: [design-system.md](./design-system.md)

---

## 1. 컴포넌트 일람

| 컴포넌트 | 용도 |
|---|---|
| Button | 액션 버튼 (variant: primary / secondary / ghost / danger) |
| IconButton | 아이콘만 있는 버튼 |
| Input | 텍스트 입력 |
| Textarea | 멀티라인 입력 |
| Select | 드롭다운 선택 |
| Checkbox | 체크박스 |
| Radio | 라디오 버튼 |
| Toggle | 온/오프 토글 |
| Card | 콘텐츠 컨테이너 |
| Modal | 모달 다이얼로그 |
| Drawer | 슬라이드 패널 |
| Avatar | 프로필 이미지 / 이니셜 |
| Badge | 라벨, 태그 |
| Chip | 선택 가능한 라벨 |
| Tooltip | 호버 설명 |
| Toast | 일시적 알림 |
| Tabs | 탭 네비 |
| Spinner | 로딩 |
| Skeleton | 로딩 placeholder |
| Divider | 구분선 |
| Dropdown | 메뉴 드롭다운 |
| Pagination | 페이지 네비 |
| EmptyState | 빈 상태 안내 |
| ErrorBoundary | 에러 캐치 |

---

## 2. Button

### Props

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| variant | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | 시각 스타일 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 크기 |
| disabled | `boolean` | `false` | 비활성 |
| loading | `boolean` | `false` | 로딩 (스피너 + disabled) |
| icon | `ReactNode` | - | 좌측 아이콘 |
| iconRight | `ReactNode` | - | 우측 아이콘 |
| fullWidth | `boolean` | `false` | 가로 100% |
| onClick | `() => void` | - | |
| type | `'button' \| 'submit'` | `'button'` | |
| children | `ReactNode` | - | |

### 스타일

| variant | 배경 | 텍스트 | 호버 |
|---|---|---|---|
| primary | accent | accent-text | accent-hover |
| secondary | bg-secondary + 테두리 | text-primary | bg-tertiary |
| ghost | 투명 | text-primary | bg-tertiary |
| danger | danger | white | danger 진하게 |

| size | padding | text |
|---|---|---|
| sm | px-3 py-1.5 | text-sm |
| md | px-4 py-2 | text-base |
| lg | px-6 py-3 | text-lg |

### 인터랙션
- 호버: 배경색 변화
- 클릭: scale 0.98 (Framer Motion)
- 포커스: ring-2 ring-accent
- disabled: opacity 50%, cursor-not-allowed

### 사용 예시
```jsx
<Button variant="primary" onClick={handleSave}>저장</Button>
<Button variant="secondary" icon={<PlusIcon />}>추가</Button>
<Button variant="ghost" size="sm">취소</Button>
<Button variant="danger" loading>삭제 중...</Button>
```

---

## 3. IconButton

아이콘만 있는 정사각형 버튼.

### Props

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| icon | `ReactNode` | - | 아이콘 |
| variant | `'ghost' \| 'secondary' \| 'primary'` | `'ghost'` | |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | |
| label | `string` | - | aria-label (필수, 접근성) |
| onClick | `() => void` | - | |

### 사용 예시
```jsx
<IconButton icon={<XIcon />} label="닫기" onClick={onClose} />
<IconButton icon={<MoonIcon />} label="다크 모드" variant="ghost" />
```

---

## 4. Input

### Props

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| value | `string` | - | |
| onChange | `(value: string) => void` | - | 값만 받음 (이벤트 X) |
| placeholder | `string` | - | |
| type | `'text' \| 'email' \| 'password' \| 'number'` | `'text'` | |
| label | `string` | - | 위쪽 라벨 |
| error | `string` | - | 에러 메시지 (입력 아래) |
| helperText | `string` | - | 도움말 텍스트 |
| icon | `ReactNode` | - | 좌측 아이콘 |
| disabled | `boolean` | `false` | |
| autoFocus | `boolean` | `false` | |

### 스타일
- 배경: bg-elevated
- 테두리: border-default → 포커스 시 border-accent + ring-1
- 에러 시: border-danger + ring-danger
- padding: px-3 py-2
- 라벨: 위쪽 작은 텍스트 (text-sm font-medium)

### 사용 예시
```jsx
<Input
  label="이메일"
  type="email"
  value={email}
  onChange={setEmail}
  placeholder="you@example.com"
  error={errors.email}
/>
```

---

## 5. Textarea

### Props

Input과 동일 + `rows` (기본 3).

### 스타일
입력과 동일. resize 옵션:
- 기본은 resize-y (세로만)
- `noResize` prop으로 비활성

---

## 6. Select

### Props

| 이름 | 타입 | 설명 |
|---|---|---|
| value | `string` | |
| onChange | `(value) => void` | |
| options | `{ value, label }[]` | 옵션 |
| label | `string` | |
| placeholder | `string` | |
| disabled | `boolean` | |

### 스타일
Input과 비슷하되 우측에 chevron 아이콘.

기본 `<select>` 사용 또는 커스텀 드롭다운. v1은 기본 `<select>` (단순). v2에 커스텀.

---

## 7. Checkbox / Radio

### Props (공통)

| 이름 | 타입 | 설명 |
|---|---|---|
| checked | `boolean` | |
| onChange | `(checked: boolean) => void` | |
| label | `string \| ReactNode` | |
| disabled | `boolean` | |

### 스타일
- 체크 시: 배경 accent + 흰색 체크 아이콘
- 비체크 시: 테두리만, 배경 투명
- 라벨 클릭으로도 토글

---

## 8. Toggle (Switch)

| 이름 | 타입 | 설명 |
|---|---|---|
| checked | `boolean` | |
| onChange | `(checked) => void` | |
| label | `string` | |
| disabled | `boolean` | |

### 스타일
가로형 슬라이더. iOS 스타일.
- on: 배경 accent
- off: 배경 bg-tertiary
- 핸들: 흰색 원, transition으로 이동

---

## 9. Card

콘텐츠 컨테이너.

### Props

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| variant | `'default' \| 'elevated' \| 'outlined'` | `'default'` | |
| padding | `'sm' \| 'md' \| 'lg' \| 'none'` | `'md'` | |
| onClick | `() => void` | - | 있으면 hover 효과 |
| className | `string` | - | |
| children | `ReactNode` | - | |

### 스타일

| variant | 스타일 |
|---|---|
| default | bg-secondary, rounded-lg |
| elevated | bg-elevated, shadow-md, rounded-lg |
| outlined | bg-primary, border, rounded-lg |

| padding | 값 |
|---|---|
| none | 0 |
| sm | p-3 |
| md | p-4 |
| lg | p-6 |

onClick 있으면:
- hover: bg-tertiary 또는 shadow 강조
- cursor-pointer
- transition

### 사용 예시
```jsx
<Card>
  <h3>스플렌더 #4번방</h3>
  <p>호스트: 김길동</p>
</Card>

<Card variant="elevated" padding="lg">
  ...
</Card>
```

---

## 10. Modal

중앙 다이얼로그.

### Props

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| open | `boolean` | - | |
| onClose | `() => void` | - | |
| title | `string` | - | 헤더 제목 |
| size | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | |
| closeOnOverlay | `boolean` | `true` | 바깥 클릭 시 닫기 |
| showCloseButton | `boolean` | `true` | X 버튼 |
| footer | `ReactNode` | - | 하단 버튼 영역 |
| children | `ReactNode` | - | |

### 구조

```
┌─ 오버레이 (반투명 검정) ────────────────┐
│                                         │
│         ┌─ 모달 컨테이너 ──────┐        │
│         │ 제목           [X]  │        │
│         ├─────────────────────┤        │
│         │ children            │        │
│         │                     │        │
│         ├─────────────────────┤        │
│         │ footer (버튼들)     │        │
│         └─────────────────────┘        │
└─────────────────────────────────────────┘
```

### 스타일
- 오버레이: fixed inset-0, bg-black/50
- 모달: bg-elevated, rounded-2xl, shadow-lg
- 패딩: p-6
- 등장: AnimatePresence + scale/opacity

### size별 max-width
| size | max-w |
|---|---|
| sm | 24rem (384px) |
| md | 32rem (512px) |
| lg | 48rem (768px) |
| xl | 64rem (1024px) |

### 인터랙션
- ESC 키로 닫기
- 오버레이 클릭으로 닫기 (옵션)
- 포커스 트랩 (모달 내부에 포커스 유지)
- 열릴 때 body scroll lock

### 사용 예시
```jsx
<Modal
  open={show}
  onClose={() => setShow(false)}
  title="룸 만들기"
  size="md"
  footer={
    <>
      <Button variant="ghost" onClick={() => setShow(false)}>취소</Button>
      <Button onClick={handleCreate}>만들기</Button>
    </>
  }
>
  <Input label="룸 이름" value={name} onChange={setName} />
</Modal>
```

---

## 11. Drawer

좌/우/상/하에서 슬라이드되는 패널.

### Props

| 이름 | 타입 | 기본값 |
|---|---|---|
| open | `boolean` | - |
| onClose | `() => void` | - |
| side | `'left' \| 'right' \| 'top' \| 'bottom'` | `'right'` |
| size | `string` (예: `'320px'`, `'40%'`) | `'320px'` |
| title | `string` | - |
| children | `ReactNode` | - |

### 사용처
- 채팅 패널 (게임 중 우측 슬라이드)
- 모바일 메뉴 (현재는 PC 전용이라 미사용)

---

## 12. Avatar

프로필 이미지 또는 이니셜.

### Props

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| src | `string` | - | 이미지 URL |
| name | `string` | - | 폴백용 (첫 글자 표시) |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | |
| status | `'online' \| 'offline' \| 'away'` | - | 우측 하단 점 |
| ring | `boolean` | `false` | 강조 테두리 |

### size별
| size | px |
|---|---|
| xs | 20 |
| sm | 28 |
| md | 36 |
| lg | 48 |
| xl | 64 |

### 스타일
- 원형 (rounded-full)
- 이미지 없으면 배경색 + 첫 글자
- 배경색: 닉네임 해시로 결정 (일관성 위해)

```js
function avatarColor(name) {
  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-amber-500']
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return colors[hash % colors.length]
}
```

### 사용 예시
```jsx
<Avatar name="김길동" size="md" />
<Avatar src="/avatars/foo.png" status="online" />
```

---

## 13. Badge

작은 라벨 / 태그.

### Props

| 이름 | 타입 | 기본값 |
|---|---|---|
| variant | `'default' \| 'accent' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` |
| size | `'sm' \| 'md'` | `'sm'` |
| children | `ReactNode` | - |

### 스타일
- 배경: variant 색의 옅은 톤 (예: bg-success/10)
- 텍스트: variant 색
- rounded-full
- text-xs (sm) / text-sm (md)
- padding: px-2 py-0.5

### 사용 예시
```jsx
<Badge variant="success">진행 중</Badge>
<Badge variant="warning">대기</Badge>
<Badge variant="default">2/4</Badge>
```

---

## 14. Chip

선택 / 제거 가능한 라벨.

### Props

| 이름 | 타입 | 설명 |
|---|---|---|
| selected | `boolean` | |
| onClick | `() => void` | 클릭 시 토글 |
| onRemove | `() => void` | 있으면 X 버튼 표시 |
| children | `ReactNode` | |

### 사용처
- 게임 도감에서 장르 필터
- 룸 옵션 (확장팩 선택 등)

---

## 15. Tooltip

호버 시 작은 설명.

### Props

| 이름 | 타입 | 기본값 |
|---|---|---|
| content | `ReactNode` | - |
| side | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` |
| delay | `number` | `300` |
| children | `ReactNode` | - |

### 스타일
- 배경: bg-elevated 또는 진한 회색
- 텍스트: text-sm
- 작은 화살표 (옵션)
- 포지셔닝: Floating UI 또는 단순 absolute

### 사용 예시
```jsx
<Tooltip content="저장 (Ctrl+S)">
  <IconButton icon={<SaveIcon />} label="저장" />
</Tooltip>
```

---

## 16. Toast

일시적 알림. 화면 우상단 또는 하단에 슬라이드 등장.

### API

스토어 기반:
```js
// hooks/useToast.js
const { toast } = useToast()
toast.success('저장되었습니다')
toast.error('오류가 발생했습니다')
toast.info('새 메시지')
toast.warning('주의')
```

### Props (내부 컴포넌트)

| 이름 | 타입 | 설명 |
|---|---|---|
| message | `string` | |
| variant | `'success' \| 'error' \| 'info' \| 'warning'` | |
| duration | `number` | 기본 3000ms |
| action | `{ label, onClick }` | 옵션, 액션 버튼 |

### 스타일
- 우상단 (또는 우하단) 고정
- 카드 형태 + 좌측 색상 바 (variant에 따라)
- 등장: slide-in from right
- 사라짐: fade-out

라이브러리 사용 가능: `sonner` (가볍고 좋음). 직접 구현해도 OK.

---

## 17. Tabs

```
┌──────────────────────────┐
│ [탭1] [탭2] [탭3]        │
├──────────────────────────┤
│  활성 탭 내용              │
└──────────────────────────┘
```

### Props

| 이름 | 타입 |
|---|---|
| value | `string` |
| onChange | `(value) => void` |
| tabs | `{ value, label, content }[]` |

### 사용처
- 게임 상세 (룰 / 인원 / 옵션 탭)
- 히스토리 상세 (요약 / 턴별 탭)

---

## 18. Spinner

로딩 표시.

### Props

| 이름 | 타입 | 기본값 |
|---|---|---|
| size | `'sm' \| 'md' \| 'lg'` | `'md'` |
| color | `'accent' \| 'current'` | `'accent'` |

CSS 회전 애니메이션. SVG 또는 border 기법.

---

## 19. Skeleton

콘텐츠 로딩 중 placeholder.

### Props

| 이름 | 타입 |
|---|---|
| width | `string` (CSS) |
| height | `string` |
| variant | `'text' \| 'rect' \| 'circle'` |

배경 그라데이션 애니메이션 (shimmer).

```jsx
<Skeleton variant="text" width="80%" />
<Skeleton variant="circle" width="40px" height="40px" />
```

---

## 20. Divider

구분선.

### Props
- `orientation`: 'horizontal' | 'vertical'
- `label`: 가운데 텍스트 (옵션)

```jsx
<Divider />
<Divider label="또는" />
```

---

## 21. Dropdown

메뉴 드롭다운.

### Props

| 이름 | 타입 | 설명 |
|---|---|---|
| trigger | `ReactNode` | 클릭 대상 |
| items | `{ label, onClick, icon?, danger? }[]` | 메뉴 항목 |
| align | `'start' \| 'end'` | 정렬 |

### 사용처
- 헤더의 프로필 메뉴
- 룸 카드의 더보기 메뉴

```jsx
<Dropdown
  trigger={<Avatar name="김길동" />}
  items={[
    { label: '내 정보', onClick: () => navigate('/profile'), icon: <UserIcon /> },
    { label: '설정', onClick: () => navigate('/settings'), icon: <CogIcon /> },
    { label: '로그아웃', onClick: handleLogout, danger: true },
  ]}
/>
```

---

## 22. Pagination

```
[< 이전]  1  2  [3]  4  5  ...  10  [다음 >]
```

### Props

| 이름 | 타입 |
|---|---|
| currentPage | `number` |
| totalPages | `number` |
| onChange | `(page) => void` |

---

## 23. EmptyState

빈 상태 안내.

### Props

| 이름 | 타입 |
|---|---|
| icon | `ReactNode` |
| title | `string` |
| description | `string` |
| action | `ReactNode` |

```jsx
<EmptyState
  icon={<InboxIcon />}
  title="히스토리가 없습니다"
  description="첫 게임을 시작해보세요"
  action={<Button onClick={() => navigate('/')}>로비로</Button>}
/>
```

---

## 24. ErrorBoundary

React 에러 캐치.

```jsx
<ErrorBoundary fallback={<ErrorScreen />}>
  <App />
</ErrorBoundary>
```

class 컴포넌트로 구현 (또는 react-error-boundary 라이브러리).

---

## 25. 폴더 / 파일 구조

```
src/components/
├── Button.jsx
├── IconButton.jsx
├── Input.jsx
├── Textarea.jsx
├── Select.jsx
├── Checkbox.jsx
├── Radio.jsx
├── Toggle.jsx
├── Card.jsx
├── Modal.jsx
├── Drawer.jsx
├── Avatar.jsx
├── Badge.jsx
├── Chip.jsx
├── Tooltip.jsx
├── Toast.jsx              # 또는 toast/ (provider + container)
├── Tabs.jsx
├── Spinner.jsx
├── Skeleton.jsx
├── Divider.jsx
├── Dropdown.jsx
├── Pagination.jsx
├── EmptyState.jsx
├── ErrorBoundary.jsx
└── index.js               # 일괄 export
```

### index.js

```js
export { default as Button } from './Button'
export { default as IconButton } from './IconButton'
// ...
```

사용 시:
```jsx
import { Button, Card, Modal } from '@/components'
```

---

## 26. 명세 표준

각 컴포넌트는 다음을 갖춤:

1. **JSDoc 주석** — Props 설명
2. **defaultProps** — 합리적 기본값
3. **forwardRef** — 가능하면 ref 전달 가능
4. **className 병합** — 외부 className 받아 합치기
5. **접근성** — role, aria-* 적절히
6. **키보드 지원** — Enter / Space로 클릭, ESC로 닫기 등

### Button 예시

```jsx
import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

const variantClasses = {
  primary: 'bg-accent text-accent-text hover:bg-accent-hover',
  secondary: 'bg-bg-secondary text-text-primary border border-border-default hover:bg-bg-tertiary',
  ghost: 'text-text-primary hover:bg-bg-tertiary',
  danger: 'bg-danger text-white hover:opacity-90',
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
}

/**
 * 기본 버튼.
 *
 * @param {Object} props
 * @param {'primary'|'secondary'|'ghost'|'danger'} [props.variant]
 * @param {'sm'|'md'|'lg'} [props.size]
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.loading]
 * @param {React.ReactNode} [props.icon]
 * @param {React.ReactNode} [props.iconRight]
 * @param {boolean} [props.fullWidth]
 */
const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    icon,
    iconRight,
    fullWidth = false,
    className,
    children,
    type = 'button',
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading

  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={!isDisabled ? { scale: 0.98 } : undefined}
      disabled={isDisabled}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : icon}
      {children}
      {iconRight}
    </motion.button>
  )
})

export default Button
```

---

## 27. 우선순위 (구현 순서)

### Phase 1 (필수)
1. Button
2. Input
3. Card
4. Modal
5. Avatar
6. Toast
7. Spinner
8. ErrorBoundary

### Phase 2 (자주 쓰임)
9. IconButton
10. Textarea
11. Select
12. Toggle
13. Badge
14. Dropdown
15. Tooltip
16. Skeleton

### Phase 3 (필요할 때)
17. Drawer
18. Tabs
19. Checkbox / Radio
20. Chip
21. Pagination
22. EmptyState
23. Divider

---

## 28. 라이브러리 활용 vs 직접 구현

복잡한 컴포넌트는 라이브러리 검토:

| 컴포넌트 | 라이브러리 | 비고 |
|---|---|---|
| Toast | `sonner` | 매우 가벼움 |
| Tooltip | `@radix-ui/react-tooltip` | 접근성 좋음 |
| Dropdown | `@radix-ui/react-dropdown-menu` | |
| Modal | 직접 구현 가능 | Headless UI도 OK |

v1: 직접 구현 위주. 시간 절약 필요한 곳만 라이브러리.

---

## 29. 접근성 체크리스트

- [ ] 모든 버튼에 명확한 텍스트 또는 aria-label
- [ ] 입력에 label 연결 (htmlFor)
- [ ] 모달 ESC 닫기 + 포커스 트랩
- [ ] 드롭다운 키보드 탐색 (방향키, Enter, ESC)
- [ ] Toast는 role="status" 또는 "alert"
- [ ] 아이콘 단독 사용 금지 (label 또는 텍스트 병행)
- [ ] 색상만으로 정보 전달 X (아이콘 / 텍스트 병행)
