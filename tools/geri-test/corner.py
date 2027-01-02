import json,collections,random
ms=json.load(open('/tmp/bt/matches.json')); tune={m['id'] for i,m in enumerate(ms) if i%3==0}
R=json.load(open('/tmp/bt/replay.json'))
rows=[]
for M in R:
    for pt in M['pts']:
        at=45 if pt['at']=='HT' else pt['at']
        for c in pt['candC']:
            if c['res'] not in('won','lost'): continue
            sp=c['spec']; d=pt['sh']-pt['sa']
            rows.append(dict(t=M['id'] in tune,mid=M['id'],at=at,cat=c['cat'],side=sp['side'],p=c['p'],y=1 if c['res']=='won' else 0,rule=c['rule'],need=sp['line']-(c['cNow'] if c['cat']=='Korner' else c['kNow']),d=d))
def r(name,f):
    a=[x for x in rows if x['t'] and f(x)];b=[x for x in rows if not x['t'] and f(x)]
    if not a: return
    h=lambda v:100*sum(x['y'] for x in v)/max(1,len(v)); m=lambda v:100*sum(x['p'] for x in v)/max(1,len(v))
    print(f"{name:44s} ayar {len(a):5d} tuttu %{h(a):.1f} (model %{m(a):.1f}) | görülmemiş {len(b):5d} tuttu %{h(b):.1f} (model %{m(b):.1f})")
print('KALİBRASYON')
for cat in ['Korner','Kart']:
    for s in ['O','U']:
        for lo in [0.55,0.65,0.74]:
            r(f'{cat} {"Üst" if s=="O" else "Alt"} p %{int(lo*100)}-{int(lo*100)+9 if lo<0.74 else 90}',lambda x,cat=cat,s=s,lo=lo:x['cat']==cat and x['side']==s and lo<=x['p']<(lo+0.1 if lo<0.74 else 0.91))
print('\nKORNER ÜST kuralı (geride/berabere takım baskı) etkisi, p≥%74:')
r('kural geçen',lambda x:x['cat']=='Korner' and x['side']=='O' and x['p']>=0.74 and not x['rule'])
r('kural engelleyen',lambda x:x['cat']=='Korner' and x['side']=='O' and x['p']>=0.74 and x['rule'])
print('\nDakikaya göre p≥%74:')
for cat in ['Korner','Kart']:
    for a,b in [(15,40),(45,65),(70,85)]: r(f'{cat} dk {a}-{b}',lambda x,cat=cat,a=a,b=b:x['cat']==cat and x['p']>=0.74 and x['p']<=0.823 and a<=x['at']<=b)
