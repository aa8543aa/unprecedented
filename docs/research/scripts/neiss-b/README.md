# NEISS 설명 분류 스크립트 (B)

[조사 문서 10절](../../2026-12-07-record-data-routes.md)(PR #102)과 [입원 비율 모델](../../2026-12-10-hospitalization-model.md)을 다시 만들 때 쓰는 스크립트다.

- **개별 기록은 저장소에 없다.** Hugging Face 검색 API로 받은 `"Product_1"=5040 AND 설명에 MPH` 기록(JSON, `rows` 배열)의 경로를 환경 변수 `NEISS_ROWS`로 준다.
- `load.py`: 기록을 읽고 속력(앞에 공백, 숫자 1~60, MPH)을 찾는다.
- `classify.py`: 속력 앞의 단어로 자전거 속력, 자동차 속력, 알 수 없음을 가린다.
- `manual-labels.txt`: 규칙이 정하지 못한 169건을 Claude가 읽고 정한 값이다(B 자전거, V 자동차, U 알 수 없음, X 자전거 이용자가 아님). 번호는 `classify.py`가 "none"으로 남긴 기록의 순서이며, 같은 파일을 써야 맞는다.
- `model.py [최소 건수]`: 자전거 속력 기록으로 구간을 나누고 입원 비율을 계산한다. 기본 최소 건수는 150이다.

```powershell
$env:NEISS_ROWS = "C:\path\to\rows.json"
python -I docs/research/scripts/neiss-b/model.py 150
```
