function finishGym(raw,msg,unit='Basketball'){
 const period=s.period||7;
 if(!s.grades.some(g=>g.day===s.day&&g.period===period)){
 const g={day:s.day,period,name:'PE · '+unit,key:'health'};
 recordScore(g,raw);msg+=' PE grade: '+g.score+'%.'
 }
 if(s.phase==='practice')endPeriod(msg);else next('home',msg)
}
function shoot(onResult){
 popup('At the free-throw line','<p>Release when the moving ball reaches the green zone. The playbook widens your target.</p><div id="shotLane" style="background:#e3d9c3;height:32px;position:relative;margin:16px 4px"></div>');
 const lane=$('shotLane'),wide=s.packed==='Team playbook'?30:20,center=48+Math.floor(Math.random()*26);
 lane.innerHTML='<span style="position:absolute;inset-block:0;background:#4e896c;left:'+(center-wide/2)+'%;width:'+wide+'%"></span><span id="ball" style="position:absolute;top:2px;transform:translateX(-50%);font-size:20px">🏀</span>';
 let pos=0,start=performance.now();
 function frame(time){if(!lane.isConnected||!modal.open)return;pos=5+90*(1-Math.cos((time-start)/425))/2;$('ball').style.left=pos+'%';requestAnimationFrame(frame)}
 frame(start);guideButton('Release shot',()=>{const win=Math.abs(pos-center)<=wide/2;modal.close();if(typeof onResult==="function"){onResult(win);return}if(win)award(2,3);finishGym(win?100:75,win?'Swish! Jordan high-fives you. +3 Fitness & Dance points.':pos<center?'Short! The ball catches the front rim.':'Long! The ball bounces off the back iron.')})
}
// ---------- PE: units alternate by day between a basketball game and a dance routine ----------
function gymClass(){if(s.day%2)dance();else hoops()}
function gameCanvas(id,w,h,label){
 $('choices').insertAdjacentHTML('beforeend','<canvas id="'+id+'" class="game" width="'+w+'" height="'+h+'" aria-label="'+label+'"></canvas>');
 const el=$(id);sharpCanvas(el,w,h);return el
}
function logicalPoint(el,e,w,h){const r=el.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]}
function hoops(){
 const playbook=s.packed==='Team playbook',W=300,H=240,HOOP=[150,34];
 panel('Gym · PE · Basketball','Pickup game · 3 possessions','You run point for Jordan and Sam against Morgan, Casey and Riley. Tap a teammate to pass, tap the hoop to shoot, or tap the floor to drive (twice per possession). Look for the player with no defender close by.'+(playbook?' Your playbook highlights open teammates in green.':' Pack the Team playbook to see open teammates highlighted.'));
 const el=gameCanvas('court',W,H,'Basketball half court. Use the buttons below the court if you prefer.'),c=el.getContext('2d');
 $('choices').insertAdjacentHTML('beforeend','<div id="courtMsg" class="gameMsg" role="status"></div><div id="courtBtns" class="gameBtns"></div>');
 const g={poss:0,us:0,them:0,good:0,assists:0,drives:0,busy:false,ball:null,meter:null,flash:''};
 const spots=[[46,152],[150,206],[254,152],[74,84],[226,84]];
 let you,mates,defs;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function guard(o,d){const dx=HOOP[0]-o.x,dy=HOOP[1]-o.y,l=Math.hypot(dx,dy)||1;d.x=o.x+dx/l*23+(d.help?(o.x<150?15:-15):0);d.y=o.y+dy/l*23-(d.help?5:0);d.mark=o;return d}
 const isOpen=o=>defs.every(d=>dist(d,o)>31);
 function setup(){
  const pick=shuffle(spots);
  you={x:pick[0][0],y:pick[0][1],tag:'You',name:s.avatar?.name||'You'};
  mates=[{x:pick[1][0],y:pick[1][1],tag:'J',name:'Jordan'},{x:pick[2][0],y:pick[2][1],tag:'S',name:'Sam'}];
  const offense=[you,...mates],order=shuffle([0,1,2]),names=[['M','Morgan'],['C','Casey'],['R','Riley']];
  defs=order.slice(1).map((k,j)=>guard(offense[k],{tag:names[j][0],name:names[j][1]}));
  defs.push({x:150+Math.round(Math.random()*30-15),y:70,tag:names[2][0],name:names[2][1],mark:null});
  g.drives=0;g.ball=null;g.meter=null;g.busy=false;controls();paint()
 }
 function paint(){
  if(!el.isConnected)return;
  c.clearRect(0,0,W,H);c.fillStyle='#d8ac76';c.fillRect(0,0,W,H);
  c.strokeStyle='#fff8e8';c.lineWidth=2;c.strokeRect(1,1,W-2,H-2);
  c.fillStyle='#c79a63';c.fillRect(115,14,70,96);c.strokeRect(115,14,70,96);
  c.beginPath();c.arc(150,110,30,0,Math.PI);c.stroke();
  c.beginPath();c.moveTo(24,14);c.lineTo(24,70);c.arc(150,34,128,Math.PI-0.17,0.17,true);c.lineTo(276,14);c.stroke();
  c.strokeStyle='#3d3d3d';c.lineWidth=3;c.beginPath();c.moveTo(132,20);c.lineTo(168,20);c.stroke();
  c.strokeStyle='#e0662f';c.lineWidth=2.5;c.beginPath();c.arc(...HOOP,8,0,7);c.stroke();
  function dot(p,fill,text,ring){c.beginPath();c.arc(p.x,p.y,11,0,7);c.fillStyle=fill;c.fill();if(ring){c.strokeStyle='#4fd18b';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,15,0,7);c.stroke()}c.fillStyle=fill==='#f2c14e'?'#203b3a':'#fff';c.font='bold '+(p.tag.length>1?9:11)+'px system-ui';c.textAlign='center';c.fillText(p.tag,p.x,p.y+4);c.font='9px system-ui';c.fillStyle='#2e2a24';c.fillText(p.name,p.x,fill==='#c75552'?p.y-15:p.y+22)}
  for(const d of defs)dot(d,'#c75552',d.tag);
  for(const m of mates)dot(m,'#2c6758',m.tag,playbook&&isOpen(m));
  dot(you,'#f2c14e',you.tag,playbook&&isOpen(you));
  const b=g.ball||{x:you.x+9,y:you.y-9};c.beginPath();c.arc(b.x,b.y,5,0,7);c.fillStyle='#e0662f';c.fill();c.strokeStyle='#5a2a12';c.lineWidth=1;c.stroke();
  c.fillStyle='#203b3a';c.font='bold 12px system-ui';c.textAlign='left';c.fillText('Possession '+Math.min(3,g.poss+1)+'/3',6,232);c.textAlign='right';c.fillText('Us '+g.us+' · Morgan '+g.them,W-6,232);
  if(g.meter){const m=g.meter;c.fillStyle='#203b3ae6';c.fillRect(30,120,240,44);c.fillStyle='#e3d9c3';c.fillRect(40,140,220,14);c.fillStyle='#4e896c';c.fillRect(40+2.2*(m.center-m.wide/2),140,2.2*m.wide,14);c.fillStyle='#fff';c.fillRect(40+2.2*m.pos-2,136,4,22);c.font='bold 11px system-ui';c.textAlign='center';c.fillText('Tap anywhere to release in the green',150,132)}
  if(g.flash){c.font='bold 18px Georgia';c.textAlign='center';c.fillStyle='#203b3a';c.fillText(g.flash,150,190)}
 }
 function say(t){$('courtMsg').textContent=t}
 function controls(){
  const box=$('courtBtns');box.replaceChildren();if(g.poss>=3)return;
  if(g.meter){btn('Release shot',release,false,box);return}
  for(const m of mates)btn('Pass to '+m.name,()=>pass(m),g.busy,box);
  btn('Shoot',shoot,g.busy,box);btn('Drive to the basket',()=>drive(you.x+(HOOP[0]-you.x)*.35,you.y+(HOOP[1]-you.y)*.35),g.busy||g.drives>=2,box)
 }
 function animate(from,to,ms,done){g.busy=true;controls();const t0=performance.now();(function f(t){if(!el.isConnected)return;const k=Math.min(1,(t-t0)/ms);g.ball={x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k-Math.sin(k*Math.PI)*18};paint();if(k<1)requestAnimationFrame(f);else done()})(t0)}
 function moveTo(p,x,y,ms,done){const sx=p.x,sy=p.y,t0=performance.now();(function f(t){if(!el.isConnected)return;const k=Math.min(1,(t-t0)/ms);p.x=sx+(x-sx)*k;p.y=sy+(y-sy)*k;for(const d of defs)if(d.mark===p)guard(p,d);paint();if(k<1)requestAnimationFrame(f);else done()})(t0)}
 function drive(x,y){
  if(g.busy||g.drives>=2||g.meter)return;
  x=Math.max(16,Math.min(W-16,x));y=Math.max(40,Math.min(214,y));g.drives++;g.busy=true;controls();
  moveTo(you,x,y,380,()=>{
   const help=defs.find(d=>!d.mark);
   if(Math.hypot(you.x-HOOP[0],you.y-HOOP[1])<85&&help){help.help=true;guard(you,help);say('The help defender steps up to stop your drive. Someone else may be open now.')}else say('You dribble into a new spot. '+(g.drives<2?'One more drive left.':'Time to pass or shoot.'));
   g.busy=false;controls();paint()
  })
 }
 function pass(m){
  if(g.busy||g.meter)return;
  const open=isOpen(m),thief=defs.find(d=>{const ax=m.x-you.x,ay=m.y-you.y,l2=ax*ax+ay*ay,t=Math.max(0,Math.min(1,((d.x-you.x)*ax+(d.y-you.y)*ay)/l2));return Math.hypot(you.x+ax*t-d.x,you.y+ay*t-d.y)<12});
  if(thief){animate({x:you.x,y:you.y},{x:thief.x,y:thief.y},300,()=>{g.ball=null;end(thief.name+' jumps the passing lane. Steal!',0,false)});return}
  animate({x:you.x,y:you.y},{x:m.x,y:m.y},350,()=>{
   const make=Math.random()<(open?.8:.35);
   animate({x:m.x,y:m.y},{x:HOOP[0],y:HOOP[1]},420,()=>{g.ball=null;
    if(make&&open){g.assists++;remember(2,'You found me open for a basket.')}
    end(make?m.name+(open?' is wide open and scores off your pass!':' scores through the contact!'):m.name+(open?'’s open shot rims out.':' is smothered and misses.'),make?2:0,open)})
  })
 }
 function shoot(){
  if(g.busy||g.meter)return;
  const d=Math.hypot(you.x-HOOP[0],you.y-HOOP[1]),open=isOpen(you);
  let wide=d<70?28:d<130?22:15;if(!open)wide*=.5;if(playbook)wide+=4;
  g.meter={pos:0,wide,center:40+Math.random()*20,open,t0:performance.now(),three:d>128};say(open?'You’re open. Release in the green.':'You’re guarded, so the window is small.');controls();
  (function f(t){if(!el.isConnected||!g.meter)return;g.meter.pos=50-50*Math.cos((t-g.meter.t0)/380);paint();requestAnimationFrame(f)})(performance.now())
 }
 function release(){
  const m=g.meter;if(!m)return;g.meter=null;const make=Math.abs(m.pos-m.center)<=m.wide/2;
  animate({x:you.x,y:you.y},{x:HOOP[0],y:HOOP[1]},450,()=>{g.ball=null;end(make?(m.three?'From deep… it’s good! Three points.':'Swish!'):(m.pos<m.center?'Short. The ball catches the front rim.':'Long. It bounces off the back iron.'),make?(m.three?3:2):0,m.open)})
 }
 function end(text,points,goodChoice){
  g.us+=points;if(goodChoice)g.good++;g.poss++;
  const theyScore=Math.random()<(points?.4:.55);if(theyScore)g.them+=2;
  g.flash=points?'+'+points:'';say(text+' '+(theyScore?'Morgan answers with a layup at the other end.':'Your team gets back on defense and gets a stop.')+(goodChoice?' Smart decision.':''));paint();
  g.busy=true;controls();
  const box=$('courtBtns');
  if(g.poss<3){btn('Next possession',()=>{g.flash='';say('');setup()},false,box);return}
  const won=g.us>g.them,raw=Math.min(100,60+10*g.good+(won?10:0)),pts=1+g.assists+(won?1:0);
  award(2,pts);
  btn('Finish class',()=>finishGym(raw,'Final: us '+g.us+', Morgan '+g.them+'. '+g.good+' of 3 smart decisions'+(g.assists?', '+g.assists+' assist'+(g.assists>1?'s':''):'')+'.'+' Jordan noticed the hustle: +'+pts+' Fitness & Dance point'+(pts>1?'s':'')+'.'),false,box)
 }
 el.onpointerdown=e=>{
  e.preventDefault();if(g.meter){release();return}if(g.busy||g.poss>=3)return;
  const [x,y]=logicalPoint(el,e,W,H),hitMate=mates.find(m=>Math.hypot(m.x-x,m.y-y)<20);
  if(hitMate)return pass(hitMate);
  if(Math.hypot(HOOP[0]-x,HOOP[1]-y)<28||Math.hypot(you.x-x,you.y-y)<16)return shoot();
  if(g.drives<2)drive(x,y);else say('No drives left. Pass or shoot.')
 };
 setup()
}
// Dance: a four-pad rhythm routine with an optional metronome.
function dance(){rhythm({tag:'Gym · PE · Dance',title:'Rhythm routine with Jordan',intro:'Tap the matching pad as each move reaches the line. Right on the line is Perfect. Keyboard players can use D F J K or the arrow keys.',moves:[['Step','#2c6758','D'],['Clap','#b27532','F'],['Spin','#477da7','J'],['Pose','#be5e70','K']],pitches:[392,494,587,659],seed:13,bpm:96,spin:true,
 finish(acc,st){const raw=Math.round(55+45*acc),pts=acc>=.85?3:acc>=.6?2:1;award(2,pts);if(acc>=.85)remember(2,'You nailed the routine in PE.');finishGym(raw,'Dance routine: '+Math.round(acc*100)+'% on beat, best combo '+st.best+'. Jordan cheers you on: +'+pts+' Fitness & Dance point'+(pts>1?'s':'')+'.','Dance')}})}
