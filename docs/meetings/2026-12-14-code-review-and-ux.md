# 2026-12-14 코드리뷰 버그 수정 및 주행 편의 기능 추가

- 일시: 2026-12-14
- 참석자: 프로젝트 오너, AI 어시스턴트
- 관련 이슈: #126

## 오너의 지시와 의도

| 오너의 지시                                                     | 오너가 말한 의도                                   | 해석                                                                                                                       |
| --------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| "github에 unprecedent 있음. 그거 이어받아."                     | 말하지 않음                                        | `aa8543aa/unprecedented` 저장소를 클론해 이전 진행 상태와 작업 규칙을 이어받는다                                           |
| "추가할 기능 있으면 추가하고 코드리뷰 돌려서 버그 있나 찾아봐." | 말하지 않음                                        | 웹(`src/`)과 Android(`OverlayService`, `RiskCalculator`) 전체 코드리뷰로 버그를 수정하고 실주행 편의 기능을 추가한다       |
| "확인하고 내 의도, 결정, 결과 다 기록해."                       | 지시에 포함됨: CI 확인 및 의도·결정·결과 전부 기록 | PR #127 CI(`check`, `build-apk`) 통과를 확인하고 결정 문서(`126`), 오너 의도 통합 기록, 날짜별 작업 기록까지 모두 갱신한다 |

## 코드리뷰에서 발견한 버그 및 수정 사항

1. **Android 14+ Foreground Service 크래시 방지 (`OverlayService.java`, `OverlayPlugin.java`)**
   - 위치 권한 없이 `FOREGROUND_SERVICE_TYPE_LOCATION`으로 서비스를 시작하면 Android 14+에서 `SecurityException`이 발생할 수 있었음.
   - `OverlayPlugin.startOverlay`와 `OverlayService.onCreate` 모두에서 위치 권한을 확인하고, `stopOverlay`는 `startService(ACTION_STOP)` 대신 `stopService`로 안전하게 종료하도록 변경.
2. **Android `RiskCalculator.java`와 웹 `model.ts` 계산 일치**
   - `severityPct`를 소수 첫째 자리로 반올림한 뒤 다시 정수로 반올림하던 이중 반올림 버그 수정(색상 경계 일치).
   - 나이 유효 범위(15~100세) 검증 추가 및 0.1% 미만 사망률 `0.1% 미만` 표기 통일.
3. **Android 플로팅 오버레이 안정화 (`OverlayService.java`, `RideScreen.tsx`, `overlay.ts`)**
   - GPS 꺼짐 시 재등록이 막히던 `locationManager != null` 조건을 `listeningLocation` 플래그로 수정.
   - 드래그 시 화면 밖으로 벗어나 `✕` 버튼을 못 누르는 문제를 막기 위해 화면 경계로 좌표 클램핑.
   - `isOverlayRunning()` 추가 및 `visibilitychange` 동기화로 오버레이 닫기·화면 이동 시 버튼 상태 일치.
4. **웹 입력·센서 버그 (`SetupScreen.tsx`, `settings.ts`, `useGpsSpeed.ts`, `camera.ts`)**
   - 몸무게 입력창이 비어 있거나 범위를 벗어나면 경고 없이 20kg으로 저장되던 문제를 `parseWeight` 검증과 인라인 오류 안내로 수정.
   - GPS 신호 만료(`STALE_MS`) 시 `prevFix.current`를 초기화해 재수신 시 긴 시간 간격으로 속력이 왜곡되는 문제 방지.
   - 카메라 훅/제약 타입을 `ActiveCameraFacing`(`'front' | 'back'`)으로 좁혀 `'off'` 오호출 방지.

## 추가한 주행 편의 기능

1. **주행 화면 꺼짐 방지 (`src/sensors/useWakeLock.ts`)**: `RideContainer`에 Screen Wake Lock API를 적용해 주행 중 백미러/HUD 화면이 자동으로 잠기지 않도록 개선(미지원 환경은 조용히 폴백).
2. **플로팅 오버레이 탭으로 충돌 대상 전환**: 다른 앱(카카오맵 등) 위에 뜬 오버레이 카드를 가볍게 탭하면 충돌 대상(보행자→자전거→오토바이→승용차→트럭)이 순환 변경되며, 앱 내 대상 변경 시에도 실행 중인 오버레이와 동기화.

## 결정 사항

| 결정                                                | 이유                                                      |
| --------------------------------------------------- | --------------------------------------------------------- |
| 통계 모델 수치는 건드리지 않고 안정성·편의성만 보강 | 근거 자료 없는 변수 추가 금지 원칙(결정 088 등) 유지      |
| Screen Wake Lock은 브라우저 기본 API로 폴백 구현    | 외부 의존성 없이 실주행 백미러 사용성을 크게 높일 수 있음 |
| PR 머지는 오너 확인 후 진행                         | 기존 작업 규칙에 따라 모든 PR은 오너 승인 후 머지         |

## 검증 및 결과

- 로컬 검증: `npm test`(10개 파일 105개 테스트), `npm run lint`, `npm run format:check`, `npm run build` 모두 통과
- PR #127 GitHub Actions:
  - `check`: **pass** (20s)
  - `build-apk` (Android Debug APK): **pass** (52s)
- 결정 문서: [2026-12-14-126-code-review-and-ride-ux.md](../decisions/2026-12-14-126-code-review-and-ride-ux.md)
