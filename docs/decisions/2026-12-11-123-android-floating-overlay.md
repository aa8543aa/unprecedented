# 다른 앱 위 플로팅 위험도 오버레이 (Android 2단계, #123)

> **한 줄 이유:** 카카오맵 등 내비게이션 앱을 쓰는 동안에도 백그라운드 GPS로 속력을 받아 `WindowManager` 미니 HUD를 띄울 수 있도록 네이티브 `OverlayService`를 구현한다.

- 날짜: 2026-12-11
- 이슈: #123, #120, #31
- PR: (이 PR)
- 회의록: [2026-12-11 추가 데이터 수집·사망률 검증 및 MVP 범위 정리](../meetings/2026-12-11-data-and-mvp-scope.md)
- 상태: 채택

## 배경

1. 1단계 Capacitor APK 포장(`#31`) 검증 후, 오너가 카카오맵 등 내비게이션 앱 위에서도 실시간 위험도를 볼 수 있는 2단계 플로팅 오버레이 구현을 지시했다.

## 검토한 선택지

1. **서비스 안에서 WebView를 하나 더 띄우는 방식**: 메모리·배터리 소모가 크고 백그라운드 환경에서 불안정하다.
2. **네이티브 `WindowManager` 미니 카드 + `RiskCalculator.java`**: 웹과 동일한 회귀식·NEISS 1,534건 보간 상수를 가벼운 네이티브 서비스로 계산해, 메인 WebView가 백그라운드로 내려가도 `LocationManager` GPS 속력으로 즉시 갱신된다.

## 결정

선택지 2.

- `OverlayService`(`foregroundServiceType="location"`)와 `OverlayPlugin`, `RiskCalculator`를 추가한다.
- Web UI(`RideScreen.tsx`)에서는 `Capacitor.isNativePlatform()`일 때만 `카카오맵 등 다른 앱 위에 띄우기` 버튼을 노출해 일반 웹 브라우저 UI는 그대로 유지한다.

## 이유

- 드래그 이동·닫기(`✕`)·`25기준`/`25↑` 배지·부상도 색 단계를 100KB 미만 메모리로 안정적으로 표시할 수 있다.
- 헤드리스 Android 에뮬레이터(`Medium_Phone_API_36.0`) 실측 결과, 다른 화면(홈 화면) 위에 오버레이 카드가 정상 렌더링됨을 확인했다. _(참고: Android 시스템 설정 앱은 보안상 `HIDE_NON_SYSTEM_OVERLAY_WINDOWS`를 켜므로, 설정 앱 위에서는 OS가 비시스템 오버레이를 숨긴다.)_

## 영향

- `AndroidManifest.xml`에 `SYSTEM_ALERT_WINDOW`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_LOCATION`, `POST_NOTIFICATIONS` 권한이 추가된다.
- 이슈 `#123`이 완료된다.
