---
marp: true
paginate: true
size: 16:9
theme: default
style: |
  section {
    font-family: "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
    background: #0f172a;
    color: #f1f5f9;
    padding: 38px 52px;
    font-size: 20.5px;
    line-height: 1.45;
  }
  section.title-slide {
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #172554 100%);
    justify-content: center;
  }
  h1 {
    color: #38bdf8;
    font-size: 46px;
    margin-bottom: 10px;
    letter-spacing: -0.5px;
  }
  h2 {
    color: #38bdf8;
    font-size: 30px;
    border-bottom: 2px solid #1e3a5f;
    padding-bottom: 8px;
    margin-top: 0;
    margin-bottom: 16px;
  }
  h3 {
    color: #e2e8f0;
    font-size: 22px;
    font-weight: 500;
    margin-top: 6px;
  }
  strong {
    color: #f8fafc;
  }
  em {
    color: #93c5fd;
    font-style: normal;
  }
  code {
    background: #1e293b;
    color: #7dd3fc;
    padding: 2px 6px;
    border-radius: 5px;
    font-size: 0.87em;
  }
  blockquote {
    border-left: 4px solid #38bdf8;
    background: rgba(56, 189, 248, 0.1);
    color: #e0f2fe;
    padding: 11px 16px;
    border-radius: 6px;
    margin: 12px 0;
    font-size: 0.95em;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 16px;
    margin-top: 8px;
  }
  th {
    background: #1e3a5f;
    color: #e0f2fe;
    padding: 7px 10px;
    text-align: left;
    border: 1px solid #334155;
  }
  td {
    background: #162033;
    color: #e2e8f0;
    padding: 7px 10px;
    border: 1px solid #334155;
    vertical-align: middle;
  }
  ul, ol {
    margin: 6px 0;
    padding-left: 24px;
  }
  li {
    margin-bottom: 5px;
  }
  .cols {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 24px;
    align-items: center;
  }
  .cols-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 16px;
    align-items: start;
    text-align: center;
  }
  .cols-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: start;
  }
  .card {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 10px;
    padding: 13px 15px;
  }
  .card h4 {
    margin: 0 0 7px 0;
    color: #38bdf8;
    font-size: 18.5px;
  }
  .badge {
    display: inline-block;
    background: #1d4ed8;
    color: #eff6ff;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    margin-right: 6px;
  }
  .flow {
    font-size: 15px;
    color: #93c5fd;
    margin-top: 12px;
  }
  .shot {
    max-height: 360px;
    border-radius: 12px;
    border: 1px solid #334155;
    box-shadow: 0 8px 20px rgba(0,0,0,0.45);
  }
  .caption {
    font-size: 14px;
    color: #94a3b8;
    margin-top: 6px;
  }
  .small {
    font-size: 16px;
    line-height: 1.42;
  }
  footer, section::after {
    color: #64748b;
    font-size: 14px;
  }
---

<!-- _class: title-slide -->
<!-- _paginate: false -->

<span class="badge">기말 프로젝트 최종 자료</span> <span class="badge">주제: 전례 없는 (unprecedented)</span>

# 자전거 충돌 위험 계산기

### 주행 중 후방 카메라(백미러)와 내비게이션 위에 실시간 충돌 부상도·입원 비율·사망률을 보여 주는 웹 · Android 앱

> **"전례 없는"의 정의:** 라이더가 주행 중 보는 후방 카메라(백미러)와 카카오맵 위에, 내 현재 속도와 실측 응급실 데이터를 결합한 부상도·입원 비율·사망률을 실시간으로 띄워 **'지금 이 속도의 위험'을 감각이 아닌 숫자로 체감**하게 만드는 것

- **작성자:** 허우현 (`2022108127`) · **1인 프로젝트** (기획·데이터·웹/Android 구현·검증 단독 수행 + AI 협업)
- **GitHub:** `https://github.com/aa8543aa/unprecedented` · **웹 앱:** `https://aa8543aa.github.io/unprecedented/`
- **Android APK:** `v1.0.0-20261219` (GitHub Releases)

