const questions={
 art:[
 ['Which two paint colors make green?','Blue and yellow','Red and yellow','Blue and red'],
 ['Which poster title is easiest to read on navy paper?','White lettering','Dark purple lettering','Black lettering'],
 ['What gives a drawing the illusion of depth?','Overlapping shapes','Signing your name','Using only straight lines'],
 ['Which choice makes a repeating pattern?','Circle, square, circle, square','Four unrelated shapes','A blank row']],
 engineering:[
 ['Which test fairly compares two bridge designs?','Use the same span and weights','Change the span each time','Test only one bridge'],
 ['Which frame resists changing shape at its joints?','Triangle','Square without a brace','Open chain'],
 ['A model bridge bends in the middle. What next?','Add a support and retest','Hide the bend','Change every part at once'],
 ['What is a prototype?','A model for testing an idea','A final sales receipt','A list of students']],
 history:[
 ['Which is a primary source about an election?','A diary written by a voter that day','A later textbook summary','A historical novel'],
 ['Why compare two accounts of one event?','To see different perspectives','To pick the longer one','To remove all dates'],
 ['Which date comes earliest?','900 CE','1200 CE','1500 CE'],
 ['What does a map legend explain?','Symbols on the map','How old the reader is','Who won an election']],
 science:[
 ['What makes a test fair?','Change one factor at a time','Change everything','Choose only favorable results'],
 ['Which is an observation?','The ice cube is smaller','The ice feels happy','The ice will vanish tomorrow'],
 ['Which change is condensation?','Vapor forms droplets','Ice melts','Water boils'],
 ['What should you record if a prediction fails?','The actual result','Only the prediction','No data']],
 health:[
 ['Who has the best passing lane?','An open teammate','A tightly guarded player','Someone out of bounds'],
 ['Which action shows teamwork?','Calling out an open teammate','Ignoring the team','Blaming the last shooter'],
 ['How should a team settle a disputed call?','Check the agreed rules','Shout until someone leaves','Hide the ball'],
 ['What is an assist in basketball?','A pass that leads to a basket','A missed free throw','A team timeout']],
 media:[
 ['Which headline reports a verifiable fact?','Council approved two library hours','Best council ever','Everybody loves this plan'],
 ['Before quoting a post, what should you check?','Its original source','Its color scheme','How short it is'],
 ['Which sentence is an opinion?','The poster looks terrific','The poster has four tiles','The poster is on the door'],
 ['What belongs in a photo caption?','Who or what the photo shows','An unrelated rumor','Only the price of the camera']]
};
function topic(day,p){
 const [letter,name]=blockAt(day%5,p);
 return ({'Creative Writing':'english','Media Studies':'media','Visual Art':'art','Engineering':'engineering','Music':'music'})[name]||
 ({A:'art',B:'engineering',C:'english',D:'history',E:'math',F:'science',G:'health'})[letter]
}
function taskQuestion(key,day,index){
 const n=day+index;
 if(key==='math'){const k=3+day+index;return [
 ['What is three quarters of '+(4*k)+'?',String(3*k),String(k),String(2*k)],
 ['A rectangle is '+k+' by 5 units. What is its area?',String(k*5),String(k+5),String(k*5+2)],
 ['What is 20% of '+(10*k)+'?',String(2*k),String(k),String(3*k)],
 ['A square has sides of '+k+' cm. What is its perimeter in cm?',String(4*k),String(2*k),String(k+1)],
 ['Five notebooks cost $'+(5*k)+' altogether. At the same price each, what does one cost?', '$'+k,'$'+(5*k+5),'$'+(5*k-1)]
 ][index%5]}
 if(key==='english'){const row=reading[n%reading.length];return ['“'+row[0]+'” '+row[1],...row.slice(2)]}
 return questions[key][n%questions[key].length]
}
function gradeCap(g){
 const period=g.period||Array.from({length:7},(_,i)=>i+1).find(p=>blockAt(g.day%5,p)[0]===(g.day%2?'C':'E'));
 return 100-((s.attendance||[]).some(a=>a.day===g.day&&a.period===period&&a.late)?5:0)
}
function recordScore(g,base,loss=0){
 g.base=base;g.late=100-gradeCap(g);g.loss=loss;g.score=Math.max(0,base-g.late-loss);s.grades.push(g)
}
function breakdown(g){
 if(g.base==null)return '';
 return [g.base+' earned',g.late&&'−5 tardy',g.loss&&'−'+g.loss+' distraction',g.exitLoss&&'−'+g.exitLoss+' exit ticket',g.recovered&&'+'+g.recovered+' corrections'].filter(Boolean).join(' ')
}
function recover(g){const before=g.score;g.score=Math.min(gradeCap(g),before+30);g.recovered=(g.recovered||0)+g.score-before;award(1,2)}

