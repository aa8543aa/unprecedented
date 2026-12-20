---
marp: true
paginate: true
size: 16:9
theme: default
style: |
  * {
    box-sizing: border-box;
    word-break: keep-all;
    overflow-wrap: break-word;
  }
  section {
    font-family: "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
    background: #0b1220;
    color: #e2e8f0;
    padding: 40px 56px 44px 56px;
    font-size: 19.5px;
    line-height: 1.55;
  }
  section.title-slide {
    background: radial-gradient(circle at 85% 20%, #1e3a8a 0%, #0f172a 50%, #0b1220 100%);
    justify-content: center;
  }
  .eyebrow {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: #38bdf8;
    margin-bottom: 6px;
  }
  h1 {
    color: #f8fafc;
    font-size: 48px;
    margin: 6px 0 10px 0;
    letter-spacing: -0.8px;
    line-height: 1.2;
  }
  h2 {
    color: #f8fafc;
    font-size: 29px;
    border-bottom: 1.5px solid #1e293b;
    padding-bottom: 10px;
    margin: 0 0 18px 0;
    letter-spacing: -0.4px;
  }
  h3 {
    color: #cbd5e1;
    font-size: 21px;
    font-weight: 400;
    margin: 0 0 18px 0;
    line-height: 1.45;
  }
  strong {
    color: #f8fafc;
    font-weight: 700;
  }
  em {
    color: #7dd3fc;
    font-style: normal;
    font-weight: 600;
  }
  code {
    background: #172554;
    color: #93c5fd;
    padding: 2px 6px;
    border-radius: 5px;
    font-size: 0.85em;
    font-family: "Cascadia Code", "Consolas", monospace;
  }
  blockquote {
    border-left: 4px solid #38bdf8;
    background: rgba(56, 189, 248, 0.09);
    color: #e0f2fe;
    padding: 13px 18px;
    border-radius: 0 8px 8px 0;
    margin: 14px 0 0 0;
    font-size: 0.94em;
    line-height: 1.55;
  }
  table {
    display: table;
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 15.5px;
    margin-top: 10px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #1e293b;
  }
  th {
    background: #172554;
    color: #e0f2fe;
    padding: 9px 13px;
    text-align: left;
    font-weight: 700;
    border-bottom: 1px solid #1e3a8a;
  }
  td {
    background: #111c30;
    color: #e2e8f0;
    padding: 9px 13px;
    border-bottom: 1px solid #1e293b;
    vertical-align: middle;
    line-height: 1.45;
  }
  tr:last-child td {
    border-bottom: none;
  }
  tr:nth-child(even) td {
    background: #142038;
  }
  ul, ol {
    margin: 6px 0;
    padding-left: 22px;
  }
  li {
    margin-bottom: 9px;
  }
  li:last-child {
    margin-bottom: 0;
  }
  .cols {
    display: grid;
    grid-template-columns: 1.18fr 0.82fr;
    gap: 28px;
    align-items: center;
  }
  .cols-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 20px;
    align-items: start;
    text-align: center;
  }
  .cols-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
    align-items: stretch;
  }
  .card {
    background: #111c30;
    border: 1px solid #1e293b;
    border-top: 3px solid #38bdf8;
    border-radius: 10px;
    padding: 18px 20px;
  }
  .card.warn {
    border-top-color: #f59e0b;
  }
  .card.good {
    border-top-color: #10b981;
  }
  .card h4 {
    margin: 0 0 12px 0;
    color: #38bdf8;
    font-size: 18px;
    letter-spacing: -0.2px;
  }
  .card.warn h4 {
    color: #fbbf24;
  }
  .card.good h4 {
    color: #34d399;
  }
  .badge {
    display: inline-block;
    background: rgba(56, 189, 248, 0.16);
    border: 1px solid rgba(56, 189, 248, 0.4);
    color: #7dd3fc;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 700;
    margin-right: 8px;
  }
  .meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    margin-top: 20px;
    font-size: 16.5px;
    color: #cbd5e1;
  }
  .flow-bar {
    margin-top: 22px;
    padding: 10px 16px;
    background: #111c30;
    border: 1px solid #1e293b;
    border-radius: 8px;
    font-size: 14.5px;
    color: #93c5fd;
  }
  .shot {
    max-height: 350px;
    border-radius: 14px;
    border: 1px solid #334155;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);
  }
  .caption {
    font-size: 14px;
    color: #94a3b8;
    margin-top: 8px;
    line-height: 1.45;
  }
  .small {
    font-size: 15.8px;
    line-height: 1.52;
  }
  .lead {
    font-size: 17px;
    color: #94a3b8;
    margin: -6px 0 12px 0;
  }
  .tbl-fix th:first-child,
  .tbl-fix td:first-child {
    width: 34%;
    font-weight: 700;
    color: #f8fafc;
  }
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    margin-bottom: 16px;
  }
  .kpi {
    background: #111c30;
    border: 1px solid #1e293b;
    border-top: 3px solid #38bdf8;
    border-radius: 10px;
    padding: 12px 14px;
    text-align: center;
  }
  .kpi.green {
    border-top-color: #10b981;
  }
  .kpi.amber {
    border-top-color: #fbbf24;
  }
  .kpi-val {
    font-size: 26px;
    font-weight: 800;
    color: #f8fafc;
    line-height: 1.2;
  }
  .kpi-lbl {
    font-size: 13px;
    color: #94a3b8;
    margin-top: 4px;
  }
  .pillars {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 14px;
  }
  .pillar {
    background: #111c30;
    border: 1px solid #1e293b;
    border-radius: 10px;
    padding: 12px 14px;
    font-size: 14.5px;
    line-height: 1.45;
  }
  .pillar strong {
    display: block;
    color: #7dd3fc;
    margin-bottom: 4px;
    font-size: 15.5px;
  }
  .footnote {
    font-size: 13px;
    color: #94a3b8;
    margin-top: 8px;
  }
  section::after {
    color: #475569;
    font-size: 13.5px;
  }
