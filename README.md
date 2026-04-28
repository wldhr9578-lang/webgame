# 오늘의 노트 (PWA Web Game)

React + Vite 기반의 감성 데스크탑 컴패니언 게임 앱입니다.
온보딩, 홈, 가챠, 도감, AI 다이어리, 설정(타이머/알림), QR 코드 페이지를 포함하며 PWA로 동작합니다.

## 프로젝트 소개

- 기술 스택: `React`, `Vite`, `Tailwind CSS`, `react-router-dom`, `vite-plugin-pwa`
- 핵심 기능:
  - 온보딩(이름/생일/캐릭터 선택)
  - 홈(출석 체크, streak, 코인)
  - 가챠(10연차, 확률/보장 로직)
  - 도감(수집률, 보유/미보유 표시)
  - AI 다이어리(Groq API 연동)
  - 설정(뽀모도로 타이머, 알림)
  - QR 코드 생성/PNG 다운로드

## 라우팅 목록

- `/` 홈
- `/onboarding` 온보딩
- `/gacha` 가챠
- `/collection` 도감
- `/diary` AI 다이어리
- `/settings` 설정
- `/qrcode` QR 코드

## 로컬 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 개발 서버 주소(기본 `http://localhost:5173`)로 접속하세요.

## 환경변수 설정 방법

1. 루트에 `.env` 파일 생성
2. 아래 값 추가

```env
VITE_GROQ_API_KEY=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
```

`.env.example` 파일도 동일 키 이름으로 제공됩니다.

## PWA 설정

- `vite-plugin-pwa` 사용
- Service Worker 등록: `src/main.jsx` (`registerSW({ immediate: true })`)
- Manifest 아이콘:
  - `public/icons/icon-192.png`
  - `public/icons/icon-512.png`

## Vercel 배포 방법

1. Git 저장소를 Vercel에 연결
2. Framework Preset: `Vite`
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. 환경변수에 `VITE_GROQ_API_KEY` 등록
6. 배포

SPA 라우팅을 위해 `vercel.json`에 rewrite 설정이 포함되어 있습니다.
