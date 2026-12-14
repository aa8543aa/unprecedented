# 2026-12-14 데일리 스탠드업 및 하루 전체 기록

- 날짜: 2026-12-14
- 관련 이슈·PR: #126 (PR #127), #29 (PR #128), #77 (PR #129, #130), #131
- 배포 릴리스: [v0.1.0-20261214 (Debug APK)](https://github.com/aa8543aa/unprecedented/releases/tag/v0.1.0-20261214)

## 1. 데일리 스탠드업

- **어제(12-11) 한 일:**
  - NEISS 추가 수집 통합(1,534건) 및 STATS19 사망률(77,741건) 조사, `25km/h` 기준선 및 `360×640` 겹침 수정, Capacitor Android APK 1단계 및 타 앱 위 플로팅 오버레이 2단계 에뮬레이터 검증 완료.
- **오늘(12-14) 할 일:**
  - 웹(`src/`)·Android(`android/`) 전체 코드리뷰로 버그 수정 및 주행 편의 기능 보강(`#126`).
  - 열린 post-MVP 이슈 중 로컬 구현 가능한 `#29`(주행 기록 저장) 구현.
  - `#77`(피그마/SVG) 및 기말 발표 슬라이드 템플릿 구성, 최신 `main` 기준 APK 릴리스 배포.
  - 프로젝트 필수 진행항목(그라운드 룰·역할 분담·도움 요청 규칙·스탠드업·KPT 반영) 문서 보완(`#131`).
- **막힌 점 / 제약:**
  - 피그마 MCP Starter 호출 한도 및 미연결 제약 → SVG 재생성 + 17개 상태 체크리스트 템플릿으로 우회해 누락 방지(`결정 077`).
  - 실기기 야외 주행 테스트는 스마트폰 직접 설치가 필요 → GitHub Release에 원클릭 다운로드 APK(`v0.1.0-20261214`)를 먼저 배포해 즉시 테스트 가능 상태로 준비.

## 2. 오늘 완료한 일

| 순서 | 작업                                      | 관련 이슈·PR        | 결과                                                                                                                    |
| ---- | ----------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1    | 전체 코드리뷰 버그 수정 및 주행 편의 기능 | #126 (PR #127)      | Android 14+ FGS 권한 크래시 방지, `RiskCalculator` 이중 반올림·나이 범위 수정, 몸무게 검증, Wake Lock, 오버레이 탭 전환 |
| 2    | 로컬 주행 기록 저장 구현                  | #29 (PR #128)       | 위치 좌표 없이 `localStorage` 최대 20건 요약 저장(`history.ts`), `SetupScreen` 목록·삭제 UI, 테스트 109건 통과          |
| 3    | 디자인(#77) 및 발표 슬라이드 템플릿 구성  | #77 (PR #129, #130) | 17개 상태 체크리스트(`figma-screen-checklist-template.md`), Marp 7장+Q&A 템플릿(`slides-template.md`), 후보·이유 기록   |
| 4    | 최신 `main` Android Debug APK 릴리스 배포 | Release             | `v0.1.0-20261214` 프리릴리스 생성 및 `unprecedented-debug.apk` 직접 다운로드 링크 제공                                  |
| 5    | 프로젝트 필수 진행항목 문서 보완          | #131                | `CONTRIBUTING.md`(그라운드 룰·역할·30분 막힘 규칙), 12-14 스탠드업·하루 기록, `README.md` 프로세스 링크 보강            |

## 3. 지난 주간 회고(2026-12-11 KPT) `Try` 실제 반영 결과

- **Try 1 (코드 변경 시 자동 검증):** Vitest 테스트를 `96개 → 109개`로 확충하고, 매 PR마다 `check`(Lint·Prettier·Test·Build) + `build-apk`(Android APK) 통과 후 머지 적용.
- **Try 2 (12-20 마감 전 실기기 확인 준비):** 실기기에서 로그인·압축 해제 없이 바로 설치할 수 있도록 GitHub Release(`v0.1.0-20261214`)로 `unprecedented-debug.apk`를 배포하고 Android 14+ 크래시 요인을 사전 제거.

## 4. 남은 일 (12월 20일 코드 마감 · 12월 23일 발표 기준)

- [ ] 스마트폰 실기기에 [unprecedented-debug.apk](https://github.com/aa8543aa/unprecedented/releases/download/v0.1.0-20261214/unprecedented-debug.apk) 설치 후 GPS·카메라·카카오맵 위 오버레이 동작 확인 및 시연 영상/GIF 촬영
- [ ] 촬영 자료로 [slides-template.md](../presentation/slides-template.md)의 `[TODO]` 항목을 채워 최종 발표 슬라이드 완성
- [ ] 필요 시 [figma-screen-checklist-template.md](../design/figma-screen-checklist-template.md) 기준으로 피그마 시안 최신화 (`#77`)
