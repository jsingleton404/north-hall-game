const reading=[
 ['Mina folded the map and retraced her steps.','What does retraced mean?','Went back along','Erased','Invented'],
 ['The empty hall echoed after the final bell.','Which detail suggests quiet?','The echo','The lockers','The crowd'],
 ['Lee lent Jo a pencil before the test.','What does this action suggest?','Generosity','Impatience','Confusion'],
 ['Clouds crowded the sky like a wool blanket.','Which device compares clouds to a blanket?','Simile','Rhyme','Dialogue'],
 ['First Ana sketched a poster. Later she added ink.','What happened first?','Sketching','Inking','Displaying'],
 ['Despite the rain, the team kept practicing.','What trait does the team show?','Persistence','Envy','Doubt'],
 ['The windows winked in the morning light.','What receives a human action?','Windows','Morning','Students'],
 ['A bell rang. Consequently, the hall emptied.','What does consequently signal?','A result','A contrast','A question'],
 ['Max tucked the secret note inside his sleeve.','What can you infer?','Max wants privacy','Max lost the note','Max is asleep'],
 ['The author lists three ways trees cool a city.','What is the main purpose?','To explain','To advertise shoes','To tell a mystery']];
function quiz(makeup){
 if(makeup){const g=s.grades[s.revise];g.key=g.day%2?'english':'math';subjectCorrection(g);return}
 const key=s.day%2?'english':'math';
 if(s.bellDay!==s.day){s.bellDay=s.day;s.period=Array.from({length:7},(_,i)=>i+1).find(p=>blockAt(weekday(),p)[0]===(s.day%2?'C':'E'))||1}
 s.work={key,name:key==='english'?'ELA':'Math',answers:[],quiz:newQuiz(key),loss:s.lost||0};
 next('work')
}
const promises=['Longer library hours','A student-run style showcase','More pickup games'];
const interests=['I want everyone to find a seat at lunch.','I need library time to finish corrections.','More pickup games would give everyone a turn.','I want a showcase anyone can enter.','I want candidates to deliver what they promise.'];
function deliverPromise(){
 s.steps=3;s.pop+=4;s.deliveryDay=s.day;remember(4,'You delivered your campaign promise.')
}
function promiseSupport(i){
 if(s.steps!==3)return 0;
 return ([1,3,2][promises.indexOf(s.promise)]===i?6:i===4?3:1)
}
