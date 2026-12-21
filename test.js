const assert=require('node:assert/strict'),K=require('./engine');
for(let map=0;map<3;map++){const g=K.create(map),p=K.addPlayer(g,'a','測試廚師');K.start(g);const at=(type,kind)=>{let s=g.stations.find(s=>s.type===type&&(!kind||s.kind===kind));p.x=s.x+s.w/2;p.y=s.y+s.h+22;assert.equal(K.near(g,p).id,s.id);return s;};const act=(type,kind)=>{at(type,kind);K.act(g,'a');};const wait=t=>{for(let i=0;i<t*20;i++)K.tick(g,.05);};const prep=k=>{act('source',k);assert.equal(p.hand.kind,k);act('prep');wait(1.5);act('prep');assert.equal(p.hand.stage,'chopped');};g.orders=[{id:1,recipe:'soup',left:82,max:82,monster:0},{id:2,recipe:'burger',left:82,max:82,monster:0},{id:3,recipe:'salad',left:82,max:82,monster:0}];prep('mushroom');act('stove');wait(4.1);act('stove');assert.equal(p.hand.stage,'cooked');act('assembly');prep('tomato');act('assembly');act('assembly');assert.equal(p.hand.dish,'soup');act('serve');assert.equal(g.served,1);prep('meat');act('stove');wait(4.1);act('stove');act('assembly');prep('lettuce');act('assembly');act('assembly');act('serve');assert.equal(g.served,2);prep('tomato');act('assembly');prep('lettuce');act('assembly');act('assembly');act('serve');assert.equal(g.served,3);assert(g.score>100);prep('meat');act('stove');wait(15);assert.equal(g.stations.find(s=>s.type==='stove').item.stage,'burnt');act('stove');act('bin');assert.equal(p.hand,null);wait(150);assert.equal(g.phase,'results');K.start(g);assert.equal(g.score,0);assert.equal(g.phase,'playing');console.log('map',map,'three recipes, burning, disposal, result, replay OK');}

