import json,csv,difflib,datetime
idx=json.load(open('/tmp/bt/sb/index.json'))
fd={}
for L in ['E0','D1','I1','F1','SP1']:
    for r in csv.DictReader(open(f'/tmp/bt/odds/{L}.csv',encoding='latin-1')):
        if not r.get('Date'): continue
        d,mo,y=r['Date'].split('/'); y=int(y); y=y+2000 if y<100 else y
        fd.setdefault((L,f'{y:04d}-{int(mo):02d}-{int(d):02d}'),[]).append(r)
def sim(a,b):
    a=a.lower().replace('fc','').replace('afc','');b=b.lower()
    return difflib.SequenceMatcher(None,a,b).ratio()+ (0.3 if a.split()[0][:4]==b.split()[0][:4] else 0)
out=[];miss=0
def f(x):
    try: return float(x)
    except: return None
for it in idx:
    d=json.load(open(f"/tmp/bt/sb/c/{it['id']}.json"))
    best=None;bs=0
    for r in fd.get((it['L'],d['date']),[]):
        s=sim(d['home'],r['HomeTeam'])+sim(d['away'],r['AwayTeam'])
        if int(r['FTHG'])==d['hs'] and int(r['FTAG'])==d['as']: s+=0.5
        if s>bs: bs=s;best=r
    if not best or bs<1.3: miss+=1; continue
    r=best
    o=[f(r.get('PSCH')) or f(r.get('PSH')) or f(r.get('BbAvH')), f(r.get('PSCD')) or f(r.get('PSD')) or f(r.get('BbAvD')), f(r.get('PSCA')) or f(r.get('PSA')) or f(r.get('BbAvA'))]
    ou=[f(r.get('BbAv>2.5')),f(r.get('BbAv<2.5'))]
    d.update(L=it['L'],o1x2=o,ou=ou,ref=r.get('Referee'),fdHome=r['HomeTeam'],fdAway=r['AwayTeam'],HC=f(r.get('HC')),AC=f(r.get('AC')))
    out.append(d)
json.dump(out,open('/tmp/bt/matches.json','w'))
print('eşleşen',len(out),'eşleşmeyen',miss)
import collections
print(collections.Counter(m['L'] for m in out))
# korner kontrolü: SB korner sayısı vs football-data
dd=[ (sum(1 for e in m['E'] if e[3]=='corner'), (m['HC'] or 0)+(m['AC'] or 0)) for m in out if m['HC'] is not None]
print('korner farkı ort', sum(abs(a-b) for a,b in dd)/len(dd))