<div class="flow">구성 흐름: ① 왜 만들었는가 → ② 어떻게 만들었는가 → ③ 뭘 써서 만들었는가 → ④ 문제점과 한계 → ⑤ 개선에 필요한 것들</div>

---

## 1. 왜 만들었는가 — 감각과 통계의 괴리, 그리고 "전례 없는"

<div class="cols">
<div>

- **출발점:** 평소 자전거를 자주 타며 빠르게 지나가는 자전거·킥보드를 볼 때마다 <em>"저러다 사고 나면 얼마나 다칠까?"</em> 하는 경각심을 느낌
- **핵심 문제:** 주행 중 시속 20·30·40km/h는 감으로 알기 어렵고, <em>"설마 크게 다치겠어"</em>라는 **감각과 실제 통계의 괴리**가 큼
- **기존 서비스의 빈틈:** 속도 초과 경고음 앱은 있지만 <strong>"왜 이 속도가 위험한지"</strong>를 실측 통계로 보여 주고, 자전거에 없는 <strong>백미러(후방 카메라)</strong>까지 결합한 도구는 없었음
- **"전례 없는" 검증 (`11-23`):** 선례가 확인된 초기 후보 4건(딴짓 경고, 블루투스 무전기, 하늘 물체 탐지, 모기 탐지 Bzigo)을 모두 탈락시키고 **GPS 속도 + 충돌 통계 + 백미러 + 타 앱 오버레이** 조합을 최종 채택

</div>
<div style="text-align:center;">
  <img src="assets/pm-accident-trend.svg" style="width:100%; border-radius:10px; background:#fff; padding:6px;" alt="국내 PM 교통사고 증가 추이" />
  <div class="caption">국내 PM 교통사고: 2018년 225건 → 2023년 2,386건 (10.6배↑) · 안전모 착용률 15.1%</div>
</div>
</div>

---

## 2. 왜 25km/h를 기준선으로 삼았는가 — 속력별 실제 위험도

- **법·제도 기준:** 유럽(`EN 15194`)과 한국 도로교통법은 전기자전거·PM 최고속도 **25km/h**를 경계로 구분
- **핵심 사실:** 25km/h는 안전/위험을 가르는 의학적 경계가 아닌 **제도 기준선**
  - 충격 에너지 ∝ 속력² (`25 → 35km/h` 시 약 2배) — 위험은 25km/h 이전부터 속도와 함께 연속적으로 증가
  - 앱 상단 배지(`제도 기준 25km/h`)와 슬라이더 눈금으로 중립적 기준만 표시해 과장 없이 위험을 체감하게 설계

| 내 속력 (승용차 30km/h 정면충돌 가정) | 배지 상태             | 내 부상도 |  사망률   | NEISS 실측 입원 비율 |
| ------------------------------------- | --------------------- | :-------: | :-------: | :------------------: |
| `20 km/h`                             | 제도 기준 25km/h      | **23.7%** |   2.6%    |        13.2%         |
| `25 km/h`                             | 제도 기준 25km/h 이상 | **28.4%** |   4.3%    |        14.9%         |
| `30 km/h`                             | 제도 기준 25km/h 이상 | **33.7%** |   6.9%    |        17.0%         |
| `46 km/h` (실기기 시연)               | 제도 기준 25km/h 이상 | **55.7%** |   26.8%   |        23.8%         |
| `60 km/h`                             | 제도 기준 25km/h 이상 | **77.0%** | **59.7%** |      **34.4%**       |

---

## 3. 어떻게 만들었는가 ① — 시스템 구조와 이중 위험도 모델

