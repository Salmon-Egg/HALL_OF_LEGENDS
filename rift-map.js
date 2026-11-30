/* Routing follows the original minimap wall masks. Asset provenance: assets/riot-map11/SOURCES.json. */
const HOL_RIFT_NAMES={base:"기본 협곡",infernal:"화염의 협곡",mountain:"대지의 협곡",ocean:"바다의 협곡",cloud:"바람의 협곡",hextech:"마법공학 협곡",chemtech:"화학공학 협곡"};
const HOL_DRAGON_NAMES={infernal:"화염",mountain:"대지",ocean:"바다",cloud:"바람",hextech:"마법공학",chemtech:"화학공학"};
// Portal/landing pixels measured on the unchanged client Hextech minimap texture.
const HOL_HEX_GATES=[[88,376,135,284],[143,428,237,418],[387,81,294,92],[445,139,404,212],[200,120,144,200],[144,200,200,120],[398,305,335,386],[335,386,398,305]].map(p=>({from:{x:p[0]/5.12,y:p[1]/5.12},to:{x:p[2]/5.12,y:p[3]/5.12}}));
const holRiftFields=new Map();
function holRiftCell(point){const n=HOL_RIFT_DATA.size;return Math.max(0,Math.min(n-1,Math.floor(point.y*n/100)))*n+Math.max(0,Math.min(n-1,Math.floor(point.x*n/100)));}
function holRiftPoint(cell){const n=HOL_RIFT_DATA.size;return {x:(cell%n+.5)*100/n,y:(Math.floor(cell/n)+.5)*100/n};}
function holRiftWalkable(point,rift="base"){const n=HOL_RIFT_DATA.size,cell=holRiftCell(point);return HOL_RIFT_DATA.grids[rift][Math.floor(cell/n)][cell%n]==="1";}
function holRiftNearest(point,rift="base"){
 if(holRiftWalkable(point,rift))return {x:point.x,y:point.y};
 const n=HOL_RIFT_DATA.size,cell=holRiftCell(point),x=cell%n,y=Math.floor(cell/n);
 for(let r=1;r<n;r++)for(let dy=-r;dy<=r;dy++)for(const dx of [-r,r]){
  for(const [xx,yy] of [[x+dx,y+dy],[x+dy,y+dx]])if(xx>=0&&yy>=0&&xx<n&&yy<n&&HOL_RIFT_DATA.grids[rift][yy][xx]==="1")return holRiftPoint(yy*n+xx);
 }
 throw new Error("협곡 통행 구역을 찾을 수 없습니다.");
}
function holRiftClear(a,b,rift="base"){
 const distance=Math.hypot(a.x-b.x,a.y-b.y),steps=Math.max(1,Math.ceil(distance/.3));
 for(let i=0;i<=steps;i++)if(!holRiftWalkable({x:a.x+(b.x-a.x)*i/steps,y:a.y+(b.y-a.y)*i/steps},rift))return false;
 return true;
}
function holRiftField(goal,rift){
 const key=rift+":"+goal;if(holRiftFields.has(key))return holRiftFields.get(key);
 const n=HOL_RIFT_DATA.size,grid=HOL_RIFT_DATA.grids[rift],distance=new Uint16Array(n*n);distance.fill(65535);
 const queue=new Uint16Array(n*n);let head=0,tail=1;queue[0]=goal;distance[goal]=0;
 while(head<tail){const cell=queue[head++],x=cell%n,y=Math.floor(cell/n);
  for(const [xx,yy]of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
   if(xx<0||yy<0||xx>=n||yy>=n||grid[yy][xx]!=="1")continue;
   const next=yy*n+xx;if(distance[next]!==65535)continue;distance[next]=distance[cell]+1;queue[tail++]=next;
  }
 }
 if(holRiftFields.size>=64)holRiftFields.delete(holRiftFields.keys().next().value);
 holRiftFields.set(key,distance);return distance;
}
function holRiftMove(unit,target,speed){
 const rift=unit.rift||"base",n=HOL_RIFT_DATA.size;
 if(rift==="cloud"&&HOL_RIFT_DATA.camps.some(c=>["blue","flamered"].includes(c.icon)&&Math.hypot(c.x-unit.x,c.y-unit.y)<10))speed*=1.2;
 if(rift==="hextech"&&(unit.gateReadyAt||0)<=(unit.stepTime||0)){
  const direct=Math.hypot(unit.x-target.x,unit.y-target.y);
  const gate=HOL_HEX_GATES.find(g=>Math.hypot(unit.x-g.from.x,unit.y-g.from.y)+Math.hypot(g.to.x-target.x,g.to.y-target.y)+10<direct);
  if(gate){
   if(Math.hypot(unit.x-gate.from.x,unit.y-gate.from.y)<1.6){Object.assign(unit,holRiftNearest(gate.to,rift));unit.previous={x:unit.x,y:unit.y};unit.gateReadyAt=(unit.stepTime||0)+45;return;}
   target=gate.from;
  }
 }
 const end=holRiftNearest(target,rift);
 if(!holRiftWalkable(unit,rift))Object.assign(unit,holRiftNearest(unit,rift));
 let waypoint=end;
 if(!holRiftClear(unit,end,rift)){
  const goal=holRiftCell(end),cell=holRiftCell(unit),field=holRiftField(goal,rift),x=cell%n,y=Math.floor(cell/n);
  if(field[cell]===65535)return;
  let next=cell;
  for(const [xx,yy]of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
   if(xx<0||yy<0||xx>=n||yy>=n)continue;
   const candidate=yy*n+xx;if(field[candidate]<field[next])next=candidate;
  }
  waypoint=holRiftPoint(next);
 }
 const distance=Math.hypot(unit.x-waypoint.x,unit.y-waypoint.y),f=Math.min(1,speed/(distance||1));
 const next={x:unit.x+(waypoint.x-unit.x)*f,y:unit.y+(waypoint.y-unit.y)*f};
 if(holRiftClear(unit,next,rift))Object.assign(unit,next);
 else Object.assign(unit,holRiftPoint(holRiftCell(unit)));
}
const holRiftImages=new Map();
function holRiftImage(path){
 if(typeof Image!=="function")return null;
 if(!holRiftImages.has(path)){
  const image=new Image();image.onload=()=>{if(holLiveSession?.world)holDrawLiveMap(holLiveSession,1);};image.src=path;holRiftImages.set(path,image);
 }
 return holRiftImages.get(path);
}
function holRiftDrawIcon(context,name,x,y,size,side=null){
 const image=holRiftImage("assets/riot-map11/"+name+".png");
 if(side!==null){context.fillStyle=side?"#ef476fbb":"#459cffff";context.beginPath();context.arc(x,y,size*.48,0,Math.PI*2);context.fill();}
 if(image?.complete&&image.naturalWidth)context.drawImage(image,x-size/2,y-size/2,size,size);
}