function shuffle(values){
 const copy=[...values];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy
}
questions.music=[['How many beats does a whole note get in 4/4 time?','Four','Two','One'],['What does a rest tell you to do?','Stay silent for that time','Play louder','Play faster'],['What does forte mean?','Play loudly','Play softly','Slow down'],['Which instrument family includes the trumpet?','Brass','Strings','Percussion']];
const extraPrompts={
 art:[['Which pair of colors creates the strongest light–dark contrast?','Black and white','Cream and white','Navy and black']],
 health:[['After passing the ball, how can you help your teammate?','Move into open space','Stand directly behind them','Step out of bounds']],
 engineering:[
 ['A design must fit inside a locker. What is that size limit called?','A constraint','A prediction','A conclusion'],
 ['Why label dimensions on a sketch?','So another builder can reproduce it','To hide the scale','To rank materials by color'],
 ['Which material test measures flexibility?','Bend equal strips under equal loads','Compare their labels','Weigh the packages'],
 ['Why build a small model first?','To test the idea with fewer materials','To skip testing','To avoid measuring']],
 history:[
 ['A letter mentions a bridge opening. What would help verify its date?','A dated newspaper from the town','A modern painting of a river','An unsigned poem'],
 ['What does a timeline organize?','Events in chronological order','Places by distance','People by height'],
 ['Which question investigates cause?','Why did the town move its market?','What color is the sign?','How long is the street today?'],
 ['Why record who wrote a speech?','Their perspective can shape the message','It proves every claim','It replaces checking evidence']],
 science:[
 ['Which tool measures the volume of water?','Graduated cylinder','Thermometer','Balance'],
 ['What variable is measured in a plant growth test?','Change in plant height','The label on the pot','The researcher’s name'],
 ['What happens to a puddle as water evaporates?','Liquid water enters the air as vapor','It becomes soil','It turns into glass'],
 ['Why repeat a measurement?','To see how consistent the results are','To guarantee a prediction','To change the units']],
 media:[
 ['What makes a chart easier to interpret?','Labeled axes and units','More decoration','Removing all numbers'],
 ['Which source best confirms a school event time?','The organizer’s updated schedule','An undated comment','A photo of last year’s event'],
 ['Why credit a photograph?','To identify its creator','To increase its resolution','To change its subject'],
 ['Which edit makes a headline more precise?','Include the event and date','Add exclamation marks','Remove the subject']]
};
for(const [key,rows] of Object.entries(extraPrompts))questions[key].push(...rows);
const assignmentLength=5;
function newQuiz(key){
 const count=key==='english'?reading.length:key==='math'?5:questions[key].length;
 const pool=shuffle(Array.from({length:count},(_,i)=>i));
 const historyKey='northHallQuizHistory2';const slot=s.day+'-'+s.period+'-'+key;
 let history={};try{history=JSON.parse(localStorage.getItem(historyKey))||{}}catch{}
 const prior=history[slot]||[];
 const ids=pool.slice(0,assignmentLength);
 if(count>assignmentLength&&ids.every(i=>prior.slice(0,assignmentLength).includes(i))) ids[assignmentLength-1]=pool[assignmentLength];
 const series=key==='math'?Math.floor(Math.random()*70)+1:0;
 let variant=series;if(key==='math'&&prior[assignmentLength]===series)variant=series%70+1;
 history[slot]=[...ids,variant];try{localStorage.setItem(historyKey,JSON.stringify(history))}catch{}
 return ids.map(i=>({row:taskQuestion(key,variant,i),order:shuffle([0,1,2])}))
}
function startWork(msg=''){
 const [letter,name]=blockAt(weekday(),s.period);
 s.work={key:topic(s.day,s.period),name:name==='Exploratory'?(letter==='A'?'Visual Art':'Engineering'):name,answers:[],loss:s.phase==='class'?s.lost:0};
 s.work.quiz=newQuiz(s.work.key);next('work',msg)
}
function coursework(){
 const w=s.work,i=w.answers.length;
 const total=w.quiz?.length||(i===3&&s.grades.at(-1)?.day===s.day&&s.grades.at(-1)?.period===s.period?3:assignmentLength);
 if(i===total){const g=s.grades.at(-1);panel('Assignment graded',w.name+' · '+g.score+'%',w.answers.filter(Boolean).length+' of '+total+' correct. Your grade is in the notebook.');btn('Finish period',()=>{delete s.work;endPeriod(w.name+' · '+g.score+'%')});return}
 const entry=w.quiz?.[i],q=entry?.row||taskQuestion(w.key,s.day,i);
 panel(w.name+' · Question '+(i+1)+' of '+total,'Classwork',q[0]);
 for(let k=0;k<3;k++){const j=entry?entry.order[k]:(k+s.day+s.period+i)%3;btn(q[1+j],()=>{
 w.answers.push(j===0);s.note=j===0?'Correct.':'Answer: '+q[1]+'.';
 if(w.answers.length===total){const g={day:s.day,period:s.period,name:w.name,key:w.key};recordScore(g,Math.round(w.answers.filter(Boolean).length*100/total),w.loss);if(g.score>=90)award(1)}
 render()
 })}
}
function subjectCorrection(g){
 const q=g.key==='art'?['Which step helps you check a drawing against its reference?','Compare the outlines and proportions','Count pencil colors','Erase the whole drawing']:taskQuestion(g.key,g.day,3+(g.attempts||0));panel('Library · '+g.name,'Correction',q[0]);
 for(let k=0;k<3;k++){const j=(k+s.day+1)%3;btn(q[j+1],()=>{g.attempts=(g.attempts||0)+1;if(!j){recover(g)}next('afternoon',!j?'Correction accepted. '+g.name+' is now '+g.score+'%.':'Correct answer: '+q[1]+'. Try again another lunch.')})}
}
const sketches=[
 ['Sailboat',[['Hull',[[20,67],[84,67],[72,82],[33,82],[20,67]]],['Mast',[[51,67],[51,15]]],['Sail',[[51,18],[77,58],[51,58]]]]],
 ['House',[['Roof',[[15,48],[50,17],[85,48]]],['Walls',[[22,44],[22,83],[78,83],[78,44]]],['Door',[[43,82],[43,59],[57,59],[57,82]]]]],
 ['Tree',[['Trunk',[[44,60],[42,85],[57,85],[55,60]]],['Canopy',[[44,61],[24,57],[17,43],[27,32],[30,22],[48,14],[65,21],[69,30],[82,39],[79,54],[65,62],[55,60]]],['Ground',[[18,86],[84,86]]]]]
];
function samples(lines){
 const pts=[];for(const line of lines){if(!line.length)continue;pts.push(line[0]);for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[x,y]=line[i],steps=Math.ceil(Math.hypot(x-a,y-b)/2);for(let j=1;j<=steps;j++)pts.push([a+(x-a)*j/steps,b+(y-b)*j/steps])}}return pts
}
function drawingGrade(parts,strokes){
 const bins=new Set(samples(strokes).map(([x,y])=>Math.round(x/2)+','+Math.round(y/2)));
 const ink=[...bins].map(k=>k.split(',').map(n=>Number(n)*2));
 const targets=parts.map(([,line])=>samples([line])),all=targets.flat();
 const close=(p,list)=>list.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<=7);
 const coverage=targets.map(t=>t.filter(p=>close(p,ink)).length/t.length);
 const precision=ink.length?ink.filter(p=>close(p,all)).length/ink.length:0;
 return {coverage,raw:Math.round(100*(coverage.reduce((a,b)=>a+b,0)/parts.length)*precision)}
}