<div class="cols-2 small">
<div class="card">
  <h4>1) 이중 위험도 추정 엔진 (<code>src/engine/</code>)</h4>
  <ul>
    <li><strong>부상도 · 사망률:</strong> Lubbe et al. (2022) 로지스틱 회귀계수를 <code>2km/h</code> 이산화·선형보간 + 질량 가중 <code>Δv</code>로 충돌 대상 5종(보행자~트럭) 환산</li>
    <li><strong>실측 입원 비율:</strong> 미국 CPSC NEISS 응급실 자전거·MTB·전동자전거 <strong>1,534건</strong> 설명문 문맥 분류 → 6개 속력 구간 중앙값 선형보간</li>
    <li><strong>사망률 교차 검증:</strong> 영국 DfT STATS19 5개년 <strong>77,741건(사망 450건)</strong> 추세 확인 (참고 근거 보관)</li>
    <li><strong>정직한 범위 제한:</strong> 관측 범위(1~60mph) 밖은 <code>null</code> 반환, 억지 외삽 금지</li>
  </ul>
</div>
<div class="card">
  <h4>2) 완전 온디바이스 웹 · Android 앱 구조</h4>
  <ul>
    <li><strong>서버 없는 로컬 연산:</strong> 위치 정보를 기기 밖으로 보내지 않음 (프라이버시 보호, <code>RiskEngine</code> 인터페이스로 추후 서버 확장 가능)</li>
    <li><strong>웹앱 핵심 기능:</strong> 체중·나이·자전거 종류·카메라 선택, <code>최소~최대</code> 5종 비교, Wake Lock(화면 꺼짐 방지), 로컬 주행 요약 저장</li>
    <li><strong>Android 앱 (Capacitor):</strong> 후방 카메라 백미러(전면·후면·끄기) + <strong>Stage 2 플로팅 오버레이</strong> (<code>OverlayService.java</code>)</li>
    <li><strong>내비게이션 연동:</strong> 카카오맵 등 타 앱 위에 위험도 HUD를 띄우고 드래그·탭으로 충돌 대상 전환</li>
  </ul>
</div>
</div>

---

## 4. 어떻게 만들었는가 ② — 실기기 구현 화면 (Galaxy S23)

<div class="cols-3">
  <div>
    <img src="assets/setup.png" class="shot" alt="주행 전 설정" />
    <div class="caption"><strong>① 주행 전 설정</strong><br/>체중·나이·자전거 종류·카메라 선택</div>
  </div>
  <div>
    <img src="assets/ride.png" class="shot" alt="주행 화면" />
    <div class="caption"><strong>② 주행 화면 (HUD)</strong><br/>부상도·사망률·입원 비율·25km/h 기준선<br/><em>(실내 카메라 배경 프라이버시 마스킹)</em></div>
  </div>
  <div>
    <img src="assets/overlay.png" class="shot" alt="카카오맵 위 플로팅 오버레이" />
    <div class="caption"><strong>③ 카카오맵 위 플로팅 오버레이</strong><br/>46km/h · 부상도 55.7% · 탭으로 대상 전환</div>
  </div>
</div>

---

## 5. 어떻게 동작하는가 — 실제 사용 흐름 (Galaxy S23 실기기 검증)

<div class="cols">
<div>

1. **주행 전 설정:** `70kg · 39세 · 로드 · 젖은 노면 끔` 입력 → 기기에만 저장 후 `주행 시작`
2. **실시간 위험도 체감 (승용차 30km/h 정면충돌 가정):**
   - `20 km/h` → 부상도 `23.7%`, 사망률 `2.6%`, 입원 비율 `13.2%`
   - `30 km/h` → `33.7%` (`제도 기준 25km/h 이상` 배지 전환)
   - `60 km/h` → 빨강 경고 (`77.0%`, 사망률 `59.7%`)
3. **`최소~최대` 5종 비교:** `46 km/h` 기준 `8.8~61.2%` (최소 보행자 / 최대 트럭)
4. **카카오맵 위 플로팅 오버레이:** `다른 앱 위에 띄우기` → 내비게이션을 보면서 실시간 부상도·사망률·입원 비율 확인
5. **주행 종료:** 위치 좌표 없이 최고/평균 속력과 위험 구간 시간 요약만 로컬 저장

</div>
<div style="text-align:center;">
  <img src="assets/overlay.png" class="shot" alt="카카오맵 위 플로팅 오버레이 실제 동작" />
  <div class="caption">실제 카카오맵 위 플로팅 HUD (<code>46 km/h</code>, <code>25↑</code>, 부상도 <code>55.7%</code>)<br/>전체 연속 동작은 저장소 <code>demo.gif</code> 참고</div>
