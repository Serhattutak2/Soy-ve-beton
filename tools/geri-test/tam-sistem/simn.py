import asyncio, time, json, sys, os
from playwright.async_api import async_playwright
EXT='/home/claude/soy-ve-beton/extension'
DAYS=int(sys.argv[1]) if len(sys.argv)>1 else 2; PER=20; START=int(sys.argv[2]) if len(sys.argv)>2 else 0
MARGIN=float(sys.argv[4]) if len(sys.argv)>4 else 1.25
BOOK={}
for f in ['book_0.json','book_80.json']:
    BOOK.update({int(k):v for k,v in json.load(open('/tmp/e2e2/'+f)).items()})
ms=json.load(open('/tmp/bt/matches.json')); tune={m['id'] for i,m in enumerate(ms) if i%3==0}
pool=[m for m in ms if m['id'] not in tune]
LGZ={'E0':'İNGİLTERE: Premier League','D1':'ALMANYA: Bundesliga','I1':'İTALYA: Serie A','F1':'FRANSA: Ligue 1','SP1':'İSPANYA: LaLiga'}
DEC=[15,20,25,30,35,40,'HT',50,55,60,65,70,75,80,85]
def fsid(m): return 'M'+str(m['id'])[-7:].zfill(7)
def statsAt(E,period,mm):
    st={k:[0,0] for k in ['xg','shots','sot','boxShots','corners','fouls','yellow','red']}; h2={k:[0,0] for k in ['xg','shots','sot','boxShots','corners']}; g=[0,0]
    for e in E:
        p,mn,s,t=e[0],e[1],e[2],e[3]
        inc = (p==1 and mn<mm) if period=='1H' else (p==1) if period=='HT' else (p==1 or (p==2 and mn<mm))
        if not inc: continue
        tg=[st]+([h2] if p==2 else [])
        if t=='shot':
            for o in tg: o['xg'][s]+=e[4]; o['shots'][s]+=1; o['sot'][s]+=e[5]; o['boxShots'][s]+=e[6]
            if e[7]: g[s]+=1
        elif t=='og': g[s]+=1
        elif t=='corner':
            for o in tg: o['corners'][s]+=1
        elif t=='foul': st['fouls'][s]+=1
        elif t=='card':
            if e[4]=='Yellow Card': st['yellow'][s]+=1
            else: st['red'][s]+=1
    return st,h2,g
SD={'xg':(432,'Gol Beklentisi (xG)'),'shots':(34,'Toplam Şut'),'sot':(13,'İsabetli Şut'),'boxShots':(461,'Ceza Sahası İçinden Şut'),'corners':(16,'Korner'),'fouls':(21,'Faul'),'yellow':(23,'Sarı Kart'),'red':(22,'Kırmızı Kart')}
class Sim:
    def __init__(s): s.live=[]; s.done=[]; s.step=None
    def state(s,m):
        if s.step is None: return None
        if s.step=='FT': per='2H';mm=999
        elif s.step=='HT': per='HT';mm=45
        else: per='1H' if s.step<=45 else '2H'; mm=s.step
        return (per,mm)+statsAt(m['E'],per,mm)
    def stage(s): return 38 if s.step=='HT' else 12 if s.step<=45 else 13
    def ps(s):
        now=int(time.time())
        if s.step=='HT': return now-50*60
        return now-int(s.step*60) if s.step<=45 else now-int((s.step-45)*60)
    def stats_feed(s,m,final=False):
        per,mm,st,h2,g=(('2H',999)+statsAt(m['E'],'2H',999)) if final else s.state(m)
        r=['SE÷Karşılaşma¬']
        for k,v in st.items(): r.append(f'SG÷{SD[k][1]}¬SD÷{SD[k][0]}¬SH÷{round(v[0],2)}¬SI÷{round(v[1],2)}¬')
        r.append('SE÷1. Yarı¬'); r.append('SE÷2. Yarı¬')
        for k,v in h2.items(): r.append(f'SG÷{SD[k][1]}¬SD÷{SD[k][0]}¬SH÷{round(v[0],2)}¬SI÷{round(v[1],2)}¬')
        return '~'.join(r)+'~'
    def live_feed(s):
        out=[];lastZ=None
        for m in sorted(s.live,key=lambda m:m['L']):
            _,_,_,_,g=s.state(m)
            if m['L']!=lastZ: out.append(f"ZA÷{LGZ[m['L']]}¬"); lastZ=m['L']
            out.append(f"AA÷{fsid(m)}¬AB÷2¬AC÷{s.stage()}¬AO÷{s.ps()}¬AE÷{m['home']}¬AF÷{m['away']}¬AG÷{g[0]}¬AH÷{g[1]}¬")
        return '~'.join(out)+'~'
    def dc(s,m):
        if m in s.done:
            _,_,g=statsAt(m['E'],'2H',999); return f'DA÷3¬DB÷3¬DD÷0¬DC÷0¬DE÷{g[0]}¬DF÷{g[1]}¬~'
        _,_,_,_,g=s.state(m); return f'DA÷2¬DB÷{s.stage()}¬DD÷{s.ps()}¬DC÷0¬DE÷{g[0]}¬DF÷{g[1]}¬~'
    def byfs(s,i):
        for m in s.live+s.done:
            if fsid(m)==i: return m
    def sofa_live(s):
        ev=[]
        for m in s.live:
            _,_,_,_,g=s.state(m)
            ev.append({'id':m['id'],'homeTeam':{'name':m['home'],'shortName':m['home']},'awayTeam':{'name':m['away'],'shortName':m['away']},'homeScore':{'current':g[0]},'awayScore':{'current':g[1]},'status':{'type':'inprogress'},'tournament':{'name':m['L'],'category':{'name':'x','sport':{'slug':'football'}}}})
        return {'events':ev}
    def sofa_odds(s,sid):
        m=next((x for x in s.live+s.done if x['id']==sid),None)
        if not m: return {'markets':[]}
        mk=[{'marketName':'Full time','isLive':False,'suspended':False,'choiceGroup':None,'choices':[{'name':'1','decimalValue':str(m['o1x2'][0])},{'name':'X','decimalValue':str(m['o1x2'][1])},{'name':'2','decimalValue':str(m['o1x2'][2])}]}]
        if m['ou'][0] and m['ou'][1]: mk.append({'marketName':'Match goals','isLive':False,'suspended':False,'choiceGroup':'2.5','choices':[{'name':'Over','decimalValue':str(m['ou'][0])},{'name':'Under','decimalValue':str(m['ou'][1])}]})
        return {'markets':mk}
