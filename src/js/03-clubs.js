// Five lunch-table hosts retain their original friendship and ballot records.
const groups=['Academic & STEM','Arts, Media & Performance','Leadership, Service & Life Skills','Recreation & Special Interests'];
// Name, category, room, lunch host, earned role, challenge, best response, alternate response.
const roster=[
 ['Community Service',2,2,0,'Supply drive coordinator','The drive has pencils but no notebooks. What goes on the collection poster?','Request notebooks and list the drop-off room','Request more pencils'],
 ['Chess & Math Team',0,1,1,'Tournament player','White: king f6, queen g6. Black: king h8. White to move. Find mate in one.','Queen to g7','King to e6'],
 ['Fitness & Dance',3,4,2,'Routine leader','Your group loses the turn on count five. How will you rehearse?','Mark the turn slowly on counts five and six','Restart at full speed'],
 ['Art & Design',1,7,3,'Showcase stylist'],
 ['Student Council',2,5,4,'Election forum moderator','Two candidates arrive for the forum. Set the speaking order.','Draw lots and give each equal time','Let the first speaker use the whole period'],
 ['Robotics & Coding',0,12,1,'Rover team lead','The rover repeats turnLeft forever. Which edit lets it drive a square?','Repeat forward then turn left four times','Repeat turn left four times'],
 ['Quiz Bowl',0,3,1,'Tournament player','Toss-up: Which element has the chemical symbol K?','Potassium','Krypton'],
 ['Debate',0,6,4,'Opening speaker','Argue for longer library hours. Which evidence supports your claim?','A survey of students who need after-school access','The number of shelves'],
 ['Science & Environment',0,11,1,'Field study lead','Test whether light changes seedling growth. Which tray pair will you compare?','Same seeds and water, different light','Different seeds, water and light'],
 ['Drama',1,16,3,'Featured performer','Your scene partner misses the entrance cue. What do you rehearse?','Repeat the cue line and entrance together','Speak both parts louder'],
 ['Music Ensemble',1,10,3,'Section leader','The ensemble rushes the final four bars. How will you rehearse?','Set a slower pulse and count the rests','Skip the rests'],
 ['Student Media',1,14,4,'Student editor','Interview a candidate for the paper. Choose your opening question.','How would you fund your campaign promise?','Everyone agrees with you, right?'],
 ['Life Skills',2,17,0,'Kitchen team lead','Rice costs $3 and vegetables cost $5. The recipe serves four. Price one serving.','$2','$4'],
 ['Tabletop Games',3,3,0,'Game facilitator','In your cooperative game, only your teammate can open the exit. Take your turn.','Pass your teammate the key','Keep the key for your score'],
 ['Anime & Gaming',3,14,2,'Discussion host','A new player joins your ending discussion halfway through the game. Open the session.','Start with early scenes and mark the spoiler break','Reveal the final twist first']
];
// More meeting challenges per club: prompt, best response, alternate response.
// Meetings rotate through the original challenge and these three.
const moreChallenges={
 0:[['The food pantry has 40 cans for 8 families. How many cans does each family get if you share them equally?','5 cans','8 cans'],
  ['Volunteers keep arriving without knowing their job. What do you set up?','A sign-in sheet with jobs listed by time','Let everyone figure it out'],
  ['The park cleanup flyer says Saturday, 9 AM, bring gloves. What is missing?','Where to meet','A joke about trash']],
 1:[['Puzzle round: what number comes next? 2, 6, 18, 54, …','162','108'],
  ['A knight starts on b1. Which square can it reach in one move?','c3','b3'],
  ['Team round: three consecutive whole numbers add up to 48. What is the middle number?','16','15']],
 2:[['Before a hard routine, what comes first?','A warm-up that raises your heart rate','Full-speed jumps'],
  ['Your partner lands half a count late. How do you fix it?','Clap the counts together, then add the steps','Skip that part of the routine'],
  ['Practice is over. What helps your muscles recover?','Cool down, stretch and drink water','Sit still right away']],
 4:[['The dance budget is $200 and the DJ costs $120. How much is left for decorations?','$80','$120'],
  ['Two clubs want the gym on the same Friday. What do you do?','Share the calendar and help them choose dates','Give it to your friends’ club'],
  ['A student asks how council decisions are made. Where do you point them?','The posted meeting minutes','A rumor in the hallway']],
 5:[['The rover must stop 10 cm from the wall. Which rule works?','Stop when the distance is 10 cm or less','Stop when the distance is exactly 9 cm'],
  ['A loop starts its count at 1 and should run 5 times. Which condition is right?','Repeat while the count is 5 or less','Repeat while the count is less than 5'],
  ['The rover turns right when told to turn left. What do you check first?','Which motor connects to which side','The paint color']],
 6:[['Toss-up: What is the largest planet in our solar system?','Jupiter','Saturn'],
  ['Toss-up: Which ocean lies between Africa and Australia?','Indian Ocean','Arctic Ocean'],
  ['Toss-up: How many sides does a hexagon have?','Six','Eight']],
 7:[['Your opponent says, “Everyone hates homework.” How do you respond?','Ask for evidence and offer a survey result','Say they are wrong without a reason'],
  ['You have one minute for rebuttal. What do you do first?','Answer the opponent’s strongest point','Repeat your opening speech'],
  ['Which point argues against a later school start?','Bus schedules would need to change','Students would be more rested']],
 8:[['The class compost bin smells sour. What should you add?','Dry leaves or shredded paper','More fruit scraps'],
  ['Which choice saves the most water in the school garden?','Water at the roots early in the morning','Spray the leaves at noon'],
  ['You count 14 birds on Monday and 20 on Friday. What do you record?','Both counts with their dates and times','Only the larger count']],
 9:[['The back row can’t hear you. What do you change?','Speak from your breath and face the audience','Talk faster'],
  ['Your prop phone goes missing right before the scene. What now?','Mime the phone and stay in character','Stop the scene to look for it'],
  ['The director says to “cheat out.” What do you do?','Turn your body slightly toward the audience','Walk off the stage']],
 10:[['A quarter note gets one beat. How many beats does a half note get?','Two','Four'],
  ['Your section drowns out the soft piano melody. What do you do?','Play softer and listen for the melody','Play louder to sound confident'],
  ['The conductor raises a hand before the downbeat. What do you do?','Watch and breathe in together','Start early to get ahead']],
 11:[['A rumor says the cafeteria is closing. What do you publish?','Nothing until the principal confirms it','The rumor with a big headline'],
  ['Which photo caption is best?','Quinn hangs election forum posters in the main hallway','Cool day!'],
  ['Your article is 50 words too long. What do you cut first?','Repeated details','The names and dates']],
 12:[['A shirt costs $20 and is 25% off. What is the sale price?','$15','$5'],
  ['How should you hold food while cutting it?','Claw grip with your fingertips tucked in','Fingers spread flat on top'],
  ['A recipe needs 2 cups of flour for 12 cookies. How much do you need for 24?','4 cups','3 cups']],
 13:[['A new player keeps losing track of whose turn it is. What helps?','Pass a marker to the active player','Play faster so they catch up'],
  ['You roll two dice. Which total is most likely?','7','12'],
  ['Two players disagree about a rule. What do you do?','Check the rulebook together','Let the louder player decide']],
 14:[['Someone hasn’t finished the series yet. How do you share your theory?','Ask first and mark the spoilers','Post the ending in the group chat'],
  ['The club wants to pick next week’s show. How do you run it?','Collect nominations, then one vote per member','Pick your own favorite'],
  ['A member’s review only says, “It’s bad.” How do you help?','Ask what they would change and why','Delete the review']]
};
function challengeSet(i){const [,,,,,prompt,best,other]=roster[i];return [[prompt,best,other],...(moreChallenges[i]||[])]}
// Earned roles unlock a two-round event that is worth more support.
const roleEvents={0:'Lead the Saturday supply drive',1:'District chess & math tournament',2:'Lead the halftime routine',4:'Chair the club leaders’ meeting',5:'Rover obstacle-course final',6:'Quiz Bowl tournament',7:'Interschool debate',8:'Present the field study',9:'Opening night',10:'Lead your section at the concert',11:'Publish the front page',12:'Run family cooking night',13:'Host game night',14:'Host the finale discussion'};
function meetingCount(i){return s.meetingCounts?.[i]||0}
function afterList(){
 panel('2:45 PM · After school','Which club will you visit?','Everyone can attend one meeting per day. Attend a club twice to earn its role (★). Each club wins support at one lunch table.');
 groups.forEach((category,g)=>{
 const heading=document.createElement('h3');heading.textContent=category;$('choices').appendChild(heading);
 roster.forEach(([name,group,room,host],i)=>{if(group===g)btn((meetingCount(i)>=2?'★ ':'')+name+' · '+rooms[room]+' · helps '+people[host]+'’s table',()=>{s.afterClub=i;next('afterMeeting')})})
 });
 btn('Back to dismissal',()=>next('home'))
}
const showThemes=['School colors','Game day','Layers','Spirit Friday'];
function styleTheme(){return showThemes[(week()-1)%4]}
function styleTip(){return ['Wear navy or a spirit tee with denim or navy bottoms.','Try a hoodie or spirit tee, and trainers.','Pair a hoodie or outer layer with jeans or chinos.','Wear a navy polo or spirit tee and add an accessory.'][(week()-1)%4]}
function outfitResult(){
 const f=fit(),navy=/navy|spirit/i.test(f.wear),denim=/denim|jeans|navy/i.test(f.bottom);
 const tests=[[navy,denim],[/hoodie|spirit/i.test(f.wear),/trainers/i.test(f.shoes)],[/hoodie/i.test(f.wear)||!!f.outer,/jeans|chinos/i.test(f.bottom)],[navy,!!(f.acc||f.hat||f.earrings||f.glasses)]][(week()-1)%4];
 return {points:1+tests.filter(Boolean).length,detail:styleTip()+' Top or layer: '+(tests[0]?'matched':'missed')+'. Finishing detail: '+(tests[1]?'matched':'missed')+'.'}
}
function finishMeeting(i,points,detail){
 if(s.afterDone===s.day)return;
 const [name,,,host,role]=roster[i];
 s.meetingCounts||={};s.meetingCounts[i]=meetingCount(i)+1;
 if(meetingCount(i)===2){detail+=' Role earned: '+role+'.';s.awards.push(name+' · '+role)}
 s.afterDone=s.day;award(host,points);remember(host,'You came to our '+name+' meeting.');if(i===12){s.cash+=4;detail+=' Bake sale earnings: +$4.'}
 if(i===3&&weekday()===4){
 const result=points===3?'Best Dressed':'Showcase entrant';s.lastShow={day:s.day,result};detail=result+'. '+detail;
 if(s.promise===promises[1]&&s.steps===2){deliverPromise();detail+=' Campaign promise delivered.'}
 }
 s.afterActivity=name+' · '+points+' table support points. '+detail;
 (s.dailyReports||={})[s.day]=dailySummary();next('home',s.afterActivity)
}
function afterMeeting(){
 const i=s.afterClub,[name,,room,host,role]=roster[i],set=challengeSet(i),[prompt,best,other]=set[meetingCount(i)%set.length];
 at(room,()=>{
 panel('3:00 PM · '+name,i===3&&weekday()===4?'Friday Style Showcase':meetingCount(i)>=2?role:'Open meeting',i===3?styleTheme()+' · '+styleTip():prompt);
 if(i!==3&&meetingCount(i)>=2&&roleEvents[i])btn('★ '+roleEvents[i]+' · two rounds, more support',()=>roleEvent(i));
 if(i===3){
 btn('Choose outfit from my wardrobe',()=>{popup('Showcase wardrobe','<p>Choose a piece to wear. Reopen to change another.</p>');for(const group of ['Tops','Bottoms','Outerwear','Shoes','Hats','Sunglasses','Earrings','Accessories'])for(const n of rack[group])if(n!=='Phone'&&(s.owned.includes(n)||n==='Campus jeans'))guideButton(n,()=>{s[slot[group]]=n;modal.close();render()})});
 btn('Enter outfit · '+fit().wear+' / '+fit().bottom,()=>{const r=outfitResult();finishMeeting(i,r.points,r.detail)})
 }else{
 for(const answer of shuffle([best,other]))btn(answer,()=>finishMeeting(i,answer===best?3:1,answer===best?'Challenge complete.':'Club feedback: '+best+'.'))
 }
 btn('Choose another club',()=>next('afterList'))
 })
}