</div>
</div>

---

## 6. 뭘 써서 만들었는가 — 기술 스택 · AI(MCP/Skill) · 테스트 · 진행 방식

<div class="cols-2 small">
<div class="card">
  <h4>기술 스택 & AI 도구 · 표준 기술</h4>
  <ul>
    <li><strong>프론트엔드 · 앱:</strong> React 19, Vite, TypeScript, Capacitor Android (<code>OverlayService.java</code>, <code>RiskCalculator.java</code>)</li>
    <li><strong>데이터 처리:</strong> Python(<code>classify.py</code>), Hugging Face NEISS(1,534건), UK DfT STATS19(77,741건)</li>
    <li><strong>AI 페어 프로그래밍:</strong> <strong>Claude · Gemini(Antigravity)</strong>로 이슈→PR 워크플로우, 분류 스크립트, React/Android 구현·리뷰</li>
    <li><strong>AI 표준 기술 활용:</strong> <strong>Figma MCP</strong>(화면 설계·SVG 추출), <strong>Agent Skills</strong>(문서화·절차 표준화), <strong>Browser Subagent</strong>(<code>360×640</code> 실측), 헤드리스 Android(<code>adb</code>)</li>
  </ul>
</div>
<div class="card">
  <h4>테스트 결과 & 1인 프로젝트 진행 방식</h4>
  <ul>
    <li><strong>단위 테스트 (Vitest):</strong> <strong>11개 파일 109개 테스트</strong> 통과 (보간·단조성·범위 밖 <code>null</code>·입원 비율·주행 기록)</li>
    <li><strong>정적·CI 검증:</strong> ESLint, Prettier, <code>tsc -b && vite build</code>, Husky pre-commit, GitHub Actions(<code>CI</code> · <code>Pages</code> · <code>Android APK</code>)</li>
    <li><strong>실환경 검증:</strong> <code>360×640</code> 전 요소 겹침 <strong>0건</strong> + <strong>Galaxy S23 실기기</strong> APK·카메라·카카오맵 오버레이 완료</li>
    <li><strong>1인 역할 & 규칙:</strong> 허우현 단독 전담 + 협업 가능 구조(<code>CONTRIBUTING.md</code>, 이슈→PR→CI, GitHub Projects, 데일리 스탠드업, 의사결정·오너 의도 문서 60+건)</li>
  </ul>
</div>
</div>

---

## 7. 개발 중 발생한 문제점과 해결 (기술 난관 & AI 오류 교정)

AI의 출력을 그대로 쓰지 않고 오너가 직접 원본 데이터·레이아웃·실기기 동작을 검수해 바로잡은 핵심 사례입니다.

| 개발 중 문제 / AI 오류 사례             | 어떻게 발견하고 바로잡았는가                                                                                                        |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **① NEISS 속력 문맥 오분류 (124건)**    | AI의 단순 `ILIKE` 키워드 검색이 차량 속력을 자전거 속력으로 오분류 → 문맥 기반 `whose()` 파서로 **1,534건** 정제                    |
| **② 원본 대신 보간·자동차 데이터 제시** | _"이거 자전거 플랫폼인데 원본만 가져오라"_ 지시(`12-01`) → 보간 전 원본 분포와 실측 1,534건 명확히 분리                             |
| **③ 오너 지시 오해 ("안전하게 가자")**  | AI가 보수적 방식(A)으로 임의 해석 → <em>"정확도, 설명도 읽고(B)"</em>로 교정, 이후 모든 회의록에 **오너 의도 vs AI 해석** 분리 기록 |
| **④ 상대 부상도 표시 · 근거 없는 변수** | _"내 부상도가 우선"_ 교정(`11-30`), 헬멧·우천 배수·경사도는 속력 통제 통계 부족으로 과감히 계산에서 제외                            |
| **⑤ 모바일 겹침 · Android 14+ 크래시**  | `360×640` 2.26px 겹침 수정, 코드리뷰로 FGS 권한·이중 반올림 수정, Galaxy S23 실기기 오버레이 버튼 겹침(`ride--native`) 해결         |

