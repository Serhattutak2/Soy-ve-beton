import glob,re,json
out={};bad=0
for f in glob.glob('/tmp/vb/dvw/*.dvw'):
    t=open(f,encoding='latin-1').read()
    if '[3SCOUT]' not in t: bad+=1;continue
    teams=re.findall(r'^\d+;([^;]*);(\d+);',t.split('[3TEAMS]')[1].split('[3')[0],re.M) if '[3TEAMS]' in t else []
    date=(t.split('[3MATCH]')[1].strip().split(';')[0] if '[3MATCH]' in t else '')
    sc=t.split('[3SCOUT]')[1].split('\n')
    sets=[];cur=[];last=None
    for l in sc:
        c=l.split(';')[0].strip()
        m=re.match(r'^[\*a]p(\d+):(\d+)',c)
        if m:
            p=(int(m.group(1)),int(m.group(2)))
            if p!=last:
                if last and p[0]+p[1]<last[0]+last[1]: # yeni set başlamış
                    sets.append(cur);cur=[]
                cur.append(p);last=p
        elif re.match(r'^\*\*\dset',c):
            if cur: sets.append(cur);cur=[];last=None
    if cur: sets.append(cur)
    # seti doğrula: bitmiş setler
    good=[]
    for i,s in enumerate(sets):
        h,a=s[-1];tgt=15 if len(good)==4 else 25
        if max(h,a)>=tgt and abs(h-a)>=2: good.append(s)
        else: break
    sh=sum(1 for s in good if s[-1][0]>s[-1][1]);sa=len(good)-sh
    if max(sh,sa)!=3: bad+=1;continue
    key=(date,tuple(s[-1] for s in good))
    out[key]={'file':f.split('/')[-1],'date':date,'home':teams[0][0] if teams else '?','away':teams[1][0] if len(teams)>1 else '?','sets':[[list(p) for p in s] for s in good]}
res=list(out.values())
json.dump(res,open('/tmp/vb/matches.json','w'))
import collections
print('geçerli maç',len(res),'hatalı/eksik',bad)
print(collections.Counter(f"{sum(1 for s in m['sets'] if s[-1][0]>s[-1][1])}-{sum(1 for s in m['sets'] if s[-1][0]<s[-1][1])}" for m in res))
fw=[m for m in res]; w1=sum(1 for m in fw if (m['sets'][0][-1][0]>m['sets'][0][-1][1])==(sum(1 for s in m['sets'] if s[-1][0]>s[-1][1])==3))
print('1. seti alan maçı kazandı %',round(100*w1/len(fw),1))
print(collections.Counter(m['home'][:25] for m in res).most_common(8))
