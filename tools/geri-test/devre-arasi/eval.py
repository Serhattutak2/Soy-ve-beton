import json,random,collections
R=json.load(open('/tmp/ht/res.json'))
def picks(m,lo=0.74,hi=0.823):
    c=sorted([x for x in m['all'] if lo<=x[1]<=hi],key=lambda x:-x[1]); out=[];pc=set()
    for x in c:
        if len(out)>=2 or x[0] in pc: continue
        pc.add(x[0]);out.append(x)
    return out
P=[(m,picks(m)) for m in R]
flat=[(m['y'],m['L'],x) for m,ps in P for x in ps]
n=len(flat);h=sum(x[2] for _,_,x in flat);sp=sum(x[1] for _,_,x in flat)
print(f'DEVRE ARASI, {len(R)} maç: {n} tahmin, tuttu %{100*h/n:.1f}, model %{100*sp/n:.1f}')
# bootstrap (maç bazında)
random.seed(1); bs=[]
idx=[ps for _,ps in P if ps]
for _ in range(2000):
    s=[random.choice(idx) for _ in range(len(idx))]; a=sum(len(x) for x in s); b=sum(y[2] for x in s for y in x); bs.append(b/a)
bs.sort(); print(f'  %95 güven aralığı: %{100*bs[50]:.1f} – %{100*bs[1950]:.1f}')
print('\nSezon sezon:')
by=collections.defaultdict(list)
for y,L,x in flat: by[y].append(x)
for y in sorted(by): v=by[y]; print(f'  {y}/{str(y+1)[2:]}: {len(v):5d} tahmin  tuttu %{100*sum(x[2] for x in v)/len(v):.1f}  model %{100*sum(x[1] for x in v)/len(v):.1f}')
print('\nLig lig:')
byL=collections.defaultdict(list)
for y,L,x in flat: byL[L].append(x)
for L,v in byL.items(): print(f'  {L:4s} {len(v):5d}  tuttu %{100*sum(x[2] for x in v)/len(v):.1f}  model %{100*sum(x[1] for x in v)/len(v):.1f}')
print('\nMarket:')
byC=collections.defaultdict(list)
for y,L,x in flat: byC[x[3]].append(x)
for k,v in sorted(byC.items(),key=lambda z:-len(z[1]))[:12]: print(f'  {k:20s} {len(v):5d}  tuttu %{100*sum(x[2] for x in v)/len(v):.1f}  model %{100*sum(x[1] for x in v)/len(v):.1f}')
print('\nKalibrasyon (tüm marketler):')
for b in range(5,10):
    v=[x for m in R for x in m['all'] if b/10<=x[1]<(b+1)/10]
    print(f'  %{b*10}-{b*10+10}: {len(v):6d}  gerçek %{100*sum(x[2] for x in v)/len(v):.1f}  model %{100*sum(x[1] for x in v)/len(v):.1f}')
