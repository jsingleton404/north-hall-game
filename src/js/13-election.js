// Each lunch table has five voters. Your support at a table is compared with Morgan's.
// Morgan starts ahead with the Fitness & Dance table (open gym) and campaigns every Friday,
// pushing hardest wherever you are weakest.
const pres=()=>s.mode==='president';
const LEVELS={easy:{label:'Easy',start:-3,weekly:4,focus:3,note:'Morgan campaigns lightly.'},normal:{label:'Normal',start:0,weekly:6,focus:5,note:'A fair race.'},hard:{label:'Hard',start:3,weekly:8,focus:7,note:'Morgan campaigns hard and targets your weak spots.'}};
const level=()=>LEVELS[s.difficulty]||LEVELS.normal;
function morganSupport(){if(!s.morgan)s.morgan=MORGAN_START.map(v=>v+level().start);return s.morgan}
const MORGAN_START=[6,6,11,6,6];
function support(i){return Math.min(30,s.trust[i])+2*Math.min(3,s.mem.filter(m=>m.i===i).length)+2*promiseSupport(i)+(s.forum?.[i]||0)+Math.min(4,Math.floor(s.pop/15))}
function lead(i){return support(i)-morganSupport()[i]}
function tableVotes(i){const d=lead(i);let n=0;for(let v=0;v<5;v++)if(d>=(v-2)*5+1)n++;return n}
function votes(){return clubs.map((_,i)=>tableVotes(i))}
function morganCampaign(){
 const m=morganSupport(),gaps=clubs.map((_,i)=>lead(i)),target=gaps.indexOf(Math.min(...gaps));
 for(let i=0;i<m.length;i++)m[i]+=level().weekly+(i===target?level().focus:0);
 return target
}
const MORGAN_WEEKLY=6,MORGAN_FOCUS=5;
function leaning(i){const n=tableVotes(i);return n>=4?'Leaning you':n===3?'Slight edge to you':n===2?'Slight edge to Morgan':'Leaning Morgan'}
function standingHTML(final){return '<div class="standing">'+clubs.map((c,i)=>{const n=final&&s.finalTally?s.finalTally[i]:tableVotes(i);return '<span>'+c+' · '+people[i]+'</span><span class="meter" aria-hidden="true"><i style="width:'+n*20+'%"></i></span><span>'+(final?n+' of 5 votes':n+'/5 · '+leaning(i))+'</span>'}).join('')+'</div>'}
