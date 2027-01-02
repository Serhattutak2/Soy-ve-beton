import json,math,collections,numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
ms=json.load(open('/tmp/bt/matches.json')); tune={m['id'] for i,m in enumerate(ms) if i%3==0}
R=json.load(open('/tmp/bt/replay.json'))
CATS=['Maç Sonucu','Gol Üst','Gol Alt','KG','Takım Gol']
lg=lambda p:math.log(p/(1-p))
rows=[]
for M in R:
    for pt in M['pts']:
        at=45 if pt['at']=='HT' else pt['at']
        for c in pt['candN']:
            if c['res'] not in('won','lost') or c['pBook'] is None: continue
            pb=min(0.99,max(0.01,c['pBook'])); bo=1/(pb*1.06)
            sp=c['spec']; x=pt['st']
            f=[lg(c['p']),lg(pb),lg(c['p'])-lg(pb),at,pt['sh']-pt['sa'],pt['sh']+pt['sa'],x['xg'][0]-x['xg'][1],x['xg'][0]+x['xg'][1],x['sot'][0]+x['sot'][1],x['corners'][0]+x['corners'][1]]
            f+=[1 if c['cat']==k else 0 for k in CATS]
            f+=[1 if sp['t']==t else 0 for t in ['tot','team','btts','ms','dc','dnb']]
            f+=[1 if sp.get('side')=='O' else 0, sp.get('line',0)-(pt['sh']+pt['sa'])]
            rows.append((M['id'] in tune,M['id'],pt['at'],c['id'],f,1 if c['res']=='won' else 0,c['p'],pb,bo,c['cat'],c['g']))
X=np.array([r[4] for r in rows]); y=np.array([r[5] for r in rows]); T=np.array([r[0] for r in rows])
gb=HistGradientBoostingClassifier(max_iter=250,learning_rate=0.05,max_leaf_nodes=15,min_samples_leaf=80,l2_regularization=1.0).fit(X[T],y[T])
lr=LogisticRegression(max_iter=2000,C=0.5).fit(X[T],y[T])
pg=gb.predict_proba(X)[:,1]; pl=lr.predict_proba(X)[:,1]
def ll(p,yy): p=np.clip(p,1e-3,1-1e-3); return -np.mean(yy*np.log(p)+(1-yy)*np.log(1-p))
U=~T
print('görülmemiş log-loss  model',round(ll(np.array([r[6] for r in rows])[U],y[U]),4),' site',round(ll(np.array([r[7] for r in rows])[U],y[U]),4),' meta-GB',round(ll(pg[U],y[U]),4),' meta-LR',round(ll(pl[U],y[U]),4))
# seçim simülasyonu: her maçta her anda en fazla 2 (farklı market), her tahmin bir kez; site oranı ≥1.30
def select(score,minS,maxO=9,minO=1.30,per=2,onlyFirst=False):
    by=collections.defaultdict(list)
    for i,r in enumerate(rows):
        if r[0]: continue
        if r[8]<minO or r[8]>maxO or score[i]<minS: continue
        by[(r[1],str(r[2]))].append(i)
    out=[];seen=set();done=set()
    order=sorted(by.keys(),key=lambda k:(k[0],[15,20,25,30,35,40,'HT',50,55,60,65,70,75,80,85].index(int(k[1]) if k[1]!='HT' else 'HT')))
    for k in order:
        if onlyFirst and k[0] in done: continue
        c=sorted(by[k],key=lambda i:-score[i]);pc=set();n=0
        for i in c:
            r=rows[i]
            if n>=per or r[9] in pc or (r[1],r[3]) in seen: continue
            pc.add(r[9]);seen.add((r[1],r[3]));out.append(i);n+=1
        if n: done.add(k[0])
    hit=np.mean([rows[i][5] for i in out]) if out else 0
    roi=np.mean([rows[i][8]-1 if rows[i][5] else -1 for i in out]) if out else 0
    return len(out),hit,np.mean([rows[i][8] for i in out]) if out else 0,roi
pm=np.array([r[6] for r in rows])
print('\nSite oranı ≥1.30 iken (sahte site oranıyla ROI):')
for name,sc in [('mevcut model',pm),('meta-model',pg)]:
    for th in [0.60,0.70,0.74,0.77,0.80]:
        n,h,o,roi=select(sc,th); print(f'  {name:13s} eşik %{int(th*100)}: {n:5d} tahmin  tuttu %{100*h:.1f}  ort.oran {o:.2f}  ROI %{100*roi:.1f}')
print('\nMaç başına tek tahmin (en güçlüsü):')
for name,sc in [('mevcut model',pm),('meta-model',pg)]:
    for th in [0.70,0.77,0.80]:
        n,h,o,roi=select(sc,th,per=1,onlyFirst=True); print(f'  {name:13s} eşik %{int(th*100)}: {n:5d} tahmin  tuttu %{100*h:.1f}  ort.oran {o:.2f}  ROI %{100*roi:.1f}')
import pickle;pickle.dump((gb,lr),open('/tmp/bt/meta.pkl','wb'))