---

<!-- _class: title-slide -->
<!-- _paginate: false -->

<div><span class="badge">기말 프로젝트 최종 자료</span><span class="badge">주제: 전례 없는 (unprecedented)</span></div>

# 자전거 충돌 위험 계산기

### 주행 중 후방 카메라(백미러)와 내비게이션 위에 실시간 충돌 부상도·입원 비율·사망률을 보여 주는 웹 · Android 앱

> **"전례 없는"의 정의**  
> 라이더가 주행 중 보는 후방 카메라(백미러)와 카카오맵 위에, 내 현재 속도와 실측 응급실 데이터를 결합한 부상도·입원 비율·사망률을 실시간으로 띄워 **'지금 이 속도의 위험'을 감각이 아닌 숫자로 체감**하게 만드는 것

<div class="meta-row">
  <div><strong>작성자</strong> 허우현 (<code>2022108127</code> · 1인 프로젝트)</div>
  <div><strong>Android APK</strong> <code>v1.0.0-20261219</code></div>
  <div><strong>GitHub</strong> <code>github.com/aa8543aa/unprecedented</code></div>
  <div><strong>웹 앱</strong> <code>aa8543aa.github.io/unprecedented</code></div>
</div>

<div class="flow-bar">구성 흐름 &nbsp;·&nbsp; ① 왜 만들었는가 &nbsp;→&nbsp; ② 어떻게 만들었는가 &nbsp;→&nbsp; ③ 뭘 써서 만들었는가 &nbsp;→&nbsp; ④ 문제점과 한계 &nbsp;→&nbsp; ⑤ 개선에 필요한 것들</div>

---

<div class="eyebrow">01 · WHY</div>

## 왜 만들었는가 — 감각과 통계의 괴리, 그리고 "전례 없는"

<div class="cols">
<div>

