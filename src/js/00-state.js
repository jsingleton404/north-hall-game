
'use strict';
const $=id=>document.getElementById(id),clubs=['Community Service','Chess & Math Team','Fitness & Dance','Art & Design','Student Council'],people=['Sam','Avery','Jordan','Riley','Quinn'],titles=['Best Table Host','Study Star','PE MVP','Best Dressed','Event Planner'],gates=[0,4,7,9,12],days=['Monday','Tuesday','Wednesday','Thursday','Friday'],rooms=[],centers=[],items={'School hoodie':0,'Denim jacket':18,'Varsity sweater':32,'Spirit bracelet':5,'Team cap':12,'Phone':75},themes=['School colors','Denim day','Team spirit','Sweater weather','School colors'];
const fresh=()=>({day:0,phase:'dress',x:92,y:161,loc:0,cash:12,owned:['School hoodie'],wear:'School hoodie',acc:'',pop:2,trust:[0,0,0,0,0],points:[0,0,0,0,0],invited:[true,false,false,false,false],grades:[],mem:[],awards:[],crush:-1,bond:0,promise:'',steps:0,warn:0,det:false,note:'',packed:'',lost:0,lastAvg:null});
let s;try{s=JSON.parse(localStorage.getItem('northHall1'))||fresh()}catch{s=fresh()}
let travel=0,token=0;const week=()=>Math.floor(s.day/5)+1,weekday=()=>s.day%5,mean=()=>s.grades.length?Math.round(s.grades.reduce((a,g)=>a+g.score,0)/s.grades.length):0;
