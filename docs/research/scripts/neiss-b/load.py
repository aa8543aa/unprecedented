import json, re, sys
import os
# 개별 기록 파일은 저장소에 넣지 않는다. 경로는 환경 변수 NEISS_ROWS로 준다.
F = os.environ.get('NEISS_ROWS', 'rows.json')
CARW = ['CAR ', 'VEHICLE', 'TRUCK', ' MV ', 'MVC', 'AUTO', 'BUS ', 'SUV', 'VAN ']
def speeds(n):
    # A와 같은 규칙: 앞에 공백(또는 '-')이 있고 숫자 뒤에 ' MPH' 또는 'MPH'. 1~60
    return sorted({int(m.group(1)) for m in re.finditer(r'(?<= )(\d{1,2}) ?MPH', n.upper()) if 1 <= int(m.group(1)) <= 60})
def rows():
    d = json.load(open(F, encoding='utf-8'))
    return d['rows']
def car(n): return any(w in n.upper() for w in CARW)
