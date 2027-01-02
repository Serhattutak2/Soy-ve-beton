import json,collections,numpy as np
exec(open('/tmp/bt/scripts/rules.py').read().split("# strateji beyaz listesi")[0])
DEC=[15,20,25,30,35,40,'HT',50,55,60,65,70,75,80,85]
app=collections.defaultdict(set)
for r in rows:
    if r[6]>=0.70: app[(r[1],r[3])].add(DEC.index(r[2]))
def persistent(i,r,k=2):
    d=DEC.index(r[2]); s=app[(r[1],r[3])]
    return all((d-j) in s for j in range(k))
base=lambda i,r:r[8]>=1.30 and r[6]>=0.74
show('B) p≥%74 (şimdiki)',base)
show('K) + 2 tur üst üste çıkmış',lambda i,r:base(i,r) and persistent(i,r,2))
show('L) + 3 tur üst üste çıkmış',lambda i,r:base(i,r) and persistent(i,r,3))
show('M) + skor berabere',lambda i,r:base(i,r) and S[i][1]==0)
show('N) + dk 30-65',lambda i,r:base(i,r) and r[2] in (30,35,40,'HT',50,55,60,65))
show('O) K + giriş oranı bekle',lambda i,r:r[8]>=max(1.30,1.07/r[6]) and r[6]>=0.74 and persistent(i,r,2))
def first_only(cond):
    for ts in (True,False):
        best={}
        for i,r in enumerate(rows):
            if r[0]!=ts or not cond(i,r): continue
            k=r[1]; d=DEC.index(r[2])
            if k not in best or (d,-r[6])<(DEC.index(rows[best[k]][2]),-rows[best[k]][6]): best[k]=i
        v=list(best.values()); print('   maç başına 1 (ilk çıkan)', 'ayar' if ts else 'GÖRÜLMEMİŞ', len(v), '%%%.1f'%(100*np.mean([rows[i][5] for i in v])))
print('P) B, maç başına tek tahmin'); first_only(base)
print('Q) K, maç başına tek tahmin'); first_only(lambda i,r:base(i,r) and persistent(i,r,2))
