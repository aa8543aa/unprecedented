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
    padding: 40px 54px;
    font-size: 21px;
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
    font-size: 31px;
    border-bottom: 2px solid #1e3a5f;
    padding-bottom: 8px;
    margin-top: 0;
    margin-bottom: 18px;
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
    font-size: 0.88em;
  }
  blockquote {
    border-left: 4px solid #38bdf8;
    background: rgba(56, 189, 248, 0.1);
    color: #e0f2fe;
    padding: 12px 18px;
    border-radius: 6px;
    margin: 14px 0;
    font-size: 0.96em;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 16.5px;
    margin-top: 10px;
  }
  th {
    background: #1e3a5f;
    color: #e0f2fe;
    padding: 8px 10px;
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
  ul {
    margin: 8px 0;
    padding-left: 24px;
  }
  li {
    margin-bottom: 6px;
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
    gap: 22px;
    align-items: start;
  }
  .card {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 10px;
    padding: 14px 16px;
  }
  .card h4 {
    margin: 0 0 8px 0;
    color: #38bdf8;
    font-size: 19px;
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
  .shot {
    max-height: 360px;
    border-radius: 12px;
    border: 1px solid #334155;
    box-shadow: 0 8px 20px rgba(0,0,0,0.45);
  }
  .shot-sm {
    max-height: 295px;
    border-radius: 10px;
    border: 1px solid #334155;
  }
  .caption {
    font-size: 14px;
    color: #94a3b8;
    margin-top: 6px;
  }
  .small {
    font-size: 16.5px;
    line-height: 1.4;
  }
  footer, section::after {
    color: #64748b;
    font-size: 14px;
  }
---

<!-- _class: title-slide -->
<!-- _paginate: false -->

<span class="badge">기말 프로젝트 발표</span> <span class="badge">주제: 전례 없는 (unprecedented)</span>

# 자전거 충돌 위험 계산기

### 주행 중 후방 카메라(백미러) 위에 실시간 충돌 부상도·입원 비율·사망률을 겹쳐 보여 주는 웹 · Android 앱

> **"전례 없는"의 정의:** 라이더가 주행 중 보는 후방 카메라(백미러)와 내비게이션 위에, 내 현재 속도와 실측 응급실 데이터를 결합한 부상도·입원 비율·사망률을 실시간으로 띄워 **'지금 이 속도의 위험'을 감각이 아닌 숫자로 체감**하게 만드는 것

- **발표자:** 허우현 (`2022108127`) · **1인 프로젝트** (기획·데이터·웹/Android 구현·검증 단독 수행 + AI 협업)
- **발표일:** `2026-12-23` · **GitHub:** `github.com/aa8543aa/unprecedented`
- **웹 배포:** `https://aa8543aa.github.io/unprecedented/`

<!--
[발표자 노트 - 30초]
안녕하세요. "전례 없는" 주제로 자전거 충돌 위험 계산기를 개발한 허우현입니다.
라이더가 주행 중 보는 후방 카메라(백미러)와 카카오맵 위에 현재 속도와 실측 응급실 데이터를 결합한 위험도를 실시간으로 띄워, '지금 이 속도의 위험'을 즉시 체감하게 만드는 프로젝트입니다.
-->

---

## 1. 주제 해석과 만들게 된 이유 (감각 vs 통계)

<div class="cols">
<div>

- **출발점:** 평소 자전거를 자주 타며 빠르게 지나가는 자전거·킥보드를 볼 때마다 _"사고 나면 얼마나 다칠까?"_ 하는 경각심을 느낌
- **핵심 문제:** 주행 중 시속 20·30·40km/h는 감으로 알기 어렵고, <em>"설마 크게 다치겠어"</em>라는 **감각과 실제 통계의 괴리**가 큼
- **기존 서비스와의 차이:** 과속 경고음 앱은 있지만 **"왜 이 속도가 위험한지"** 숫자로 알려 주고 <strong>백미러(후방 카메라)</strong>와 결합한 도구는 없었음
- **"전례 없는" 검증 과정 (`11-23`):** 선례가 확인된 후보(딴짓 경고, 블루투스 무전기, 하늘 물체 탐지, 모기 탐지 Bzigo)를 모두 탈락시키고 **GPS 속도 + 충돌 통계 + 백미러 + 타 앱 오버레이** 조합을 채택

</div>
<div style="text-align:center;">
  <img src="assets/pm-accident-trend.svg" style="width:100%; border-radius:10px; background:#fff; padding:6px;" alt="국내 PM 교통사고 증가 추이" />
  <div class="caption">국내 PM 교통사고: 2018년 225건 → 2023년 2,386건 (10.6배↑) · 안전모 착용률 15.1%</div>
</div>
</div>

<!--
[발표자 노트 - 1분]
'전례 없는' 주제를 지키기 위해 기존에 비슷한 서비스가 있던 4가지 아이디어를 모두 과감히 탈락시켰습니다.
평소 자전거를 타며 느낀 '감각과 통계의 괴리', 그리고 백미러가 없는 불편함을 하나의 앱으로 풀었습니다.
-->

---

## 2. 25km/h 기준선과 속력별 실제 위험도

- **유럽 (EN 15194) · 한국 도로교통법:** 전기자전거·PM 최고속도 **25km/h**를 제도적 경계로 사용
- **솔직한 사실:** 25km/h는 안전/위험을 가르는 의학적 경계가 아닌 **법·제도 기준선**
  - 운동에너지 ∝ 속력² (`25 → 35km/h` 시 충격 에너지 약 2배) — 위험은 25km/h 전부터 연속적으로 상승
  - 앱 상단 배지(`제도 기준 25km/h`)와 슬라이더 눈금으로 중립적 기준만 제시

| 내 속력 (승용차 30km/h 정면충돌 가정) | 배지 상태             | 내 부상도 |  사망률   | NEISS 실측 입원 비율 |
| ------------------------------------- | --------------------- | :-------: | :-------: | :------------------: |
| `20 km/h`                             | 제도 기준 25km/h      | **23.7%** |   2.6%    |        13.2%         |
| `25 km/h`                             | 제도 기준 25km/h 이상 | **28.4%** |   4.3%    |        14.9%         |
| `30 km/h`                             | 제도 기준 25km/h 이상 | **33.7%** |   6.9%    |        17.0%         |
| `46 km/h` (실기기 시연)               | 제도 기준 25km/h 이상 | **55.7%** |   26.8%   |        23.8%         |
| `60 km/h`                             | 제도 기준 25km/h 이상 | **77.0%** | **59.7%** |      **34.4%**       |

---

## 3. 시스템 구조 (완전 온디바이스 + 이중 모델 + Android)

<div class="cols-2 small">
<div class="card">
  <h4>1) 이중 위험도 추정 엔진 (<code>src/engine/</code>)</h4>
  <ul>
    <li><strong>부상도 · 사망률:</strong> Lubbe et al. (2022) 로지스틱 회귀계수를 <code>2km/h</code> 이산화·선형보간 + 질량 가중 <code>Δv</code> 대상 환산(5종)</li>
    <li><strong>실측 입원 비율:</strong> 미국 CPSC NEISS 응급실 자전거·MTB·전동자전거 <strong>1,534건</strong> 설명문 문맥 분류 → 6구간 중앙값 선형보간</li>
    <li><strong>교차 검증:</strong> 영국 DfT STATS19 5개년 <strong>77,741건(사망 450건)</strong> 추세 확인 (참고 근거 보관)</li>
    <li><strong>정직한 범위 제한:</strong> 관측 범위(1~60mph) 밖은 <code>null</code> 반환, 외삽 금지</li>
  </ul>
</div>
<div class="card">
  <h4>2) 온디바이스 웹 · Android 앱 구조</h4>
  <ul>
    <li><strong>서버 없는 로컬 연산:</strong> GPS 위치 정보를 기기 밖으로 전송하지 않음 (프라이버시 보호, <code>RiskEngine</code> 인터페이스로 확장 가능)</li>
    <li><strong>웹앱:</strong> React 19 + Vite + TypeScript + Wake Lock(화면 꺼짐 방지) + 로컬 주행 기록 저장</li>
    <li><strong>Android 앱 (Capacitor):</strong> 후방 카메라 백미러(전면·후면·끄기) + <strong>Stage 2 플로팅 오버레이</strong> (<code>OverlayService.java</code>)</li>
    <li><strong>카카오맵 연동:</strong> 다른 앱 위에 위험도 HUD를 띄우고 드래그·탭으로 충돌 대상 전환</li>
  </ul>