// V1.4 regression tests, including walking to work stations in all new layouts.
const step=8;
function pathTo(g,p,target){
 const key=(x,y)=>x+','+y,queue=[[0,0]],prev=new Map([['0,0',null]]);
 let found=null;
 for(let i=0;i<queue.length;i++){const [ix,iy]=queue[i],x=p.x+ix*step,y=p.y+iy*step;if(K.near(g,{x,y})?.id===target.id){found=[ix,iy];break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=ix+dx,ny=iy+dy,k=key(nx,ny);if(prev.has(k)||K.collides(g,p.x+nx*step,p.y+ny*step))continue;prev.set(k,[ix,iy]);queue.push([nx,ny]);}
 }
 if(!found)return null;const points=[];let cur=found;while(cur[0]||cur[1]){points.push(cur);cur=prev.get(key(...cur));}return points.reverse();
}
function go(g,p,target){const path=pathTo(g,p,target);assert(path,'unreachable station '+target.id+' map '+g.map);let i=0,j=0;for(const [x,y] of path){p.dx=x-i;p.dy=y-j;K.tick(g,step/190);i=x;j=y;}p.dx=0;p.dy=0;assert.equal(K.near(g,p)?.id,target.id);}
function wait(g,t){for(let i=0;i<Math.ceil(t*20);i++)K.tick(g,.05);}
function station(g,type,kind){return g.stations.find(s=>s.type===type&&(kind===undefined||s.kind===kind));}
function setOrder(g,k){g.orders=[{id:999,recipe:k,left:145,max:145,monster:0}];}
function prepAt(g,p,k){go(g,p,station(g,'source',k));K.act(g,p.id);assert.equal(p.hand.kind,k);go(g,p,station(g,'prep'));K.act(g,p.id);wait(g,1.5);K.act(g,p.id);assert.equal(p.hand.stage,'chopped');}
function stoveAt(g,p){go(g,p,station(g,'stove'));K.act(g,p.id);wait(g,4.1);K.act(g,p.id);assert.equal(p.hand.stage,'cooked');}
for(let map=3;map<6;map++){
 const g=K.create(map);for(let i=0;i<6;i++){const p=K.addPlayer(g,'p'+i,'Chef '+i);assert(!K.collides(g,p.x,p.y));}
 K.start(g);for(const p of Object.values(g.players))assert(!K.collides(g,p.x,p.y));
 for(const s of g.stations){const from=Object.values(g.players).find(p=>map!==5||K.floor(p.x)===K.floor(s.x+s.w/2));assert(pathTo(g,from,s),'unreachable station map '+map+' '+s.id);}
 console.log('map',map,'all stations reachable and six spawn points safe');
}
for(const recipe of K.allRecipeKeys(3)){
 const g=K.create(3),p=K.addPlayer(g,'p','Chef');K.start(g);g.nextEvent=999;setOrder(g,recipe);
 for(const need of K.recipes[recipe].needs){
  const [k,stage]=need.split(':');if(stage==='raw'){go(g,p,station(g,'source',k));K.act(g,p.id);}else{prepAt(g,p,k);if(stage==='cooked')stoveAt(g,p);}
  go(g,p,station(g,'assembly'));K.act(g,p.id);assert.equal(p.hand,null);
 }
 K.act(g,p.id);assert.equal(p.hand?.dish,recipe);go(g,p,station(g,'serve'));K.act(g,p.id);assert.equal(g.served,1);assert(g.time>0);
 console.log('dessert complete by walking:',recipe,'elapsed',g.elapsed.toFixed(1));
}
{
 const g=K.create(3);K.addPlayer(g,'p','Chef');K.start(g);assert(g.orders.every(o=>K.menuKeys(g).includes(o.recipe)));const old={...g.orders[0],left:80};g.orders=[old];g.elapsed=49.99;g.orderClock=99;g.nextEvent=999;K.tick(g,.04);assert.equal(g.menuPhase,1);assert(g.orders.includes(old));assert(g.orders.slice(1).every(o=>['cocoaMilk','nebula'].includes(o.recipe)));g.elapsed=99.99;K.tick(g,.04);assert.equal(g.menuPhase,2);assert.equal(K.menuKeys(g).length,4);K.start(g);assert.equal(g.menuPhase,0);
}
{
 const g=K.create(4),p=K.addPlayer(g,'p','Chef');K.start(g);g.nextEvent=999;
 const station0=g.stations.find(s=>s.slot===0),station1=g.stations.find(s=>s.slot===1);station0.item={kind:'lettuce',stage:'chopped'};station1.item={kind:'mushroom',stage:'chopped'};station1.timer=4;const first=[station0.x,station0.y];p.x=station0.x+station0.w+23;p.y=station0.y+30;p.hand={kind:'tomato',stage:'raw'};g.elapsed=24.99;K.tick(g,.04);assert(g.shift.moving);wait(g,1.7);assert.equal(g.shift.step,1);assert.notDeepEqual([station0.x,station0.y],first);assert.equal(station0.item.kind,'lettuce');assert.equal(station1.item.kind,'mushroom');assert.equal(p.hand.kind,'tomato');assert(!K.collides(g,p.x,p.y));assert(station1.timer<4);
 for(let cycle=1;cycle<6;cycle++){for(const s of g.stations)assert(pathTo(g,p,s),'unreachable after shift '+cycle+' '+s.id);if(cycle===5)break;g.elapsed=g.shift.next-.01;K.tick(g,.04);wait(g,1.7);assert(!K.collides(g,p.x,p.y));}
 K.start(g);assert.equal(g.shift.step,0);assert.deepEqual([g.stations.find(s=>s.slot===0).x,g.stations.find(s=>s.slot===0).y],first);
 console.log('clockwork shifts, preserved items, timers and safe relocation: OK');
}
{
 const g=K.create(5),p=K.addPlayer(g,'p','Chef'),q=K.addPlayer(g,'q','Chef 2');K.start(g);g.nextEvent=999;assert.equal(K.floor(p.x),1);assert.equal(K.floor(q.x),2);assert(K.collides(g,500,345));
 const portal=f=>g.stations.find(s=>s.type==='portal'&&s.floor===f),relay=f=>g.stations.find(s=>s.type==='relay'&&s.floor===f);
 setOrder(g,'soup');prepAt(g,p,'mushroom');go(g,p,relay(1));K.act(g,p.id);assert.equal(p.hand,null);assert.equal(g.relay.kind,'mushroom');go(g,q,relay(2));K.act(g,q.id);assert.equal(g.relay,null);assert.equal(q.hand.kind,'mushroom');stoveAt(g,q);go(g,q,station(g,'assembly'));K.act(g,q.id);
 prepAt(g,p,'tomato');go(g,p,portal(1));K.act(g,p.id);assert.equal(K.floor(p.x),2);assert.equal(p.hand.kind,'tomato');go(g,p,station(g,'assembly'));K.act(g,p.id);K.act(g,p.id);assert.equal(p.hand.dish,'soup');go(g,p,station(g,'serve'));K.act(g,p.id);assert.equal(g.served,1);go(g,p,portal(2));K.act(g,p.id);assert.equal(K.floor(p.x),1);assert(!K.collides(g,p.x,p.y));
 K.start(g);assert.equal(g.relay,null);assert.equal(K.floor(p.x),1);console.log('wormhole two-floor relay, movement, cooking, serving, return and replay: OK');
}
{
 const g=K.create(5),p=K.addPlayer(g,'p','Solo');K.start(g);g.nextEvent=999;setOrder(g,'salad');
 for(const k of ['tomato','lettuce']){prepAt(g,p,k);go(g,p,g.stations.find(s=>s.type==='portal'&&s.floor===1));K.act(g,p.id);go(g,p,station(g,'assembly'));K.act(g,p.id);if(k==='tomato'){go(g,p,g.stations.find(s=>s.type==='portal'&&s.floor===2));K.act(g,p.id);}}
 K.act(g,p.id);assert.equal(p.hand.dish,'salad');go(g,p,station(g,'serve'));K.act(g,p.id);assert.equal(g.served,1);console.log('wormhole solo full dish by walking: OK');
}
{
 const g=K.create(4),p=K.addPlayer(g,'p','Chef');K.start(g);g.nextEvent=999;setOrder(g,'soup');prepAt(g,p,'mushroom');stoveAt(g,p);const a=station(g,'assembly');go(g,p,a);K.act(g,p.id);assert.equal(a.parts[0].kind,'mushroom');
 // Reconfigure while the assembly table holds the first ingredient.
 g.elapsed=24.99;K.tick(g,.04);wait(g,1.7);assert.equal(a.parts[0].kind,'mushroom');prepAt(g,p,'tomato');go(g,p,a);K.act(g,p.id);K.act(g,p.id);assert.equal(p.hand.dish,'soup');go(g,p,station(g,'serve'));K.act(g,p.id);assert.equal(g.served,1);console.log('clockwork complete a dish across a cabinet shift: OK');
}