---

## 8. 현재 프로젝트의 한계점 (데이터 · 물리 모델 · 실사용)

<div class="cols-2 small">
<div class="card">
  <h4>데이터 및 통계 신뢰도 한계</h4>
  <ul>
    <li><strong>표본 수 부족:</strong> 전체 자전거 응급실 기록(약 25만 건) 중 속력 기재는 <strong>1,534건(약 1.7%)</strong>, 전동자전거는 <strong>118건</strong>뿐이라 차종별 개별 곡선을 만들지 못함</li>
    <li><strong>넓은 신뢰구간 & 자기보고 편향:</strong> 6개 구간 95% 신뢰구간이 ±4~7%p로 넓고, 환자 진술 특성상 10·15·20mph 등 끝자리 0·5에 수치가 몰림</li>
    <li><strong>응급실 편향 & 사망률 결손:</strong> 경미 사고·현장 사망 누락(NEISS 사망 1건) → 앱 사망률은 회귀식 유지, STATS19는 도로 제한속도 기준이라 참고 검증에만 활용</li>
  </ul>
</div>
<div class="card">
  <h4>물리 모델 및 실주행 검증 한계</h4>
  <ul>
    <li><strong>단순화된 물리 가정:</strong> Lubbe 2022 승용차 정면충돌 기준을 질량 가중 <code>Δv</code>로 환산(트럭 깔림 위험, 충돌 높이, 충돌 각도 미반영)</li>
    <li><strong>참고용 추정치:</strong> 부상도·전치(주)는 앱 자체 기준이며 의학적 진단이나 안전 보장이 아님 (15세 미만·범위 밖 미계산)</li>
    <li><strong>야외 실주행 미검증:</strong> 실내·실기기 기능 및 카카오맵 오버레이는 검증했으나, 야외 고속 주행 중 GPS 수신 안정성·직사광선 시인성은 미검증</li>
  </ul>
</div>
</div>

---

## 9. 앞으로 개선하려면 무엇이 필요한가 (개선 로드맵 & KPT 회고)

<div class="cols-2 small">
<div class="card">
  <h4>향후 개선을 위해 필요한 것들 (<code>phase: post-MVP</code>)</h4>
  <ul>
    <li><strong>① 데이터 보강 (<code>#70</code>):</strong> 대규모 속도·사고 연계 실측 데이터 확보, 헬멧·기상·노면이 속력과 함께 통제된 통계 반영, 전동자전거 전용 입원율 곡선 분리</li>
    <li><strong>② 모델 고도화 (<code>#66</code>, <code>#67</code>, <code>#26</code>, <code>#27</code>):</strong> 지도 API 기반 도로 제한속도 자동 연동, 충돌 각도·차종 특성 반영, 경사도 반영(이중 계산 방지), 사고 발생 확률 추가</li>
    <li><strong>③ 실사용·UI 완성 (<code>#77</code>):</strong> 야외 장거리 자전거 주행 GPS·배터리·직사광선 시인성 실측 검증 및 피그마 디자인 시스템 전체 반영</li>
  </ul>
</div>
<div class="card">
  <h4>주간 회고 (KPT)</h4>
  <ul>
    <li><strong>Keep:</strong> 이슈→PR→CI 원칙, 모든 의사결정과 오너 의도·AI 해석 분리 문서화, 근거 없는 수치 추정 배제</li>
    <li><strong>Problem:</strong> 초반 1만 건 수집 지연, 실내 위주 실기기 검증, 피그마 전체 시안 반영 미완</li>
    <li><strong>Try (일부 반영 완료):</strong> KPT 이후 Android APK·카카오맵 오버레이·Wake Lock·주행 기록·S23 버그 수정 완료 → 향후 야외 실주행 검증 추진</li>
  </ul>
</div>
</div>

> **"25km/h는 법이 정한 선이지, 거기까지 안전하다는 뜻이 아니다. 위험은 그 전부터 속도와 함께 커진다."**