- **출발점:** 평소 자전거를 자주 타며 빠르게 지나가는 자전거·킥보드를 볼 때마다 <em>"저러다 사고 나면 얼마나 다칠까?"</em> 하는 경각심을 느낌
- **감각 vs 통계:** 주행 중 시속 20·30·40km/h는 감으로 가늠하기 어렵고, <em>"설마 크게 다치겠어"</em>라는 감각과 실제 통계 사이의 괴리가 큼
- **기존 앱의 빈틈:** 과속 경고음 앱은 많지만 <strong>"왜 이 속도가 위험한지"</strong>를 실측 통계로 보여 주고, 자전거에 없는 <strong>백미러(후방 카메라)</strong>까지 결합한 도구는 없었음
- **"전례 없는" 검증 (`11-23`):** 선례가 있는 초기 후보 4건(딴짓 경고, 블루투스 무전기, 하늘 물체 탐지, 모기 탐지 Bzigo)을 모두 탈락시키고 **GPS 속도 + 충돌 통계 + 백미러 + 타 앱 오버레이** 조합을 채택

</div>
<div style="text-align:center;">
  <img src="assets/pm-accident-trend.svg" style="width:100%; border-radius:12px; background:#fff; padding:8px; box-shadow:0 8px 20px rgba(0,0,0,0.4);" alt="국내 PM 교통사고 증가 추이" />
  <div class="caption">국내 PM 교통사고: <strong>2018년 225건 → 2023년 2,386건 (10.6배↑)</strong><br/>같은 기간 사망 67명 · 부상 6,281명 · 안전모 착용률 15.1%</div>
</div>
</div>

---

<div class="eyebrow">01 · WHY — 25KM/H BASELINE</div>

## 왜 25km/h를 기준선으로 삼았는가 — 속력별 실제 위험도

<div class="cols" style="grid-template-columns: 1.08fr 0.92fr; gap: 22px; align-items: start;">
<div>
  <img src="assets/risk-curve.svg" style="width:100%; border-radius:12px;" alt="속력별 위험도 곡선" />
  <div class="footnote">※ 유럽(<code>EN 15194</code>)·한국 도로교통법 <strong>25km/h</strong>는 의학적 안전선이 아닌 <strong>법·제도 기준선</strong>이며, 충격 에너지 ∝ 속력²으로 25km/h 전부터 연속 상승</div>
</div>
<div>
  <table>
    <thead>
      <tr>
        <th>속력</th>
        <th style="text-align:center;">부상도</th>
        <th style="text-align:center;">사망률</th>
        <th style="text-align:center;">입원 비율</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><code>20 km/h</code></td><td style="text-align:center;"><strong>23.7%</strong></td><td style="text-align:center;">2.6%</td><td style="text-align:center;">13.2%</td></tr>
      <tr><td><code>25 km/h</code></td><td style="text-align:center;"><strong>28.4%</strong></td><td style="text-align:center;">4.3%</td><td style="text-align:center;">14.9%</td></tr>
      <tr><td><code>30 km/h</code></td><td style="text-align:center;"><strong>33.7%</strong></td><td style="text-align:center;">6.9%</td><td style="text-align:center;">17.0%</td></tr>
      <tr><td><code>46 km/h</code></td><td style="text-align:center;"><strong>55.7%</strong></td><td style="text-align:center;">26.8%</td><td style="text-align:center;">23.8%</td></tr>
      <tr><td><code>60 km/h</code></td><td style="text-align:center;"><strong>77.0%</strong></td><td style="text-align:center;"><strong>59.7%</strong></td><td style="text-align:center;"><strong>34.4%</strong></td></tr>
    </tbody>
  </table>
  <div class="footnote">※ 표 기준: 로드(9kg)·39세·70kg·승용차 30km/h 정면충돌 가정.<br/>실주행 화면(5p)은 전기자전거(22kg)·24세 기준이라 동일 속력 대비 수치가 다릅니다.</div>
</div>
</div>

---

<div class="eyebrow">02 · HOW — ARCHITECTURE</div>

## 어떻게 만들었는가 ① — 시스템 구조와 이중 위험도 모델

<div style="text-align:center;">
  <img src="assets/architecture.svg" style="width:100%; max-height:265px; border-radius:12px;" alt="온디바이스 시스템 아키텍처" />
</div>

