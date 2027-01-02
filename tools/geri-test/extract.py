import json,sys,os,urllib.request,concurrent.futures as cf
B='https://raw.githubusercontent.com/statsbomb/open-data/master/data/events/'
def box(loc): return loc and loc[0]>=102 and 18<=loc[1]<=62
def proc(m):
    mid=m['match_id']; out=f'/tmp/bt/sb/c/{mid}.json'
    if os.path.exists(out): return
    ev=json.loads(urllib.request.urlopen(B+f'{mid}.json',timeout=60).read())
    H=m['home_team']['home_team_name']; A=m['away_team']['away_team_name']
    E=[]  # [period, minuteFloat, side, type]
    for e in ev:
        t=e['type']['name']; p=e['period']
        if p>2: continue
        side=0 if e['team']['name']==H else 1
        mn=e['minute']+e['second']/60
        if t=='Shot':
            s=e['shot']; oc=s['outcome']['name']; xg=s.get('statsbomb_xg',0)
            E.append([p,mn,side,'shot',round(xg,3),1 if oc in('Goal','Saved','Saved To Post') else 0,1 if box(e.get('location')) else 0,1 if oc=='Goal' else 0])
        elif t=='Own Goal For': E.append([p,mn,side,'og'])
        elif t=='Pass' and e['pass'].get('type',{}).get('name')=='Corner': E.append([p,mn,side,'corner'])
        elif t=='Foul Committed':
            E.append([p,mn,side,'foul'])
            c=e.get('foul_committed',{}).get('card',{}).get('name')
            if c: E.append([p,mn,side,'card',c])
        elif t=='Bad Behaviour':
            c=e.get('bad_behaviour',{}).get('card',{}).get('name')
            if c: E.append([p,mn,side,'card',c])
    json.dump({'id':mid,'date':m['match_date'],'home':H,'away':A,'hs':m['home_score'],'as':m['away_score'],'E':E},open(out,'w'))
os.makedirs('/tmp/bt/sb/c',exist_ok=True)
ms=[]
for L in ['E0','D1','I1','F1','SP1']:
    for m in json.load(open(f'/tmp/bt/sb/m_{L}.json')): m['L']=L; ms.append(m)
json.dump([{'id':m['match_id'],'L':m['L']} for m in ms],open('/tmp/bt/sb/index.json','w'))
with cf.ThreadPoolExecutor(24) as ex:
    fs=[ex.submit(proc,m) for m in ms]; bad=0
    for f in cf.as_completed(fs):
        try: f.result()
        except Exception as e: bad+=1
print(len(ms),'bad',bad)
