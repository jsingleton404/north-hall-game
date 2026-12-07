// ---------- 3D hallways: connects the School3D engine (src/3d) to the school day ----------
// The 3D view is used when the setting is on, the device supports WebGL, and automated tests (#play) are not running.
function use3D(){return settings().halls3d!==false&&!!window.School3D&&School3D.supported()&&location.hash!=='#play'}
let school3dMap=null;
function schoolMapData(){
 if(school3dMap)return school3dMap;
 const warm=['#e7d4b5','#d9c6e6','#f3e1b8','#cfe0d6','#d8c3a6','#e3d6c6','#d6dcea','#f0d2c6','#cfd8cf','#e6dccf','#e9d7c2','#d2e3e6','#dcd5c8','#efd9d9','#d9d9ef','#cfe3d5','#e8d0b8','#f1e2c9','#e2d6c0'];
 const wood=new Set(['Gym','Stage','Music','Exercise']);
 school3dMap={nodes,joins,doors,rooms,rects:wings.map(([x,y,w,h])=>[x,y,w,h]),centers:centers.map((x,i)=>[x,insideY(i)]),
  roomColors:rooms.map((_,i)=>warm[i%warm.length]),floorColors:rooms.map(n=>wood.has(n)?'#c99a63':n==='Cafeteria'?'#cfd6c4':n==='Library'?'#7f6a8f':'#cdbfa2')};
 return school3dMap
}
// Classmates are drawn with the same artwork as the 2D game, then shown as cutouts in 3D.
function classmateCanvas(id){const c=document.createElement('canvas');c.width=128;c.height=256;student(c.getContext('2d'),id,64,250,2.05);return c}
function nearestEdge(x,y){let best=null,bd=Infinity;for(const [a,b] of joins){const [ax,ay]=nodes[a],[bx,by]=nodes[b],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/((dx*dx+dy*dy)||1))),d=Math.hypot(ax+dx*t-x,ay+dy*t-y);if(d<bd){bd=d;best=[a,b]}}return best}
function open3D(i){
 if(!use3D())return walk(i);
 if(document.activeElement)document.activeElement.blur?.();
 const peers=hallwayPeers();
 School3D.open({
  map:schoolMapData(),dest:i,start:{x:s.x,y:s.y},fromRoom:s.loc,
  npcs:peers.map(id=>({id,name:hallNames[id-1],canvas:classmateCanvas(id)})),
  canTalk:id=>hallwayPeers().includes(id),
  onTalk:id=>hallChat(id),
  isPaused:()=>modal.open,
  timerText:()=>$('passClock').hidden?'':$('passClock').textContent,
  sensitivity:()=>settings().lookSpeed||1,
  reduceMotion,
  onMove:(x,y)=>{s.x=x;s.y=y},
  onArrive:room=>{s.x=centers[room];s.y=insideY(room);s.loc=room;currentEdge=null;walkingTo=null;save();render()},
  onExit:p=>{s.x=p.x;s.y=p.y;currentEdge=nearestEdge(p.x,p.y);save();render()},
  onAutoWalk:p=>{s.x=p.x;s.y=p.y;currentEdge=nearestEdge(p.x,p.y);walk(i)}
 })
}
