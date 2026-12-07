// Title screen on every launch (skipped with #play, used by automated tests).
let titleOpen=location.hash!=='#play';
function titleScreen(view='main'){
 const box=$('titleBtns');box.replaceChildren();$('gameMain').inert=true;$('titleScreen').hidden=false;titleOpen=true;
 const tb=(label,fn,alt)=>{const b=document.createElement('button');b.textContent=label;if(alt)b.className='alt';b.onclick=fn;box.append(b)};
 const started=s.day>0||s.phase!=='dress'||!!s.avatar;
 if(view==='new'){
  $('titleSub').textContent=started?'Starting over replaces your current save. Choose a difficulty:':'Choose a difficulty:';
  for(const [k,L] of Object.entries(LEVELS))tb(L.label+' · '+L.note,()=>{s=fresh();s.difficulty=k;place();closeTitle()});
  tb('Back',()=>titleScreen(),true);box.firstElementChild.focus();return
 }
 $('titleSub').textContent=started?(pres()?'President · ':'')+days[weekday()]+', week '+week()+(s.avatar?.name?' · '+s.avatar.name:''):'Four weeks. Twenty-five votes. One class president.';
 if(started)tb('Continue · '+days[weekday()]+', Week '+week(),closeTitle);
 tb(started?'New game':'Start a new game',()=>titleScreen('new'),started);
 tb('What’s new in '+GAME_VERSION,whatsNew,true);
 if(installPrompt)tb('⬇ Install North Hall as an app',installApp,true);
 box.firstElementChild.focus()
}
function closeTitle(){$('titleScreen').hidden=true;$('gameMain').inert=false;titleOpen=false;render();if(!modal.open){$('title').tabIndex=-1;$('title').focus({preventScroll:true})}}
function backupSave(){
 const code=btoa(unescape(encodeURIComponent(JSON.stringify(s))));
 popup('Back up or restore','<p>Copy this code somewhere safe, like a note or an email to yourself. Paste it back here to restore your game on any device.</p><textarea id="saveCode" readonly rows="4" style="width:100%;font:12px monospace">'+code+'</textarea><div id="copyRow"></div><h3>Restore a save</h3><textarea id="restoreCode" rows="4" style="width:100%;font:12px monospace" placeholder="Paste a backup code"></textarea><p id="restoreMsg" role="status"></p><div id="restoreRow"></div>');
 btn('Copy code',async()=>{const el=$('saveCode');el.select();let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}$('restoreMsg').textContent=ok?'Copied.':'Select the code and copy it yourself.'},false,$('copyRow'));
 btn('Restore this code',()=>{try{const data=JSON.parse(decodeURIComponent(escape(atob($('restoreCode').value.trim()))));if(typeof data.day!=='number'||typeof data.phase!=='string'||!Array.isArray(data.trust))throw 0;s=data;save();modal.close();render();s.note='Save restored.';$('notice').textContent=s.note}catch{$('restoreMsg').textContent='That code didn’t work. Check that you pasted all of it.'}},false,$('restoreRow'))
}
function difficultyMenu(){
 popup('Difficulty · '+level().label,'<p>'+(week()===1?'You can change difficulty during week 1.':'Difficulty is locked after week 1. Start a new term to change it.')+'</p>');
 if(week()===1)for(const [k,L] of Object.entries(LEVELS))guideButton(L.label+' · '+L.note+(k===(s.difficulty||'normal')?' (current)':''),()=>{if(s.morgan)s.morgan=s.morgan.map(v=>v+L.start-level().start);s.difficulty=k;save();render();difficultyMenu()})
}
