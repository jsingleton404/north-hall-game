// Election forum: Thursday of week 4 after school. Two questions come from the tables
// where you are weakest, and Quinn (Student Council) always asks about promises last.
const forumAsks=['How will you make sure no new student eats lunch alone?','A lot of us need time to fix our grades. What would you change?','Morgan is promising open gym. What do you offer?','Will the style showcase stay open to everyone?','How do we know you’ll keep your promises?'];
const morganLines=['“I’ll make sure the gym is open at lunch, so everyone has somewhere to go.”','“Students who want help can ask a teacher. Open gym helps everyone relax.”','“Open gym after school, three days a week. That’s my whole campaign.”','“The showcase is fun. I’d keep it the way it is.”','“Look at my record. I’ve been on Student Council since fifth grade.”'];
function forumAnswers(i){
 if(i===4)return s.steps>=3?[['“I already kept one: '+s.promise+' happened this term.”',5],['“Trust me.”',0],['“Morgan never keeps promises.”',-1]]:s.promise?[['“I’ve started. '+s.promise+' is '+s.steps+' of 3 steps done, and I’ll finish it.”',3],['“Trust me.”',0],['“Morgan never keeps promises.”',-1]]:[['“I’ll pick a promise once I win.”',0],['“Trust me.”',0],['“Morgan never keeps promises.”',-1]];
 return [
  [['“A welcome table and a buddy sign-up in homeroom, starting week one.”',4],['“I’ll be friendly to everyone.”',1],['“Morgan never sits with new kids.”',-1]],
  [['“Keep the library computers open for corrections at lunch and after school.”',4],['“Grades are everyone’s own job.”',0],['“I’ll ask teachers to go easier.”',1]],
  [['“Open gym twice a week, with a sign-up so everyone gets a turn.”',4],['“Sports already get enough time.”',-1],['“Whatever Morgan offers, I’ll offer more.”',1]],
  [['“Yes. Anyone can enter, and a loaner rack helps if you don’t have an outfit.”',4],['“Only the best-dressed should enter.”',-1],['“Probably.”',1]]
 ][i]
}
function forum(){
 at(16,()=>{
  if(!s.forumState){const weak=[0,1,2,3].sort((a,b)=>lead(a)-lead(b));s.forumState={qs:[weak[0],weak[1],4],k:0,score:0}}
  const f=s.forumState;
  if(f.k>=f.qs.length){
   const strong=f.score>=10;
   if(strong){s.forum||={};clubs.forEach((_,i)=>s.forum[i]=(s.forum[i]||0)+1);s.pop+=2}
   panel('3:40 PM · Stage','Forum wrap-up',strong?'The Student Media reporters call it your best moment of the campaign. Every table gives you a second look.':f.score>=5?'You held your own. Morgan’s supporters are still talking about open gym.':'Morgan had the better night. Tomorrow’s vote is still open.');
   btn('Head home',()=>{s.forumDone=true;delete s.forumState;s.afterDone=s.day;s.afterActivity='Election forum · '+(strong?'a standout performance.':f.score>=5?'a steady performance.':'a rough night.');(s.dailyReports||={})[s.day]=dailySummary();next('home',s.afterActivity)});
   return
  }
  const i=f.qs[f.k],moderator=meetingCount(4)>=2&&f.k===0?' You helped Student Council plan this forum, so you know the room rewards concrete plans.':'';
  panel('3:00 PM · Stage · '+(pres()?'President’s town hall':'Election forum'),'Question '+(f.k+1)+' of 3 · '+people[i]+', '+clubs[i],'“'+forumAsks[i]+'” Morgan answers first: '+morganLines[i]+moderator);
  for(const [text,pts] of shuffle(forumAnswers(i)))btn(text,()=>{s.forum||={};s.forum[i]=(s.forum[i]||0)+pts;f.score+=pts;f.k++;sfx(pts>=3?'applause':pts>0?'tick':'bad');s.note=pts>=3?people[i]+' nods, and the '+clubs[i]+' table applauds.':pts>0?'A few polite claps.':'The room goes quiet. That answer landed badly.';render()})
 })
}
// Morgan Vale, week by week: one Tuesday encounter per week. Fair play is remembered on election night.
const rivalMoments=[
 {title:'Morgan Vale stops by your locker',say:'“Morgan Vale. I hear you’re running too. May the best candidate win.” Morgan holds out a hand.',options:[
  ['Shake hands · “Good luck, Morgan.”',()=>{s.sport++;s.pop++;return 'Morgan grins. “I mean it, by the way. Good luck.”'}],
  ['“You’re going to need it.”',()=>{s.sport--;return 'Morgan raises an eyebrow. “Okay then. See you at the polls.”'}],
  ['Ask why Morgan is running',()=>{award(4);remember(4,'You asked Morgan why they were running. That was fair.');return '“My brother never got gym time at this school. Every day the courts were booked. I want to fix that.”'}]]},
 {title:'A torn poster by the gym',away:true,say:'Someone has ripped Morgan’s campaign poster half off the wall by the gym. Morgan isn’t around. A few students are watching to see what you do.',options:[
  ['Pin it back up',()=>{s.sport++;award(4,2);remember(4,'You fixed Morgan’s poster. That was fair.');return 'Quinn sees it from down the hall and nods. Later, Morgan finds out who fixed it.'}],
  ['Leave it alone',()=>'You walk on. The poster flaps in the draft from the gym doors.'],
  ['Hang your own poster over the spot',()=>{s.sport--;s.trust[2]=Math.max(0,s.trust[2]-2);return 'Jordan frowns. “That’s not how I want this election won.” The Fitness & Dance table hears about it by lunch.'}]]},
 {title:'Morgan has an idea',say:'“What if we co-host a pickup game Friday?” Morgan asks. “Your sign-up sheet, my open gym. Everybody gets a turn.”',options:[
  ['Co-host it together',()=>{s.sport++;award(2,3);morganSupport()[2]+=1;remember(2,'You and Morgan ran a pickup game together.');return 'The game runs smoothly. Jordan tells everyone it was the fairest game all year.'}],
  ['Decline politely',()=>'“No worries,” Morgan says. “Offer stands.”'],
  ['Say you’ll run your own, bigger game',()=>{award(2,1);morganSupport()[2]+=2;return 'Two games on the same Friday split the crowd. Morgan’s draws more players.'}]]},
 {title:'Morgan, before the forum',say:'Morgan sits on the hallway bench, staring at a stack of speech cards. “I keep messing up my first line,” Morgan mutters.',options:[
  ['Help Morgan practice',()=>{s.sport++;s.pop++;return 'You run the line three times. “…Thanks,” Morgan says. “You didn’t have to do that.”'}],
  ['Wish Morgan luck and keep walking',()=>'“You too,” Morgan says, without looking up.'],
  ['“The forum is going to be brutal.”',()=>{s.sport--;return 'Morgan’s cards slip. Morgan doesn’t look at you again that day.'}]]}
];
const rivalMomentsPres=[
 {title:'Morgan wants a seat at the table',say:'“Congratulations, President,” Morgan says. “Half the school voted for open gym. Let me co-chair a committee on it.”',options:[
  ['Make Morgan co-chair',()=>{s.sport++;award(2,3);morganSupport()[2]-=3;return 'The Fitness & Dance table cheers. Morgan looks surprised, then pleased.'}],
  ['Say you’ll think about it',()=>'Morgan shrugs. “The offer stands.”'],
  ['“You lost. My agenda now.”',()=>{s.sport--;s.trust[2]=Math.max(0,s.trust[2]-2);return 'Word spreads by lunch. Jordan looks disappointed.'}]]},
 {title:'An op-ed in the school paper',say:'Morgan’s op-ed says your plans are “all talk.” Student Media asks if you want to respond.',options:[
  ['Reply with facts and a timeline',()=>{s.sport++;award(4,2);remember(4,'You answered the op-ed with facts. That was fair.');return 'Your reply runs next to Morgan’s. Quinn calls it the most useful page of the paper.'}],
  ['Ignore it',()=>'The op-ed fades by Friday, but a few students still wonder.'],
  ['Write that Morgan is just a sore loser',()=>{s.sport--;s.pop=Math.max(0,s.pop-2);return 'The paper prints it. Several readers write in to complain about both of you.'}]]},
 {title:'A tied council vote',say:'Morgan’s proposal to add a Friday open gym is tied 4–4. As president, you cast the deciding vote.',options:[
  ['Vote yes, with a sign-up sheet',()=>{s.sport++;award(2,3);return 'It passes. Morgan shakes your hand after the meeting.'}],
  ['Ask for one more week of student input',()=>{award(4,1);return '“Fair enough,” Morgan says. The council agrees to wait.'}],
  ['Vote no without comment',()=>{s.sport--;morganSupport()[2]+=3;return 'Morgan’s supporters leave the meeting angry.'}]]},
 {title:'Morgan, before the town hall',say:'Morgan catches you in the hallway. “I’ll back you at the town hall if you keep the open gym going next term.”',options:[
  ['Agree in public, on the record',()=>{s.sport++;award(2,2);return 'Morgan nods. “Deal. I’ll say so tonight.”'}],
  ['Keep your options open',()=>'“Your call,” Morgan says.'],
  ['Turn it down: “I don’t need you.”',()=>{s.sport--;return 'Morgan walks away without a word.'}]]}
];
const rivalSet=()=>pres()?rivalMomentsPres:rivalMoments;
function rivalDue(){return weekday()===1&&week()<=4&&!(s.rivalSeen||[]).includes(week())}
function rivalMoment(){
 const m=rivalSet()[week()-1];s.sport??=0;
 function show(body){popup(m.title,(m.away?'':'<canvas class="speaker" width="200" height="128" aria-label="Morgan Vale"></canvas>')+'<p>'+body+'</p>');const el=document.querySelector('.speaker');if(el){sharpCanvas(el,200,128);student(el.getContext('2d'),6,100,439,3.96)}}
 show(m.say);
 for(const [label,act] of m.options)guideButton(label,()=>{(s.rivalSeen||=[]).push(week());const reply=act();save();render();show(reply)});
}
// Election night: Quinn reads the result one lunch table at a time.
function electionNight(){
 at(16,()=>{
  if(!s.finalTally){s.finalTally=votes();s.nightStep=0}
  const t=s.finalTally,k=s.nightStep,you=t.slice(0,k).reduce((a,b)=>a+b,0),them=5*k-you,name=pres()?'Approve':s.avatar?.name||'you',rival=pres()?'Not yet':'Morgan';
  const lines=t.slice(0,k).map((n,i)=>'<li><b>'+clubs[i]+'</b> · '+people[i]+'’s table: '+name+' '+n+', '+rival+' '+(5-n)+'</li>').join('');
  if(k===0){
   panel('6:00 PM · Stage',pres()?'Approval results':'Election night',(pres()?'Quinn has the survey results, sealed in five envelopes. ':'')+'The whole grade is packed into the auditorium. Quinn steps up to the microphone with five envelopes, one for each lunch table. Morgan takes the seat next to you and whispers, “Whatever happens… good race.”');
   btn('Open the first envelope',()=>{s.nightStep=1;render()});return
  }
  if(k<=5&&!s.speech){
   const n=t[k-1],done=k===5;
   panel('6:'+String(5+k*4).padStart(2,'0')+' PM · Stage','Running total · '+name+' '+you+', '+rival+' '+them,done?(you>=13?'Quinn reads the last envelope, then looks straight at you and smiles.':'Quinn reads the last envelope. The Fitness & Dance table starts chanting Morgan’s name.'):(n>=3?'Cheers break out at the '+clubs[k-1]+' table.':'Morgan’s supporters at the '+clubs[k-1]+' table clap.')+(you>=13&&you-n<13?' That’s 13. You’ve clinched it!':them>=13&&them-(5-n)<13?' That’s 13 for Morgan. The race is over.':''));
   $('choices').insertAdjacentHTML('beforeend','<ul>'+lines+'</ul>');
   if(!done){btn('Open the next envelope',()=>{sfx('tick');s.nightStep=k+1;render()});return}
   const won=you>=13,fair=(s.sport||0)>=2;
   const speeches=pres()?(won?[
    ['Thank the school and announce next year’s plans',()=>'You thank every table and promise to keep the sign-up sheets going. The applause runs long.'],
    ['Give Morgan credit for the open-gym compromise',()=>fair?'Morgan stands and waves. “Best opposition leader you could ask for,” Morgan jokes.':'Morgan accepts the thanks with a stiff smile.']
   ]:[
    ['Promise to listen more next term',()=>'Quinn nods. “That’s the right answer.” Several tables clap.'],
    ['Ask Morgan to work with you',()=>fair?'Morgan agrees. “Let’s fix this together.”':'Morgan says, “Maybe. Show me first.”']
   ]):(won?[
    ['Thank every table by name',()=>'You thank all five tables by name. Even Morgan’s friends clap.'],
    ['Invite Morgan to lead an open-gym committee',()=>fair?'Morgan stands up, surprised, and shakes your hand in front of everyone. “Deal.” Open gym starts next month with a sign-up sheet.':'Morgan shakes your hand but says, “Let me think about it.” After this campaign, you can’t blame Morgan for hesitating.'],
    ['Celebrate with your friends',()=>'Your table rushes the stage. Someone starts the school song, badly, and everyone joins in.']
   ]:[
    ['Congratulate Morgan in front of everyone',()=>fair?'Morgan pulls you aside afterward. “I want you on my council. You ran a fair race. Help me keep it that way.”':'Morgan nods and thanks you. It is a gracious moment, even if the race was rough.'],
    ['Thank the students who voted for you',()=>'You thank your supporters. '+you+' classmates believed in you. That is a lot of people.'],
    ['Leave quietly',()=>'You slip out the side door. Sam catches up in the parking lot. “Next year,” Sam says. “I’m already in.”']
   ]);
   sfx(won?'fanfare':'lose');
   for(const [label,act] of speeches)btn(label,()=>{s.speech=act();next('ended')});
  }
 })
}
function roleEvent(i){
 const [name,,,host,role]=roster[i],set=challengeSet(i),c=meetingCount(i)%set.length,event=roleEvents[i];
 const rounds=[set[(c+1)%set.length],set[(c+2)%set.length]];
 function round(k,score){
  if(k===rounds.length){
   const points=score===2?5:score===1?3:1;
   let detail=score===2?'You led the '+event.toLowerCase()+' with a perfect run. +1 popularity.':score===1?'Solid showing at the '+event.toLowerCase()+'.':'Tough day at the '+event.toLowerCase()+'. The club still thanks you for stepping up.';
   if(score===2){s.pop++;s.cash+=5;detail+=' Prize: $5.';s.awards.push(name+' · '+event+' ★');remember(host,'You led our '+event.toLowerCase()+'.')}
   finishMeeting(i,points,detail);return
  }
  const [prompt,best,other]=rounds[k];
  panel('3:00 PM · '+name+' · '+role,event+' · Round '+(k+1)+' of 2',prompt);
  for(const answer of shuffle([best,other]))btn(answer,()=>{s.note=answer===best?'Round '+(k+1)+': correct.':'Round '+(k+1)+': the answer was '+best+'.';$('notice').textContent=s.note;round(k+1,score+(answer===best?1:0))})
 }
 round(0,0)
}
function dismissal(){
 s.dailyReports||={};const report=s.dailyReports[s.day]??=dailySummary();save();
 panel(s.afterDone===s.day?'3:30 PM · Club dismissal':'2:45 PM · Dismissal','Daily progress report',days[weekday()]+' · Week '+week());
 $('choices').insertAdjacentHTML('beforeend',reportContents(report));
 if(s.day===18&&!s.forumDone&&s.afterDone!==s.day)btn(pres()?'★ Go to your town hall · Stage':'★ Go to the election forum · Stage',()=>next('forum'));
 if(s.afterDone!==s.day)btn(s.day===18&&!s.forumDone?'Skip the forum for a club meeting':'Stay for an after-school club',()=>next('afterList'));
 btn(weekday()===4?'Open Friday report':'Start the next day',()=>weekday()===4?friday():advance())
}
function reportArchive(){
 popup('Daily progress reports','<p>Open a completed school day.</p>');
 for(const r of Object.values(s.dailyReports||{}).reverse())guideButton(days[r.day%5]+' · Week '+(1+Math.floor(r.day/5)),()=>popup('Daily progress report',reportContents(r)))
}
