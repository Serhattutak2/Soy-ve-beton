import json,random,collections
random.seed(7)
def ci(groups,B=2000):
    g=[x for x in groups if x]; vals=[]
    for _ in range(B):
        s=[random.choice(g) for _ in g]; a=sum(len(x) for x in s); b=sum(sum(x) for x in s); vals.append(b/a)
    vals.sort(); n=sum(len(x) for x in g); h=sum(sum(x) for x in g)
    return n,h/n,vals[int(B*.025)],vals[int(B*.975)]
def line(name,r): print(f'{name:48s} {r[0]:6d} tahmin  tuttu %{100*r[1]:.1f}   %95 aralık: %{100*r[2]:.1f} – %{100*r[3]:.1f}')
# futbol dakika dakika (görülmemiş maçlar, p≥%74, site≥1.30, tur başına 2)
exec(open('/tmp/bt/scripts/rules.py').read().split("# strateji beyaz listesi")[0].replace("import json,collections,numpy as np",""))
DEC=[15,20,25,30,35,40,'HT',50,55,60,65,70,75,80,85]
def sel(cond):
    by=collections.defaultdict(list)
    for i,r in enumerate(rows):
        if not r[0] and cond(r): by[(r[1],DEC.index(r[2]))].append(i)
    out=collections.defaultdict(list);seen=set()
    for k in sorted(by):
        pc=set();n=0
        for i in sorted(by[k],key=lambda i:-rows[i][6]):
            r=rows[i]
            if n>=2 or r[9] in pc or (r[1],r[3]) in seen: continue
            pc.add(r[9]);seen.add((r[1],r[3]));out[r[1]].append(r[5]);n+=1
    return list(out.values())
print('=== FUTBOL dakika dakika (2015/16, görülmemiş 1.034 maç)')
line('%74+ (site oranı ≥1.30)',ci(sel(lambda r:r[8]>=1.30 and r[6]>=0.74)))
line('%74+ ve giriş oranı bekle',ci(sel(lambda r:r[8]>=max(1.30,1.07/r[6]) and r[6]>=0.74)))
line('eski ayar %70+',ci(sel(lambda r:r[8]>=1.30 and r[6]>=0.70)))
print('=== BASKETBOL (NBA)')
B=json.load(open('/tmp/bk/rows.json')); 
g=collections.defaultdict(list)
for r in B:
    if r['cat']=='Basketbol Maç' and 0.74<=r['p']<=0.823: g[(r['season'],r['diff'],r['at'],r['label'],r['p'])].append(r['y'])
# maç kimliği yok: sezon bazlı + tümü
bys=collections.defaultdict(list)
for r in B:
    if r['cat']=='Basketbol Maç' and 0.74<=r['p']<=0.823: bys[r['season']].append(r['y'])
allr=[y for v in bys.values() for y in v]; line('kazanan %74+ (tümü, tahmin bazlı)',ci([[y] for y in allr],1000))
for s in sorted(bys): v=bys[s]; print(f'   {s}/{str(s+1)[2:]}: {len(v):5d} tahmin  tuttu %{100*sum(v)/len(v):.1f}')
print('=== VOLEYBOL (270 maç)')
V=json.load(open('/tmp/vb/rows.json'))
gm=collections.defaultdict(list)
for r in V:
    if 0.74<=r['p']<=0.823: gm[r['mi']].append(r['y'])
line('%74+ tüm marketler (maç bazlı aralık)',ci(list(gm.values())))
for c in ['Voleybol Maç','Voleybol Set','Voleybol Set Sayısı','Voleybol Handikap']:
    gc=collections.defaultdict(list)
    for r in V:
        if r['cat']==c and 0.74<=r['p']<=0.823: gc[r['mi']].append(r['y'])
    line('   '+c,ci(list(gc.values())))
