import sys,os,re,math,collections
D=sys.argv[1]; sys.path.insert(0,D)
from classify import *
man=[l.split()[1] for l in open(os.path.join(D,'manual-labels.txt'))]
U_=load_unique(); S=[r for r in U_ if speeds(r['Narrative_1'])]
none=[r for r in S if classify(r)[0][2]=='none']
M={'B':'bicycle','V':'vehicle','U':'unknown','X':'not_rider'}
manual={id(r):M[l] for r,l in zip(none,man)}
def labels(r):
    cl=classify(r)
    if id(r) in manual: return [(v,manual[id(r)]) for v,_,_ in cl]
    return [(v,l) for v,l,_ in cl]
pats=[" CAR "," CAR."," CAR,","VEHICLE","MVC","MVA"," MV ","TRUCK"," AUTO ","SUV"," VAN "," BUS ","STRUCK BY"]
def sqlcar(n): return any(p in n.upper() for p in pats)  # ILIKE '%p%'
def bcar(n): return bool(VR.search(n.upper()))
# (1) rule agreement on all 4513 unique
allr=U_
tab=collections.Counter((sqlcar(r['Narrative_1']),bcar(r['Narrative_1'])) for r in allr)
print("unique rows",len(allr),"sql x B-word:",dict(tab))
# sample disagreements
dis=[r['Narrative_1'] for r in allr if bcar(r['Narrative_1']) and not sqlcar(r['Narrative_1'])]
print("B-word yes, sql no:",len(dis)); [print("   ",x[:130]) for x in dis[:12]]
dis2=[r['Narrative_1'] for r in allr if sqlcar(r['Narrative_1']) and not bcar(r['Narrative_1'])]
print("sql yes, B-word no:",len(dis2)); [print("   ",x[:130]) for x in dis2[:12]]
# (2) crude RR in all 4513 by sqlcar
def rr(rows,f):
    a=[r for r in rows if f(r)]; b=[r for r in rows if not f(r)]
    pa=sum(r['Disposition']==4 for r in a)/len(a); pb=sum(r['Disposition']==4 for r in b)/len(b)
    return len(a),len(b),pa,pb,pa/pb
print("MPH rows crude (sql car): n=%d/%d %.3f vs %.3f RR=%.2f"%rr(allr,lambda r:sqlcar(r['Narrative_1'])))
# (3) bike-speed records: crude vs speed-stratified MH
recs=[]
for r in S:
    bs=[v for v,l in labels(r) if l=='bicycle']
    if labels(r)[0][1]=='bicycle' and bs: recs.append((sum(bs)/len(bs),sqlcar(r['Narrative_1']),r['Disposition']==4,r['Age'] if r['Age'] and r['Age']<200 else 1))
def mh(recs,strat):
    num=den=0
    for s in set(strat(x) for x in recs):
        g=[x for x in recs if strat(x)==s]; n=len(g)
        a=sum(1 for x in g if x[1] and x[2]); n1=sum(1 for x in g if x[1])
        c=sum(1 for x in g if not x[1] and x[2]); n0=n-n1
        if n1 and n0: num+=a*n0/n; den+=c*n1/n
    return num/den
n1=sum(1 for x in recs if x[1]); a=sum(1 for x in recs if x[1] and x[2]); c=sum(1 for x in recs if not x[1] and x[2])
print("bike-speed n=%d car=%d crude RR=%.2f"%(len(recs),n1,(a/n1)/(c/(len(recs)-n1))))
bins=lambda x:min(int((x[0]-0.5)//5),9)
print("  speed-stratified MH RR=%.2f"%mh(recs,bins))
ab=lambda x:0 if x[3]<=14 else 1 if x[3]<=24 else 2 if x[3]<=44 else 3 if x[3]<=64 else 4
print("  age-stratified MH RR=%.2f"%mh(recs,ab))
print("  speed+age MH RR=%.2f"%mh(recs,lambda x:(bins(x),ab(x))))
# mean speed by group
import statistics
print("  mean mph car=%.1f solo=%.1f"%(statistics.mean(x[0] for x in recs if x[1]),statistics.mean(x[0] for x in recs if not x[1])))
