// ---------- Settings, intro, patch notes, shortcuts and app install ----------
// Settings belong to the player's browser, not to a save, so they survive "New game".
const SETTINGS_KEY='northHallSettings',GAME_VERSION='%%VERSION%%';
const defaultSettings={volume:80,textSize:1,reduceMotion:false,halls3d:true,lookSpeed:1};
function settings(){try{return {...defaultSettings,...JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')}}catch{return {...defaultSettings}}}
function setSetting(key,value){const next={...settings(),[key]:value};try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(next))}catch{}applySettings()}
function volumeScale(){return settings().volume/100}
function reduceMotion(){return settings().reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches}
function applySettings(){const st=settings(),root=document.documentElement;root.style.zoom=st.textSize===1?'':String(st.textSize);root.classList.toggle('calm',!!st.reduceMotion)}

const textSizes=[[1,'Normal'],[1.15,'Large'],[1.3,'Larger']];
function settingsMenu(){
 const st=settings();
 popup('Settings','<div class="settings">'+
  '<section><h3>Sound</h3><div class="row"><span>Sound effects</span><span id="setSound"></span></div>'+
  '<label class="row" for="setVolume"><span>Volume</span><input id="setVolume" type="range" min="0" max="100" step="5" value="'+st.volume+'"><output id="volOut">'+st.volume+'%</output></label></section>'+
  '<section><h3>Display</h3><div class="row"><span>Text size</span><span id="setText" class="seg"></span></div><div class="row"><span>Reduce motion</span><span id="setMotion"></span></div><div class="row"><span>First-day tips</span><span id="setTips"></span></div></section>'+
  '<section><h3>3D hallways</h3><div class="row"><span>Walk the halls in 3D</span><span id="set3d"></span></div><label class="row" for="setLook"><span>Look speed</span><input id="setLook" type="range" min="0.4" max="2" step="0.1" value="'+st.lookSpeed+'"><output id="lookOut">'+st.lookSpeed.toFixed(1)+'×</output></label>'+(window.School3D&&School3D.supported()?'':'<p><small>This device can’t show 3D, so hallways use the classic view.</small></p>')+'</section>'+
  '<section><h3>Game</h3><div id="setGame" class="pots"></div></section>'+
  '<section><h3>Controls</h3><ul class="keys"><li><kbd>N</kbd> Notebook</li><li><kbd>S</kbd> Class schedule</li><li><kbd>M</kbd> School map</li><li><kbd>G</kbd> Guidance counselor</li><li><kbd>,</kbd> Settings</li><li><kbd>Esc</kbd> Close a window (Back on Android)</li><li><kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> or arrow keys: dance and music pads</li><li>3D halls: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows to move, mouse to look, <kbd>Shift</kbd> to run, <kbd>E</kbd> to talk</li><li>3D on phones: left thumb moves, right thumb looks</li></ul></section>'+
  '<section><h3>About</h3><p>North Hall · version '+GAME_VERSION+'</p><p><a href="terms.html" target="_blank" rel="noopener">Terms of use</a> · <a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p><div id="setAbout"></div></section></div>');
 const toggle=(where,on,fn)=>{const b=document.createElement('button');b.className='switch';b.setAttribute('role','switch');b.setAttribute('aria-checked',String(on));b.textContent=on?'On':'Off';b.onclick=()=>{fn(!on);settingsMenu()};$(where).append(b)};
 toggle('setSound',soundOn(),()=>toggleSound());
 $('setVolume').oninput=e=>{$('volOut').textContent=e.target.value+'%'};
 $('setVolume').onchange=e=>{setSetting('volume',+e.target.value);sfx('good')};
 for(const [v,label] of textSizes){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(st.textSize===v));b.onclick=()=>{setSetting('textSize',v);settingsMenu()};$('setText').append(b)}
 toggle('setMotion',st.reduceMotion,on=>setSetting('reduceMotion',on));
 toggle('set3d',st.halls3d!==false,on=>{setSetting('halls3d',on);if(!titleOpen)render()});
 $('setLook').oninput=e=>{$('lookOut').textContent=(+e.target.value).toFixed(1)+'×'};$('setLook').onchange=e=>setSetting('lookSpeed',+e.target.value);
 toggle('setTips',!s.tipsOff,on=>{s.tipsOff=!on;save();if(!titleOpen)render()});
 btn('Difficulty · '+level().label,difficultyMenu,false,$('setGame'));
 btn('Back up or restore my save',backupSave,false,$('setGame'));
 btn('Start over…',resetMenu,false,$('setGame'));
 btn('What’s new',whatsNew,false,$('setAbout'));
}
function resetMenu(){
 popup('Start over?','<p>This erases your current save on this device: grades, friends, clubs and the election. Your settings stay. Back up your save first if you might want it later.</p>');
 guideButton('Erase my save and start over',()=>{s=fresh();place();save();modal.close();titleScreen()});
 guideButton('Keep playing',()=>modal.close())
}

