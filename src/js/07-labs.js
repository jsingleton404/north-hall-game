// ---------- Hands-on classes: each lab grades itself and hands the result to labDone ----------
function subjectKey(){const [letter]=blockAt(weekday(),s.period);return letter==='G'?'health':topic(s.day,s.period)}
function quickClassButton(){
 const [letter,name]=blockAt(weekday(),s.period);if((s.day%2===0?'E':'C')===letter)return;
 const key=subjectKey(),past=s.grades.filter(g=>g.key===key);if(past.length<2)return;
 const avg=Math.min(85,Math.round(past.reduce((a,g)=>a+g.score,0)/past.length));
 btn('Quick class · auto-grade '+avg+'% (your '+name+' average, max 85%)',()=>{const g={day:s.day,period:s.period,name:name+' · Quick class',key};recordScore(g,avg);endPeriod('Quick class: '+name+' '+g.score+'%.')})
}
function labDone(title,g,text){sfx(g.score>=80?'good':'tick');s.labResult={title,name:g.name,score:g.score,text};delete s.lab;next('labResult')}
const labKinds={engineering:['Open the bridge lab',()=>bridgeLab()],science:['Start the experiment',()=>scienceLab()],math:['Open math puzzles',()=>mathLab()],history:['Build the timeline',()=>timelineLab()],music:['Join rehearsal',()=>musicClass()]};
function runLab(){(labKinds[s.lab?.kind]||labKinds.math)[1]()}
// Engineering: a small truss solver. Beams carry tension or compression; triangles keep joints from folding.
function bridgeLab(){
 const L=s.lab;L.beams||=[];L.best??=null;
 const W=300,H=210,deckY=128,xs=[50,83,117,150,183,217,250];
 const nodes=[...xs.map(x=>[x,deckY]),...[66,100,133,167,200,234].map(x=>[x,deckY-34]),...[83,117,150,183,217].map(x=>[x,deckY+30])];
 const deck=xs.slice(1).map((_,i)=>[i,i+1]),MAXB=24;
 const key=(a,b)=>a<b?a+'-'+b:b+'-'+a,near=(a,b)=>Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1])<=48;
 panel('Engineering · Block '+blockAt(weekday(),s.period)[0],'Bridge lab · span the gap','The road deck is already placed. Tap two joints to add a beam between them, or tap a beam to remove it (up to '+MAXB+' beams). Then test how many textbooks your bridge holds before a beam fails. Triangles stop joints from folding, and a beam along the top (or below the road) ties them together.');
 $('choices').insertAdjacentHTML('beforeend','<canvas id="bridge" class="game" width="'+W+'" height="'+H+'" style="background:#cfe3e8" aria-label="Bridge builder"></canvas><p class="meterline" id="bridgeMsg" role="status"></p><div class="gameBtns" id="bridgeBtns"></div>');
 const el=$('bridge');sharpCanvas(el,W,H);const c=el.getContext('2d');let pick=null,result=null;
 function members(){return [...deck,...L.beams]}
 function solve(){
  const n=nodes.length,dof=2*n,K=Array.from({length:dof},()=>new Float64Array(dof)),F=new Float64Array(dof),ms=members(),active=ms.map(()=>true);
  // Loose beams (hanging from a single joint) carry no load, so leave them out of the check.
  for(let changed=true;changed;){changed=false;const deg=new Array(n).fill(0);ms.forEach(([a,b],k)=>{if(active[k]){deg[a]++;deg[b]++}});ms.forEach(([a,b],k)=>{if(active[k]&&((deg[a]<2&&a!==0&&a!==6)||(deg[b]<2&&b!==0&&b!==6))){active[k]=false;changed=true}})}
  const used=new Set(ms.filter((_,k)=>active[k]).flat());
  for(const [a,b] of ms.filter((_,k)=>active[k])){const dx=nodes[b][0]-nodes[a][0],dy=nodes[b][1]-nodes[a][1],l=Math.hypot(dx,dy),cx=dx/l,cy=dy/l,k=1000/l,m=[[cx*cx,cx*cy],[cx*cy,cy*cy]];
   for(const [i,si] of [[a,1],[b,-1]])for(const [j,sj] of [[a,1],[b,-1]])for(let p=0;p<2;p++)for(let q=0;q<2;q++)K[2*i+p][2*j+q]+=si*sj*k*m[p][q]}
  for(let i=1;i<6;i++)F[2*i+1]=1;// one unit of load at each inner deck joint (downward is +y)
  const fixed=new Set([0,1,12,13]);for(let i=0;i<n;i++)if(!used.has(i)){fixed.add(2*i);fixed.add(2*i+1)}
  const free=[...Array(dof).keys()].filter(d=>!fixed.has(d)),m=free.length,A=free.map(r=>[...free.map(cc=>K[r][cc]),F[r]]);
  for(let col=0;col<m;col++){let piv=col;for(let r=col+1;r<m;r++)if(Math.abs(A[r][col])>Math.abs(A[piv][col]))piv=r;if(Math.abs(A[piv][col])<1e-6)return null;[A[col],A[piv]]=[A[piv],A[col]];
   for(let r=0;r<m;r++)if(r!==col){const f=A[r][col]/A[col][col];if(f)for(let k2=col;k2<=m;k2++)A[r][k2]-=f*A[col][k2]}}
  const u=new Float64Array(dof);free.forEach((d,i)=>u[d]=A[i][m]/A[i][i]);
  if(Math.max(...u.map(Math.abs))>500)return null;
  const forces=ms.map(([a,b],k)=>{if(!active[k])return 0;const dx=nodes[b][0]-nodes[a][0],dy=nodes[b][1]-nodes[a][1],l=Math.hypot(dx,dy);return 1000/l*((u[2*b]-u[2*a])*dx/l+(u[2*b+1]-u[2*a+1])*dy/l)});
  return {u,forces,ms,loose:active.filter(v=>!v).length}
 }
 function paint(sag=0,books=0){
  c.clearRect(0,0,W,H);c.fillStyle='#cfe3e8';c.fillRect(0,0,W,H);c.fillStyle='#7aa6b8';c.fillRect(0,H-26,W,26);
  c.fillStyle='#8b6b4a';c.fillRect(0,deckY,52,H);c.fillRect(248,deckY,52,H);c.fillStyle='#6f8f5a';c.fillRect(0,deckY-3,52,5);c.fillRect(248,deckY-3,52,5);
  const pos=i=>result&&sag?[nodes[i][0]+result.u[2*i]*sag,nodes[i][1]+result.u[2*i+1]*sag]:nodes[i];
  const ms=members(),peak=result?Math.max(...result.forces.map(Math.abs)):1;
  ms.forEach(([a,b],k)=>{const isDeck=k<deck.length,f=result?.forces[k]||0;c.strokeStyle=result?(f<0?'rgb('+(120+Math.round(135*Math.min(1,-f/peak)))+',70,60)':'rgb(60,90,'+(120+Math.round(135*Math.min(1,f/peak)))+')'):isDeck?'#5b4636':'#8a5a2b';c.lineWidth=isDeck?5:3.5;c.beginPath();c.moveTo(...pos(a));c.lineTo(...pos(b));c.stroke()});
  nodes.forEach((p,i)=>{const q=pos(i);c.beginPath();c.arc(q[0],q[1],i===pick?6:4,0,7);c.fillStyle=i===pick?'#f2c14e':i===0||i===6?'#203b3a':'#fffdf7';c.fill();c.strokeStyle='#203b3a';c.lineWidth=1.2;c.stroke()});
  for(let k=0;k<books;k++){const x=70+(k%8)*20,y=deckY-6-Math.floor(k/8)*7+(result?result.u[7]*sag:0);c.fillStyle=['#c75552','#477da7','#f2c14e','#4e896c'][k%4];c.fillRect(x,y-6,17,6)}
  c.fillStyle='#203b3a';c.font='bold 11px system-ui';c.textAlign='left';c.fillText('Beams '+L.beams.length+'/'+MAXB,6,14);c.textAlign='right';c.fillText(L.best!=null?'Best test: '+L.best+' books':'Not tested yet',W-6,14)
 }
 function say(t){$('bridgeMsg').textContent=t}
 function controls(){const box=$('bridgeBtns');box.replaceChildren();btn('Test with textbooks',test,false,box);btn('Clear my beams',()=>{L.beams=[];result=null;pick=null;save();paint();say('Cleared. Start with a triangle.')},!L.beams.length,box);btn('Hand in bridge'+(L.best!=null?' · '+L.best+' books':''),handIn,L.best==null,box)}
 function test(){
  result=solve();
  if(!result){L.best=Math.max(L.best??0,0);paint();say('Collapse! Some joints can still fold. Build triangles, then tie them together with a beam along the top (or under the road) all the way across.');save();controls();return}
  const peak=Math.max(...result.forces.map(Math.abs)),books=Math.max(0,Math.min(30,Math.floor(53/peak)));
  L.best=Math.max(L.best??0,books);save();controls();
  const t0=performance.now();(function f(t){if(!el.isConnected)return;const k=Math.min(1,(t-t0)/900);paint(k*books*.06,Math.round(k*books));if(k<1)requestAnimationFrame(f);else say('Your bridge held '+books+' textbooks before the most stressed beam reached its limit. Red beams are squeezed (compression); blue beams are stretched (tension).'+(books<12?' Spread the load with more triangles.':' Strong design!')+(result.loose?' '+result.loose+' loose beam'+(result.loose>1?'s':'')+' carried no load.':''))})(t0)
 }
 function handIn(){const raw=L.best?Math.min(100,45+Math.round(55*Math.min(1,L.best/16))):40,g={day:s.day,period:s.period,name:'Engineering · Bridge lab',key:'engineering'};recordScore(g,raw);if(g.score>=90)award(1,2);labDone('Bridge graded',g,'Your bridge held '+(L.best||0)+' textbooks.'+(g.score>=90?' Mx. Chen displays it in the workshop. +2 Chess & Math points.':''))}
 el.onpointerdown=e=>{e.preventDefault();const [x,y]=logicalPoint(el,e,W,H);
  const hitNode=nodes.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<12);
  if(hitNode>=0){if(pick===null){pick=hitNode;paint();say('Now tap a nearby joint to connect it.');return}
   if(pick===hitNode){pick=null;paint();return}
   const k=key(pick,hitNode),exists=L.beams.findIndex(([a,b])=>key(a,b)===k);
   if(deck.some(([a,b])=>key(a,b)===k)){say('That piece is part of the road deck.')}
   else if(!near(pick,hitNode))say('Too long for one beam. Connect neighboring joints.');
   else if(exists>=0){L.beams.splice(exists,1);say('Beam removed.')}
   else if(L.beams.length>=MAXB)say('Out of beams. Remove one first.');
   else{L.beams.push([pick,hitNode]);say('Beam added.')}
   pick=null;result=null;save();paint();controls();return}
  const seg=L.beams.findIndex(([a,b])=>{const [x1,y1]=nodes[a],[x2,y2]=nodes[b],dx=x2-x1,dy=y2-y1,t2=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)));return Math.hypot(x1+dx*t2-x,y1+dy*t2-y)<6});
  if(seg>=0){L.beams.splice(seg,1);result=null;save();paint();controls();say('Beam removed.')}
 };
 paint();controls();say(L.beams.length?'Keep building, then test.':'Tap a joint to start a beam.')
}
// Science: design a fair test, run it, then draw a conclusion.
const experiments=[
 {q:'Does salt make ice melt faster?',measure:'Minutes to melt',unit:'min',tested:0,vars:[['Salt',['No salt','1 spoon of salt']],['Ice cube',['Small','Large']],['Room',['Cool','Warm']]],
  model:([salt,size,room])=>[20,35][size]*[1.3,1][room]*[1,.6][salt],right:'Salt made the ice melt faster.',wrong:'Salt made the ice melt more slowly.'},
 {q:'Does ramp height change how far a toy car rolls?',measure:'Distance rolled',unit:'cm',tested:0,vars:[['Ramp height',['10 cm','30 cm']],['Car',['Light car','Heavy car']],['Floor',['Carpet','Tile']]],
  model:([h,car,floor])=>[60,150][h]*[1,1.05][car]*[.6,1][floor],right:'The higher ramp made the car roll farther.',wrong:'Ramp height made no difference.'},
 {q:'Does cup color change how warm water gets in the sun?',measure:'Temperature rise',unit:'°C',tested:0,vars:[['Cup color',['White','Black']],['Water',['100 mL','200 mL']],['Spot',['Sunny','Shady']]],
  model:([col,amt,spot])=>[6,12][col]*[1,.7][amt]*[1,.3][spot],right:'The black cup warmed up more.',wrong:'The white cup warmed up more.'}
];
function scienceLab(){
 const L=s.lab,ex=experiments[(L.ex??=s.day%experiments.length)];L.a||=[0,0,0];L.b||=[0,0,0];L.reps??=1;
 if(L.ran){
  const fair=L.a.every((v,i)=>i===ex.tested?v!==L.b[i]:v===L.b[i]),noise=()=>1+(Math.random()-.5)*.24/Math.sqrt(L.reps);
  const va=L.va??=+(ex.model(L.a)*noise()).toFixed(1),vb=L.vb??=+(ex.model(L.b)*noise()).toFixed(1);
  const opts=L.opts??=shuffle([ex.right,ex.wrong,'We can’t tell, because the test changed more than one thing (or nothing).']);
  const max=Math.max(va,vb)||1;
  panel('Science · Lab','Results · '+ex.measure,'Look at the data, then choose the conclusion it supports.');
  $('choices').insertAdjacentHTML('beforeend','<div class="standing" style="grid-template-columns:auto 1fr auto"><span>Trial A</span><span class="meter"><i style="width:'+(100*va/max)+'%;background:#477da7"></i></span><span>'+va+' '+ex.unit+'</span><span>Trial B</span><span class="meter"><i style="width:'+(100*vb/max)+'%;background:#c75552"></i></span><span>'+vb+' '+ex.unit+'</span></div><p>A: '+ex.vars.map((v,i)=>v[1][L.a[i]]).join(', ')+'<br>B: '+ex.vars.map((v,i)=>v[1][L.b[i]]).join(', ')+(L.reps>1?'<br>Each result is the average of 3 runs.':'')+'</p>');
  for(const o of opts)btn(o,()=>{
   const correct=fair?o===ex.right:o.startsWith('We can’t tell');
   const raw=Math.min(100,(fair?50:20)+(correct?40:0)+(L.reps>1?10:0)),g={day:s.day,period:s.period,name:'Science · '+ex.q.replace(/\?$/,''),key:'science'};recordScore(g,raw);
   labDone('Lab report graded',g,(fair?'Fair test: only '+ex.vars[ex.tested][0].toLowerCase()+' changed. ':'Not a fair test: '+(L.a.every((v,i)=>v===L.b[i])?'nothing changed between the trials. ':'more than one variable changed. '))+(correct?'Your conclusion matches the evidence.':'Dr. Ellis notes the evidence supports: '+(fair?ex.right:'no conclusion yet')+'.')+(L.reps>1?' Repeating trials earned a bonus.':''))
  });
  return
 }
 panel('Science · Lab','Investigate: '+ex.q,'Set up two trials. A fair test changes only the variable you are testing ('+ex.vars[ex.tested][0].toLowerCase()+') and keeps everything else the same. Tap a setting to change it.');
 $('choices').insertAdjacentHTML('beforeend','<div class="papers" id="trials"><div><b>Trial A</b><div id="trialA" class="pots" style="flex-direction:column"></div></div><div><b>Trial B</b><div id="trialB" class="pots" style="flex-direction:column"></div></div></div>');
 for(const [side,arr] of [['trialA',L.a],['trialB',L.b]])ex.vars.forEach(([name,opts],i)=>{const b=document.createElement('button');b.innerHTML='<small>'+name+'</small><br>'+opts[arr[i]];b.style.textAlign='left';if(i===ex.tested)b.style.borderColor='#b27532';b.onclick=()=>{arr[i]=(arr[i]+1)%opts.length;save();scienceLab()};$(side).append(b)});
 btn(L.reps>1?'Repeat each trial 3 times: on':'Repeat each trial 3 times: off',()=>{L.reps=L.reps>1?1:3;save();scienceLab()});
 btn('Run the experiment',()=>{L.ran=true;save();scienceLab()})
}
// Math: three quick puzzles (fractions, budget, number line).
function mathLab(){
 const L=s.lab;L.k??=0;L.right??=0;const seedDay=s.day;
 if(L.k>=3){const raw=Math.max(40,Math.round(100*L.right/3)),g={day:s.day,period:s.period,name:'Math · Puzzle set',key:'math'};recordScore(g,raw);if(g.score>=90)award(1);return labDone('Puzzles graded',g,L.right+' of 3 puzzles solved.')}
 const done=(ok,msg)=>{L.right+=ok?1:0;L.k++;s.note=(ok?'Correct! ':'Not quite. ')+msg;save();render()};
 const tag='Math · Puzzle '+(L.k+1)+' of 3';
 if(L.k===0){
  const opts=[[3,4,8],[2,3,6],[5,6,12],[1,2,8],[2,5,10]][seedDay%5],[num,den,n]=opts;L.shade||=[];
  panel(tag,'Pizza fractions','Shade '+num+'/'+den+' of the pizza. It is cut into '+n+' equal slices. Tap slices to shade or unshade them.');
  $('choices').insertAdjacentHTML('beforeend','<canvas id="pizza" class="game" width="200" height="200" style="max-width:240px;background:#f7f2e4" aria-label="Pizza with '+n+' slices"></canvas>');
  const el=$('pizza');sharpCanvas(el,200,200);const c=el.getContext('2d');
  function paint(){c.clearRect(0,0,200,200);for(let i=0;i<n;i++){c.beginPath();c.moveTo(100,100);c.arc(100,100,88,i*2*Math.PI/n-Math.PI/2,(i+1)*2*Math.PI/n-Math.PI/2);c.closePath();c.fillStyle=L.shade.includes(i)?'#c75552':'#f2d48a';c.fill();c.strokeStyle='#8b5a2b';c.lineWidth=2;c.stroke()}}
  el.onpointerdown=e=>{e.preventDefault();const [x,y]=logicalPoint(el,e,200,200);if(Math.hypot(x-100,y-100)>90)return;let a=Math.atan2(y-100,x-100)+Math.PI/2;if(a<0)a+=2*Math.PI;const i=Math.floor(a/(2*Math.PI/n))%n;L.shade=L.shade.includes(i)?L.shade.filter(v=>v!==i):[...L.shade,i];save();paint();$('shadeCount').textContent=L.shade.length+' of '+n+' slices shaded'};
  $('choices').insertAdjacentHTML('beforeend','<p class="meterline" id="shadeCount">'+L.shade.length+' of '+n+' slices shaded</p>');paint();
  btn('Check my pizza',()=>{const ok=L.shade.length*den===num*n;delete L.shade;done(ok,num+'/'+den+' of '+n+' slices is '+(num*n/den)+' slices.')});return
 }
 if(L.k===1){
  const items=[['Poster board',4],['Markers',6],['Tape',3],['Stickers',5],['Glue',2],['Balloons',7]],target=[15,14,16,13,12][seedDay%5];L.cart||=[];
  const total=L.cart.reduce((a,i)=>a+items[i][1],0);
  panel(tag,'Campaign supply run','Spend exactly $'+target+' on supplies. Each item can be bought once. Tap to add or remove.');
  $('choices').insertAdjacentHTML('beforeend','<p class="meterline">Cart: $'+total+' of $'+target+(total>target?' · over budget!':'')+'</p><div class="pots" id="cartRow"></div>');
  items.forEach(([name,price],i)=>{const b=document.createElement('button');b.textContent=(L.cart.includes(i)?'✓ ':'')+name+' · $'+price;b.onclick=()=>{L.cart=L.cart.includes(i)?L.cart.filter(v=>v!==i):[...L.cart,i];save();mathLab()};$('cartRow').append(b)});
  btn('Check out',()=>{delete L.cart;done(total===target,'Your cart came to $'+total+'.')},!L.cart.length);return
 }
 const vals=[[1.25,'1.25'],[.75,'3/4'],[1.5,'1½'],[.4,'0.4'],[1.8,'1.8']],[val,label]=vals[seedDay%5];
 panel(tag,'Number line','Tap or slide to where '+label+' belongs on the number line from 0 to 2, then press Place it here.');
 $('choices').insertAdjacentHTML('beforeend','<canvas id="nline" class="game" width="300" height="90" style="background:#fffdf7" aria-label="Number line from 0 to 2"></canvas>');
 const el=$('nline');sharpCanvas(el,300,90);const c=el.getContext('2d');
 function paint(mark){c.clearRect(0,0,300,90);c.strokeStyle='#203b3a';c.lineWidth=2;c.beginPath();c.moveTo(20,50);c.lineTo(280,50);c.stroke();c.fillStyle='#203b3a';c.font='bold 12px system-ui';c.textAlign='center';for(let k=0;k<=8;k++){const x=20+k*32.5;c.beginPath();c.moveTo(x,k%4?44:40);c.lineTo(x,k%4?56:60);c.stroke();if(k%4===0)c.fillText(String(k/4),x,76)}if(mark!=null){c.fillStyle='#c75552';c.beginPath();c.arc(20+mark*130,50,7,0,7);c.fill()}}
 let picked=null;paint();
 $('choices').insertAdjacentHTML('beforeend','<label style="display:block">Or slide to place it: <input id="nlSlider" type="range" min="0" max="2" step="0.05" value="1" style="width:100%"></label>');
 $('nlSlider').oninput=e=>{picked=+e.target.value;paint(picked)};
 el.onpointerdown=e=>{e.preventDefault();const [x]=logicalPoint(el,e,300,90);picked=Math.max(0,Math.min(2,(x-20)/130));$('nlSlider').value=picked;paint(picked)};
 btn('Place it here',()=>{const v=picked??+$('nlSlider').value;done(Math.abs(v-val)<=.08,label+' sits at '+val+'. You placed it at '+v.toFixed(2)+'.')})
}
// History: put five events in order.
const timelineEvents=[['The Great Pyramid of Giza is built',-2560,'about 2560 BCE'],['The Roman Colosseum opens',80,'80 CE'],['Gutenberg’s printing press spreads books',1440,'about 1440'],['The Declaration of Independence is signed',1776,'1776'],['The Wright brothers fly the first airplane',1903,'1903'],['Astronauts land on the Moon',1969,'1969'],['The World Wide Web goes public',1991,'1991'],['The Great Wall of China is joined into one wall',-215,'about 215 BCE'],['Magna Carta limits the English king’s power',1215,'1215'],['The first photograph is taken',1826,'1826']];
function timelineLab(){
 const L=s.lab;L.set||=shuffle([...Array(timelineEvents.length).keys()]).slice(0,5);L.order||=[];
 const left=L.set.filter(i=>!L.order.includes(i));
 if(!left.length){
  const right=[...L.order].sort((a,b)=>timelineEvents[a][1]-timelineEvents[b][1]),correct=L.order.filter((v,i)=>v===right[i]).length,raw=40+12*correct;
  const g={day:s.day,period:s.period,name:'History · Timeline',key:'history'};recordScore(g,raw);
  return labDone('Timeline graded',g,correct+' of 5 events in the right place. Correct order: '+right.map(i=>timelineEvents[i][0]+' ('+timelineEvents[i][2]+')').join(' → ')+'.')
 }
 panel('History · Block D','Build the timeline','Tap the events from earliest to latest. Tap a placed event to take it back.');
 $('choices').insertAdjacentHTML('beforeend','<ol id="tl" style="padding-left:22px"></ol><div class="pots" id="tlLeft" style="flex-direction:column"></div>');
 L.order.forEach((i,k)=>{const li=document.createElement('li');const b=document.createElement('button');b.textContent=timelineEvents[i][0];b.style.width='100%';b.style.textAlign='left';b.onclick=()=>{L.order=L.order.slice(0,k);save();timelineLab()};li.append(b);$('tl').append(li)});
 for(const i of left){const b=document.createElement('button');b.textContent=timelineEvents[i][0];b.style.textAlign='left';b.onclick=()=>{L.order.push(i);save();timelineLab()};$('tlLeft').append(b)}
}