def nes_feed(sim):
    EA=[]
    def odds(ps):
        if any(p<=0.02 or p>=0.975 for p in ps): return None
        return [max(1.01,round(1/(p*MARGIN),2)) for p in ps]
    for m in sim.live:
        st=sim.step; P=BOOK.get(m['id'],{}).get(str(st)) or BOOK.get(m['id'],{}).get(st)
        if not P: continue
        MA=[]
        def add(mtid,sov,ps):
            o=odds(ps)
            if o: MA.append({'MTID':mtid,'SOV':sov,'MS':1,'OCA':[{'N':i+1,'O':x} for i,x in enumerate(o)]})
        if all(k in P for k in ('ms_0','ms_2','ms_1')): add(53,0,[P['ms_0'],P['ms_2'],P['ms_1']])
        if all(k in P for k in ('dc_1X','dc_12','dc_X2')): add(55,0,[P['dc_1X'],P['dc_12'],P['dc_X2']])
        if 'btts_Y' in P: add(287,0,[P['btts_Y'],1-P['btts_Y']])
        for L,mt in ((2.5,67),(3.5,68)):
            k=f'tot_O_{L}'
            if k in P: add(mt,L,[1-P[k],P[k]])
        for k,v in P.items():
            if k.startswith('cor_O_'): add(217,float(k[6:]),[1-v,v])
            if k.startswith('card_O_'): add(524,float(k[7:]),[1-v,v])
        EA.append({'TYPE':1,'HN':m['home'],'AN':m['away'],'MA':MA})
    return {'sg':{'EA':EA}}
