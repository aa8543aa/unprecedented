import os
import re, json, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import rows, speeds
VEH = r"MOTORVEHICLE|CARTURNING|CAN GOINH|CAR|CARS|VEHICLE|VEH|TRUCK|MV|MVC|MVA|AUTO|AUTOMOBILE|BUS|SUV|VAN|MOTORCYCLE|JEEP|PICKUP|TAXI|MOTORIST|DRIVER|SEDAN|MINIVAN|TRAILER|TRACTOR|SEMI|CAB|CAMPER|UBER|POLICE|AMBULANCE|BOAT|TRAIN|HOOD|MIRROR|BUMPER"
BIK = r"BIKE|BIKES|BICYCLE|BICYCLES|BICYCLIST|CYCLIST|BIKER|RIDING|RIDE|RIDES|RIDER|RODE|PEDAL|PEDALING|DOWNHILL|HILL|FELL|FALL|FALLING|WRECK|WRECKED|CRASH|CRASHED|FLIPPED|FLEW|TUMBLED|BMX|BICYC|BYCICLE|BIKING|CYCLING"
VR = re.compile(r'\b(' + VEH + r')\b'); BR = re.compile(r'\b(' + BIK + r')\b')
def whose(text, pos):
    """속력 숫자 바로 앞의 같은 문장에서 가장 가까운 탈것 단어로 정한다."""
    t = text.upper()
    start = max(0, t.rfind('.', 0, pos) + 1, t.rfind(';', 0, pos) + 1, pos - 80)
    before = t[start:pos]
    lv = max([m.end() for m in VR.finditer(before)], default=-1)
    lb = max([m.end() for m in BR.finditer(before)], default=-1)
    after = t[pos:pos + 40]
    if lv < 0 and lb < 0:
        if re.search(r'MPH\W{0,3}(ON|OFF|WHILE ON|ATOP) (A |HIS |HER |THE |MY )?(\w+ )?(BIKE|BICYCLE)', after): return 'bicycle', 'after'
        if re.search(r'MPH\W{0,3}(BY|FROM) (A |AN |THE )?(\w+ )?(' + VEH + r')\b', after): return 'vehicle', 'after'
        return 'unknown', 'none'
    # 자전거가 맞은 대상이거나(차가 자전거를 침), 자전거가 차와 부딪힌 표현은 누구의 속력인지 애매하다
    if re.search(r'(IMPACTED|HIT|STRUCK|CLIPPED) (THE |HIS |HER |PT.S )?(BIKE|BICYCLE)\W*[^.;]{0,15}$', before): return 'vehicle', 'object'
    if re.search(r'(HIT|INTO|COLLIDED WITH|COLLISION WITH|VS\.?) (A |AN |THE |PARKED )*(' + VEH + r')\W{0,3}(AT|@|GOING|AP)?\W{0,3}(APPROX\w*\.? |ABOUT )?$', before) and not re.search(r'(BY|FROM) (A |AN |THE )*(\w+ )?(' + VEH + r')\W{0,3}(AT|@|GOING|AP)?\W{0,3}(APPROX\w*\.? |ABOUT )?$', before):
        return 'unknown', 'collision'
    if lv > lb: return 'vehicle', 'near'
    return 'bicycle', 'near'
def classify(r):
    n = r['Narrative_1']; t = n.upper(); out = []
    for m in re.finditer(r'(?<= )(\d{1,2}) ?MPH', t):
        v = int(m.group(1))
        if 1 <= v <= 60: out.append((v,) + whose(n, m.start()))
    return out
def load_unique():
    R = rows(); return list({json.dumps(r, sort_keys=True): r for r in R}.values())
