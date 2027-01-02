import json,collections,random,sys
random.seed(3)
ms=json.load(open('/tmp/bt/matches.json')); tune={m['id'] for i,m in enumerate(ms) if i%3==0}
path=sys.argv[1] if len(sys.argv)>1 else '/tmp/bt/replay.json'
R=json.load(open(path))
DEC=[15,20,25,30,35,40,'HT',50,55,60,65,70,75,80,85]
def sel(M,lo=0.74,hi=0.823):
    seen=set();out=[]
    for pt in M['pts']:
        c=[x for x in pt['candN'] if lo<=x['p']<=hi and x['res'] in('won','lost')]
        c.sort(key=lambda x:-x['p']);pc=set();n=0
        for x in c:
            if n>=2 or x['cat'] in pc or x['id'] in seen: continue
            pc.add(x['cat']);seen.add(x['id']);out.append(x);n+=1
    return out
def ci(groups):
    g=[x for x in groups if x];v=[]
    for _ in range(1500):
        s=[random.choice(g) for _ in g];v.append(sum(sum(y) for y in s)/sum(len(y) for y in s))
    v.sort();return v[37],v[1462]
for nm,f in [('ayar',lambda M:M['id'] in tune),('GÖRÜLMEMİŞ',lambda M:M['id'] not in tune),('hepsi',lambda M:True)]:
    G=[[1 if x['res']=='won' else 0 for x in sel(M)] for M in R if f(M)]
    n=sum(len(g) for g in G);h=sum(sum(g) for g in G);lo,hi=ci(G)
    print(f'{nm:11s} {n:5d} tahmin  tuttu %{100*h/n:.1f}  (%95: %{100*lo:.1f}-%{100*hi:.1f})')
by=collections.defaultdict(list)
for M in R:
    for x in sel(M): by[x['cat']].append(1 if x['res']=='won' else 0)
for k,v in sorted(by.items(),key=lambda z:-len(z[1])): print(f'   {k:12s} {len(v):5d} tuttu %{100*sum(v)/len(v):.1f}')
