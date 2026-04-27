# Rollup

턴제 멀티플레이 보드게임 웹 플랫폼.

## 구현 예정 게임

- 렉시오
- 도미니언
- 하트 오브 크라운
- 스플랜더 대결
- 7원더스 대결

## 기능

- 멀티 플레이 (실시간 동기화)
- 실시간 채팅 (이모티콘 / 움짤 지원)
- 자동 셋팅 + 점수 계산

## 스택

- React 18 + Vite
- Tailwind CSS (스타일)
- Framer Motion (애니메이션, 흔들기 효과)
- Zustand (상태관리)
- React Router (라우팅)
- Supabase (Auth + DB + Realtime)
- Firebase Hosting

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
```

`.env` 파일에 Supabase 키 입력:
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 3. 개발 서버 실행

```bash
npm run dev
```

http://localhost:5173 자동 열림.

## 빌드 및 배포

### Firebase Hosting 초기 설정 (최초 1회)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
```

- public directory: `dist`
- single-page app: `Yes`

### 배포

```bash
npm run deploy
```

## 폴더 구조

```
src/
├── core/         # 룸/턴/채팅 공통 로직
├── games/        # 게임별 폴더
│   ├── lexio/
│   ├── dominion/
│   ├── heart-of-crown/
│   ├── splendor-duel/
│   └── seven-wonders-duel/
├── components/   # 공통 UI 컴포넌트
├── lib/          # supabase, 유틸리티
└── assets/
```

## 개발 순서 권장

1. 룸 + 인증 + 채팅 시스템 (모든 게임 공통)
2. 렉시오 (가장 단순, 시스템 검증용)
3. 스플랜더 대결
4. 7원더스 대결
5. 도미니언
6. 하트 오브 크라운
