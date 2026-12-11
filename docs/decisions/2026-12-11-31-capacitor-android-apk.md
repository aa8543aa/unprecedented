# 안드로이드 APK 포장 (Capacitor 1단계, #31)

> **한 줄 이유:** 1단계로 Capacitor Android 프로젝트와 GitHub Actions Debug APK 빌드를 구축해 실기기 테스트를 먼저 가능하게 하고, 2단계로 타 앱 위 플로팅 오버레이 확장을 검토한다.

- 날짜: 2026-12-11
- 이슈: #31, #120
- PR: (이 PR)
- 회의록: [2026-12-11 추가 데이터 수집·사망률 검증 및 MVP 범위 정리](../meetings/2026-12-11-data-and-mvp-scope.md)
- 상태: 채택

## 배경

1. 오너가 카카오맵 등 내비게이션 앱 사용 중에도 위험도를 볼 수 있는 APK 포장과 실기기 테스트를 요청했다.
2. 현재 개발 PC에는 Java 21은 설치되어 있으나 Android SDK(`adb`)가 없어, 로컬 Gradle 빌드 대신 GitHub Actions에서 Debug APK를 생성하는 방식이 필요했다.

## 검토한 선택지

1. **1단계(Capacitor 기본 APK + CI 빌드) 후 2단계(오버레이) 분리 진행**: 1단계만으로 스마트폰에 `.apk`를 설치해 GPS·카메라 실기기 동작을 즉시 검증할 수 있고, 마감(12-20) 리스크가 낮다.
2. **처음부터 네이티브 플로팅 오버레이(`SYSTEM_ALERT_WINDOW`)까지 한 번에 구현**: `ForegroundService`, `WindowManager` 네이티브 뷰, 권한 흐름까지 한 PR에 묶여 디버깅과 CI 검증이 복잡해진다.

## 결정

선택지 1.

- `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`로 `android/` 프로젝트를 생성하고 `capacitor.config.ts`(`webDir: 'dist'`)를 추가한다.
- `AndroidManifest.xml`에 `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `CAMERA` 권한을 선언한다.
- `.github/workflows/android-apk.yml`을 추가해 `ubuntu-latest`에서 `app-debug.apk`를 자동 빌드하고 아티팩트로 업로드한다.
- 2단계(카카오맵 위 `SYSTEM_ALERT_WINDOW` 플로팅 오버레이)는 1단계 실기기 설치·GPS/카메라 확인 후 별도 이슈로 진행한다.

## 이유

- `vite.config.ts`가 이미 `base: './'` 상대 경로를 쓰고 있어 웹 자산이 Capacitor WebView에서 그대로 동작한다.
- GitHub Actions 아티팩트로 `.apk`를 내려받으면 로컬 Android Studio 설치 없이도 스마트폰에서 바로 설치 테스트가 가능하다.

## 영향

- `eslint.config.js`와 `.prettierignore`에서 생성된 `android/` 폴더를 제외한다.
- 이슈 `#31`이 완료된다.
