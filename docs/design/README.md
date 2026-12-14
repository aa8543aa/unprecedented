# 앱 화면 디자인

디자인은 피그마에서 진행한다([결정 075](../decisions/2026-11-30-075-figma-design.md)). 작업 이슈는 #77이다.

- **피그마 파일:** [자전거 충돌 위험 계산기 — 앱 화면](https://www.figma.com/design/Q4KuPTWIw3m6WKQd1UppCU) (오너 계정의 드래프트)
- **현재 상태 (2026-12-07):** 13개 상태 중 01~06만 피그마에 들어가 있다. 07~13은 피그마 MCP의 Starter 요금제 호출 한도에 걸려 넣지 못했다. 아래 SVG를 피그마 캔버스에 끌어다 놓으면 같은 레이어 구조로 들어간다.

## 화면 상태

모두 배포된 앱(`main`의 b17ad5e)을 그대로 옮긴 것이며, **새 디자인은 아니다**. 크기는 390×844(설정 화면은 스크롤 때문에 390×869)이다.

| 파일                                                         | 상태                                                   | 피그마 |
| ------------------------------------------------------------ | ------------------------------------------------------ | ------ |
| [01-setup.svg](screens/01-setup.svg)                         | 주행 전 설정: 기본                                     | 들어감 |
| [02-setup-age-error.svg](screens/02-setup-age-error.svg)     | 주행 전 설정: 나이 입력 오류 (5세)                     | 들어감 |
| [03-ride.svg](screens/03-ride.svg)                           | 주행 화면: 기본 (25km/h, 승용차)                       | 들어감 |
| [04-ride-range.svg](screens/04-ride-range.svg)               | 주행 화면: 최소~최대                                   | 들어감 |
| [05-ride-wet.svg](screens/05-ride-wet.svg)                   | 주행 화면: 젖은 노면 주의                              | 들어감 |
| [06-ride-no-gps.svg](screens/06-ride-no-gps.svg)             | 주행 화면: 위치 권한 없음, 속력 직접 입력 (20km/h)     | 들어감 |
| [07-ride-out-selected.svg](screens/07-ride-out-selected.svg) | 자료 범위 밖: 고른 대상 (110km/h)                      | 아직   |
| [08-ride-out-some.svg](screens/08-ride-out-some.svg)         | 자료 범위 밖: 일부 대상, 최소~최대 (70km/h, 트럭 제외) | 아직   |
| [09-ride-out-all.svg](screens/09-ride-out-all.svg)           | 자료 범위 밖: 모든 대상, 최소~최대 (250km/h)           | 아직   |
| [10-tone-low.svg](screens/10-tone-low.svg)                   | 부상도 색: 낮음 (10km/h, 보행자, 2.9%)                 | 아직   |
| [11-tone-mid.svg](screens/11-tone-mid.svg)                   | 부상도 색: 중간 (25km/h, 28.4%)                        | 아직   |
| [12-tone-high.svg](screens/12-tone-high.svg)                 | 부상도 색: 높음 (40km/h, 46.7%)                        | 아직   |
| [13-tone-severe.svg](screens/13-tone-severe.svg)             | 부상도 색: 심각 (60km/h, 77.0%)                        | 아직   |

- 09의 250km/h는 모든 대상이 자료 범위 밖이 되는 상태를 보이려고 넣은 값이다. 140km/h에서는 보행자와 자전거가 아직 계산된다.
- 11은 03과 같은 화면이다. 색 단계를 나란히 보기 위해 따로 두었다.
- [2026-11-30/](2026-11-30/)에는 처음 만든 세 화면이 있다. 예전 값(22%, 5~24%)이 남아 있어 기록으로만 둔다.

## 다시 만들기

[capture/states-to-svg.cjs](capture/states-to-svg.cjs)가 배포된 앱을 헤드리스 Edge로 열어 상태마다 SVG를 만들고, 실제 화면과 비교한다(이번 차이 0.19~1.15%).

```
node docs/design/capture/states-to-svg.cjs <SVG 폴더> <비교 이미지 폴더>
```

- GPS는 주소 뒤의 `#s=25`(속력) 또는 `#nogps`로 흉내 낸다. 카메라는 켜지 않는다.
- 화면마다 브라우저 저장소를 비운다. 설정이 다음 화면으로 넘어가지 않게 하기 위해서다.
- Windows의 Edge 경로를 쓰므로 다른 환경에서는 `EDGE`를 바꿔야 한다.

## 확인 상태

- [x] 360×640 화면에서 겹치지 않는지 (#77 — 2026-12-11 `젖은 노면` 포함 전 상태 겹침 없음 확인)
- [ ] 실제 휴대폰의 카메라 화면 위에서의 대비
- [ ] `docs/design/screens/` SVG 최신화 (현재 SVG는 `b17ad5e` 기준이며, 이후 추가된 입원 비율·25km/h 기준선 미반영)
- **최신화 작업 템플릿:** [figma-screen-checklist-template.md](figma-screen-checklist-template.md) (기존 13개 + 신규 4개 상태 체크리스트)
