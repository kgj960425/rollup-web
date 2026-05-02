# 사운드 효과음 파일

`src/core/chat/sound-data.js` 에 정의된 10개 사운드를 이 폴더에 mp3로 배치.

## 필요 파일

| ID | 파일명 | 이름 |
|---|---|---|
| applause | applause.mp3 | 박수 |
| cheer | cheer.mp3 | 환호 |
| laugh | laugh.mp3 | 폭소 |
| scream | scream.mp3 | 비명 |
| drumroll | drumroll.mp3 | 드럼롤 |
| bell | bell.mp3 | 종소리 |
| boom | boom.mp3 | 폭발 |
| tick | tick.mp3 | 시간초과 |
| siren | siren.mp3 | 경고 |
| huh | huh.mp3 | 의문 |

## 권장 사양

- 형식: MP3
- 길이: 1-3초
- 크기: 50-200KB
- 음량: 정규화된 -6dB 정도 (너무 크지 않게)

## 무료 효과음 사이트

- https://pixabay.com/sound-effects/ — 가입 불필요, 저작권 자유
- https://mixkit.co/free-sound-effects/ — 무료 (귀속 불필요)
- https://freesound.org/ — 가입 필요, CC 라이선스 (출처 명시 필요할 수 있음)

## 파일 없을 때 동작

파일이 없어도 코드는 정상 동작 (로드 실패 시 무음). 천천히 채워도 됨.

## 추가 / 변경 시

1. mp3 파일을 이 폴더에 배치
2. `src/core/chat/sound-data.js` 의 SOUNDS 배열에 추가
3. 새 사운드 사용
