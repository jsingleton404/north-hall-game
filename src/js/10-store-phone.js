const rack={
 Tops:['School hoodie','Denim jacket','Varsity sweater','Lavender hoodie','Sunset stripe hoodie','Ocean zip hoodie','Midnight star hoodie'],
 Bottoms:['Campus jeans','Olive cargo pants','Lilac joggers','Wide-leg denim pants','Pleated navy skirt','Cherry plaid skirt','Sunflower skirt'],
 Hats:['Team cap','Sky bucket hat','Berry beanie','Forest snapback','Golden sun hat'],
 Sunglasses:['Classic black shades','Rose round sunglasses','Blue mirrored sport shades','Amber aviators'],
 Accessories:['Spirit bracelet','Phone']
};
const palette=['#408779','#689bc2','#c76160','#a687d4','#de855e','#368aab','#414871','#42536e','#76825d','#ae92bf','#648bad','#435375','#be5e70','#dbac4d','#c75552','#75b2c9','#b45c82','#427b63','#d6a44a','#323945','#b76583','#477da7','#997253'];
const clothes=Object.values(rack).flat(),color=n=>uniformColors[n]||palette[clothes.indexOf(n)];
const prices=[0,18,32,12,16,20,24,0,14,10,18,12,17,15,12,8,6,13,11,6,8,12,10,5,75];
clothes.forEach((n,i)=>items[n]=prices[i]);
const uniformStock=[
 ['Tops','Navy polo',0,'#233650'],['Tops','Black polo',8,'#33343a'],['Tops','Gray polo',8,'#909595'],['Tops','North Hall spirit tee',12,'#233650'],
 ['Bottoms','Khaki chinos',12,'#bfa782'],['Bottoms','Gray trousers',12,'#828788'],['Bottoms','Navy shorts',8,'#283953'],['Bottoms','Khaki skirt',10,'#bea482'],['Bottoms','Navy jumper',14,'#283953'],['Bottoms','Gray capris',10,'#858888'],
 ['Shoes','White trainers',0,'#f4f2e8'],['Shoes','Black trainers',10,'#292d35'],['Shoes','Gray trainers',10,'#92989a'],
 ['Outerwear','Navy crewneck',15,'#283953'],['Outerwear','Gray crewneck',15,'#8a9094'],['Outerwear','Black crewneck',15,'#32343a'],['Outerwear','Navy zip jacket',19,'#253851']
];
const uniformColors={};
for(const [group,name,price,shade] of uniformStock){(rack[group]??=[]).push(name);items[name]=price;uniformColors[name]=shade}
function starterWardrobe(){for(const n of ['Navy polo','White trainers'])if(!s.owned.includes(n))s.owned.push(n)}
rack.Earrings=['Silver studs','Pearl studs','Gold hoops','Star drops'];
rack.Earrings.forEach((n,i)=>items[n]=[4,6,9,12][i]);
const slot={Earrings:'earrings',Tops:'wear',Bottoms:'bottom',Hats:'hat',Sunglasses:'glasses',Accessories:'acc',Outerwear:'outer',Shoes:'shoes'};
function fit(){return {...s,shoes:s.shoes||'White trainers',bottom:s.bottom||'Campus jeans',hat:s.hat??(s.acc==='Team cap'?'Team cap':'')}}
// Campaign supplies give money a use in the election: posters target one lunch table per week.
function campaignShop(){
 s.posters||={};
 popup('School store · Campaign supplies','<p>Balance <b>$'+s.cash+'</b>. Earn more from Friday allowance, the Life Skills bake sale and club event prizes.</p><p><b>Campaign poster · $8</b><br>Hang it by one lunch table: +2 support there. One poster per table each week.</p><div id="posterRow" class="pots"></div><p><b>Campaign buttons · $5</b><br>Hand them out in the hallway: +1 popularity and +1 support at every table. Once per day.</p><div id="buttonRow"></div>');
 const off=s.phase==='ended'||s.phase==='night';
 clubs.forEach((c,i)=>btn(c+(s.posters[i]===week()?' ✓':''),()=>{s.cash-=8;s.posters[i]=week();award(i,2);save();render();campaignShop()},off||s.cash<8||s.posters[i]===week(),$('posterRow')));
 btn(s.buttonDay===s.day?'Handed out today ✓':'Buy and hand out buttons',()=>{s.cash-=5;s.buttonDay=s.day;s.pop++;clubs.forEach((_,i)=>s.trust[i]++);save();render();campaignShop()},off||s.cash<5||s.buttonDay===s.day,$('buttonRow'));
 guideButton('Back to clothing',()=>shop())
}
function shop(category='Tops',choice){
 const list=rack[category],field=slot[category],worn=fit(),selected=choice||list.find(n=>n===worn[field])||list[0];
 const owned=s.owned.includes(selected)||selected==='Campus jeans',isPhone=selected==='Phone';
 popup('School store','<p>Balance <b>$'+s.cash+'</b> · In-game money</p><details><summary>North Hall uniform guide</summary><p>Monday through Thursday: navy, black or gray polo. Friday: show school spirit in your North Hall tee. Pair with chinos, denim, shorts, a skirt, jumper or capris, and closed-back trainers. Add a crewneck or zip jacket on cool days.</p></details><div id="tabs"></div><div class="fitting"><canvas id="mirror" width="130" height="170" aria-label="Outfit preview"></canvas><div><b>'+selected+'</b><p>'+(isPhone?'Text club friends once a day.':category==='Tops'?'Try a new look for the next style theme.':'Mix with your other clothes in the fitting room.')+'</p><div id="purchase"></div></div></div><div id="rack"></div>');
 for(const key of Object.keys(rack))btn(key,()=>shop(key),key===category,$('tabs'));btn('★ Campaign supplies',campaignShop,false,$('tabs'));
 if(category==='Accessories'){btn('Browse hats',()=>shop('Hats'),false,$('rack'));btn('Browse earrings',()=>shop('Earrings'),false,$('rack'))}
 const preview={...worn};if(!isPhone)preview[field]=selected;
 student($('mirror').getContext('2d'),0,65,160,1.23,preview);
 const equipped=!isPhone&&worn[field]===selected;
 btn(!owned?'Buy for $'+items[selected]:isPhone?'Owned':equipped?'Wearing':'Wear now',()=>{
 if(!owned){if(s.cash<items[selected]||s.owned.includes(selected))return;s.cash-=items[selected];s.owned.push(selected)}
 if(!isPhone)s[field]=selected;render();shop(category,selected)
 },s.phase==='ended'||(!owned&&s.cash<items[selected])||(owned&&(isPhone||equipped)),$('purchase'));
 if(['Hats','Earrings','Sunglasses','Accessories','Outerwear'].includes(category)&&worn[field]&&!(category==='Accessories'&&worn[field]==='Team cap'))btn('Remove '+worn[field],()=>{s[field]='';render();shop(category,selected)},s.phase==='ended',$('purchase'));
 for(const n of list)btn(n+' · '+(s.owned.includes(n)||n==='Campus jeans'?'Owned':'$'+items[n]),()=>shop(category,n),n===selected,$('rack'))
}
function friendLine(i,fallback){
 if(s.missedSeat?.id===i+1)return 'I saved you a seat. What happened at lunch?';
 const memory=s.mem.slice().reverse().find(m=>m.i===i&&m.day<s.day&&m.msg!=='You stopped to talk in the hall.'&&m.msg!=='You checked in before the bell.');
 if(!memory)return fallback;
 if(memory.msg.includes('lockers'))return 'Thanks for helping me at my locker. Today has been easier.';
 if(memory.msg.includes('lunch plans'))return 'Our lunch together was fun. Want to sit together again?';
 return memory.msg+' I remember that.'
}
function phone(){if(!s.owned.includes('Phone'))return popup('Phone','<p>Save $75 for a phone to text a club friend once each day.</p>');popup('Messages','<p>Who would you like to check in with?</p>');people.forEach((p,i)=>btn(p+' · '+clubs[i],()=>{award(i);s.textDay=s.day;remember(i,'You checked in before the bell.');modal.close();next(s.phase,p+' texts: “'+friendLine(i,interests[i])+'”')},!s.invited[i]||s.textDay===s.day||s.phase==='ended',$('inside')))}
const lunchWeek=[
 [['Orange chicken','Brown rice'],['Pepperoni pizza'],['Buffalo chicken wrap'],['Bistro box','SunButter and strawberry sandwich, crackers, cheese',true]],
 [['Spicy chicken sandwich'],['Beef burrito','Salsa fresca'],['Mozzarella breadsticks','Homemade marinara',true],['Fiesta bean dip','Tortilla chips',true]],
 [['Jalapeño pepper jack burger'],['Ballpark birria beef nachos'],['Turkey & pepper jack sandwich'],['Baja hummus plate','Pico de gallo',true]],
 [['All-beef hot dog'],['Roasted chicken thigh','Brown rice'],['Meatball sandwich'],['Southwest chicken salad','Tortilla chips']],
 [['Chicken tenders','Garlic knots'],['California carnitas pork burrito'],['Turkey & cheddar sandwich'],['Yogurt parfait','Graham crackers',true]]
];
function mealLabel([name,side,vegetarian]){
 return name+(side?' · '+side:'')+(vegetarian?' · Vegetarian':'')
}
function weeklyMenu(){
 const sections=lunchWeek.map((menu,i)=>'<details '+(i===weekday()?'open':'')+'><summary>'+days[i]+(i===weekday()?' · Today':'')+'</summary><ul>'+menu.map(meal=>'<li>'+mealLabel(meal)+'</li>').join('')+'</ul></details>').join('');
 popup('Cafeteria menu',sections+'<p>Fruit and vegetables are available with lunch. Milk is optional.</p>')
}
function journal(){popup(s.avatar?.name?s.avatar.name+ ' · Student notebook':'Student notebook','<p>Attendance: '+((s.attendance||[]).filter(a=>a.late).map(a=>days[a.day%5]+' W'+(1+Math.floor(a.day/5))+' P'+a.period+' (−5)').join(', ')||'No tardies')+'</p><p>Student Council hosts the election forum. Students from any club can run. Election day is Friday of week four. Morgan Vale is running on open-gym hours.</p><b>After-school clubs</b><ul>'+roster.map(([name,,,,role],i)=>'<li>'+name+' · '+(meetingCount(i)>=2?role:meetingCount(i)+'/2 meetings for '+role)+'</li>').join('')+'</ul><b>Lunch table standings</b><ul>'+clubs.map((c,i)=>'<li>'+c+' · '+'open lunch table'+' · '+titles[i]+(i===3?' · match both Friday showcase criteria':' · '+s.points[i]+'/'+(5+((week()+i)%2))+' points to contend')+'</li>').join('')+'</ul><b>Assignments</b><p>'+ (s.grades.map(g=>g.name+' '+g.score+'%').join(' · ')||'First class today.')+'</p><b>Campaign promise</b><p>'+(s.promise?s.promise+' · '+s.steps+'/3 actions':'Choose a promise at Council.')+'</p><b>'+(pres()?'Approval · if the survey were today':'Race for president · if the vote were today')+'</b>'+standingHTML()+'<p>You '+votes().reduce((a,b)=>a+b,0)+' · Morgan '+(25-votes().reduce((a,b)=>a+b,0))+'. You need 13. Morgan campaigns every Friday and pushes hardest at your weakest table.'+(s.day<=18?(pres()?' Town hall':' Election forum')+': Thursday of week 4, after school on the Stage.':'')+'</p><b>Classmates remember</b><p>'+(s.mem.slice(-4).map(m=>people[m.i]+': '+m.msg).join('<br>')||'A new term begins.')+'</p><b>Honors</b><p>'+(s.awards.join(' · ')||'Announced on Fridays.')+'</p>');guideButton('Today’s homeroom announcements',()=>popup('Morning announcements','<p>'+morningBulletin()+'</p>'));if(Object.keys(s.dailyReports||{}).length)guideButton('Daily progress reports',reportArchive)}
