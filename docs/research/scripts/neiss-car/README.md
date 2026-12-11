# 차와 관련된 자전거 기록 건수 (2026-12-10)

[하루 기록 2.8~2.9절](../../../meetings/2026-12-10-day-record.md)의 숫자를 다시 만들 때 쓰는 스크립트다.

- **개별 기록은 받지 않는다.** Hugging Face 검색 API(`datasets-server.huggingface.co/filter`)에 조건마다 1건만 요청하고 전체 건수(`num_rows_total`)만 읽는다.
- `counts_old_rule.py`: 자전거 전체(`all`)와 예전 단어 규칙(`car`, ILIKE)의 건수. 결과는 `cache.json`.
- `counts_b_words.py`: B 분류의 자동차 단어 목록(`../neiss-b/classify.py`의 `VEH`)을 `SIMILAR TO`로 쓴 건수(`car2`). 결과는 `cache2.json`.
- `analyze.py [car|car2]`: 차와 관련/관련 없음의 입원·사망 비율과 층별 Mantel-Haenszel 비율.
- `speed_check.py`: 이미 받은 속력 기록(`NEISS_ROWS`)으로 같은 속력·나이에서의 비율을 본다.
- 받은 건수: [neiss-5040-car-counts-2026-12-10.json](../../data/neiss-5040-car-counts-2026-12-10.json)

API는 `BETWEEN`, `IN`, `regexp_matches`를 받지 않는다(422). `>=`·`<=`, `OR`, `SIMILAR TO`를 쓴다. `SIMILAR TO`는 대소문자를 가린다.

```powershell
python -I docs/research/scripts/neiss-car/counts_old_rule.py
python -I docs/research/scripts/neiss-car/counts_b_words.py
python -I docs/research/scripts/neiss-car/analyze.py car2
```
