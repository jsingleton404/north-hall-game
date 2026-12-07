import sys, asyncio, random, json
from playwright.async_api import async_playwright
path=sys.argv[1]; seed=int(sys.argv[2]); maxsteps=int(sys.argv[3]) if len(sys.argv)>3 else 3000
STRAT=sys.argv[4] if len(sys.argv)>4 else 'engaged'
LAZY=['Start the next day','Open Friday report','Walk on to lunch','Go without','Save the conversation','Begin next week','Count the ballots']
SPEED="""(()=>{const pn=performance.now.bind(performance);const t0=pn();performance.now=()=>t0+(pn()-t0)*25;
const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(()=>cb(performance.now()));
window.confirm=()=>true;})()"""
AVOID=['Sound:','Step','Clap','Spin','Pose','Skip the forum','Start a fight','Pass a reply','Choose another club','Back to','Return to lunch','View class schedule','Meet Ms. Rivera','Ask Riley','Read your notebook','Play a new term','Undo','Browse the bookshelf','Computer · practice']
async def main():
    rnd=random.Random(seed)
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/usr/bin/google-chrome'} if __import__('os').path.exists('/usr/bin/google-chrome') else {}),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':412,'height':860})
        errs=[]
        pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.add_init_script(SPEED)
        await pg.goto('file://'+path+'#play'); await pg.wait_for_timeout(500)
        if 'pres' in sys.argv: await pg.evaluate("s.mode='president';save();render()")
        if 'hard' in sys.argv: await pg.evaluate("s.difficulty='hard';save()")
        last=None; stuck=0; log=[]
        for step in range(maxsteps):
            st=await pg.evaluate("""()=>({phase:s.phase,day:s.day,period:s.period,loc:s.loc,walking:walkingTo,modal:modal.open,
              inside:[...document.querySelectorAll('#inside button')].map(b=>b.textContent),
              choices:[...document.querySelectorAll('#choices button, #walkTo:not([hidden])')].filter(b=>!b.disabled).map(b=>b.textContent),title:$('title').textContent})""")
            if st['phase']=='ended' or st['phase']=='forumDone_never':
                break
            if st['walking'] is not None:
                await pg.wait_for_timeout(60); continue
            if st['modal']:
                ins=st['inside']
                pick=None
                h2=await pg.evaluate("$('inside').querySelector('h2')?.textContent||''")
                if any(h2.startswith(x) for x in ['Morgan Vale stops','A torn poster','Morgan has an idea','Morgan, before','Morgan wants a seat','An op-ed','A tied council','Morgan, before the town']):
                    opts=[x for x in ins if x!='Close']
                    if opts:
                        c=rnd.choice(opts) if STRAT!='lazy' else opts[1]
                        await pg.evaluate("t=>[...document.querySelectorAll('#inside button')].find(b=>b.textContent===t).click()",c)
                        log.append('RIVAL '+c); continue
                for want in ['Save student ID','Release shot']:
                    if want in ins: pick=want
                if pick=='Release shot':
                    await pg.wait_for_timeout(rnd.randint(50,400))
                if pick:
                    await pg.evaluate("t=>[...document.querySelectorAll('#inside button')].find(b=>b.textContent===t).click()",pick)
                elif any(x in ' '.join(ins) for x in ['Blue','Gold','Coral']) and 'Studio challenge' in await pg.evaluate("$('inside').textContent"):
                    await pg.evaluate("()=>{const t=$('progress').textContent;const m=t.match(/Try (\\w+)/);[...document.querySelectorAll('#inside button')].find(b=>b.textContent==(m?m[1]:'Blue')).click()}")
                else:
                    await pg.evaluate("modal.close()")
                continue
            ch=st['choices']
            key=(st['phase'],st['day'],st['period'],st['title'],tuple(ch))
            stuck=stuck+1 if key==last else 0; last=key
            if stuck>3 and ('Release shot' in st['choices'] or any(c.startswith('Sound:') for c in st['choices'])): stuck=0
            if stuck>40: log.append('STUCK '+json.dumps(st)); break
            if not ch:
                nochoice=locals().get('nochoice',0)+1
                if nochoice>60: log.append('NOCHOICES '+json.dumps(st)); break
                await pg.wait_for_timeout(100); continue
            nochoice=0
            if 'Hand in poster' in ch:
                await pg.evaluate("()=>{s.art.strokes.push({c:1,w:1,p:[[10,10],[50,50],[20,90]]},{c:2,w:0,p:[[30,40],[45,45]]},{c:3,w:0,p:[[25,70],[40,80]]})}")
                await pg.evaluate("[...document.querySelectorAll('#choices button')].find(b=>b.textContent==='Hand in poster').click()")
                log.append('ART mirror'); continue
            if any(c.startswith('Sound:') for c in ch) and 'Start the music' not in ch:
                await pg.wait_for_timeout(200); continue
            hc=[c for c in ch if c.startswith('Hand in this color')]
            if hc and (STRAT=='lazy' or rnd.random()<0.35):
                await pg.evaluate("t=>[...document.querySelectorAll('#choices button, #walkTo:not([hidden])')].find(b=>b.textContent===t&&!b.disabled).click()",hc[0]); continue
            if 'Hand in drawing' in ch:
                await pg.evaluate("()=>{const [n,parts]=sketches[s.day%sketches.length];s.art.strokes=parts.map(p=>p[1].map(q=>[...q]))}")
                await pg.evaluate("[...document.querySelectorAll('#choices button')].find(b=>b.textContent==='Hand in drawing').click()")
                continue
            good=[c for c in ch if not any(a in c for a in AVOID)] or ch
            if stuck>5: good=[rnd.choice(ch)]
            if st['title']=='Build the timeline':
                c=ch[-1]
                await pg.evaluate("t=>[...document.querySelectorAll('#choices button, #walkTo:not([hidden])')].find(b=>b.textContent===t&&!b.disabled).click()",c); continue
            if STRAT=='lazy':
                lz=[c for c in ch if any(c.startswith(a) for a in LAZY+['Run the','Hand in','Check','Place it','Finish','Test with','Start rehearsal','Start the music','Open the next','Go to election'])]
                c=(rnd.choice(lz) if stuck>3 else lz[0]) if lz else good[0]
            elif STRAT=='focused':
                # engaged, but always takes the best-looking club/forum/role options
                star=[c for c in good if c.startswith('★')]
                c=star[0] if star else (rnd.choice(good) if rnd.random()<0.5 else good[0])
            else:
                c=rnd.choice(good) if rnd.random()<0.6 else good[0]
            await pg.evaluate("t=>[...document.querySelectorAll('#choices button, #walkTo:not([hidden])')].find(b=>b.textContent===t&&!b.disabled).click()",c)
            log.append(f"d{st['day']} {st['phase']}: {c}")
        fin=await pg.evaluate("()=>({mode:s.mode||'campaign',diff:s.difficulty||'normal',labs:s.grades.filter(g=>/Bridge|Science ·|Puzzle|Timeline|Rehearsal|Quick class|Color mixing|Symmetric/.test(g.name)).map(g=>g.name.split(' · ')[0]+':'+g.score).slice(0,12),sport:s.sport,speech:s.speech,tally:s.finalTally,sup:clubs.map((_,i)=>support(i)),morgan:s.morgan,forum:s.forum,forumDone:s.forumDone,phase:s.phase,day:s.day,pop:s.pop,trust:s.trust,votes:votes(),title:$('title').textContent,story:$('story').textContent,grades:s.grades.length,avg:mean(),cash:s.cash,awards:s.awards.length})")
        print(json.dumps(fin)); print('steps',step)
        print('\n'.join(sorted(set(errs)))[:3000] or 'NO ERRORS')
        if '-v' in sys.argv: print('\n'.join(log[-40:]))
        if '-forum' in sys.argv: print('\n'.join(l for l in log if l.startswith('RIVAL') or 'night' in l or 'envelope' in l)[:3000])
        else: print('\n'.join(l for l in log if l.startswith(('STUCK','NOCHO'))))
        await b.close()
asyncio.run(main())