SIM=Sim()
PAGE='''<html><head><title>Flashscore</title></head><body style="background:#001e28;color:#fff;font-family:sans-serif"><div style="padding:20px"><h2>Canlı maçlar (geri test simülasyonu)</h2><p id="clk"></p></div><script>var x="10.flashscore.ninja";</script></body></html>'''
async def main():
    async with async_playwright() as p:
        ctx=await p.chromium.launch_persistent_context(f'/tmp/e2e2/prof_{START}',executable_path='/usr/bin/google-chrome',headless=True,
            args=['--headless=new',f'--disable-extensions-except={EXT}',f'--load-extension={EXT}','--no-sandbox'],viewport={'width':1100,'height':1100})
        async def handle(route):
            u=route.request.url; hd={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
            if 'flashscore.ninja' in u:
                name=u.rsplit('/',1)[1]; body=''
                if name.startswith('f_1_0_3'): body=SIM.live_feed()
                elif name.startswith('dc_1_'): m=SIM.byfs(name.split('_')[2]); body=SIM.dc(m) if m else ''
                elif name.startswith('df_st_1_'): m=SIM.byfs(name.split('_')[3]); body=SIM.stats_feed(m,final=m in SIM.done) if m else ''
                elif name.startswith('f_3_') or name.startswith('f_12_'): body='~'
                return await route.fulfill(status=200,body=body,headers={**hd,'content-type':'text/plain; charset=utf-8'})
            if 'bulten.nesine.com' in u:
                return await route.fulfill(status=200,body=json.dumps(nes_feed(SIM)),headers={**hd,'content-type':'application/json'})
            if 'sofascore.com/api' in u:
                if '/events/live' in u: return await route.fulfill(status=200,body=json.dumps(SIM.sofa_live()),headers={**hd,'content-type':'application/json'})
                if '/odds/1/all' in u: sid=int(u.split('/event/')[1].split('/')[0]); return await route.fulfill(status=200,body=json.dumps(SIM.sofa_odds(sid)),headers={**hd,'content-type':'application/json'})
                return await route.fulfill(status=404,body='{}',headers=hd)
            if 'flashscore.com.tr' in u: return await route.fulfill(status=200,body=PAGE,content_type='text/html; charset=utf-8')
            return await route.fulfill(status=404,body='')
        await ctx.route('**/*',handle)
        sw=ctx.service_workers[0] if ctx.service_workers else await ctx.wait_for_event('serviceworker')
        extid=sw.url.split('/')[2]
        opt=await ctx.new_page(); await opt.goto(f'chrome-extension://{extid}/options.html')
        await opt.evaluate('new Promise(r=>chrome.storage.local.set({cta_settings:{reliable:{rv:4,delayMs:20}},cta_ui:{scanCollapsed:false}},r))')
        pg=ctx.pages[0]; await pg.goto('https://www.flashscore.com.tr/')
        await pg.wait_for_timeout(2500)
        log=[]
        for day in range(DAYS):
            SIM.live=pool[START+day*PER:START+(day+1)*PER]
            for step in DEC:
                SIM.step=step
                for _ in range(60):
                    ok=await pg.evaluate('''(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.shadowRoot);if(!h)return 0;const r=h.shadowRoot;const b=r.querySelector('[data-scan="run"][data-sp="futbol"]');if(b){b.click();return 1}const t=r.querySelector('div[data-scan="toggle"]');if(t)t.click();return 0})()''')
                    if ok: break
                    await pg.wait_for_timeout(500)
                for _ in range(200):
                    await pg.wait_for_timeout(250)
                    sc=await pg.evaluate('sessionStorage.getItem("cta_scan")')
                    if sc:
                        j=json.loads(sc)
                        if j.get('ts') and j['ts']>time.time()*1000-3000 and j.get('done')==j.get('total'): break
                j=json.loads(await pg.evaluate('sessionStorage.getItem("cta_scan")') or '{}')
                log.append({'day':day,'step':step,'total':j.get('total'),'found':j.get('found'),'err':j.get('err'),'oddsOk':j.get('oddsOk'),'results':[{k:r.get(k) for k in ('key','label','cat','pFinal','g','elite','entry','at')} for r in j.get('results',[])]})
                if day==0 and step in (60,'HT'): await pg.screenshot(path=f'/tmp/e2e2/tarama_{step}.png',full_page=True)
                print(day,step,'taranan',j.get('total'),'tahmin',j.get('found'),'oran',j.get('oddsOk'),j.get('err') or '',flush=True)
            SIM.done+=SIM.live; SIM.live=[]
        # otomatik sonuçlandırma testi: kayıtları 20 dk geriye al, boş taramalarla eklentinin kendisinin sonuçlandırmasını bekle
        await opt.evaluate('new Promise(r=>chrome.storage.local.get(["cta_track"],x=>{const t=(x.cta_track||[]).map(e=>({...e,ts:e.ts-20*60000}));chrome.storage.local.set({cta_track:t},r)}))')
        SIM.step=85
        for k in range(int(sys.argv[3]) if len(sys.argv)>3 else 0):
            for _ in range(60):
                ok=await pg.evaluate('''(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.shadowRoot);if(!h)return 0;const b=h.shadowRoot.querySelector('[data-scan="run"][data-sp="futbol"]');if(b){b.click();return 1}return 0})()''')
                if ok: break
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(1500)
        tr=await opt.evaluate('new Promise(r=>chrome.storage.local.get(["cta_track"],x=>r(x.cta_track||[])))')
        json.dump({'log':log,'track':tr,'matches':[m['id'] for m in SIM.done]},open(f'/tmp/e2e2/out_{START}_m{MARGIN}.json','w'))
        print('takip kaydı',len(tr))
        await ctx.close()
asyncio.run(main())
