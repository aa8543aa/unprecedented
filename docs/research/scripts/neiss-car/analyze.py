import json,sys
A=json.load(open("cache.json")); C2=json.load(open("cache2.json"))
carkey=sys.argv[1] if len(sys.argv)>1 else "car2"
def g(k,grp):
    src=C2 if grp=="car2" else A
    return src.get(k.replace("{g}",grp))
def row(prefix,label,o):
    n=g(prefix+"|{g}|n","all"); x=g(prefix+"|{g}|"+o,"all"); n1=g(prefix+"|{g}|n",carkey); x1=g(prefix+"|{g}|"+o,carkey)
    if None in (n,x,n1,x1): return None
    n0=n-n1; x0=x-x1
    return dict(label=label,n1=n1,x1=x1,n0=n0,x0=x0,p1=x1/n1 if n1 else float('nan'),p0=x0/n0 if n0 else float('nan'))
def mh(rows):
    num=den=0
    for r in rows:
        if not r or not r['n1'] or not r['n0']: continue
        n=r['n1']+r['n0']; num+=r['x1']*r['n0']/n; den+=r['x0']*r['n1']/n
    return num/den if den else float('nan')
for o in ["adm4","adm245","died"]:
    t=row("tot","전체",o); print(f"\n== {o}  crude: car {t['x1']}/{t['n1']}={100*t['p1']:.2f}%  non {t['x0']}/{t['n0']}={100*t['p0']:.2f}%  RR={t['p1']/t['p0']:.2f}")
    for name,keys in [("age×sex",[f"as|{a}|{s}" for a in ["0-14","15-24","25-44","45-64","65+"] for s in "MF"]),
                      ("location",[f"loc|{l}" for l in range(10)]),
                      ("period",[f"per|{p}" for p in ["<2010","2010-17","2018+"]])]:
        rs=[row(k,k,o) for k in keys]
        print(f" {name}: MH RR={mh(rs):.2f}")
        for r in rs:
            if r and r['n1']+r['n0']>0: print(f"   {r['label']:14s} car {r['x1']:>6}/{r['n1']:>6} {100*r['p1'] if r['n1'] else 0:6.2f}% | non {r['x0']:>6}/{r['n0']:>7} {100*r['p0'] if r['n0'] else 0:6.2f}% | RR {r['p1']/r['p0'] if r['n1'] and r['n0'] and r['p0'] else float('nan'):.2f}")
