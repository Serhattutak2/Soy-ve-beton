import json,collections
R=json.load(open('/tmp/ht/res.json'))
rows=[]
for m in R:
    pf=m['pf']; fav=0 if pf[0]>=pf[2] else 1; fs=max(pf[0],pf[2])
    c=sorted([x for x in m['all'] if 0.74<=x[1]<=0.823],key=lambda x:-x[1]);pc=set();k=0
    for x in c:
        if k>=2 or x[0] in pc: continue
        pc.add(x[0]);k+=1
        sp=json.loads(x[4]); d=m['hh']-m['ha']
        # seçilen tarafın favori olup olmadığı
        side=None
        if sp['t'] in('ms','dnb','team'): side=sp.get('r',sp.get('team'))
        if sp['t']=='dc': side=0 if sp['rs']==[0,2] else 1 if sp['rs']==[1,2] else None
        favPick=None if side is None or side==2 else (side==fav)
        lead=None if d==0 else (0 if d>0 else 1)
        rows.append(dict(tr=m['y']<=2011,y=x[2],p=x[1],strat=x[3],state=f"{m['hh']}-{m['ha']}",G=m['hh']+m['ha'],d=d,fs=fs,favLead=(lead==fav) if lead is not None else None,favPick=favPick,L=m['L']))
def rep(name,f):
    a=[r for r in rows if r['tr'] and f(r)]; b=[r for r in rows if not r['tr'] and f(r)]
    if len(a)<100: return
    ha=sum(r['y'] for r in a)/len(a); hb=sum(r['y'] for r in b)/max(1,len(b))
    print(f"{name:42s} 2005-12: {len(a):5d} %{100*ha:.1f} | 2012-19: {len(b):5d} %{100*hb:.1f}")
rep('HEPSİ',lambda r:True)
print('-- eşik')
for t in [0.76,0.78,0.80]: rep(f'p≥{t}',lambda r,t=t:r['p']>=t)
print('-- market')
for s in sorted({r['strat'] for r in rows}): rep(s,lambda r,s=s:r['strat']==s)
print('-- devre skoru')
for s in ['0-0','1-0','0-1','1-1','2-0','0-2','2-1','1-2','2-2','3-0','0-3']: rep('skor '+s,lambda r,s=s:r['state']==s)
print('-- favori')
rep('favori önde',lambda r:r['favLead']==True); rep('favori geride',lambda r:r['favLead']==False); rep('berabere',lambda r:r['d']==0)
rep('favori tarafı seçilmiş',lambda r:r['favPick']==True); rep('sürpriz tarafı seçilmiş',lambda r:r['favPick']==False)
for lo,hi in [(0,0.45),(0.45,0.55),(0.55,0.65),(0.65,1)]: rep(f'favori gücü %{int(lo*100)}-{int(hi*100)}',lambda r,lo=lo,hi=hi:lo<=r['fs']<hi)