// Patch notes shown from the title screen and Settings.
const CHANGELOG=[
 ['0.7.0','Dec 2026',['Walk North Hall in 3D: lockers, signs, a glowing path to your class and classmates in the halls','Talk to classmates in 3D with E or the Talk button','Settings: 3D hallways on or off, and look speed','Skip walking any time with Auto-walk']],
 ['0.6.0','Dec 2026',['Settings: volume, text size, reduce motion, tips and controls','Studio-style intro and a new title screen footer with version, Terms and Privacy','Install North Hall as an app from your browser; it also works offline','Keyboard shortcuts: N, S, M, G and comma','What’s new: these patch notes']],
 ['0.5.1','Dec 2026',['Hallway artwork on the title screen','The Walk button and bell stay pinned at the top in the hallway','Classmates in the hallway fold into one “Talk to a classmate” list','Now live at northhall.us']],
 ['0.5','Dec 2026',['Hands-on classes: bridge lab, science fair tests, math puzzles, history timeline and a new Music elective','Difficulty levels and a President term after you win','Quick class, a friendlier hallway timer, first-day tips and campaign supplies','Sound effects throughout']],
 ['0.4','Dec 2026',['Playable PE: a half-court basketball game and a rhythm dance routine','Art: color-mixing lab, mirror poster and better drawing tools']],
 ['0.3','Dec 2026',['Morgan visits every Tuesday','Election night: envelopes, a running count and your speech']],
 ['0.2','Dec 2026',['Morgan campaigns back, so the election can be lost','Election forum, rotating club challenges and playable club roles']]
];
function whatsNew(){popup('What’s new in North Hall',CHANGELOG.map(([v,date,items])=>'<h3>Version '+v+' <small>'+date+'</small></h3><ul>'+items.map(i=>'<li>'+i+'</li>').join('')+'</ul>').join(''))}

// Short crest intro before the title screen. Any key, click or tap skips it.
function playIntro(){
 const el=$('intro');if(!el||reduceMotion()){el?.remove();return}
 el.hidden=false;let done=false;
 // The key that skips the intro must not also press the focused title button.
 const swallow=e=>{e.preventDefault();e.stopImmediatePropagation()};
 const onKey=e=>{swallow(e);addEventListener('keyup',function once(u){swallow(u);removeEventListener('keyup',once,true)},true);finish()};
 const finish=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>el.remove(),350);removeEventListener('keydown',onKey,true)};
 el.onclick=finish;addEventListener('keydown',onKey,true);setTimeout(finish,2600)
}

// Keyboard shortcuts (ignored while typing or during a rhythm game).
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||titleOpen||e.target.closest?.('input,textarea,select'))return;
 if(document.querySelector('.pads'))return;
 if(window.School3D?.isOpen()&&!['n','g',','].includes(e.key.toLowerCase()))return;
 const k=e.key.toLowerCase(),actions={n:journal,s:schedule,g:guidance,',':settingsMenu,m:()=>{if(modal.open)modal.close();$('floorplan').open=!$('floorplan').open;if($('floorplan').open)draw()}};
 if(actions[k]){e.preventDefault();actions[k]()}
});

// Install as an app (Chrome/Edge/Android) and work offline.
let installPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(titleOpen)titleScreen()});
addEventListener('appinstalled',()=>{installPrompt=null;if(titleOpen)titleScreen()});
async function installApp(){if(!installPrompt)return;installPrompt.prompt();try{await installPrompt.userChoice}catch{}installPrompt=null;if(titleOpen)titleScreen()}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
