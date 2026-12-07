import asyncio, json
from playwright.async_api import async_playwright
U='http://localhost:8765/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/usr/bin/google-chrome'} if __import__('os').path.exists('/usr/bin/google-chrome') else {}),args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':400,'height':860})
        pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        ev=pg.evaluate
        await pg.goto(U); await pg.wait_for_timeout(700)
        await pg.screenshot(path='/home/claude/nhrepo/p_intro.png')
        print('intro visible:',await ev("!!$('intro')&&!$('intro').hidden"))
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(600)
        print('intro gone:',await ev("!$('intro')"), 'title open:',await ev('titleOpen'))
        print('title buttons:',await ev("[...document.querySelectorAll('#titleBtns button')].map(b=>b.textContent)"), '| footer:',await ev("document.querySelector('.titleFoot').textContent"))
        await pg.screenshot(path='/home/claude/nhrepo/p_title.png')
        # what's new
        await ev("[...document.querySelectorAll('#titleBtns button')].find(b=>b.textContent.startsWith('What')).click()"); await pg.wait_for_timeout(200)
        print('whatsnew h3:',await ev("[...document.querySelectorAll('#inside h3')].map(h=>h.textContent)"))
        await ev("modal.close()")
        # settings from title
        await ev("document.querySelector('.titleSettings').click()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path='/home/claude/nhrepo/p_settings.png',full_page=True)
        await ev("[...document.querySelectorAll('#setText button')].find(b=>b.textContent==='Larger').click()"); await pg.wait_for_timeout(200)
        print('zoom:',await ev("document.documentElement.style.zoom"), await ev("localStorage.getItem('northHallSettings')"))
        await ev("$('setVolume').value=40;$('setVolume').dispatchEvent(new Event('change'))")
        await ev("document.querySelector('#setMotion button').click()"); await pg.wait_for_timeout(100)
        print('settings now:',await ev("JSON.stringify(settings())"), 'reduceMotion()',await ev('reduceMotion()'))
        await ev("modal.close()")
        # start new game -> creator; check zoom + drawing accuracy at larger text
        await ev("[...document.querySelectorAll('#titleBtns button')].find(b=>b.textContent.includes('new game')).click()"); await pg.wait_for_timeout(150)
        await ev("[...document.querySelectorAll('#titleBtns button')].find(b=>b.textContent.startsWith('Normal')).click()"); await pg.wait_for_timeout(300)
        print('after new game: creator open?',await ev("modal.open"), await ev("$('inside').querySelector('h2')?.textContent"))
        await ev("$('studentName').value='Ricky';$('studentName').oninput();$('saveStudent').click()"); await pg.wait_for_timeout(200); await ev("modal.close()")
        # reduce motion: walking should be instant
        await ev("s.phase='period';s.period=1;s.bellDay=s.day;s.loc=0;place();render()")
        dest=await ev("blockAt(weekday(),1)[2]")
        t0=await ev("performance.now()"); await ev(f"walk({dest})"); await pg.wait_for_timeout(150)
        print('reduce motion walk arrived:',await ev(f"s.loc==={dest}"), 'walkingTo',await ev('walkingTo'))
        # drawing accuracy under zoom 1.3: art studio sketch trace
        await ev("s.art={mode:'sketch',strokes:[]};s.phase='studio';s.loc=7;render()"); await pg.wait_for_timeout(300)
        pad=await (await pg.query_selector('#paper')).bounding_box()
        parts=await ev("sketches[Math.floor(s.day/3)%sketches.length][1].map(p=>p[1])")
        await ev("document.querySelector('#paper').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(200)
        pad=await (await pg.query_selector('#paper')).bounding_box()
        for line in parts:
            pts=[(pad['x']+x/100*pad['width'],pad['y']+y/100*pad['height']) for x,y in line]
            await pg.mouse.move(*pts[0]); await pg.mouse.down()
            for a,c in zip(pts,pts[1:]):
                for j in range(1,6): await pg.mouse.move(a[0]+(c[0]-a[0])*j/5,a[1]+(c[1]-a[1])*j/5)
            await pg.mouse.up()
        print('sketch at 130% text:',await ev("$('liveScore').textContent"))
        # shortcuts
        await ev("s.phase='home';render()"); await pg.keyboard.press('n'); await pg.wait_for_timeout(150)
        print('N ->',await ev("modal.open&&$('inside').querySelector('h2').textContent")); await pg.keyboard.press('Escape')
        await pg.keyboard.press('Comma'); await pg.wait_for_timeout(150); print(', ->',await ev("modal.open&&$('inside').querySelector('h2').textContent")); await ev("modal.close()")
        await pg.keyboard.press('m'); await pg.wait_for_timeout(150); print('M map open:',await ev("$('floorplan').open")); await pg.keyboard.press('m')
        # terms/privacy pages
        for page in ['terms.html','privacy.html']:
            r=await pg.request.get(U+page); print(page,r.status)
        # service worker + offline
        await pg.goto(U); await pg.wait_for_timeout(1500)
        print('sw controller:',await ev("navigator.serviceWorker.getRegistration().then(r=>!!r&&!!r.active)"))
        await pg.reload(); await pg.wait_for_timeout(800)
        await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(800)
        print('offline title:',await pg.title(),'| has game:',await ev("typeof render==='function'"))
        await ctx.set_offline(False)
        # reset flow
        await ev("titleOpen=false;$('titleScreen').hidden=true;$('intro')?.remove();settingsMenu()"); await ev("[...document.querySelectorAll('#inside button')].find(b=>b.textContent.startsWith('Start over')).click()")
        await ev("[...document.querySelectorAll('#inside button')].find(b=>b.textContent.startsWith('Erase')).click()"); await pg.wait_for_timeout(200)
        print('after reset:',await ev("({day:s.day,avatar:!!s.avatar,title:titleOpen,settings:localStorage.getItem('northHallSettings')})"))
        print('ERRORS',errs)
        await b.close()
asyncio.run(main())
