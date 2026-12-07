const books=[
 ['The Missing Bell','Mara heard a bell ring after the music room had closed. She followed the sound to an open window.','Outside, a bicycle leaned against the sill. Each time the wind swung the handlebars, the little brass bell brushed the brick. Mara closed her detective notebook.'],
 ['A Garden Above the Gym','The rooftop garden had one rule: carry up only as much water as you could use. On Monday every leaf drooped.','Quinn covered the soil with dry leaves. On Friday the dirt beneath was still damp. The next watering team had time to plant a second row.'],
 ['The Last Seat','Sam taped a paper star to the empty chair. Everyone thought it meant the seat was taken.','At lunch a new student paused. Sam turned the star around. On the other side were three words: Saved for you.']
];
function bookShelf(){popup('School library','<p>Pick a book to read during your free period.</p>');books.forEach(([title,first,last],i)=>guideButton(title,()=>{popup(title,'<p>'+first+'</p>');guideButton('Turn the page',()=>{popup(title,'<p>'+last+'</p>');guideButton('Finish reading',()=>{s.booksRead||=[];if(!s.booksRead.includes(i)){s.booksRead.push(i);award(1)}modal.close();next('afternoon','You finished '+title+'.')})})}))}
function morningBulletin(){
 const [letter,subject,room]=blockAt(weekday(),1);
 const bulletins=[
 'Sam is saving seats for new students at lunch. Find the Community Service in the cafeteria.',
 'The Chess & Math Team meets at lunch. The media center computers are open for assignment corrections.',
 'Fitness & Dance scouts are watching for assists as well as baskets today.',
 'Art & Design is counting points for Best Dressed. Check your standing in the notebook.',
 'Club honors and your family allowance are announced after today’s dismissal report.'
 ];
 const election=pres()?(s.day===19?'Today is the end-of-term approval survey. Results come after the Friday report.':s.day===18?'Tonight: the president’s town hall on the Stage after school.':s.day>=15?'The president’s town hall is Thursday after school on the Stage. '+(19-s.day)+' school days until the approval survey.':(19-s.day)+' school days until the approval survey.'):s.day===19?'Today is election day. Ballots will be counted after the Friday report.'+(s.forumMissed?' Morgan answered every question alone at yesterday’s forum.':''):s.day===18?'Tonight: the election forum on the Stage after school. Candidates take questions from every table. '+(19-s.day)+' school day until the election.':s.day>=15?'The election forum is Thursday after school on the Stage. '+(19-s.day)+' school days until the election.':weekday()===4?'The weekly campaign poll comes out after school.':(19-s.day)+' school days until the election.';
 return 'First bell, 8:25 AM: Block '+letter+', '+subject+' in '+rooms[room]+'. Lunch special: '+mealLabel(lunchWeek[weekday()][0])+'. '+bulletins[weekday()]+' '+election+(weekday()===4?' Friday Style Showcase: '+styleTheme()+'. Ask for a tip at lunch. Everyone can enter after school.':'')+(s.deliveryDay===s.day-1?' Council confirms your campaign event: '+s.promise+'.':'')+(s.lastHonors?.day===s.day-1&&s.lastHonors.names.length?' Congratulations on '+s.lastHonors.names.join(', ')+'.':'')+(s.lastShow?.day===s.day-1?' Friday showcase result: '+s.lastShow.result+'.':'')
}
function attend(){
 const [letter,name,room,activity]=blockAt(weekday(),s.period);
 const graded=(s.day%2===0?'E':'C')===letter;
 at(room,()=>{
 panel('Period '+s.period+' · Block '+letter,name,activity);
 if(graded)btn('Start graded assignment',()=>next('class'));
 else if(letter==='G')btn('Join gym practice',()=>next('practice'));
 else if(topic(s.day,s.period)==='art'){const mode=artMode();btn(artLabels[mode],()=>{s.art={mode,strokes:[]};next('studio')})}
 else if(labKinds[topic(s.day,s.period)]){const kind=topic(s.day,s.period);btn(labKinds[kind][0],()=>{s.lab={kind};next('lab')});btn('Do written classwork instead · '+assignmentLength+' questions',()=>startWork(),kind==='music')}
 else btn('Start classwork · '+assignmentLength+' questions',()=>startWork());
 quickClassButton()
 })
}
function next(phase,msg=''){if(s.bellDay===s.day){
 if(phase==='hall'&&s.phase==='quiz'){if(s.penalty){let g=s.grades.at(-1);g.score=Math.max(0,g.score-15);msg+=' Missed exit ticket: final score '+g.score+'%.';s.penalty=false}endPeriod(msg);return}
 
 if(phase==='quiz'&&s.phase==='class'){startWork(msg);return}
 if(phase==='afternoon'){s.period=5;phase='period'}
 }s.phase=phase;s.note=msg;render()}
function panel(tag,title,story){$('walkTo').hidden=true;$('walkTo').onclick=null;$('choices').classList.remove('drawingDesk');$('label').textContent=tag;$('title').textContent=title;$('story').textContent=story;$('choices').replaceChildren()}
function btn(label,fn,off=false,parent=$('choices')){let b=document.createElement('button');b.textContent=label;b.disabled=off;b.onclick=fn;parent.append(b)}
function popup(title,body){$('saveStudent')?.remove();$('inside').innerHTML='<h2></h2>'+body;$('inside').firstElementChild.textContent=title;if(!modal.open)modal.showModal()}
