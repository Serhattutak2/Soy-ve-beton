import asyncio, time, sys, json
from playwright.async_api import async_playwright
EXT='/home/claude/soy-ve-beton/extension'
MID='AbCdEf12'
now=int(time.time())
state={'min':72,'stats':{'xg':(1.50,0.55),'shots':(12,5),'sot':(6,2),'corners':(7,2),'fouls':(9,11),'yellow':(1,2)}}
SD={'xg':(432,'Gol Beklentisi (xG)'),'shots':(34,'Toplam Şut'),'sot':(13,'İsabetli Şut'),'corners':(16,'Korner'),'fouls':(21,'Faul'),'yellow':(23,'Sarı Kart')}
def stats_feed():
    r=['SE÷Karşılaşma¬']
    for k,(h,a) in state['stats'].items(): r.append(f'SG÷{SD[k][1]}¬SD÷{SD[k][0]}¬SH÷{h}¬SI÷{a}¬')
    return '~'.join(r)+'~'
def dc_feed():
    ps=int(time.time())-(state['min']-45)*60
    return f'DA÷2¬DB÷13¬DD÷{ps}¬DC÷{now-4000}¬DE÷1¬DF÷0¬~'
def live_feed():
    ps=int(time.time())-(state['min']-45)*60
    return f'ZA÷İNGİLTERE: Premier League¬~AA÷{MID}¬AB÷2¬AC÷13¬AO÷{ps}¬AE÷Brighton¬AF÷Wolves¬AG÷1¬AH÷0¬~'
PAGE=f'''<html><head><title>Brighton - Wolves</title></head><body style="background:#001e28;color:#fff;font-family:sans-serif">
<div style="padding:20px"><h2>Brighton 1 - 0 Wolves</h2><div data-testid="wcl-breadcrumbsItem">Futbol</div><div data-testid="wcl-breadcrumbsItem">İngiltere</div><div data-testid="wcl-breadcrumbsItem">Premier League</div>
<p>2. yarı 72'</p><p>(test sayfası — veriler sahte, Flashscore beslemesi biçiminde)</p></div><script>var x="10.flashscore.ninja";</script></body></html>'''
async def main():
    async with async_playwright() as p:
        ctx=await p.chromium.launch_persistent_context('/tmp/e2e/prof',executable_path='/usr/bin/google-chrome',headless=True,
            args=['--headless=new',f'--disable-extensions-except={EXT}',f'--load-extension={EXT}','--no-sandbox'],viewport={'width':1100,'height':1000})
        async def handle(route):
            u=route.request.url
            if 'flashscore.ninja' in u:
                name=u.rsplit('/',1)[1]
                body=dc_feed() if name.startswith('dc_1') else stats_feed() if name.startswith('df_st_') else live_feed() if name.startswith('f_1_0_3') else ''
                if name.startswith('dc_3') or name.startswith('dc_12'): body=''
                await route.fulfill(status=200,body=body,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','content-type':'text/plain; charset=utf-8'})
            elif 'sofascore.com/api' in u:
                if '/events/live' in u: body=json.dumps({'events':[{'id':99,'homeTeam':{'name':'Brighton','shortName':'Brighton'},'awayTeam':{'name':'Wolves','shortName':'Wolves'},'homeScore':{'current':1},'awayScore':{'current':0},'status':{'type':'inprogress'},'tournament':{'name':'PL','category':{'name':'England','sport':{'slug':'football'}}}}]})
                elif '/odds/1/all' in u:
                    L=lambda n,g,o,un:{'marketName':n,'isLive':True,'suspended':False,'choiceGroup':g,'choices':[{'name':'Over','decimalValue':o},{'name':'Under','decimalValue':un}]}
                    body=json.dumps({'markets':[{'marketName':'Full time','isLive':False,'choices':[{'name':'1','decimalValue':'2.10'},{'name':'X','decimalValue':'3.40'},{'name':'2','decimalValue':'3.60'}]},
                      ]})
                else: body='{}'
                await route.fulfill(status=200,body=body,headers={'Access-Control-Allow-Origin':'*','content-type':'application/json'})
            elif 'bulten.nesine.com' in u:
                M=lambda i,sov,o,ms=1:{'MTID':i,'SOV':sov,'MS':ms,'OCA':[{'N':k+1,'O':x} for k,x in enumerate(o)]}
                body=json.dumps({'sg':{'EA':[{'TYPE':1,'HN':'Brighton','AN':'Wolves','MA':[M(53,0,[1.62,3.70,7.50]),M(55,0,[1.06,1.31,2.55]),M(67,2.5,[1.33,3.10]),M(68,3.5,[1.08,6.50]),M(287,0,[2.60,1.42]),
                    M(217,9.5,[3.10,1.32]),M(217,10.5,[2.10,1.66]),M(217,11.5,[1.55,2.30]),M(217,12.5,[1.22,3.70]),M(524,3.5,[2.40,1.52]),M(524,4.5,[1.55,2.30]),M(217,8.5,[1,1],0)]}]}})
                await route.fulfill(status=200,body=body,headers={'Access-Control-Allow-Origin':'*','content-type':'application/json'})
            elif 'flashscore.com.tr' in u:
                await route.fulfill(status=200,body=PAGE,content_type='text/html; charset=utf-8')
            else: await route.fulfill(status=404,body='')
        await ctx.route('**/*',handle)
        pg=ctx.pages[0] if ctx.pages else await ctx.new_page()
        pg.on('console',lambda m: print('CONSOLE',m.text) if 'error' in m.type else None)
        url=f'https://www.flashscore.com.tr/mac/futbol/brighton/wolves/?mid={MID}'
        await pg.goto(url)
        # 50. dk anlık görüntüsü (10 dk önce)
        await pg.evaluate(f'''sessionStorage.setItem("cta_snap_fs/{MID}", JSON.stringify([{{m:50,xg:[0.6,0.5],s:{{xg:[0.6,0.5],shots:[6,5],sot:[2,2],corners:[3,2]}},sh:0,sa:0}}]))''')
        await pg.reload(); await pg.wait_for_timeout(9000)
        txt=await pg.evaluate('''(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.shadowRoot&&e.shadowRoot.innerHTML.includes('Tahmin'));return h?h.shadowRoot.textContent:'PANEL YOK'})()''')
        print(txt[:3000])
        await pg.screenshot(path='/tmp/e2e/mac6.png',full_page=True)
        await pg.evaluate('''(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.shadowRoot);h.shadowRoot.querySelector('[data-act="view-scan"]').click()})()''')
        await pg.wait_for_timeout(1500)
        await pg.evaluate('''(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.shadowRoot);h.shadowRoot.querySelector('[data-scan="run"][data-sp="futbol"]').click()})()''')
        await pg.wait_for_timeout(15000)
        await pg.screenshot(path='/tmp/e2e/tarama6.png',full_page=True)
        await ctx.close()
asyncio.run(main())