</div>
</div>

---

## 4. 실기기 화면 구성 (Galaxy S23 `SM-S911N`)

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

## 5. 실기기 시연 & 라이브 데모 시나리오 (약 3분)

<div class="cols">
<div>

1. **주행 전 설정:** `70kg · 39세 · 로드 · 젖은 노면 끔` → `주행 시작`
2. **속력 변화 (승용차 30km/h 정면충돌 가정):**
   - `20 km/h` → 부상도 `23.7%`, 사망률 `2.6%`, 입원 비율 `13.2%`
   - `30 km/h` → `33.7%` (`제도 기준 25km/h 이상` 배지 전환)
   - `60 km/h` → 빨강 경고 (`77.0%`, 사망률 `59.7%`)
3. **`최소~최대` 버튼:** 5개 대상 동시 비교 (`8.8~61.2%`, 최소 보행자 / 최대 트럭)
4. **Android 오버레이:** `카카오맵 등 다른 앱 위에 띄우기` → 카카오맵 위 실시간 위험도 HUD 동작 확인
5. **주행 종료:** 최근 주행 요약(최고/평균 속력, 위험 구간 시간) 로컬 저장 확인

</div>
<div style="text-align:center;">
  <img src="assets/demo.gif" class="shot" alt="Galaxy S23 실기기 시연" />
  <div class="caption">Galaxy S23 실기기 연속 녹화 (설정 → 주행 → 최소~최대 → 카카오맵 오버레이)</div>
