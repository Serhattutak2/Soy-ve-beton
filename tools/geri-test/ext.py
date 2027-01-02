import json,urllib.request,os,sys
sys.path.insert(0,'/tmp/bt/scripts')
BM='https://raw.githubusercontent.com/statsbomb/open-data/master/data/'
comps=[('43','3','WC18'),('43','106','WC22'),('55','43','EU20'),('55','282','EU24'),('223','282','CA24'),('1267','107','AF23'),('1238','108','ISL'),('44','107','MLS'),('7','235','L1_22'),('7','108','L1_21'),('9','281','BL_23')]
src=open('/tmp/bt/scripts/extract.py').read().split("os.makedirs")[0]
exec(src)
import concurrent.futures as cf
os.makedirs('/tmp/bt/sb/c',exist_ok=True)
allm=[]
for c,s,L in comps:
    ms=json.loads(urllib.request.urlopen(BM+f'matches/{c}/{s}.json').read())
    for m in ms: m['L']=L
    allm+=ms; print(L,len(ms))
with cf.ThreadPoolExecutor(16) as ex: list(ex.map(proc,allm))
out=[]
for m in allm:
    d=json.load(open(f"/tmp/bt/sb/c/{m['match_id']}.json")); d.update(L=m['L'],o1x2=[0,0,0],ou=[0,0]); out.append(d)
json.dump(out,open('/tmp/tr/matches.json','w')); print('toplam',len(out))