function musicClass(){rhythm({tag:'Music · Block '+blockAt(weekday(),s.period)[0],title:'Ensemble rehearsal',intro:'Play your part as each note reaches the line: C, E, G and high C. Keep the steady pulse; rushing or dragging costs accuracy. Keyboard players can use D F J K or the arrow keys.',moves:[['C','#2c6758','D'],['E','#b27532','F'],['G','#477da7','J'],['High C','#be5e70','K']],pitches:[262,330,392,523],seed:51,bpm:88,
 finish(acc,st){const raw=Math.round(50+50*acc),g={day:s.day,period:s.period,name:'Music · Ensemble rehearsal',key:'music'};recordScore(g,raw);if(g.score>=90)award(3);labDone('Rehearsal graded',g,Math.round(acc*100)+'% in time, best streak '+st.best+'.'+(g.score>=90?' The conductor asks you to play the opening for the class. +1 Art & Design point.':''))}})}
function rhythm(o){
 const W=300,H=250,HIT=212,SPEED=.17,BPM=o.bpm,BEAT=60000/BPM,moves=o.moves;
 panel(o.tag,o.title,o.intro);
 const el=gameCanvas('stageGame',W,H,'Dance routine. Moves fall toward a line; tap the matching pad.'),c=el.getContext('2d');
 $('choices').insertAdjacentHTML('beforeend','<div class="pads" id="pads"></div><div id="danceMsg" class="gameMsg" role="status"></div><div id="danceBtns" class="gameBtns"></div>');
 let seed=s.day*977+o.seed;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const notes=[];for(let b=0;b<16;b++){notes.push({t:(b+4)*BEAT,lane:Math.floor(rand()*4)});if(b>=8&&b%2===1)notes.push({t:(b+4.5)*BEAT,lane:Math.floor(rand()*4)})}
 const st={t0:0,running:false,perfect:0,good:0,miss:0,combo:0,best:0,judge:'',jt:0,last:-1,lt:0,sound:soundOn(),audio:null};
 moves.forEach(([name,col,key],lane)=>{const b=document.createElement('button');b.style.background=col;b.innerHTML=name+'<br><small>'+key+'</small>';b.onpointerdown=e=>{e.preventDefault();hit(lane)};b.onclick=e=>{if(e.detail===0)hit(lane)};$('pads').append(b)});
 function beep(freq,when=0,len=.05,vol=.15){const a=st.audio;vol*=volumeScale();if(!a||!st.sound||vol<=0)return;const o=a.createOscillator(),v=a.createGain();o.frequency.value=freq;v.gain.setValueAtTime(vol,a.currentTime+when);v.gain.exponentialRampToValueAtTime(.001,a.currentTime+when+len);o.connect(v).connect(a.destination);o.start(a.currentTime+when);o.stop(a.currentTime+when+len+.02)}
 function now(){return performance.now()-st.t0}
 function hit(lane){
  if(!st.running)return;const t=now();let best=null;
  for(const n of notes)if(!n.done&&n.lane===lane&&Math.abs(n.t-t)<=190&&(!best||Math.abs(n.t-t)<Math.abs(best.t-t)))best=n;
  st.last=lane;st.lt=t;
  if(!best){st.combo=0;st.judge='Off beat';st.jt=t;return}
  best.done=true;const off=Math.abs(best.t-t);
  if(off<=85){st.perfect++;st.judge='Perfect!'}else{st.good++;st.judge=best.t>t?'Good · early':'Good · late'}
  st.combo++;st.best=Math.max(st.best,st.combo);st.jt=t;beep(o.pitches[lane],0,o.spin?.08:.25,.12)
 }
 function key(e){if(!el.isConnected){document.removeEventListener('keydown',key);return}const lane={d:0,f:1,j:2,k:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3}[e.key.length===1?e.key.toLowerCase():e.key];if(lane!=null&&st.running){e.preventDefault();hit(lane)}}
 document.addEventListener('keydown',key);
 function paint(){
  const t=st.running?now():0;c.clearRect(0,0,W,H);
  const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#203b3a');grad.addColorStop(1,'#3f6c62');c.fillStyle=grad;c.fillRect(0,0,W,H);
  for(let l=0;l<4;l++){c.fillStyle=l%2?'#ffffff10':'#ffffff1c';c.fillRect(l*48+4,0,46,H);c.fillStyle=moves[l][1];c.globalAlpha=st.last===l&&t-st.lt<120?.9:.35;c.fillRect(l*48+4,HIT-3,46,6);c.globalAlpha=1}
  c.fillStyle='#fff4db';c.fillRect(4,HIT-1,190,2);
  for(const n of notes){if(n.done)continue;const y=HIT-(n.t-t)*SPEED;if(y<-20||y>H+20)continue;c.fillStyle=moves[n.lane][1];c.beginPath();if(c.roundRect)c.roundRect(n.lane*48+8,y-11,38,22,6);else c.rect(n.lane*48+8,y-11,38,22);c.fill();c.strokeStyle='#fff4db';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff';c.font='bold 10px system-ui';c.textAlign='center';c.fillText(moves[n.lane][0],n.lane*48+27,y+4)}
  const pose=t-st.lt<300?st.last:-1,bounce=pose>=0?-6*Math.sin((t-st.lt)/300*Math.PI):0,sway=[-18,0,0,18][pose]??Math.sin(t/BEAT*Math.PI)*6;
  c.save();if(pose===2&&o.spin){c.translate(250,170);c.scale(.6+.4*Math.cos((t-st.lt)/300*Math.PI*2),1);c.translate(-250,-170)}
  student(c,0,250,238+bounce,1.45,undefined,sway);c.restore();
  c.fillStyle='#fff4db';c.textAlign='center';c.font='bold 11px system-ui';c.fillText(pose>=0?moves[pose][0]+'!':'',250,24);
  if(t-st.jt<500&&st.judge){c.font='bold 16px Georgia';c.fillText(st.judge,100,120)}
  c.font='bold 11px system-ui';c.textAlign='left';c.fillText('Combo '+st.combo,6,16);
  if(!st.running&&!st.done){c.textAlign='center';c.font='bold 14px system-ui';c.fillText('Ready?',100,110);c.font='12px system-ui';c.fillText('Press “Start the music”',100,130)}
 }
 function loop(){
  if(!el.isConnected){document.removeEventListener('keydown',key);return}
  const t=now();for(const n of notes)if(!n.done&&t-n.t>190){n.done=true;n.missed=true;st.miss++;st.combo=0;st.judge='Miss';st.jt=t}
  paint();
  if(t>notes.at(-1).t+500){finish();return}
  requestAnimationFrame(loop)
 }
 function start(){
  if(st.running)return;
  try{st.audio=st.sound?new (window.AudioContext||window.webkitAudioContext)():null}catch{st.audio=null}
  st.t0=performance.now();st.running=true;$('danceBtns').replaceChildren();btn(st.sound?'Sound: on':'Sound: off',function(){st.sound=!st.sound;this.textContent=st.sound?'Sound: on':'Sound: off'},false,$('danceBtns'));
  for(let b=0;b<21;b++)beep(b%4?880:1320,b*BEAT/1000,.04,b<4?.2:.08);
  $('danceMsg').textContent='Count-in: 1, 2, 3, 4…';requestAnimationFrame(loop)
 }
 function finish(){
  st.running=false;st.done=true;document.removeEventListener('keydown',key);try{st.audio?.close()}catch{}
  const total=notes.length,acc=(st.perfect+.6*st.good)/total;
  paint();$('danceMsg').textContent=st.perfect+' perfect · '+st.good+' good · '+st.miss+' missed · best combo '+st.best+'.';
  const box=$('danceBtns');box.replaceChildren();
  btn('Finish',()=>o.finish(acc,st),false,box)
 }
 btn(o.spin?'Start the music':'Start rehearsal',start,false,$('danceBtns'));
 paint()
}
