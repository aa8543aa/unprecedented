import os
import sys, math, statistics, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from classify import *
MPH = 1.609344
man=[l.split()[1] for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'manual-labels.txt'))]
U_=load_unique(); S=[r for r in U_ if speeds(r['Narrative_1'])]
none=[r for r in S if classify(r)[0][2]=='none']; assert len(man)==len(none)
M={'B':'bicycle','V':'vehicle','U':'unknown','X':'not_rider'}
manual={id(r):M[l] for r,l in zip(none,man)}
def labels(r):
    cl=classify(r)
    if id(r) in manual: return [(v,manual[id(r)]) for v,_,_ in cl]
    return [(v,l) for v,l,_ in cl]
recs=[]
for r in S:
    bs=[v for v,l in labels(r) if l=='bicycle']
    if labels(r)[0][1]=='bicycle' and bs:
        recs.append(dict(mph=sum(bs)/len(bs), adm=r['Disposition']==4, died=r['Disposition']==8, age=r['Age'], w=r['Weight'], n=r['Narrative_1'].upper()))
print('bicycle records',len(recs),'missing weight',sum(1 for r in recs if not r['w']),'missing age',sum(1 for r in recs if r['age'] is None))
def wil(k,n):
    z=1.96;p=k/n;d=1+z*z/n;c=(p+z*z/(2*n))/d;h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return p,c-h,c+h
# 5mph 기본 구간 → 최소 150건이 되도록 뒤에서부터·앞에서부터 이웃과 합침
edges=[(1,5),(6,10),(11,15),(16,20),(21,25),(26,30),(31,35),(36,40),(41,45),(46,50),(51,55),(56,60)]
def inbin(x,a,b): return a-0.5<=x<b+0.5
groups=[[e] for e in edges]
MIN=int(sys.argv[1]) if len(sys.argv)>1 else 150
def cnt(g): return sum(1 for r in recs if inbin(r['mph'],g[0][0],g[-1][1]))
changed=True
while changed:
    changed=False
    for i,g in enumerate(groups):
        if cnt(g)<MIN and len(groups)>1:
            j=i+1 if i+1<len(groups) and (i==0 or cnt(groups[i+1])<=cnt(groups[i-1])) else i-1
            a,b=sorted((i,j)); groups[a]=groups[a]+groups[b]; del groups[b]; changed=True; break
out=[]
for g in groups:
    a,b=g[0][0],g[-1][1]; rs=[r for r in recs if inbin(r['mph'],a,b)]
    n=len(rs); k=sum(r['adm'] for r in rs); d=sum(r['died'] for r in rs)
    p,lo,hi=wil(k,n); med=statistics.median(r['mph'] for r in rs)
    ws=[r for r in rs if r['w']]; wp=sum(r['w'] for r in ws if r['adm'])/sum(r['w'] for r in ws)
    out.append(dict(mph_bin=f'{a}-{b}',kmh_bin=f'{(a-0.5)*MPH:.1f}-{(b+0.5)*MPH:.1f}',records=n,admitted=k,died=d,rate_pct=round(100*p,1),ci95_low_pct=round(100*lo,1),ci95_high_pct=round(100*hi,1),median_kmh=round(med*MPH,1),weighted_rate_pct=round(100*wp,1)))
for o in out: print(o)
import json; json.dump(out, open('knots.json', 'w'), ensure_ascii=False)
# 나이·헬멧 층의 건수
def age(a): return '15세 미만' if a<15 else '15~39' if a<40 else '40~64' if a<65 else '65+'
def helmet(n):
    if any(w in n for w in ('UNHELMETED','NO HELMET','WITHOUT HELMET','WITHOUT A HELMET','W/O HELMET','-HELMET','NOT WEARING HELMET','NOT WEARING A HELMET','NO BIKE HELMET','UNHELMET')): return '미착용'
    if any(w in n for w in ('HELMETED','+HELMET','W/HELMET','W/ HELMET','WEARING HELMET','WEARING A HELMET','WITH HELMET','WITH A HELMET','HELMET ON','WORE HELMET','WORE A HELMET')): return '착용'
    return '모름'
for name,f in (('나이',lambda r:age(r['age'] if r['age']<200 else 0)),('헬멧',lambda r:helmet(r['n']))):
    print(name)
    for g in groups:
        a,b=g[0][0],g[-1][1]; rs=[r for r in recs if inbin(r['mph'],a,b)]
        print(' ',f'{a}-{b}',dict(collections.Counter(f(r) for r in rs)))
