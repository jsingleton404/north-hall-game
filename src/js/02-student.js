function save(){try{localStorage.setItem('northHall1',JSON.stringify(s))}catch{$('save').textContent='Saving is unavailable in this browser. Keep this tab open to continue.'}}
function award(i,n=1){s.trust[i]+=n;s.points[i]+=n;s.pop+=n}
function remember(i,msg){if(i>=0&&i<people.length&&s.friendDays[i]==null)s.friendDays[i]=s.day;s.mem.push({i,msg,day:s.day});s.mem=s.mem.slice(-100)}
const blocks=[
 ['A','Visual Art',7,'Sketch a design in your studio notebook.'],
 ['B','Engineering',12,'Build and test a paper bridge with your team.'],
 ['C','ELA',6,'Read the passage and discuss the author’s point of view.'],
 ['D','History',18,'Compare two accounts of the same historical event.'],
 ['E','Math',1,'Work through a practice problem with your table.'],
 ['F','Science',11,'Record an observation and compare it with your prediction.'],
 ['G','Core Lab / Health',4,'Practice teamwork in the gym.']
];
const electives=[
 ['Visual Art',7,'Sketch a campaign poster using two contrasting colors.'],
 ['Engineering',12,'Build a paper bridge and test how much weight it holds.'],
 ['Creative Writing',13,'Write an opening line that makes your reader curious.'],
 ['Media Studies',14,'Compare two headlines and identify the more informative one.'],
 ['Music',10,'Rehearse your part with the ensemble.']
];
function blockAt(d,p){
 const b=blocks[(d+p-1)%7],choice=s.electives?.[b[0]];
 return choice==null?b:[b[0],...electives[choice]]
}
function guideButton(label,action,off=false){btn(label,action,off,$('inside'))}
const tones=['#f4d6bf','#ebbc97','#d5a17c','#c58b63','#a96d4e','#835039','#613a2c','#452b25'];
const hairColors={'Dark brown':'#48302c','Black':'#27252a','Chestnut':'#80503b','Copper':'#ae5b37','Blond':'#cfaa65','Auburn':'#843f39','Blue':'#445c99','Purple':'#78578c'};
function creator(welcome=false,draft={...(s.avatar||{gender:'Boy',tone:3,hair:0})}){
 popup('Design your student','<div class="designer"><section><nav aria-label="Customization"><button id="lookTab">Look</button><button id="colorTab">Color</button></nav><label>Player name<input id="studentName" maxlength="32" placeholder="Name or nickname" autocomplete="off"></label><div id="designerRows"></div></section><figure><canvas id="idMirror" width="260" height="340" aria-label="Student appearance preview"></canvas><figcaption id="studentCaption"></figcaption></figure></div>');
 const saveButton=document.createElement('button');
 saveButton.id='saveStudent';saveButton.textContent='Save student ID';
 $('modalActions').prepend(saveButton);
 const field=$('studentName'),canvas=$('idMirror'),ctx=canvas.getContext('2d');
 const cuts=['Side sweep','Curly bun','Bob','High puff','Long layers','Buzz cut','Crew cut','Curly fade','High-top fade','Textured spikes'];
 field.value=draft.name||'';
 function caption(){$('studentCaption').textContent=field.value.trim()||'Your student'}
 function paint(){sharpCanvas(canvas,260,340);ctx.clearRect(0,0,260,340);student(ctx,0,130,320,2.46,{...fit(),avatar:draft});caption()}
 field.oninput=()=>{draft.name=field.value;caption()};
 function tab(color){
  $('lookTab').setAttribute('aria-pressed',String(!color));$('colorTab').setAttribute('aria-pressed',String(color));
  const rows=$('designerRows');rows.replaceChildren();
  function row(title,key,values,labels=values,swatches){
   const line=document.createElement('div');line.className='attribute';const label=document.createElement('span');label.textContent=title;line.append(label);
   const picker=document.createElement('div');picker.className='picker';line.append(picker);rows.append(line);
   const value=document.createElement('output');
   let index=Math.max(0,values.indexOf(draft[key]));
   function display(){value.textContent=labels[index];if(swatches){const dot=document.createElement('i');dot.style.backgroundColor=swatches[index];value.prepend(dot)}}
   for(const direction of [-1,1]){
    const arrow=document.createElement('button');arrow.textContent=direction<0?'‹':'›';arrow.setAttribute('aria-label',(direction<0?'Previous ':'Next ')+title.toLowerCase());
    arrow.onclick=()=>{index=(index+direction+values.length)%values.length;draft[key]=values[index];display();paint()};picker.append(arrow);if(direction<0)picker.append(value)
   }
   display()
  }
  if(color){row('Skin tone','tone',tones.map((_,i)=>i),tones.map((_,i)=>'Tone '+(i+1)),tones);row('Hair color','hairColor',Object.keys(hairColors),Object.keys(hairColors),Object.values(hairColors))}
  else{row('Appearance','gender',['Boy','Girl']);row('Hairstyle','hair',cuts.map((_,i)=>i),cuts);row('Face shape','faceShape',['Classic','Round','Angular']);row('Freckles','freckles',['None','Light','Full'])}
 }
 $('lookTab').onclick=()=>tab(false);$('colorTab').onclick=()=>tab(true);
 $('saveStudent').onclick=()=>{s.avatar={...draft,name:field.value.trim()};s.metCounselor=true;save();render();if(welcome)orientation();else guidance()};
 tab(false);paint()
}
function guidance(){
 popup('Ms. Rivera · Guidance counselor','<p>Welcome to North Hall! My office is in Admin. What would you like to work on?</p>');
 guideButton('Edit my student ID',()=>creator());guideButton('Difficulty · '+level().label,difficultyMenu);guideButton('Back up or restore my save',backupSave);guideButton('Show me how to play',orientation);guideButton('Request a class change',changeClass);guideButton('Review my grades',gradeHelp)
}
function orientation(){
 popup('Welcome to North Hall','<p>“I’m Ms. Rivera, your guidance counselor. Let’s get you through your first day.”</p><ol><li>Start at <b>Homeroom / lockers</b> off the west commons. Pick an outfit, pack your bag and check in.</li><li>Open <b>Class schedule</b> for your next room. Tap Walk to reach it. You have 45 seconds between classes, and the clock pauses while you talk to someone. A tardy takes five points off today’s assignment.</li><li>Tap students in the hall to talk. At lunch, meet a club, work on a campaign promise, or use the library computer to correct an assignment.</li><li>Build support over four weeks. Each lunch table has five votes, and you need 13 of 25 to become class president. Morgan campaigns every Friday, pushing hardest at your weakest table, so spread your time around.</li><li>After school, clubs win support at one lunch table each. Earn a club role (★) to unlock bigger events. On Thursday of week 4, answer questions at the election forum.</li><li>Morgan stops by homeroom every Tuesday. How you treat your rival comes up again on election night.</li></ol><p>Come see me to switch an exploratory class or talk through a tough grade.</p>');
 guideButton('Find homeroom on the map',()=>{modal.close();$('floorplan').open=true;$('floorplan').scrollIntoView({block:'start'})})
}
function changeClass(){
 popup('Request a class change','<p>Choose a new exploratory class for Block A or B. Your choice appears in your timetable and changes the room or activity when that block meets.</p>');
 const available=['dress','accessory','pack','homeroom','home','report'].includes(s.phase);
 if(!available){$('inside').insertAdjacentHTML('beforeend','<p>Class changes open before first period and after dismissal.</p>');return}
 for(const letter of ['A','B']){
 const other=letter==='A'?'B':'A',current=s.electives?.[letter]??(letter==='A'?0:1),taken=s.electives?.[other]??(other==='A'?0:1);
 electives.forEach(([name],i)=>guideButton('Block '+letter+' · '+name+(i===current?' (current)':''),()=>{
 s.electives={...s.electives,[letter]:i};render();popup('Schedule updated','<p>“You’re in '+name+' for Block '+letter+'. You’ll meet in '+rooms[electives[i][1]]+'.”</p>');guideButton('View my schedule',()=>schedule())
 },i===current||i===taken))
 }
}
function gradeRisk(){return s.grades.filter(g=>g.score<70)}
function gradeHelp(){
 let low=gradeRisk(),g=low[low.length-1]||s.grades.at(-1);
 let body=!g?'Your first assignment is still ahead. Pack Reader & notes for a hint.':(low.length?'Let’s start with ':'Your latest assignment was ')+g.name+' ('+g.score+'%).';
 popup('Grade check-in','<p>“'+body+'”</p><p>At lunch, choose the library computer and pick an assignment to practice. A correct answer can recover up to 30 points. Tardy deductions stay on the assignment.</p>');
 if(g&&s.phase==='free'&&g.score<gradeCap(g))guideButton('Spend this lunch in the library',()=>{modal.close();next('study')});
 guideButton('Open my notebook',journal)
}
function schedule(view=weekday()){
 const current=s.bellDay===s.day?s.period:0;
 popup('Class schedule','<p>Grade 6 · Monday–Friday</p><div id="scheduleDays"></div><h3>'+days[view]+'</h3><p>8:00–8:10 Arrival<br>8:10–8:20 Homeroom · first bell at 8:25</p><ol>'+Array.from({length:7},(_,j)=>{
 let [letter,name,room]=blockAt(view,j+1);return '<li><b>'+letter+' · '+name+'</b> · '+formatTime(bells[j])+' — '+rooms[room]+(j===3?' · 85 minutes, including lunch':'')+(view===weekday()&&current===j+1?' · Current period':'')+'</li>'
 }).join('')+'</ol><p>2:45 PM · Dismissal</p>');
 days.forEach((d,i)=>btn(d.slice(0,3),()=>schedule(i),i===view,$('scheduleDays')))
}
function endPeriod(msg){sfx('bell');
 if(s.period===4){s.phase='hall'}
 else if(s.period===7){s.phase='home';s.period=8}
 else{s.period++;s.phase='period'}
 s.note=msg;render()
}
function mosaic(name){
 const colors=['#315f89','#dbad55','#b96358'],names=['Blue','Gold','Coral'];
 const pattern=Array.from({length:4},()=>Math.floor(Math.random()*3));
 let index=0,clean=true;
 popup('Studio challenge','<p>Copy the four tiles on Riley’s campaign poster, from left to right.</p><div id="tiles"></div><p id="progress" role="status">Pick the first color.</p>');
 function paint(){const box=$('tiles');box.replaceChildren();pattern.forEach((n,j)=>{const tile=document.createElement('span');tile.textContent=(j<index?'✓ ':'')+names[n];tile.style.cssText='display:inline-block;padding:8px;margin:2px;border-bottom:6px solid '+colors[n];box.append(tile)})}
 paint();
 names.forEach((label,n)=>guideButton(label,()=>{
 if(n!==pattern[index]){clean=false;$('progress').textContent='Try '+names[pattern[index]]+' for tile '+(index+1)+'.';return}
 index++;paint();if(index===4){if(clean)award(3);modal.close();startWork(clean?'Riley pins your poster by the lockers. +1 Art & Design point.':'Your corrected poster goes up by the lockers.')}else $('progress').textContent='Tile '+(index+1)+' is next.'
 }))
}
function dayTracking(){
 if(!s.friendDays){s.friendDays={};for(const m of s.mem){if(s.friendDays[m.i]==null)s.friendDays[m.i]=m.day}}
 if(s.dayStart?.day!==s.day)s.dayStart={day:s.day,points:[...s.points],partial:s.phase!=='dress'};
}
function dailySummary(){
 const grades=s.grades.filter(g=>g.day===s.day).map(g=>({name:g.name,score:g.score,detail:breakdown(g)}));
 return {day:s.day,after:s.afterDone===s.day?s.afterActivity:'',grades,friends:people.filter((_,i)=>s.friendDays[i]===s.day),clubs:clubs.map((name,i)=>({name,points:s.points[i],gain:s.points[i]-s.dayStart.points[i]})),partial:s.dayStart.partial}
}
function reportContents(r){
 const section=(title,rows)=>'<h3>'+title+'</h3><ul>'+rows.map(row=>'<li>'+row+'</li>').join('')+'</ul>';
 const grades=r.grades.map(g=>g.name+' · '+g.score+'%'+(g.detail?' ('+g.detail+')':''));
 const avg=r.grades.length?Math.round(r.grades.reduce((t,g)=>t+g.score,0)/r.grades.length):null;
 return (r.after?section('After school',[r.after]):'')+section('Class grades'+(avg===null?'':' · '+avg+'% average'),grades.length?grades:['No graded assignments today.'])+
 section('New friends',r.friends.length?r.friends:['No new friendships today.'])+
 section('Lunch tables · weekly points',r.clubs.map(c=>c.name+' · '+c.points+' ('+(c.gain>=0?'+':'')+c.gain+(r.partial?' since update)':' today)')))
}
