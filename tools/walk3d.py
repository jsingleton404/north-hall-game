# Walks the 3D school from homeroom to every room using only the W key and steering,
# to prove every room is reachable through its doorway.
import asyncio, json, math, os, sys
from playwright.async_api import async_playwright
PAGE='file://'+os.path.abspath('dist/index.html')
CHROME={'executable_path':'/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':480,'height':360})
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto(PAGE); await pg.wait_for_timeout(800)
        ev=pg.evaluate
        print('webgl supported:',await ev('School3D.supported()'))
        await ev("$('intro')?.remove();s.metCounselor=true;s.avatar={gender:'Girl',tone:2,hair:4,name:'Ricky'};closeTitle();modal.close()")
        rooms=await ev('rooms')
        results={}
        targets=[int(a) for a in sys.argv[1:]] or list(range(len(rooms)))
        for dest in targets:
            if dest==0: continue
            await ev("d=>{s.day=1;s.bellDay=1;s.period=1;s.phase='period';s.loc=0;place();render();open3D(d)}",dest)
            await pg.wait_for_timeout(300)
            ok=False; t0=await ev('performance.now()'); stuck=0; lastpos=None
            for step in range(400):
                st=await ev("(()=>{const s3=School3D._debug();if(!s3)return null;const r=(s3.routeFrom?s3.routeFrom(s3.player.x,s3.player.y):s3.route)||[];return {x:s3.player.x,y:s3.player.y,r:r.slice(0,3)}})()")
                if st is None: ok=True; break
                r=st['r']
                if len(r)>1:
                    tx,ty=r[1]
                    yaw=math.atan2(-(tx-st['x']),-(ty-st['y']))
                    await ev(f"(()=>{{const d=School3D._debug();if(d)d.player.yaw={yaw}}})()")
                # Shorter presses near a waypoint so the bot doesn't overshoot corners.
                hold=250
                if len(r)>1: hold=max(60,min(250,int(math.hypot(r[1][0]-st['x'],r[1][1]-st['y'])/78*1000)))
                await pg.keyboard.down('w'); await pg.wait_for_timeout(hold); await pg.keyboard.up('w')
                pos=(round(st['x']),round(st['y']))
                stuck=stuck+1 if pos==lastpos else 0; lastpos=pos
                if stuck>8: break
            arrived=await ev(f"s.loc==={dest}")
            secs=(await ev('performance.now()')-t0)/1000
            results[rooms[dest]]=('OK %.1fs'%secs) if arrived else ('STUCK at %s'%(lastpos,))
            if not arrived: await ev("School3D.close(true)")
        print(json.dumps(results,indent=0))
        print('ERRORS',errs[:5])
        await b.close()
asyncio.run(main())
