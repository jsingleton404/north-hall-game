# Checks the 3D school's interactions: talking to a classmate, Auto-walk, Leave 3D,
# the hallway timer, and the phone layout with the touch joystick.
import asyncio, os, math, sys
from playwright.async_api import async_playwright
PAGE='file://'+os.path.abspath('dist/index.html')
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SETUP="$('intro')?.remove();s.metCounselor=true;s.avatar={gender:'Girl',tone:2,hair:4,name:'Ricky'};closeTitle();modal.close()"
async def run(p, phone):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    ctx=await b.new_context(**({'viewport':{'width':390,'height':780},'has_touch':True,'is_mobile':True,'device_scale_factor':2} if phone else {'viewport':{'width':1100,'height':700}}))
    pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(PAGE); await pg.wait_for_timeout(3000); ev=pg.evaluate  # let the crest intro finish; ev=pg.evaluate
    await ev(SETUP)
    res={}
    tag='phone' if phone else 'desktop'
    # Between classes: hallway phase, timer running.
    await ev("s.day=1;s.bellDay=1;s.period=1;s.phase='hall';s.loc=0;place();render();open3D(1)")
    await pg.wait_for_timeout(600)
    res['open']=await ev("School3D.isOpen()")
    res['npcs']=await ev("School3D._debug().npcs.length")
    await ev("s.phase='period';s.passing={day:1,period:1,end:Date.now()+40000};updatePassing()"); await pg.wait_for_timeout(400)
    res['timer']=await ev("document.querySelector('.s3-timer').textContent")
    await ev("s.passing.end=Date.now()-1000;updatePassing()"); await pg.wait_for_timeout(400)
    res['lateTimer']=await ev("document.querySelector('.s3-timer').textContent+' | late class: '+document.querySelector('.s3-timer').className")
    await ev("delete s.passing;s.phase='hall';updatePassing()")
    # Stand right in front of the first classmate and face them.
    await ev("""(()=>{const d=School3D._debug(),n=d.npcs[0];n.path=[];n.wait=99;d.player.x=n.x;d.player.y=n.y+14;d.player.zone=1;d.player.yaw=0})()""")
    await pg.wait_for_timeout(500)
    res['talkBtn']=await ev("(()=>{const b=document.querySelector('.s3-talk');return b.hidden?null:b.textContent})()")
    if phone: await pg.tap('.s3-talk')
    else: await pg.keyboard.press('e')
    await pg.wait_for_timeout(400)
    res['dialog']=await ev("modal.open?document.querySelector('#modal h2,#modal h3,#modal b')?.textContent||'open':null")
    res['paused']=await ev("(()=>{const d=School3D._debug();const x=d.player.x;return x})()")
    await pg.screenshot(path=f'/tmp/s3_{tag}_talk.png')
    await ev("modal.close()"); await pg.wait_for_timeout(300)
    res['stillOpenAfterTalk']=await ev("School3D.isOpen()")
    # Movement: keyboard on desktop, joystick drag on phone.
    x0=await ev("School3D._debug().player.x+','+School3D._debug().player.y")
    if phone:
        box=await pg.evaluate("(()=>{const r=document.querySelector('.s3-view').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        sx,sy=box[0]+box[2]*.2,box[1]+box[3]*.8
        cdp=await ctx.new_cdp_session(pg)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':sx,'y':sy,'id':1}]})
        for k in range(1,8):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':sx,'y':sy-6*k,'id':1}]}); await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'/tmp/s3_{tag}_stick.png')
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:
        await pg.keyboard.down('w'); await pg.wait_for_timeout(700); await pg.keyboard.up('w')
    x1=await ev("School3D._debug().player.x+','+School3D._debug().player.y")
    res['moved']=x0!=x1
    await pg.screenshot(path=f'/tmp/s3_{tag}.png')
    # Leave 3D: back to the classic map at the same spot.
    await pg.click('.s3-exit'); await pg.wait_for_timeout(400)
    res['leave']=await ev("[School3D.isOpen(),Math.round(s.x),Math.round(s.y),currentEdge!==null]")
    # Auto-walk hands over to the classic walk animation.
    await ev("open3D(3)"); await pg.wait_for_timeout(400)
    await pg.click('.s3-auto'); await pg.wait_for_timeout(300)
    res['autowalk']=await ev("[School3D.isOpen(),walkingTo]")
    await pg.wait_for_timeout(9000)
    res['autoArrive']=await ev("[s.loc,walkingTo]")
    # Classic mode still works with 3D switched off.
    await ev("setSetting('halls3d',false);s.phase='hall';s.loc=0;place();render();open3D(1)"); await pg.wait_for_timeout(300)
    res['off3d']=await ev("[School3D.isOpen(),walkingTo]")
    await ev("setSetting('halls3d',true)")
    res['errors']=errs
    print(tag, res)
    await b.close()
async def main():
    async with async_playwright() as p:
        await run(p, False); await run(p, True)
asyncio.run(main())
