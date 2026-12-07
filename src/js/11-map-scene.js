const canvas=$('map'),ctx=canvas.getContext('2d');
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
// Room numbers also index saved locations from the first edition.
// Fictional school wings, arranged around three interior junctions.
// Stable indices keep existing saves valid. Every door opens onto the same spine.
// The coordinate system matches the supplied architectural drawing.
const nodes=[[307,300],[355,300],[425,300],[540,300],[620,300],[822,300],[871,300],[425,382],[425,500],[425,556],[480,556],[538,556],[597,556],[675,556],[597,662],[750,556],[425,216],[540,379],[550,446],[710,300],[902,300],[250,300],[432,556],[673,300],[673,200],[692,200]];
const joins=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[2,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,15],[12,14],[2,16],[3,17],[17,18],[4,19],[19,5],[6,20],[0,21],[9,22],[4,23],[23,24],[24,25]];
// name, center, clickable dimensions, corridor junction
const directory=[
 ['Homeroom / lockers',250,219,82,73,21],['Math',356,219,80,73,1],
 ['Cafeteria',546,379,179,116,3],['Library',974,300,90,74,6],
 ['Gym',596,795,328,241,14],['Council / guidance',535,248,140,55,3],
 ['English',216,300,76,73,0],['Visual Art',344,385,69,80,1],
 ['PE lockers',537,618,80,79,11],['Student support',622,248,67,55,4],
 ['Music',670,501,123,74,13],['Science',820,209,78,78,5],
 ['Engineering',937,209,83,78,20],['Creative Writing',479,501,64,75,10],
 ['Media Studies',833,381,104,69,5],['Exercise',432,619,52,85,22],
 ['Stage',558,478,69,34,18],['Kitchen',710,381,101,120,19],['History',732,196,73,57,25]
];
const doors=directory.map(r=>r[5]);
const wings=directory.map(([name,x,y,w,h],i)=>{rooms[i]=name;centers[i]=x;return [x,y,w,h,0]});
const insideY=i=>wings[i][1];
function place(){s.x=centers[s.loc];s.y=insideY(s.loc);s.mapVersion=5}
if(s.mapVersion!==5){if(s.loc===10)s.loc=3;place()}
function line(a,b,color,width){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
const designs=[
 ['#c58b63','#48302c','#408779',0],['#ac704e','#3b2929','#e78083',1],
 ['#efd0b4','#333641','#85cfc0',2],['#925b43','#413032','#f4b647',3],
 ['#edb58c','#854d32','#729fc5',4],['#c69270','#443231','#ac94c7',0],
 ['#dbac82','#5d4338','#97aa69',4],['#bd8264','#33323c','#d58c52',2]
];
function student(c,id,x,y,scale,outfit,sway=0){
 const outfitNow=outfit||(id===0?fit():{});const {wear,bottom,hat,glasses}=outfitNow;
 const [baseSkin,baseHair,top,baseStyle]=designs[id],avatar=id===0?outfitNow.avatar:null,hair=hairColors[avatar?.hairColor]||baseHair,skin=avatar?tones[avatar.tone]:baseSkin,style=avatar?avatar.hair:baseStyle,shirt=id===0?(color(wear)||top):top;
 c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
 function shape(d,fill,stroke='#503e40',w=1.1){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);c.save();c.clip(p);const light=c.createLinearGradient(-19,0,18,0);light.addColorStop(0,'#ffdfaa50');light.addColorStop(.48,'#ffffff00');light.addColorStop(1,'#4a314e45');c.fillStyle=light;c.fillRect(-28,-130,58,134);c.restore()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
 function oval(x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=color;c.fill()}
 oval(2,1,id?14:21,2.5,'#293f4c30');c.rotate(sway*.007);
 // Keep shoes on the ground and lengthen NPC legs from the hip.
 if(id){c.scale(.77,1.35)}
 shape('M-12 -43 L13 -43 L12 -5 L4 -4 L0 -32 L-3 -5 L-11 -5 Z',id===0&&(bottom.includes('skirt')||['Navy jumper','Navy shorts','Gray capris'].includes(bottom))?skin:id===0?color(bottom):id===1?'#695e91':'#42536e');
 if(id===0&&bottom.includes('skirt')){shape('M-12 -44 L12 -44 L18 -21 Q0 -17 -18 -21Z',color(bottom));shape('M-6 -40 L-9 -23 M5 -40 L8 -23',null,'#ffffff75');if(bottom.includes('plaid'))shape('M-15 -30 L15 -30 M-16 -26 L16 -26',null,'#eed59e',2)}
 if(id===0&&bottom.includes('cargo'))shape('M5 -29 L12 -29 L11 -23 L5 -23Z','#677051');
 if(id===0&&['Navy shorts','Gray capris'].includes(bottom)){let hem=bottom==='Navy shorts'?-23:-13;shape('M-12 -43 L13 -43 L12 '+hem+' L3 '+hem+' L0 -33 L-3 '+hem+' L-11 '+hem+'Z',color(bottom))}
 for(let side of [-1,1]){c.save();c.scale(side,1);shape('M4 -7 Q9 -9 12 -7 L17 -3 Q18 1 14 1 L4 1 Q2 -2 4 -7Z',id===0?color(outfitNow.shoes)||'#fbf1d9':'#fbf1d9');if(id===0)shape('M6 -5 L10 -4 M5 -2 L15 -2',null,'#acaeb1',1);c.restore()}
 if(id){c.translate(0,-42);c.scale(1,1/1.35);c.translate(0,42)}
 if(!id&&(style===2||style===4))shape('M-17 -83 Q-25 -54 -14 -55 Q-9 -55 -4 -70 L13 -56 Q23 -61 15 -86Z',hair);
 shape('M-13 -70 Q-20 -68 -22 -46 Q-23 -39 -19 -39 Q-16 -38 -15 -45 L-9 -63 M12 -70 Q19 -69 21 -46 Q23 -40 19 -39 Q15 -39 14 -46 L9 -62',skin);
 shape('M-8 -73 Q-14 -73 -18 -66 L-15 -58 L-12 -60 L-14 -41 Q0 -37 15 -42 L12 -61 L16 -58 L20 -65 Q16 -72 8 -73Z',shirt);
 shape('M-5 -80 L-5 -73 Q0 -66 6 -73 L5 -80Z',skin);
 if(id===0&&wear.includes('hoodie')){shape('M-9 -72 Q-6 -65 0 -65 Q7 -66 10 -73',null,'#285f54');shape('M-3 -64 L-3 -58 M3 -64 L4 -59',null,'#fff1cc')}
 if(style===4||id===0&&(wear==='Denim jacket'||wear==='Ocean zip hoodie'))shape('M-5 -71 L-1 -66 L-1 -41 M-10 -59 L-5 -59 M5 -59 L10 -59',null,'#fff3d4');
 if(id===0&&wear.endsWith(' polo')){shape('M-8 -72 L0 -68 L-4 -63Z M8 -72 L0 -68 L4 -63Z',shirt);shape('M0 -68 L0 -60',null,'#c4c5c2',1)}
 if(id===0&&wear==='North Hall spirit tee'){c.font='bold 8px sans-serif';c.textAlign='center';c.fillStyle='#f3eac9';c.fillText('NH',0,-54)}
 if(id===0&&bottom==='Navy jumper')shape('M-10 -71 L-6 -71 Q0 -61 6 -71 L10 -71 L10 -48 L17 -22 Q0 -20 -17 -22 L-10 -48Z',color(bottom));
 if(id===0&&outfitNow.outer){shape('M-9 -71 Q0 -63 9 -71 L16 -69 L21 -47 L15 -45 L11 -58 L13 -42 Q0 -40 -13 -42 L-11 -58 L-15 -45 L-21 -47 L-16 -69Z',color(outfitNow.outer));if(outfitNow.outer.includes('zip'))shape('M0 -67 L0 -42',null,'#ccd2d0',1.4)}
 if(id===0&&outfitNow.acc==='Spirit bracelet')shape('M-22 -45 L-17 -44',null,'#ffd65a',3);
 c.save();c.translate(0,-74);c.scale(id ? .57 : .83,id ? .48 : .83);c.translate(0,74);
 oval(-16,-89,3.5,5,skin);oval(16,-89,3.5,5,skin);
 shape(avatar?.faceShape==='Round'?'M-18 -94 Q-19 -112 0 -112 Q19 -112 18 -94 Q20 -75 0 -74 Q-19 -75 -18 -94Z':avatar?.faceShape==='Angular'?'M-16 -94 Q-18 -113 0 -112 Q18 -112 17 -93 L13 -81 L2 -73 L-4 -74 L-15 -83Z':avatar?.gender==='Boy'?'M-17 -94 Q-18 -111 0 -112 Q19 -112 17 -93 L14 -81 Q11 -75 3 -74 L-4 -74 Q-15 -78 -17 -94Z':'M-17 -94 Q-18 -111 0 -112 Q19 -112 17 -93 Q17 -77 2 -74 Q-14 -74 -17 -94Z',skin);
 for(let side of [-1,1]){let a=side*7;oval(a,-91,4.1,5.2,'#fffaf1');oval(a+.5,-90.9,2.4,3.6,'#553c37');oval(a+.8,-92.1,.9,1,'white');shape('M'+(a-3.3)+' -98 q3 -2 6.6 0',null,hair,1.5)}
 if(avatar?.freckles==='Light'||avatar?.freckles==='Full'){for(let side of [-1,1])for(let k=0;k<(avatar.freckles==='Full'?7:3);k++)oval(side*(5+(k*3)%9),-86+Math.sin(k*2)*1.7,.65,.6,'#895a46')}
 shape('M-1 -87 q-1 2 1 2',null,'#a56853',.8);
 shape('M-5 -83 Q1 -81 6 -84 Q2 -74 -5 -83Z','#a64d50');shape('M-3 -82 Q1 -81 4 -83',null,'#fff8e9',1.2);
 const fringe=['M-18 -88 Q-24 -110 -7 -115 Q13 -122 20 -102 L17 -89 Q13 -94 11 -103 Q6 -95 -3 -96 L1 -101 Q-5 -95 -12 -95Z','M-18 -89 Q-25 -115 -2 -114 Q21 -118 19 -91 Q9 -94 6 -105 Q1 -97 -13 -96Z','M-18 -87 Q-26 -114 -3 -116 Q18 -119 20 -96 L18 -85 Q16 -96 3 -105 Q-5 -96 -14 -94Z','M-17 -90 Q-24 -115 -2 -114 Q23 -116 18 -89 Q13 -102 3 -104 Q-11 -103 -17 -90Z','M-18 -89 Q-22 -109 -7 -115 Q10 -122 21 -102 L17 -90 Q11 -99 8 -106 Q0 -96 -11 -94 L-6 -101Z'];
 fringe.push(
 'M-17 -94 Q-21 -112 -2 -114 Q16 -115 18 -96 L14 -100 Q0 -111 -13 -100Z',
 'M-17 -95 L-16 -107 Q-9 -119 11 -115 L17 -111 L18 -95 L13 -102 Q2 -107 -12 -102Z',
 'M-17 -94 Q-22 -111 -10 -114 Q3 -120 15 -113 Q20 -109 17 -94 L12 -103 Q0 -107 -12 -102Z',
 'M-17 -94 L-17 -105 L-15 -123 Q0 -127 15 -122 L17 -106 L17 -95 L12 -102 L-12 -102Z',
 'M-17 -94 L-21 -109 L-14 -107 L-15 -118 L-6 -113 L-2 -123 L3 -115 L13 -122 L12 -114 L21 -116 L18 -96 L12 -102 L3 -99 L-3 -104 L-12 -100Z');
 if(style===1||style===3){for(let j=0;j<7;j++){let t=j*.9;oval(15+Math.cos(t)*6,-110+Math.sin(t)*6,6,6,hair)}}
 shape(fringe[style],hair);if(style===7){for(let j=0;j<8;j++)oval(-15+j*4.2,-110-Math.sin(j*Math.PI/7)*4,4,4.5,hair)}shape('M-12 -105 Q-9 -112 0 -112',null,'#ffffff32',1.8);
 if(id===0){
 if(wear==='Sunset stripe hoodie')shape('M-12 -55 L12 -55 M-12 -50 L12 -50',null,'#ffce87',2);
 if(wear==='Midnight star hoodie')shape('M0 -61 L2 -56 L7 -55 L3 -52 L4 -47 L0 -50 L-4 -47 L-3 -52 L-7 -55 L-2 -56Z','#ffe3a4',null);
 if(outfitNow.earrings){for(const side of [-1,1]){const x=17*side;
 if(outfitNow.earrings==='Gold hoops'){c.strokeStyle='#c98928';c.lineWidth=1.6;c.beginPath();c.ellipse(x,-84,2.6,4,0,0,2*Math.PI);c.stroke()}
 else if(outfitNow.earrings==='Star drops'){shape('M'+x+' -87 v4',null,'#af8039');c.save();c.translate(x,-82);shape('M0 -3 L1 -1 L3 -1 L2 1 L2 3 L0 2 L-2 3 L-2 1 L-3 -1 L-1 -1Z','#ffda75','#896739',.5);c.restore()}
 else {oval(x,-86,2.1,2.1,outfitNow.earrings==='Pearl studs'?'#fff6da':'#b5c6d1');oval(x-.5,-87,.6,.6,'white')}
 }}
 if(hat){let d=hat.includes('beanie')?'M-18 -100 Q-18 -123 0 -122 Q18 -122 18 -100 Q0 -104 -18 -100Z':hat.includes('bucket')||hat.includes('sun hat')?'M-22 -99 L-16 -104 L-12 -118 L12 -118 L16 -104 L23 -99 Q0 -95 -22 -99Z':'M-18 -101 Q-17 -119 0 -118 Q13 -118 17 -104 L23 -102 Q21 -98 9 -101 Q-3 -105 -18 -101Z';shape(d,color(hat))}
 if(glasses){shape('M-17 -94 Q0 -91 17 -94',null,'#493d40',1.7);for(const x of [-8,8]){oval(x,-91,glasses.includes('round')?5:7,glasses.includes('sport')?3.5:5,color(glasses));shape('M'+(x-3)+' -92 l3 -1',null,'#ffffffa8',1)}}
 }
 c.restore()
 c.restore();
}
const bells=[505,560,615,670,755,798,841,885];
const passingSeconds=45,tardyPoints=5;
function tardies(day){return (s.attendance||[]).filter(a=>a.day===day&&a.late).length}
function checkArrival(now=Date.now()){
 if(s.phase!=='period'||s.bellDay!==s.day){delete s.passing;return}
 const period=s.period,day=s.day,room=blockAt(weekday(),period)[2];
 s.attendance ||= [];
 if(s.attendance.some(a=>a.day===day&&a.period===period))return;
 if(!s.passing||s.passing.day!==day||s.passing.period!==period)
 s.passing={day,period,end:now+passingSeconds*1000};
 if(s.loc!==room||walkingTo!==null)return;
 const late=now>s.passing.end;
 s.attendance.push({day,period,late});delete s.passing;
 if(late){sfx('tardy');
 s.note='Late to '+blockAt(weekday(),period)[1]+'. This period’s assignment has a five-point tardy deduction.'
 }
}
function updatePassing(){
 const pass=s.passing;
 for(const id of ['passClock','dialogClock']){
 const el=$(id);el.hidden=!pass;if(!pass)continue;
 const delta=pass.end-Date.now(),left=Math.max(0,Math.ceil(delta/1000)),late=delta<0;
 el.classList.toggle('late',late);
 const [,name,room]=blockAt(weekday(),pass.period);
 el.textContent=(late?'Late':'Passing · 0:'+String(left).padStart(2,'0'))+' · '+name+' at '+rooms[room]+' · '+(late?'−5 points on arrival':'Arrive by '+formatTime(bells[pass.period-1]))
 }
 if(pass){const [time,bell]=schoolTime();$('clock').textContent=formatTime(time);$('bell').textContent='Class starts '+formatTime(bell)}
}
function schoolTime(){
 if(s.passing){const bell=bells[s.passing.period-1];return [bell-Math.min(5,Math.ceil(Math.max(0,s.passing.end-Date.now())/6000)),bell]}
 const p=s.phase,period=Math.min(7,Math.max(1,s.period||1));
 if(p==='afterList')return [885,null];if(p==='afterMeeting'||p==='forum')return [900,null];if(p==='night')return [1080+4*(s.nightStep||0),null];if(p==='ended'&&s.finalTally)return [1110,null];if(['home','report','ended'].includes(p))return [s.afterDone===s.day?930:885,null];
 if(['dress','accessory','pack','homeroom'].includes(p))return [{dress:480,accessory:483,pack:487,homeroom:490}[p],p==='homeroom'?505:490];
 if(['hall','lunch','free','study','clubs','table','campaign','correction'].includes(p))return [{hall:718,lunch:720,free:730,study:730,clubs:730,table:730,campaign:730,correction:735}[p],755];
 const current=s.bellDay===s.day?period:p==='afternoon'?7:1;
 return [bells[current-1]+(p==='quiz'?8:p==='class'?3:0),bells[current]]
}
function formatTime(min){let h=Math.floor(min/60);return (h%12||12)+':'+String(min%60).padStart(2,'0')+(h<12?' AM':' PM')}
let look=0,lastScene='',walkingTo=null;
function pan(delta){look=Math.max(-1,Math.min(1,look+delta));scene()}
const hallNames=[...people,'Morgan','Casey'];
const chatter=[
 ['I’m trying to make our lunch table less awkward for new kids.','Ask who’s new','Jules just transferred. I saved a seat next to mine.','Offer to help','Come over at lunch. We can introduce everyone together.'],
 ['My study group needs a way to remember fractions.','Share a trick','Pizza slices! I’m drawing that in my notes.','Ask about the group','We meet by the library computers at lunch.'],
 ['We’ve got one spot open for pickup basketball.','Ask about the team','We switch captains so everybody gets a turn.','Wish them luck','Thanks! Listen for me cheering when you get the ball.'],
 ['Should I wear my denim jacket for the showcase?','Compliment the jacket','Thanks! I stitched the patch on the sleeve myself.','Ask about the theme','School spirit. I’m trying to use things I already own.'],
 ['I’m looking for ideas for the next school event.','Suggest a talent show','I can already picture the sign-up sheet!','Ask how to help','Help me ask the quieter tables what they want.'],
 ['I’m asking people what they want from a class president.','Ask about open gym','Some kids only get to play here. I want them to get a turn.','Compare campaign ideas','Let’s hear each other out at the next debate.'],
 ['Everybody keeps talking about that note from class.','Ask what happened','I passed it around. I probably should’ve waited until lunch.','Change the subject','Fair. Did you see what the cafeteria is serving?']
];
let hallHits=[];
function hallwayPeers(){
 if(walkingTo!==null)return [];
 if(s.phase==='hall')return [7,1,4,2,6,3];
 if(s.phase==='period'&&s.loc!==3&&s.loc!==blockAt(weekday(),s.period)[2]){
 let first=(s.day+s.period-1)%7;return Array.from({length:6},(_,j)=>(first+j*2)%7+1)}
 return []
}
function hallChat(id){
 if(!hallwayPeers().includes(id))return;
 const name=hallNames[id-1],lines=chatter[id-1];
 function dialogue(body){
  popup(name,'<canvas class="speaker" width="200" height="128" aria-label="Portrait"></canvas>'+body);
  const el=document.querySelector('.speaker');sharpCanvas(el,200,128);
  student(el.getContext('2d'),id,100,439,3.96)
 }
 dialogue('<p>“'+(id<=5?friendLine(id-1,lines[0]):lines[0])+'”</p>');
 if(id<=5){guideButton('What matters to you?',()=>dialogue('<p>“'+interests[id-1]+'”</p>'));if(s.missedSeat?.id===id)guideButton('Catch up about lunch',()=>{delete s.missedSeat;remember(id-1,'You came back to check on me.');save();dialogue('<p>“Thanks for coming back. Let’s try again another day.”</p>')})}
 if(id<=5&&s.phase==='period'&&s.period<=4&&s.invite?.day!==s.day)guideButton('Make lunch plans',()=>{
 s.invite={day:s.day,id};save();dialogue('<p>“I’ll save you a seat. Come find me after you grab a tray!”</p>')
 });
 for(const index of [1,3])btn(lines[index],()=>{
 let key=s.day+'-'+id;
 if(!s.hallChats)s.hallChats={};
 if(!s.hallChats[key]){s.hallChats[key]=true;if(id<=5){award(id-1);remember(id-1,'You stopped to talk in the hall.')}save();render()}
 dialogue('<p>“'+lines[index+1]+'”</p>');
 },false,$('inside'))
}
function hallButtons(){
 const peers=hallwayPeers();if(!peers.length)return;
 const group=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('div');
 group.className='classmates';list.className='peerList';summary.textContent='Talk to a classmate';
 group.append(summary,list);$('choices').append(group);
 for(const id of peers)btn(hallNames[id-1],()=>hallChat(id),false,list)
}
$('cast').onclick=e=>{
 const r=$('cast').getBoundingClientRect(),x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*260/r.height;
 const hit=hallHits.find(h=>Math.abs(x-h.x)<=h.w&&y>=h.top&&y<=h.base);if(hit)hallChat(hit.id)
};
const roomArt=new Image();
roomArt.onload=()=>{
 const cover=$('titleHall'),tileWidth=roomArt.naturalWidth/4,tileHeight=roomArt.naturalHeight/5;
 cover.width=Math.floor(tileWidth)-8;cover.height=Math.floor(tileHeight)-8;
 cover.getContext('2d').drawImage(roomArt,3*tileWidth+4,4*tileHeight+4,cover.width,cover.height,0,0,cover.width,cover.height);
 scene()
};
function sharpCanvas(el,w,h){
 const pixels=Math.max(w,Math.round(el.clientWidth*Math.min(window.devicePixelRatio||1,3)));
 const height=Math.round(pixels*h/w);
 if(el.width!==pixels||el.height!==height){el.width=pixels;el.height=height}
 el.getContext('2d').setTransform(pixels/w,0,0,height/h,0,0)
}
function scene(stride=0){
 const el=$('cast'),c=el.getContext('2d'),moving=walkingTo!==null,room=s.loc;
 sharpCanvas(el,600,260);
 const motion=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(performance.now()/1050);
 const peers=hallwayPeers();hallHits=[];
 const key=[room,s.phase,moving].join(':');if(key!==lastScene){look=0;lastScene=key}
 const period=Math.min(7,Math.max(1,s.period||1)),block=blockAt(weekday(),period);
 const homeroom=s.phase==='homeroom',practice=['practice','afternoon'].includes(s.phase);
 const subject=homeroom?'Homeroom':practice?'PE':s.bellDay===s.day?block[1]:s.day%2?'ELA':'Math';
 const classroom=!moving&&(homeroom&&room===0||practice&&room===4||['period','class','quiz','work','studio','artResult','lab','labResult'].includes(s.phase)&&room===(s.bellDay===s.day?block[2]:s.day%2?6:1));
 const gym=room===4,food=room===2,lib=room===3;
 const teachers={'Homeroom':'Ms. Bell','PE':'Coach Brooks','Core Lab / Health':'Coach Brooks','Exploratory':'Mx. Chen','History':'Mr. Reed','ELA':'Ms. Lane','Math':'Ms. Patel','Science':'Dr. Ellis'};
 const roomName=moving||peers.length?'Main hallway':classroom?subject:rooms[room];
 const [now,bell]=schoolTime();$('clock').textContent=formatTime(now);$('bell').textContent=bell?'Next bell '+formatTime(bell):'Dismissed';$('roomname').textContent=moving?'Walking to '+rooms[walkingTo]:roomName;
 const subjectTeacher=teachers[subject]||'Ms. Bell';
 el.setAttribute('aria-label',classroom?subject+' from your seat, with '+subjectTeacher+' and classmates':roomName+' from your point of view');
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function poly(pts,col){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
 function tag(str,x,y,size=12){c.font='bold '+size+'px system-ui';c.textAlign='center';let w=c.measureText(str).width+14;fill(x-w/2,y-size,w,size+5,'#233d42');c.fillStyle='#fff4db';c.fillText(str,x,y)}
 c.save();fill(0,0,600,260,'#eeeadb');c.beginPath();c.rect(0,0,600,260);c.clip();
 c.translate(-look*42,moving?Math.sin(stride*.045)*.65:0);
 const vx=300;const depth=moving?Math.sin(stride*.025)*1.2:0;
 poly([[-65,-7],[665,-7],[436,51],[165,51]],'#d6dcd3');
 poly([[-65,-7],[165,51],[165,153],[-65,266]],'#ecdcb9');
 poly([[665,-7],[436,51],[436,153],[665,266]],'#d2c09e');
 fill(165,51,271,103,'#eee5cc');poly([[-65,266],[665,266],[436,153],[165,153]],gym?'#d8ac76':'#b6b8a8');
 for(let k=-3;k<=3;k++){c.strokeStyle='#9c9f91';c.lineWidth=1;c.beginPath();c.moveTo(vx+k*42,153);c.lineTo(vx+k*150,269);c.stroke()}
 for(let j=0;j<3;j++){let y=160+j*j*9+depth;fill(-60,y,720,1,'#a5a798')}
 for(let i=0;i<3;i++)poly([[180+i*95,13],[240+i*74,13],[251+i*62,28],[212+i*70,28]],'#fbfff4');
 const corridor=moving||peers.length>0;
 const pictured=roomArt.complete&&roomArt.naturalWidth>0;
 if(pictured){
  const tile=corridor?19:room, tw=roomArt.width/4, th=roomArt.height/5;
  const dx=-46,dw=692,sw=tw-10,sh=sw*260/dw;
  c.drawImage(roomArt,(tile%4)*tw+5,Math.floor(tile/4)*th+(th-sh)*.48,sw,sh,dx,0,dw,260);
 }
 function shelf(x,y){for(let row=0;row<3;row++){fill(x,y+row*20,112,20,'#725544');for(let k=0;k<14;k++){const ht=10+(k*3+row)%8;fill(x+3+k*7.6,y+row*20+18-ht,6,ht,['#9b5653','#99a475','#c9a45d','#688e99'][k%4])}}}
 function sketch(d,shade){c.fillStyle=shade;c.fill(new Path2D(d))}
 function fixtures(){
 if(pictured)return;
 if(corridor){
 for(let i=0;i<7;i++){const x=32+i*26;fill(x,47+i*3,22,98-i*8,i%2?'#37788d':'#427e97');fill(x+3,57+i*3,12,2,'#acd0d0')}
 for(let i=0;i<3;i++){const x=408+i*64;fill(x,42-i*7,49,101+i*13,'#94694e');fill(x+6,51-i*7,32,42,'#a5c9c8');fill(x+36,105,5,3,'#edd7a1')}
 sketch('M189 151V86 Q189 36 232 36 Q275 36 275 86V151Z','#657b74');fill(198,86,68,65,'#9db8a4');tag('NORTH HALL',330,76,10);return}
 if(pictured)return;
 if(room===18){tag('WORLD HISTORY',82,73,12);fill(30,98,101,2,'#805d42');for(let j=0;j<5;j++){fill(37+j*21,93,2,12,'#805d42')}}
 if(room===3||room===6){shelf(18,65);shelf(457,65);if(room===3){for(const x of [66,485]){fill(x,130,44,29,'#364c50');fill(x+3,133,38,22,'#acd6d7');fill(x+19,159,6,7,'#435458')}}}
 if(room===5||room===9||room===0){for(let i=0;i<3;i++){fill(37+i*40,65,34,45,'#855e44');fill(40+i*40,68,28,39,['#e5bf83','#a3c1b1','#aec4cf'][i])}tag(room===5?'STUDENT COUNCIL':room===9?'STUDENT SUPPORT':'MORNING NEWS',300,76,12)}
 if(room===8){for(let i=0;i<12;i++){fill(30+i*46,51,43,98,'#647c82');fill(34+i*46,61,23,2,'#b0c6bf')}fill(85,156,365,6,'#9a704a')}
 if(room===1){sketch('M41 125L95 57L146 125Z','#d29d58');sketch('M61 117L95 77L125 117Z','#f2dfbb');tag('x + y',495,95)}
 if(room===7||room===11){if(room===11){for(const x of [70,102,490]){sketch('M'+x+' 85v15l-13 23q-2 5 4 5h22q5 0 2 -5l-12 -23V85Z','#77b9b4')}}else{for(const x of [76,485]){sketch('M'+x+' 61l-28 91h4l24 -73 24 73h4Z','#936344');fill(x-20,72,40,45,'#ffebc3');sketch('M'+(x-16)+' 108l14 -22 18 22Z','#7a9c86')}}}
 }
 fixtures();
 if(classroom){
 if(!pictured){fill(204,60,194,57,'#a17e55');fill(208,64,186,49,gym?'#49716e':'#42665c');c.fillStyle='#fff1c8';c.textAlign='center';c.font='bold 14px Georgia';c.fillText(subject,301,86);}
 }
 // Floor positions are in the artwork's 600 x 260 viewport. A third value
 // marks the visible edge of a painted desk or counter in front of a person.
 const positions=[
 [[420,229],[102,241,199],[507,255,222]], // Homeroom
 [[314,229],[102,242,205],[478,252,216]], // Math
 [[304,227],[160,236,198],[436,246,204],[76,254,226]], // Cafeteria
 [[327,236],[480,233,189]], // Library aisle and checkout counter
 [[300,205],[153,222],[432,236],[245,250]], // Gym court
 [[300,225,195],[422,242,211]], // Council table
 [[321,230],[113,243,205],[490,252,221]], // English
 [[300,227],[412,245]], // Art studio aisle
 [[281,226],[365,246]], // Locker room walkway
 [[154,235],[377,246,224]], // Guidance lounge
 [[315,228],[428,245]], // Music stands
 [[302,233],[120,248,204],[476,252,213]], // Lab benches
 [[282,231],[121,249,211],[500,252,215]], // Workshop benches
 [[332,232],[118,248,206],[495,251,211]], // Writing tables
 [[301,229],[178,245],[422,249]], // Media studio
 [[352,229],[414,247]], // Exercise floor
 [[280,221],[412,229]], // Stage
 [[301,232],[127,247,203]], // Kitchen island
 [[299,259],[112,252,236],[495,257,237]] // History desks
 ];
 const hall=[[315,182],[348,194],[285,207],[378,219],[239,234],[417,248]];
 const spots=corridor?hall:positions[room];
 const tid={'Ms. Patel':4,'Ms. Lane':2,'Coach Brooks':3,'Mr. Reed':6,'Dr. Ellis':5,'Mx. Chen':1,'Ms. Bell':7}[subjectTeacher]||7;
 const classmates=people.map((_,i)=>1+(i+s.day)%people.length).filter(id=>id!==tid);
 const ids=classroom&&!corridor?[tid,...classmates]:corridor?(peers.length?peers:[1,4,7,2,5,3]):s.phase==='night'||s.phase==='ended'&&s.finalTally?[5,6]:s.phase==='forum'?[6,1+(s.forumState?.qs?.[s.forumState.k]??4)]:s.phase==='afterMeeting'?[1+roster[s.afterClub][3]]:s.phase==='table'?[1+s.table]:food?[1,4,2,5]:[2,3];
 const actors=spots.slice(0,ids.length).map(([x,y,edge],i)=>({x,y,edge,id:ids[i],i})).sort((a,b)=>a.y-b.y);
 for(const {x,y,edge,id,i} of actors){
  const foot=x+(moving?Math.sin(stride*.017+i)*1.3:0);
  const z=(y-(corridor?151:146))*.012*(classroom&&i===0?1.07:1);
  c.save();
  if(edge){c.beginPath();c.rect(-60,0,720,edge);c.clip()}
  const baseline=y+(edge&&classroom&&i>0?37*z:0);
  student(c,id,foot,baseline,z,undefined,motion*(i%2?1:-1));c.restore();
  const top=baseline-114*z;
  if(peers.length)hallHits.unshift({id,x:foot-look*42,w:Math.max(12,19*z),top:top-3,base:y+4});
  if(!moving&&(!classroom||i===0))tag(classroom?subjectTeacher:hallNames[id-1],foot,top-4,Math.max(8,10*z))
 }

 c.restore()
}
const planImage=new Image();
planImage.onload=()=>draw();
planImage.src='%%ASSET:plan.webp%%';
function draw(){
 ctx.save();ctx.setTransform(.6,0,0,.6,-90,-75);
 rect(150,125,900,820,'#faf9f4');
 if(planImage.complete&&planImage.naturalWidth)ctx.drawImage(planImage,0,0,1536,1024);
 wings.forEach(([x,y,w,h],i)=>{
 const captions=({'Homeroom / lockers':['Homeroom'],'Council / guidance':['Guidance'],'Student support':['Support'],'Creative Writing':['Creative','Writing'],'Media Studies':['Media','Studies']})[rooms[i]]||[rooms[i]];
 ctx.fillStyle=i===s.loc?'#194f46':'#fffdf1';ctx.strokeStyle='#49605b';ctx.lineWidth=1.5;
 const labelHeight=18*captions.length+7;ctx.fillRect(x-w/2+1,y-labelHeight/2,w-2,labelHeight);ctx.strokeRect(x-w/2+1,y-labelHeight/2,w-2,labelHeight);
 ctx.fillStyle=i===s.loc?'white':'#193e3b';ctx.textAlign='center';ctx.font='bold 14px system-ui';captions.forEach((t,j)=>ctx.fillText(t,x,y+(j-(captions.length-1)/2)*18+5,w-5))
 });
 for(const [name,x,y] of [['West commons',324,321],['East commons',856,321],['Entry hall',425,292],['Entrance',425,171]]){ctx.fillStyle='#473c31';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(name,x,y)}
 student(ctx,0,s.x,s.y-12,.29);ctx.restore()
}
const walkNodes=nodes.concat(centers.map((x,i)=>[x,insideY(i)]));
const walkEdges=joins.concat(doors.map((door,i)=>[door,nodes.length+i]));
let currentEdge=null,walkDistance=0;
function walk(i){
 $('floorplan').open=false;
 if(i===walkingTo||(walkingTo===null&&s.loc===i))return;
 cancelAnimationFrame(travel);
 const id=++token,target=nodes.length+i;
 const starts=currentEdge||[nodes.length+s.loc];
 const costs=walkNodes.map(()=>Infinity),parents=walkNodes.map(()=>-1),visited=new Set();
 for(const n of starts)costs[n]=Math.hypot(walkNodes[n][0]-s.x,walkNodes[n][1]-s.y);
 while(!visited.has(target)){
 let n=-1;for(let j=0;j<costs.length;j++)if(!visited.has(j)&&(n<0||costs[j]<costs[n]))n=j;
 if(n<0||!Number.isFinite(costs[n]))return;
 visited.add(n);
 for(const [a,b] of walkEdges){const k=a===n?b:b===n?a:-1;if(k<0)continue;
 const d=costs[n]+Math.hypot(walkNodes[n][0]-walkNodes[k][0],walkNodes[n][1]-walkNodes[k][1]);
 if(d<costs[k]){costs[k]=d;parents[k]=n}}
 }
 const path=[];for(let n=target;n>=0;n=parents[n])path.unshift(n);
 walkingTo=i;let previous=performance.now();
 function step(now){
 if(id!==token)return;
 let budget=reduceMotion()?Infinity:210*Math.max(0,Math.min(80,now-previous))/1000;previous=now;
 while(path.length){
 const n=path[0],[x,y]=walkNodes[n],dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);
 if(d>budget){s.x+=dx*budget/d;s.y+=dy*budget/d;walkDistance+=budget;break}
 s.x=x;s.y=y;budget-=d;walkDistance+=d;path.shift();
 if(path.length)currentEdge=[n,path[0]]
 }
 if(!path.length){currentEdge=null;walkingTo=null;s.loc=i;render();return}
 if($('floorplan').open)draw();scene(walkDistance);travel=requestAnimationFrame(step)
 }
 travel=requestAnimationFrame(step)
}
canvas.onclick=e=>{let r=canvas.getBoundingClientRect(),px=150+(e.clientX-r.left)*900/r.width,py=125+(e.clientY-r.top)*820/r.height;
 let i=wings.findIndex(([x,y,w,h,a])=>{let t=a*Math.PI/180,dx=px-x,dy=py-y;return Math.abs(dx*Math.cos(t)+dy*Math.sin(t))<=w/2&&Math.abs(-dx*Math.sin(t)+dy*Math.cos(t))<=h/2});if(i>=0)walk(i)};
function at(i,fn){if(s.loc===i){fn();return}panel(s.loc===3?'Currently in the library':'Main hallway','Next stop: '+rooms[i],'Walk to '+rooms[i]+' for your next activity.');const go=$('walkTo');go.hidden=false;go.textContent='Walk to '+rooms[i];go.onclick=()=>open3D(i);if(use3D())btn('Skip walking · go straight there',()=>walk(i));hallButtons();
 if(!titleOpen&&!modal.open)requestAnimationFrame(()=>{if(!go.hidden&&!modal.open)$('routeBar').scrollIntoView({block:'start'})})}
