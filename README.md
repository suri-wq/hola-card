# 올라카드 (HolaCard) — 앱인토스 미니앱

중급 스페인어를 카드로 익히는 토스 미니앱이에요. AI API 없이 정적 데이터와 기기 저장소만 써요.

## 기능
- **오늘의 카드:** 아직 모르는 카드부터 10장 (기본 카드 + 내 카드)
- **카테고리:** 상황 / 문법 패턴 / 구어체 / 헷갈리는 단어 — 주제 5개 × 10장
- **학습 카드:** 앞면 한국어 → 말해 보고 뒤집기 → 포인트·변형·뉘앙스, 🔊 발음 듣기 (Web Speech API)
- **결과:** 모르는 카드만 다시 보기
- **카드 추가:** `스페인어 = 뜻 // 메모` 한 줄 입력, 여러 줄 붙여넣기, 실시간 미리보기, 새 주제 만들기
- **저장:** 진도와 내 카드는 localStorage (`holacard:known`, `holacard:custom`), 서버에서 받은 카드는 `holacard:content`

## 실행
```sh
npm install
npm run dev          # localhost:5173, 오른쪽 아래 AIT 버튼으로 환경 미리보기
npm run ait:build    # hola-card.ait 생성
```

## 카드 콘텐츠 (서버)
기본 카드는 [`content/cards.json`](content/cards.json) 하나에 있어요. 이 파일은 앱에 함께 묶이고(첫 실행·오프라인용), 같은 파일을 서버에 올려 두면 앱이 켜질 때마다 받아와요.

1. 파일을 HTTPS로 받을 수 있는 곳에 올려요 (CORS 허용 필요).
2. `.env.local`에 주소를 적고 빌드해요: `VITE_CARDS_URL=https://…/cards.json` (처음 한 번만)
3. 이후 카드를 바꿀 땐 `cards.json`을 고치고 **`version`을 1 올린 뒤** 서버 파일만 바꾸면 돼요. 앱 재빌드·검토가 필요 없어요.

규칙
- 카드 `id`는 진도 기록의 열쇠예요. 한번 정한 id는 바꾸거나 다른 카드에 재사용하지 마세요.
- 기기는 가진 것보다 `version`이 높을 때만 바꿔요. 틀린 카드(필수 값 없음, level이 B1/B2가 아님, 중복 id)는 건너뛰어요.
- 앱 업데이트 때 `content/cards.json`도 최신으로 맞춰 두면 오프라인 첫 실행에서도 최신 카드가 보여요.

## 출시 체크
1. 앱인토스 콘솔에서 appName `hola-card`로 앱 등록 (`apps-in-toss.config.ts`와 같아야 해요)
2. `hola-card.ait` 업로드 → QR로 토스 앱에서 테스트 (뒤로 가기, 발음, 껐다 켜도 데이터 유지)
3. `store/STORE.md`의 이름·부제·설명, `store/` 로고·스크린샷 입력
4. 검토 요청하기

## 구조
```
src/
  data/content.ts         카드 JSON 검사, 앱에 묶인 기본 카드
  data/types.ts           타입, 카테고리 이름
  lib/parse.ts            한 줄 입력 파서
  hooks/useContent.ts     서버에서 카드 받기 (캐시 → 서버, 8초 제한)
  hooks/useProgress.ts    "알아요" 기록
  hooks/useCustom.ts      내 주제·내 카드
  hooks/useRoute.ts       history 기반 화면 전환 (토스 뒤로 가기 대응)
  hooks/useSpeech.ts      발음 듣기
  components/             HomeScreen, StudyScreen, AddScreen
content/cards.json        기본 카드 50장 — 서버에 올리는 파일
store/                    콘솔 입력값, 로고, 스크린샷
```

## 다음 업데이트 후보
- 내보내기·가져오기 (같은 한 줄 형식)
- 카드 수정
- 연속 학습일
- 주제 추가 (ser vs estar, 가정문, 병원·약국 등)
