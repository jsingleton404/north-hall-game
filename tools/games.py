import asyncio, json
from playwright.async_api import async_playwright
P='file://'+__import__('os').path.abspath('dist/index.html')+'#play'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/usr/bin/google-chrome'} if __import__('os').path.exists('/usr/bin/google-chrome') else {}),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':400,'height':860},has_touch=True)
        pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto(P); await pg.wait_for_timeout(500)
        ev=pg.evaluate
        async def click(text,sel='#choices button'):
            await ev("([t,sel])=>{const b=[...document.querySelectorAll(sel)].find(b=>b.textContent.startsWith(t)&&!b.disabled);if(!b)throw new Error('no button '+t);b.click()}",[text,sel])
            await pg.wait_for_timeout(250)
        async def shot(name):
            el=await pg.query_selector('article'); await el.screenshot(path='g_'+name+'.png')
        # ---------- basketball ----------
        await ev("s.metCounselor=true;s.avatar={gender:'Girl',tone:2,hair:4,name:'Ricky'};modal.close();s.day=2;s.bellDay=2;s.period=7;s.phase='practice';s.loc=4;s.packed='Team playbook';render()")
        await pg.wait_for_timeout(300); await shot('hoops0')
        for poss in range(3):
            # pick an open teammate if any else shoot
            info=await ev("()=>[...document.querySelectorAll('#courtBtns button')].map(b=>b.textContent+(b.disabled?'(x)':''))")
            await click('Drive to the basket','#courtBtns button'); await pg.wait_for_timeout(600)
            if poss==0: await shot('hoops_drive')
            if poss==1:
                await click('Shoot','#courtBtns button'); await pg.wait_for_timeout(500); await shot('hoops_meter')
                # tap the canvas to release
                box=await (await pg.query_selector('#court')).bounding_box(); await pg.mouse.click(box['x']+50,box['y']+50)
            else:
                await click('Pass to Jordan','#courtBtns button')
            await pg.wait_for_timeout(1500)
            if poss<2: await click('Next possession','#courtBtns button')
        await shot('hoops_end')
        msg=await ev("$('courtMsg').textContent"); print('HOOPS:',msg)
        await click('Finish class','#courtBtns button')
        print('after hoops:',await ev("({phase:s.phase,note:s.note,grade:s.grades.at(-1)})"))
        # ---------- dance (real time) ----------
        await ev("s.day=1;s.bellDay=1;s.period=7;s.phase='practice';s.loc=4;render()")
        await pg.wait_for_timeout(300); await shot('dance0')
        await click('Start the music','#danceBtns button')
        # play: read note schedule from closure is not possible; press keys using timing from canvas? emulate: compute notes same way
        notes=await ev("""()=>{let seed=s.day*977+13;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const BEAT=60000/96,n=[];for(let b=0;b<16;b++){n.push([(b+4)*BEAT,Math.floor(rand()*4)]);if(b>=8&&b%2===1)n.push([(b+4.5)*BEAT,Math.floor(rand()*4)])}return n}""")
        t0=await ev("performance.now()")
        keys='dfjk'; shotdone=False
        for i,(t,lane) in enumerate(notes):
            nowt=await ev("performance.now()")
            wait=t-(nowt-t0)-15
            if wait>0: await pg.wait_for_timeout(wait)
            if i%5==4: continue  # deliberately miss some
            await pg.keyboard.press(keys[lane])
            if i==9 and not shotdone: await shot('dance_mid'); shotdone=True
        await pg.wait_for_timeout(1200); await shot('dance_end')
        print('DANCE:',await ev("$('danceMsg').textContent"))
        await click('Finish','#danceBtns button')
        print('after dance:',await ev("({phase:s.phase,note:s.note,grade:s.grades.at(-1).name+' '+s.grades.at(-1).score})"))
        # ---------- art: sketch ----------
        for day,mode in [(0,'sketch'),(1,'mix'),(2,'mirror')]:
            await ev(f"s.day={day};s.bellDay={day};s.period=2;s.art={{mode:'{mode}',strokes:[]}};s.phase='studio';s.loc=7;render()")
            await pg.wait_for_timeout(300)
            if mode=='sketch':
                await click('Show tracing guide','#inkRow button')
                pad=await (await pg.query_selector('#paper')).bounding_box()
                parts=await ev("sketches[Math.floor(s.day/3)%sketches.length][1].map(p=>p[1])")
                for k,line in enumerate(parts):
                    if k==1: await click('Red','#inkRow button')
                    pts=[(pad['x']+x/100*pad['width'],pad['y']+y/100*pad['height']) for x,y in line]
                    await pg.mouse.move(*pts[0]); await pg.mouse.down()
                    for a,b2 in zip(pts,pts[1:]):
                        for j in range(1,6): await pg.mouse.move(a[0]+(b2[0]-a[0])*j/5,a[1]+(b2[1]-a[1])*j/5)
                    await pg.mouse.up()
                await shot('sketch'); print('SKETCH live:',await ev("$('liveScore').textContent"))
                await click('Hand in drawing')
                print('sketch result:',await ev("({t:$('title').textContent,s:$('story').textContent})"))
            if mode=='mix':
                for k in range(3):
                    target=await ev("mixTargets[(s.art.set+s.art.k)%mixTargets.length]")
                    rec=target[1]; names={'R':'Red','Y':'Yellow','B':'Blue','W':'White','K':'Black'}
                    if k==2:  # deliberately imperfect
                        rec=dict(rec); first=list(rec)[0]; rec[first]+=1
                    for key,n in rec.items():
                        for _ in range(n): await click(names[key],'#pots button')
                    if k==0: await shot('mix')
                    await click('Hand in this color')
                print('mix result:',await ev("({t:$('title').textContent,s:$('story').textContent})"))
            if mode=='mirror':
                cv=await (await pg.query_selector('#mirror2')).bounding_box()
                async def stroke(pts,color=None,bold=False):
                    if color: await click(color,'#mirrorPots button')
                    if bold: await click('Brush:','#mirrorPots button')
                    pts=[(cv['x']+x/100*cv['width'],cv['y']+y/100*cv['height']) for x,y in pts]
                    await pg.mouse.move(*pts[0]); await pg.mouse.down()
                    for a,b2 in zip(pts,pts[1:]):
                        for j in range(1,8): await pg.mouse.move(a[0]+(b2[0]-a[0])*j/7,a[1]+(b2[1]-a[1])*j/7)
                    await pg.mouse.up()
                await stroke([(50,10),(20,30),(15,60),(30,85),(50,92)],'Coral',True)
                await stroke([(48,40),(30,45),(25,60),(48,62)],'Gold')
                await stroke([(50,20),(50,90)],'Blue')
                await stroke([(35,15),(40,25),(30,35)],'Green')
                await shot('mirror'); print('rubric:',await ev("[...document.querySelectorAll('#rubric li')].map(l=>l.className+':'+l.textContent)"))
                await click('Hand in poster')
                print('mirror result:',await ev("({t:$('title').textContent,s:$('story').textContent})"))
        print('ERRORS',errs)
        await b.close()
asyncio.run(main())
