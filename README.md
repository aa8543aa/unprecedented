# unprecedented

> 주제: **"전례없는"** — **자전거 충돌 위험 계산기** (가칭, [#4](../../issues/4)에서 확정)

자전거를 타는 동안 GPS로 속력을 재고, 지금 속력으로 정면 충돌하면 나와 상대가 얼마나 다칠지 실시간으로 보여 주는 React + Vite + TypeScript 웹앱입니다.

**앱 열기:** <https://aa8543aa.github.io/unprecedented/> (main에 머지하면 자동으로 배포)

## 주요 기능

- 주행 전 설정: 몸무게, 자전거 종류, 헬멧, 백미러 카메라 (기기에만 저장)
- 카메라 백미러 화면 위에 내 속력, 나·상대의 부상도와 사망률, 전치, 사고 위험 배수(25km/h 대비) 표시
- 충돌 대상 선택: 보행자, 자전거, 오토바이, 승용차, 트럭
- GPS를 쓸 수 없을 때는 슬라이더로 속력 입력
- 서버 없이 브라우저 안에서 계산 (위치 정보를 기기 밖으로 보내지 않음)

> 화면의 숫자는 **참고용 추정**이며 의료 판단이나 안전 보장이 아닙니다. 실제 기기에서 GPS와 카메라가 동작하는지는 아직 확인하지 않았습니다.

## 시작하기

```bash
npm install
npm run dev
```

## 스크립트

| 명령                   | 설명                     |
| ---------------------- | ------------------------ |
| `npm run dev`          | 개발 서버                |
| `npm run build`        | 타입체크 + 프로덕션 빌드 |
| `npm test`             | 단위 테스트              |
| `npm run lint`         | ESLint 검사              |
| `npm run format`       | Prettier로 전체 포맷     |
| `npm run format:check` | 포맷 검사 (CI)           |

## 작업 방식

모든 작업은 이슈 → 브랜치 → PR 순서로 진행합니다. 자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 의사결정 기록

모든 결정은 [회의록](docs/meetings/README.md)과 함께 남기고, 결정과 그 이유는 [docs/decisions](docs/decisions/README.md)에 날짜별·이슈별로 정리합니다. (필수)
