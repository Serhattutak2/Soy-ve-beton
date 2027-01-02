import json,collections,numpy as np
exec(open('/tmp/bt/scripts/meta.py').read().split("X=np.array")[0])  # rows oluştur
# rows: (tune,mid,at,id,f,y,p,pb,bo,cat,g) ; strat ve skor farkı için ek
S=[];i=0
for M in R:
    for pt in M['pts']:
        for c in pt['candN']:
            if c['res'] not in('won','lost') or c['pBook'] is None: continue
            S.append((c['strat'],pt['sh']-pt['sa'])); i+=1
DEC=[15,20,25,30,35,40,'HT',50,55,60,65,70,75,80,85]
def run(cond,tuneSet=False,per=2):
    by=collections.defaultdict(list)
    for i,r in enumerate(rows):
        if r[0]!=tuneSet: continue
        if cond(i,r): by[(r[1],DEC.index(r[2]))].append(i)
    out=[];seen=set()
    for k in sorted(by):
        c=sorted(by[k],key=lambda i:-rows[i][6]);pc=set();n=0
        for i in c:
            r=rows[i]
            if n>=per or r[9] in pc or (r[1],r[3]) in seen: continue
            pc.add(r[9]);seen.add((r[1],r[3]));out.append(i);n+=1
    if not out: return (0,0,0,0,0)
    h=np.mean([rows[i][5] for i in out]); o=np.mean([rows[i][8] for i in out]); roi=np.mean([rows[i][8]-1 if rows[i][5] else -1 for i in out])
    return len(out),h,o,roi,len({rows[i][1] for i in out})
def show(name,cond):
    a=run(cond,True);b=run(cond,False)
    print(f'{name:46s} ayar: {a[0]:5d} %{100*a[1]:.1f} | GÖRÜLMEMİŞ: {b[0]:5d} tahmin ({b[4]} maç) tuttu %{100*b[1]:.1f} ort.oran {b[2]:.2f} ROI %{100*b[3]:.1f}')
# strateji beyaz listesi: ayar setinde gerçek ≥ model olanlar
st=collections.defaultdict(lambda:[0,0,0.0])
for i,r in enumerate(rows):
    if r[0] and r[8]>=1.30: x=st[S[i][0]];x[0]+=1;x[1]+=r[5];x[2]+=r[6]
good={k for k,x in st.items() if x[0]>=40 and x[1]/x[0]>=x[2]/x[0]+0.01}
bad={k for k,x in st.items() if x[0]>=40 and x[1]/x[0]<x[2]/x[0]-0.02}
print('iyi stratejiler:',sorted(good)); print('kötü stratejiler:',sorted(bad))
base=lambda i,r:r[8]>=1.30
show('A) şimdiki (p≥%70, site oranı ≥1.30)',lambda i,r:base(i,r) and r[6]>=0.70)
show('B) p≥%74',lambda i,r:base(i,r) and r[6]>=0.74)
show('C) p≥%74 + kötü stratejiler çıkar',lambda i,r:base(i,r) and r[6]>=0.74 and S[i][0] not in bad)
show('D) p≥%72 + sadece iyi stratejiler',lambda i,r:base(i,r) and r[6]>=0.72 and S[i][0] in good)
show('E) p≥%74 + sadece iyi stratejiler',lambda i,r:base(i,r) and r[6]>=0.74 and S[i][0] in good)
show('F) E + site de ≥%68 diyor (uyum)',lambda i,r:base(i,r) and r[6]>=0.74 and S[i][0] in good and r[7]>=0.68)
show('G) p≥%76',lambda i,r:base(i,r) and r[6]>=0.76)
show('H) p≥%76 + kötüler çıkar',lambda i,r:base(i,r) and r[6]>=0.76 and S[i][0] not in bad)
show('I) p≥%74 + giriş oranı bekle (site ≥ giriş)',lambda i,r:r[8]>=max(1.30,1.07/r[6]) and r[6]>=0.74)
show('J) E, tur başına 1',lambda i,r:base(i,r) and r[6]>=0.74 and S[i][0] in good)