<div class="pillars">
  <div class="pillar">
    <strong>이중 위험도 추정 (<code>src/engine/</code>)</strong>
    Lubbe 2022 2km/h 선형보간 + 미국 NEISS 실측 <strong>1,534건</strong> 6구간 선형보간. 영국 STATS19 77,741건으로 추세 교차 검증.
  </div>
  <div class="pillar">
    <strong>정직한 범위 제한 & 프라이버시</strong>
    관측 범위(1~60mph) 밖은 <code>null</code> 반환(외삽 금지). GPS 위치·주행 요약은 외부 서버 전송 없이 기기 안에서만 처리.
  </div>
  <div class="pillar">
    <strong>웹 + Android 네이티브 연동</strong>
    React 19 웹앱을 Capacitor로 패키징하고 <code>OverlayService.java</code>로 카카오맵 위 플로팅 HUD·탭 대상 전환 구현.
  </div>
</div>

---

<div class="eyebrow">02 · HOW — REAL OUTDOOR RIDE</div>

## 어떻게 만들었는가 ② — 야외 실주행 구현 화면 (Galaxy S23 · 48~53km/h)

<div class="cols-3">
  <div>
    <img src="assets/outdoor-camera-48.png" class="shot" alt="야외 후방 카메라 HUD 48km/h" />
    <div class="caption"><strong>① 야외 후방 카메라 HUD (<code>48 km/h</code>)</strong><br/>실제 <code>GPS 수신 중</code> · 부상도 46.7% · 사망률 16.6%</div>
  </div>
  <div>
    <img src="assets/outdoor-kakaomap-53.png" class="shot" alt="야외 카카오맵 오버레이 53km/h" />
    <div class="caption"><strong>② 야외 카카오맵 오버레이 (<code>53 km/h</code>)</strong><br/>카카오맵 자체 속도계(<code>52</code>)와 ±1km/h 일치</div>
  </div>
  <div>
    <img src="assets/outdoor-history.png" class="shot" alt="실주행 후 로컬 주행 기록" />
    <div class="caption"><strong>③ 실주행 후 로컬 주행 기록</strong><br/>최고 32.5km/h · <code>25km/h↑</code> 57초 요약 저장</div>
  </div>
</div>

---

<div class="eyebrow">02 · HOW — OUTDOOR GPS VERIFICATION</div>

## 어떻게 동작하는가 — 야외 22분 실주행 GPS 검증 결과

<div class="cols">
<div>

1. **주행 전 설정:** `70kg · 24세 · 전기자전거` 입력 → 기기에만 저장 후 `주행 시작`
2. **야외 고속 GPS 검증 (22분 도로 주행 녹화):**
   - **후방 카메라 모드 (`22 → 48 km/h`):** `25km/h↑` 배지 전환, 주황·중상 전환, 최고 **`48 km/h`** (부상도 `46.7%` · 사망률 `16.6%` · 입원 `24.1%`) 실시간 갱신
   - **카카오맵 오버레이 (`31 → 53 → 33 km/h`):** `53 km/h` vs 카카오맵 `52`, `36 km/h` vs 카카오맵 `36` (**1:1 일치**)
3. **모드 전환 & 대상 비교:** 카카오맵 ↔ 카메라 모드 왕복 전환 및 탭으로 충돌 대상(`보행자`↔`승용차`) 즉시 변경 확인
4. **주행 종료:** 위치 좌표 없이 최고/평균 속력·위험 구간 시간 요약만 로컬 저장

</div>
<div style="text-align:center;">
  <img src="assets/outdoor-kakaomap-36.png" class="shot" alt="야외 카카오맵 36km/h 승용차 오버레이" />
  <div class="caption">야외 카카오맵 내비 위 플로팅 HUD (<code>36 km/h</code>, 승용차 부상도 <code>32.2%</code>)<br/>카카오맵 속도계(<code>36</code>)와 1:1 일치 · 가속 시연은 <code>outdoor-demo.gif</code> 참고</div>
</div>
</div>

---

<div class="eyebrow">03 · STACK & AI</div>

## 뭘 써서 만들었는가 — 기술 스택 · AI(MCP/Skill) · 테스트 · 진행 방식

<div class="kpi-row">
  <div class="kpi amber"><div class="kpi-val">1,534건</div><div class="kpi-lbl">NEISS 응급실 실측 정제</div></div>
  <div class="kpi green"><div class="kpi-val">109 / 109</div><div class="kpi-lbl">Vitest 단위 테스트 통과</div></div>
  <div class="kpi"><div class="kpi-val">48~53 km/h</div><div class="kpi-lbl">야외 22분 실주행 GPS 검증</div></div>
  <div class="kpi green"><div class="kpi-val">80건</div><div class="kpi-lbl">의사결정(42) · 회의록(38)</div></div>
