import json,urllib.request,urllib.error,urllib.parse,time,os,sys
from concurrent.futures import ThreadPoolExecutor
B="https://datasets-server.huggingface.co/filter"
CAR="(" + " OR ".join(f"\"Narrative_1\" ILIKE '{p}'" for p in ["% CAR %","% CAR.%","% CAR,%","%VEHICLE%","%MVC%","%MVA%","% MV %","%TRUCK%","% AUTO %","%SUV%","% VAN %","% BUS %","%STRUCK BY%"])+")"
base="\"Product_1\"=5040"
ages={"0-14":"(\"Age\"<=14 OR \"Age\">200)","15-24":"(\"Age\">=15 AND \"Age\"<=24)","25-44":"(\"Age\">=25 AND \"Age\"<=44)","45-64":"(\"Age\">=45 AND \"Age\"<=64)","65+":"(\"Age\">=65 AND \"Age\"<=120)"}
sexes={"M":"\"Sex\"=1","F":"\"Sex\"=2"}
outc={"n":None,"adm4":"\"Disposition\"=4","adm245":"(\"Disposition\"=2 OR \"Disposition\"=4 OR \"Disposition\"=5)","died":"\"Disposition\"=8"}
VEH=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","neiss-b","classify.py"),encoding="utf-8").read().split('VEH = r"')[1].split('"')[0]
CAR2="\"Narrative_1\" SIMILAR TO '.*\\b("+VEH+")\\b.*'"
grp={"car2":CAR2}
Q={}
def add(key,parts): Q[key]=" AND ".join([base]+[p for p in parts if p])
for gk,g in grp.items():
  for ok,o in outc.items():
    add(f"tot|{gk}|{ok}",[g,o])
    for ak,a in ages.items():
      for sk,s in sexes.items(): add(f"as|{ak}|{sk}|{gk}|{ok}",[g,o,a,s])
    for ak,a in ages.items():
      for sk,sx in sexes.items(): add(f"st|{ak}|{sk}|{gk}|{ok}",[g,o,a,sx,"\"Location\"=4"])
    for loc in range(0,10): add(f"loc|{loc}|{gk}|{ok}",[g,o,f"\"Location\"={loc}"])
    for pk,p in {"<2010":"\"year\"<2010","2010-17":"(\"year\">=2010 AND \"year\"<=2017)","2018+":"\"year\">=2018"}.items(): add(f"per|{pk}|{gk}|{ok}",[g,o,p])
C="cache2.json"; cache=json.load(open(C)) if os.path.exists(C) else {}
import threading
L=threading.Lock()
def get(k):
    if k in cache: return
    q=urllib.parse.urlencode({"dataset":"Layered-Labs/neiss-injury-data","config":"default","split":"train","where":Q[k],"offset":0,"length":1})
    for t in range(8):
        try:
            with urllib.request.urlopen(B+"?"+q,timeout=180) as r: v=json.load(r)["num_rows_total"]
            with L:
                cache[k]=v; json.dump(cache,open(C,"w"))
            return
        except urllib.error.HTTPError as e:
            if e.code==422: print("FAIL422",k,flush=True); return
            time.sleep(10*(t+1))
        except Exception as e: time.sleep(10*(t+1))
    print("FAIL",k,flush=True)
print(len(Q),"queries",file=sys.stderr)
with ThreadPoolExecutor(2) as ex:
    list(ex.map(get,list(Q)))
json.dump(cache,open(C,"w")); print("done",len(cache),"/",len(Q))
