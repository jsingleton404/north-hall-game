import sys, asyncio
from playwright.async_api import async_playwright
path=sys.argv[1]; shots=sys.argv[2] if len(sys.argv)>2 else None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/usr/bin/google-chrome'} if __import__('os').path.exists('/usr/bin/google-chrome') else {}),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':412,'height':900},device_scale_factor=1)
        errs=[]
        pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m: errs.append('CONSOLE '+m.type+' '+m.text) if m.type in('error','warning') else None)
        await pg.goto('file://'+path+'#play'); await pg.wait_for_timeout(1500)
        if shots: await pg.screenshot(path=shots+'_0.png',full_page=True)
        txt=await pg.evaluate("document.body.innerText.slice(0,1500)")
        print(txt); print('\n'.join(errs) or 'NO ERRORS')
        await b.close()
asyncio.run(main())