</div>

<div class="cols-2 small">
<div class="card" style="padding: 14px 18px;">
  <h4>기술 스택 & AI 도구 · 표준 기술</h4>
  <ul>
    <li><strong>프론트엔드 · 앱:</strong> React 19, Vite, TypeScript, Capacitor Android (<code>OverlayService.java</code>, <code>RiskCalculator.java</code>)</li>
    <li><strong>데이터 처리:</strong> Python(<code>classify.py</code>), Hugging Face NEISS, UK DfT STATS19(77,741건)</li>
    <li><strong>AI 페어 프로그래밍 & 표준 기술:</strong> <strong>Claude · Gemini(Antigravity)</strong>, <strong>Figma MCP</strong>(SVG 추출), <strong>Agent Skills</strong>, <strong>Browser Subagent</strong>(<code>360×640</code> 실측), 헤드리스 Android(<code>adb</code>)</li>
  </ul>
</div>
<div class="card good" style="padding: 14px 18px;">
  <h4>검증 체계 & 1인 프로젝트 진행 방식</h4>
  <ul>
    <li><strong>정적 · CI 자동화:</strong> ESLint, Prettier, <code>tsc -b && vite build</code>, Husky pre-commit, GitHub Actions(<code>CI</code> · <code>Pages</code> · <code>APK</code>)</li>
    <li><strong>실환경 검증:</strong> <code>360×640</code> 전 요소 겹침 <strong>0건</strong> + Galaxy S23 야외 22분 실주행(카카오맵 속도계 일치 확인)</li>
    <li><strong>1인 역할 & 규칙:</strong> 허우현 단독 전담 + 협업 가능 구조(<code>CONTRIBUTING.md</code>, 이슈→PR→CI, GitHub Projects, 데일리 스탠드업)</li>
  </ul>
</div>
</div>

---

<div class="eyebrow">04 · PROBLEMS & FIXES</div>

## 개발 중 발생한 문제점과 해결 (기술 난관 & AI 오류 교정)

<div class="lead">AI 출력을 그대로 쓰지 않고 오너가 원본 데이터·레이아웃·실기기 동작을 직접 검수해 바로잡은 핵심 사례입니다.</div>

<table class="tbl-fix">
<thead>
  <tr>
    <th>개발 중 문제 / AI 오류 사례</th>
    <th>어떻게 발견하고 바로잡았는가</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>① NEISS 속력 문맥 오분류 (124건)</td>
    <td>AI의 단순 <code>ILIKE</code> 검색이 차량 속력을 자전거 속력으로 오분류 → 문맥 기반 <code>whose()</code> 파서로 <strong>1,534건</strong> 정제</td>
  </tr>
  <tr>
    <td>② 원본 대신 보간·자동차 데이터 제시</td>
    <td><em>"이거 자전거 플랫폼인데 원본만 가져오라"</em> 지시(<code>12-01</code>) → 보간 전 원본 분포와 실측 1,534건 명확히 분리</td>
  </tr>
  <tr>
    <td>③ 오너 지시 오해 ("안전하게 가자")</td>
    <td>AI가 보수적 방식(A)으로 임의 해석 → <em>"정확도, 설명도 읽고(B)"</em>로 교정, 모든 회의록에 <strong>오너 의도 vs AI 해석</strong> 분리 기록</td>
  </tr>
  <tr>
    <td>④ 상대 부상도 · 근거 없는 변수</td>
    <td><em>"내 부상도가 우선"</em> 교정(<code>11-30</code>), 헬멧·우천 배수·경사도는 속력 통제 통계 부족으로 과감히 계산에서 제외</td>
  </tr>
  <tr>
    <td>⑤ 모바일 겹침 · Android 14+ 크래시</td>
    <td><code>360×640</code> 2.26px 겹침 수정, 코드리뷰로 FGS 권한·이중 반올림 수정, S23 실기기 오버레이 버튼 겹침(<code>ride--native</code>) 해결</td>
  </tr>