</div>
</div>

---

## 6. AI 활용 과정 (도구 · 표준 기술 MCP/Skill · 오류 교정)

- **활용 도구:** **Claude · Gemini(Antigravity)** — 이슈→PR 워크플로우, NEISS 분류 파이프라인(`classify.py`), React/Android 구현·리뷰
- **AI 표준 기술 활용:** **Figma MCP** (화면 설계·SVG 시안 추출), **Agent Skills** (문서화·리뷰 절차 자동화), **Browser Subagent** (`360×640` 레이아웃 실측·공지 검증), **헤드리스 Android 에뮬레이터(`adb`)**

| AI 오류 / 가장 어려웠던 기술 문제       | 오너가 어떻게 발견하고 바로잡았는가                                                                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **① NEISS 속력 문맥 오분류 (124건)**    | 단순 `ILIKE` 검색이 차 속력을 자전거 속력으로 오분류 → 문맥 기반 `whose()` 파서로 **1,534건** 정제          |
| **② 원본 대신 보간·자동차 데이터 제시** | _"이거 자전거 플랫폼인데 원본만 가져오라"_ 지시(`12-01`) → 보간 전 원본 분포와 1,534건 실측 분리            |
| **③ 오너 지시 오해 ("안전하게 가자")**  | AI가 임의 해석(방식 A) → _"정확도, 설명도 읽고(B)"_ 교정 및 모든 의도·해석 분리 기록 규칙 확립              |
| **④ 상대 부상도 표시 · 근거 없는 변수** | _"내 부상도가 우선"_ 교정(`11-30`), 헬멧·우천 배수·경사도는 속력 통제 자료 부족으로 과감히 제외             |
| **⑤ 모바일 겹침 · Android 14+ 크래시**  | `360×640` 2.26px 겹침 수정, 코드리뷰로 FGS 권한·이중 반올림 수정, S23 실기기 버튼 겹침(`ride--native`) 해결 |

---

## 7. 테스트 방법과 결과 · 프로젝트 진행 방식

<div class="cols-2 small">
<div class="card">
  <h4>테스트 방법과 검증 결과</h4>
  <ul>
    <li><strong>단위 테스트 (Vitest):</strong> <strong>11개 파일, 109개 테스트</strong> 전부 통과 (보간 정확도·단조성·범위 밖 <code>null</code>·1,534건 입원 비율·주행 기록)</li>
    <li><strong>정적 분석 · CI:</strong> ESLint, Prettier, <code>tsc -b && vite build</code>, Husky pre-commit, GitHub Actions <code>CI</code> & <code>Android Debug APK</code> 통과</li>
    <li><strong>모바일 레이아웃 실측:</strong> <code>360×640</code> 브라우저에서 젖은 노면·최소~최대 포함 전 요소 겹침 <strong>0건</strong> 확인</li>
    <li><strong>실기기 검증:</strong> <strong>Galaxy S23 (SM-S911N)</strong> APK 설치, 후방 카메라, 슬라이더, 카카오맵 위 플로팅 오버레이 동작 완료</li>
  </ul>
