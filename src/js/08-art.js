// ---------- Visual Art: assignments rotate between drawing, color mixing and a mirror poster ----------
function artMode(day=s.day){return ['sketch','mix','mirror'][day%3]}
const artLabels={sketch:'Open drawing assignment',mix:'Open the color-mixing lab',mirror:'Open the mirror poster'};
function ring(cx,cy,rx,ry,n=18){return Array.from({length:n+1},(_,i)=>[Math.round(cx+rx*Math.cos(i*2*Math.PI/n)),Math.round(cy+ry*Math.sin(i*2*Math.PI/n))])}
function starPts(cx,cy,R,r){return Array.from({length:11},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,k=i%2?r:R;return [Math.round(cx+k*Math.cos(a)),Math.round(cy+k*Math.sin(a))]})}
sketches.push(
 ['Rocket',[['Body',[[42,80],[42,36],[50,15],[58,36],[58,80],[42,80]]],['Left fin',[[42,60],[30,82],[42,80]]],['Right fin',[[58,60],[70,82],[58,80]]],['Window',ring(50,46,6,6,12)]]],
 ['Fish',[['Body',ring(44,50,26,15,20)],['Tail',[[70,50],[88,35],[88,65],[70,50]]],['Fin',[[38,36],[48,24],[54,36]]]]],
 ['Star',[['Star',starPts(50,48,34,14)],['Trail',[[14,90],[30,74]]]]]
);
const inks=['#234f54','#b23a3a','#2f5fa8','#3f7d3a'];
function studio(){
 s.art||={mode:artMode(),strokes:[]};
 if(s.art.mode==='mix')return mixLab();
 if(s.art.mode==='mirror')return mirrorPoster();
 const [name,parts]=sketches[Math.floor(s.day/3)%sketches.length],a=s.art;a.colors||=[];a.ink??=0;
 panel('Art studio · Drawing assignment','Draw a '+name.toLowerCase(),'Copy the '+parts.map(p=>p[0].toLowerCase()).join(', ')+' from the reference. Match their shapes and positions. Stray lines lower accuracy. Turning on the tracing guide makes it easier, but caps the grade at 85%.');
 const box=$('choices');box.classList.add('drawingDesk');box.insertAdjacentHTML('beforeend','<div class="papers"><label>Reference<canvas id="refPaper" width="240" height="240"></canvas></label><label>Your drawing<canvas id="paper" width="240" height="240" aria-label="Touch or drag to draw"></canvas></label></div><div class="pots" id="inkRow"></div><p class="meterline" id="liveScore" role="status"></p>');
 const pad=$('paper');
 if(!titleOpen&&!modal.open)requestAnimationFrame(()=>{if(pad.isConnected)box.scrollIntoView({block:'nearest'})});
 function paint(canvas,lines,colors,guide){const c=canvas.getContext('2d');c.clearRect(0,0,240,240);c.lineCap='round';c.lineJoin='round';
  if(guide){c.strokeStyle='#9cb7b380';c.lineWidth=7;c.setLineDash([]);for(const [,line] of parts){c.beginPath();line.forEach(([x,y],i)=>i?c.lineTo(x*2.4,y*2.4):c.moveTo(x*2.4,y*2.4));c.stroke()}}
  c.lineWidth=3;lines.forEach((line,k)=>{c.strokeStyle=inks[colors?.[k]??0];c.beginPath();line.forEach(([x,y],i)=>i?c.lineTo(x*2.4,y*2.4):c.moveTo(x*2.4,y*2.4));c.stroke()})}
 const redraw=()=>paint(pad,a.strokes,a.colors,a.guide);paint($('refPaper'),parts.map(p=>p[1]));redraw();
 function live(){if(!a.strokes.some(l=>l.length>1)){$('liveScore').textContent='Start drawing on the right-hand sheet.';return}const {raw,coverage}=drawingGrade(parts,a.strokes);$('liveScore').textContent='Accuracy so far: '+Math.min(raw,a.guideUsed?85:100)+'% · '+parts.map(([n],i)=>n+' '+Math.round(100*coverage[i])+'%').join(' · ')}
 function inkRow(){const row=$('inkRow');row.replaceChildren();inks.forEach((col,i)=>{const b=document.createElement('button');b.innerHTML='<i style="background:'+col+'"></i>'+['Charcoal','Red','Blue','Green'][i];b.setAttribute('aria-pressed',String(a.ink===i));if(a.ink===i)b.style.outline='2px solid #b27532';b.onclick=()=>{a.ink=i;inkRow()};row.append(b)});
  const gb=document.createElement('button');gb.textContent=a.guide?'Hide tracing guide':'Show tracing guide';gb.onclick=()=>{a.guide=!a.guide;if(a.guide)a.guideUsed=true;inkRow();redraw();live()};row.append(gb)}
 inkRow();live();
 const point=e=>{const r=pad.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(n=>Math.round(100*Math.max(0,Math.min(1,n))))};
 let active=null;
 pad.onpointerdown=e=>{if(active!==null)return;active=e.pointerId;pad.setPointerCapture(active);a.strokes.push([point(e)]);a.colors.push(a.ink);redraw()};
 pad.onpointermove=e=>{if(e.pointerId!==active)return;let p=point(e),line=a.strokes.at(-1),last=line.at(-1);if(Math.hypot(last[0]-p[0],last[1]-p[1])>=1){line.push(p);redraw()}};
 pad.onpointerup=pad.onpointercancel=()=>{if(active===null)return;active=null;save();live()};
 btn('Undo last stroke',()=>{a.strokes.pop();a.colors.pop();save();redraw();live()});
 btn('Hand in drawing',()=>{if(!a.strokes.some(l=>l.length>1)){s.note='Draw on the right-hand sheet before handing it in.';$('notice').textContent=s.note;return}
 const {raw,coverage}=drawingGrade(parts,a.strokes),capped=a.guideUsed?Math.min(85,raw):raw,g={day:s.day,period:s.period,name:'Visual Art · '+name,key:'art'};recordScore(g,capped);s.artResult=parts.map(([n],i)=>n+' '+Math.round(100*coverage[i])+'%').join(' · ')+(a.guideUsed&&raw>85?' · Tracing guide used: grade capped at 85%.':'');delete s.art;if(g.score>=90)award(3);next('artResult')})
}
// Color mixing with painter's primaries (red, yellow, blue), plus white to tint and black to shade.
const paints=[['Red','R','#d23c32'],['Yellow','Y','#f2c84b'],['Blue','B','#2f5fa8'],['White','W','#ffffff'],['Black','K','#24262b']];
const mixTargets=[['Sunset orange',{R:1,Y:1}],['Leaf green',{Y:1,B:1}],['Grape purple',{R:1,B:1}],['School teal',{Y:1,B:2}],['Bubblegum pink',{R:1,W:2}],['Sky blue',{B:1,W:2}],['Chocolate brown',{R:1,Y:1,B:1}],['Marigold',{R:1,Y:2}],['Lavender',{R:1,B:1,W:2}],['Mint',{Y:1,B:1,W:2}],['Slate gray',{B:1,W:1,K:1}],['Olive',{Y:2,B:1,K:1}]];
function mixColor(d){
 const R=d.R||0,Y=d.Y||0,B=d.B||0,Wt=d.W||0,K=d.K||0,total=R+Y+B+Wt+K;if(!total)return [255,255,255];
 const m=Math.max(R,Y,B),r=m?R/m:0,y=m?Y/m:0,b=m?B/m:0;
 const C=[[1,1,1],[1,0,0],[1,1,0],[1,.5,0],[.163,.373,.6],[.5,0,.5],[0,.66,.2],[.2,.094,0]];
 let rgb=[0,0,0];for(let k=0;k<8;k++){const w=(k&1?r:1-r)*(k&2?y:1-y)*(k&4?b:1-b);for(let j=0;j<3;j++)rgb[j]+=w*C[k][j]}
 if(!m)rgb=[1,1,1];
 const colored=(R+Y+B)/total,white=Wt/total,black=K/total;
 if(!m){const sum=white+black;rgb=[1,1,1].map(()=>white/sum)}else rgb=rgb.map(v=>v*colored+white);
 return rgb.map(v=>Math.round(255*Math.max(0,Math.min(1,v))))
}
const css=c=>'rgb('+c.join(',')+')';
function mixMatch(a,b){return Math.round(100*Math.max(0,1-Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/110))}
function mixLab(){
 const a=s.art;a.k??=0;a.drops||={};a.scores||=[];a.set??=(s.day*3)%mixTargets.length;
 const targets=[0,1,2].map(i=>mixTargets[(a.set+i)%mixTargets.length]);
 if(a.k>=3){const raw=Math.max(30,Math.round(a.scores.reduce((x,y)=>x+y,0)/3)),g={day:s.day,period:s.period,name:'Visual Art · Color mixing',key:'art'};recordScore(g,raw);s.artResult=targets.map(([n],i)=>n+' '+a.scores[i]+'% match').join(' · ')+(g.score>=90?' · Mx. Chen adds your swatches to the class color wheel.':'');delete s.art;if(g.score>=90)award(3);next('artResult');return}
 const [tname,recipe]=targets[a.k],goal=mixColor(recipe),mine=mixColor(a.drops),count=Object.values(a.drops).reduce((x,y)=>x+y,0),match=count?mixMatch(goal,mine):0;
 panel('Art studio · Color-mixing lab','Mix '+tname.toLowerCase()+' · color '+(a.k+1)+' of 3','Add drops of paint until your mix matches the target. Red, yellow and blue mix new colors, white makes them lighter and black makes them darker. Up to 12 drops.');
 $('choices').insertAdjacentHTML('beforeend','<div class="swatches"><div style="background:'+css(goal)+'"><span>Target · '+tname+'</span></div><div style="background:'+css(mine)+'"><span>Your mix'+(count?' · '+count+' drop'+(count>1?'s':''):'')+'</span></div></div><p class="meterline" role="status">'+(count?'Match: '+match+'%'+(match>=95?' · Spot on!':match>=80?' · Very close':match>=55?' · Getting closer':' · Keep adjusting'):'Add your first drop.')+'</p><div class="pots" id="pots"></div>');
 for(const [name,key,col] of paints){const b=document.createElement('button');b.innerHTML='<i style="background:'+col+'"></i>'+name+(a.drops[key]?' ×'+a.drops[key]:'');b.disabled=count>=12;b.onclick=()=>{tone(300+90*'RYBWK'.indexOf(key),0,.12,.06);a.drops[key]=(a.drops[key]||0)+1;(a.order||=[]).push(key);save();mixLab()};$('pots').append(b)}
 btn('Undo last drop',()=>{const key=a.order?.pop();if(key){a.drops[key]--;if(!a.drops[key])delete a.drops[key]}save();mixLab()},!count);
 btn('Start this color over',()=>{a.drops={};a.order=[];save();mixLab()},!count);
 btn('Hand in this color · '+(count?match+'% match':'add paint first'),()=>{a.scores.push(match);a.k++;a.drops={};a.order=[];s.note=tname+': '+match+'% match.';save();render()},!count)
}
// Mirror poster: whatever you paint on one side appears on the other.
const mirrorColors=['#234f54','#c75552','#f2c14e','#477da7','#4e896c'];
function mirrorPoster(){
 const a=s.art;a.strokes||=[];a.c??=1;a.w??=0;
 const theme=['campaign badge','butterfly','school crest'][Math.floor(s.day/3)%3];
 panel('Art studio · Symmetry','Design a symmetric '+theme,'Paint on either half and it mirrors across the center line. Check off the rubric to earn full marks.');
 $('choices').insertAdjacentHTML('beforeend','<canvas id="mirror2" class="game" width="240" height="240" style="background:#fffdf7;max-width:320px" aria-label="Mirror poster. Drag to paint."></canvas><div class="pots" id="mirrorPots"></div><ul class="rubric" id="rubric"></ul>');
 const el=$('mirror2');sharpCanvas(el,240,240);const c=el.getContext('2d');
 function paint(){c.clearRect(0,0,240,240);c.fillStyle='#fffdf7';c.fillRect(0,0,240,240);c.setLineDash([5,5]);c.strokeStyle='#9cb7b3';c.lineWidth=1;c.beginPath();c.moveTo(120,0);c.lineTo(120,240);c.stroke();c.setLineDash([]);c.lineCap='round';c.lineJoin='round';
  for(const st of a.strokes){c.strokeStyle=mirrorColors[st.c];c.lineWidth=st.w?12:4;for(const flip of [false,true]){c.beginPath();st.p.forEach(([x,y],i)=>{const X=(flip?100-x:x)*2.4,Y=y*2.4;i?c.lineTo(X,Y):c.moveTo(X,Y)});if(st.p.length===1){const [x,y]=st.p[0];c.lineTo((flip?100-x:x)*2.4+.1,y*2.4)}c.stroke()}}}
 function rubric(){
  const pts=samples(a.strokes.map(s=>s.p)),colors=new Set(a.strokes.map(s=>s.c)).size,rows=[0,1,2].map(r=>pts.some(([,y])=>y>=r*33.3&&y<(r+1)*33.4)),center=pts.some(([x])=>Math.abs(x-50)<=4),ink=pts.length;
  const checks=[['Use at least 3 colors ('+colors+'/3)',colors>=3],['Paint in the top, middle and bottom',rows.every(Boolean)],['Connect your design across the center line',center],['Fill the poster: enough paint ('+Math.min(100,Math.round(ink/1.6))+'%)',ink>=160]];
  $('rubric').innerHTML=checks.map(([t,ok])=>'<li class="'+(ok?'ok':'')+'">'+t+'</li>').join('');return checks.filter(x=>x[1]).length
 }
 function pots(){const row=$('mirrorPots');row.replaceChildren();mirrorColors.forEach((col,i)=>{const b=document.createElement('button');b.innerHTML='<i style="background:'+col+'"></i>'+['Ink','Coral','Gold','Blue','Green'][i];if(a.c===i)b.style.outline='2px solid #b27532';b.onclick=()=>{a.c=i;pots()};row.append(b)});
  const w=document.createElement('button');w.textContent=a.w?'Brush: bold':'Brush: thin';w.onclick=()=>{a.w=a.w?0:1;pots()};row.append(w)}
 pots();paint();rubric();
 const point=e=>{const r=el.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(n=>Math.round(100*Math.max(0,Math.min(1,n))))};
 let active=null;
 el.onpointerdown=e=>{e.preventDefault();if(active!==null)return;active=e.pointerId;el.setPointerCapture(active);a.strokes.push({c:a.c,w:a.w,p:[point(e)]});paint()};
 el.onpointermove=e=>{if(e.pointerId!==active)return;const p=point(e),line=a.strokes.at(-1).p,last=line.at(-1);if(Math.hypot(last[0]-p[0],last[1]-p[1])>=1){line.push(p);paint()}};
 el.onpointerup=el.onpointercancel=()=>{if(active===null)return;active=null;save();rubric()};
 btn('Undo last stroke',()=>{a.strokes.pop();save();paint();rubric()});
 btn('Hand in poster',()=>{if(!a.strokes.length){s.note='Paint something first.';$('notice').textContent=s.note;return}
  const met=rubric(),g={day:s.day,period:s.period,name:'Visual Art · Symmetric '+theme,key:'art'};recordScore(g,60+10*met);
  s.artResult=met+' of 4 rubric points.'+(g.score>=90?' Riley pins your '+theme+' by the lockers. +1 Art & Design point.':'');delete s.art;if(g.score>=90)award(3);next('artResult')})
}