</tbody>
</table>

---

<div class="eyebrow">04 · LIMITATIONS</div>

## 현재 프로젝트의 한계점 (데이터 · 물리 모델 · 실사용)

<div class="cols-2 small">
<div class="card warn">
  <h4>데이터 및 통계 신뢰도 한계</h4>
  <ul>
    <li><strong>표본 수 부족:</strong> 전체 자전거 응급실 기록(약 25만 건) 중 속력 기재는 <strong>1,534건(약 1.7%)</strong>, 전동자전거는 <strong>118건</strong>뿐이라 차종별 개별 곡선을 만들지 못함</li>
    <li><strong>넓은 신뢰구간 & 자기보고 편향:</strong> 6개 구간 95% 신뢰구간이 ±4~7%p로 넓고, 환자 진술 특성상 10·15·20mph 등 끝자리 0·5에 수치가 몰림</li>
    <li><strong>응급실 편향 & 사망률 결손:</strong> 경미 사고·현장 사망 누락(NEISS 사망 1건) → 앱 사망률은 회귀식 유지, STATS19는 도로 제한속도 기준이라 참고 검증에만 활용</li>
  </ul>
</div>
<div class="card warn">
  <h4>물리 모델 및 실주행 검증 한계</h4>
  <ul>
    <li><strong>단순화된 물리 가정:</strong> Lubbe 2022 승용차 정면충돌 기준을 질량 가중 <code>Δv</code>로 환산 (트럭 깔림 위험, 충돌 높이, 충돌 각도 미반영)</li>
    <li><strong>참고용 추정치:</strong> 부상도·전치(주)는 앱 자체 기준이며 의학적 진단이나 안전 보장이 아님 (15세 미만·관측 범위 밖 미계산)</li>
    <li><strong>주간 직사광선 · 장거리:</strong> 야간 22분 실주행(<code>40~53km/h</code>) GPS·오버레이·카메라 동작은 검증 완료했으나, 한낮 직사광선 시인성과 장시간 배터리 소모는 추후 과제</li>
  </ul>
</div>
</div>

---

<div class="eyebrow">05 · NEXT STEPS & KPT</div>

## 앞으로 개선하려면 무엇이 필요한가 (개선 로드맵 & KPT 회고)

<div class="cols-2 small">
<div class="card">
  <h4>향후 개선을 위해 필요한 것들 (<code>phase: post-MVP</code>)</h4>
  <ul>
    <li><strong>① 데이터 보강 (<code>#70</code>):</strong> 대규모 속도·사고 연계 실측 데이터 확보, 헬멧·기상·노면이 속력과 함께 통제된 통계 반영, 전동자전거 전용 입원율 곡선 분리</li>
    <li><strong>② 모델 고도화 (<code>#66</code>, <code>#67</code>, <code>#26</code>, <code>#27</code>):</strong> 지도 API 기반 도로 제한속도 자동 연동, 충돌 각도·차종 특성 반영, 경사도 반영(이중 계산 방지), 사고 발생 확률 추가</li>
    <li><strong>③ 실사용 · UI 완성 (<code>#77</code>):</strong> 한낮 직사광선 시인성·장시간 배터리 실측 및 피그마 디자인 시스템 전체 반영</li>
  </ul>
</div>
<div class="card good">
  <h4>주간 회고 (KPT)</h4>
  <ul>
    <li><strong>Keep:</strong> 이슈→PR→CI 원칙, 모든 의사결정과 오너 의도·AI 해석 분리 문서화, 근거 없는 수치 추정 배제</li>
    <li><strong>Problem:</strong> 초반 1만 건 수집 지연, 주간 직사광선 시인성 미검증, 피그마 전체 시안 반영 미완</li>
    <li><strong>Try (대부분 반영 완료):</strong> KPT 이후 Android APK·카카오맵 오버레이·Wake Lock·주행 기록·S23 버그 수정 및 <strong>야외 22분 40~53km/h GPS 실주행 검증 완료</strong></li>
  </ul>
</div>
</div>

> **"25km/h는 법이 정한 선이지, 거기까지 안전하다는 뜻이 아니다. 위험은 그 전부터 속도와 함께 커진다."**