</div>
<div class="card">
  <h4>역할 분담 & 필수 진행항목 준수</h4>
  <ul>
    <li><strong>1인 프로젝트 (허우현):</strong> 기획·데이터 수집·모델링·웹/Android 개발·테스트·발표 전담 (+ AI 페어 프로그래밍)</li>
    <li><strong>협업 준비 구조:</strong> 그라운드 룰(<code>CONTRIBUTING.md</code>), 30분 도움 규칙, 모든 작업을 <strong>이슈 → 브랜치 → PR → CI → Merge</strong>로 관리</li>
    <li><strong>태스크 보드:</strong> GitHub Projects (<code>phase: MVP</code> / <code>post-MVP</code>)</li>
    <li><strong>투명한 기록:</strong> 날짜별 작업 기록(<code>아이디어 정리/</code>), 데일리 스탠드업·오너 의도 통합본(<code>docs/meetings/</code>), 의사결정 문서(<code>docs/decisions/</code>) 60+건</li>
  </ul>
</div>
</div>

---

## 8. 한계 · KPT 회고 및 마무리

<div class="cols-2 small">
<div class="card">
  <h4>솔직한 한계 및 데이터 신뢰도</h4>
  <ul>
    <li><strong>표본 한계:</strong> NEISS 속력 기재 1,534건(전동자전거 118건)으로 95% CI ±4~7%p, 끝자리 0·5 자기보고 편향 존재</li>
    <li><strong>응급실 편향·사망률:</strong> 경미 사고·현장 사망 누락(NEISS 사망 1건) → 앱 사망률은 Lubbe 회귀식 유지, STATS19로 추세만 교차 검증</li>
    <li><strong>물리 가정:</strong> 승용차 정면충돌·질량 가중 <code>Δv</code> 가정(트럭 깔림·충돌 각도 미반영). 모든 숫자는 <strong>참고용 추정치</strong></li>
    <li><strong>야외 GPS:</strong> 실기기 앱/오버레이는 검증 완료, 야외 고속 주행 GPS 안정성·직사광선 시인성은 추후 과제</li>
  </ul>
</div>
<div class="card">
  <h4>주간 회고 (KPT)</h4>
  <ul>
    <li><strong>Keep:</strong> 이슈→PR→CI 원칙, 모든 결정·오너 의도 문서화, 근거 없는 수치 추정 배제</li>
    <li><strong>Problem:</strong> 초반 1만 건 수집 지연, 실내 위주 실기기 검증, 피그마 전체 시안 반영 미완</li>
    <li><strong>Try (반영 완료 포함):</strong> KPT 이후 Android APK·카카오맵 오버레이·Wake Lock·주행 기록 반영 완료 → 발표 후 야외 장거리 GPS 검증 추진</li>
  </ul>
</div>
</div>

> **"25km/h는 법이 정한 선이지, 거기까지 안전하다는 뜻이 아니다. 위험은 그 전부터 속도와 함께 커진다."**

---

## (백업) 예상 질문 Q&A

| 예상 질문                                   | 핵심 답변                                                                                                              |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Q. 왜 25km/h인가요?**                     | 전기자전거·PM을 구분하는 유럽(EN 15194)·한국 도로교통법의 제도 기준선이며, 의학적 안전선이 아닙니다.                   |
| **Q. 0km/h인데 왜 부상도가 10.8%인가요?**   | 내가 멈춰 있어도 상대 승용차가 30km/h로 와서 정면충돌하는 상황을 가정하기 때문입니다.                                  |
| **Q. 헬멧·우천 배수는 왜 계산에 없나요?**   | 속력과 함께 통제된 신뢰 통계가 부족해 근거 없는 가정을 배제했습니다(우천은 주의 문구만 표시, 헬멧 코드는 저장소 보존). |
| **Q. 위치 정보가 서버로 전송되나요?**       | 아니요. 모든 계산과 주행 요약 저장은 기기 안에서만 처리되며 외부 서버로 전송하지 않습니다.                             |
| **Q. README만 보고 바로 실행할 수 있나요?** | `npm install && npm run dev`로 웹 즉시 실행 가능하며, GitHub Releases에서 Android Debug APK를 바로 설치할 수 있습니다. |
