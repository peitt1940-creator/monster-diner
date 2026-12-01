(function(root){
'use strict';
const W=1000,H=620, LIMIT=150, COLORS=['#f5aa67','#67c9c0','#b6a1f1','#f4cf66','#ed849d','#8ac578'];
const ingredients={tomato:{name:'番茄',icon:'🍅',color:'#ef6659'},lettuce:{name:'生菜',icon:'🥬',color:'#8fd184'},mushroom:{name:'菇菇',icon:'🍄',color:'#e5b6a5'},meat:{name:'肉排',icon:'🥩',color:'#cc6577'}};
const recipes={soup:{name:'熔岩菇菇湯',icon:'🍲',needs:['mushroom:cooked','tomato:chopped'],points:32},burger:{name:'獨眼怪漢堡',icon:'🍔',needs:['meat:cooked','lettuce:chopped'],points:36},salad:{name:'月光沙拉',icon:'🥗',needs:['tomato:chopped','lettuce:chopped'],points:24}};
const labels={source:'取食材',prep:'切菜台',stove:'爐灶',assembly:'組盤台',serve:'出餐口',bin:'廚餘桶'};
const maps=[{name:'午夜餐車',desc:'經典環形動線',theme:'night'},{name:'珊瑚海餐廳',desc:'中央雙島、左右分流',theme:'ocean'},{name:'火山快餐店',desc:'狹窄通道，火力與速度',theme:'lava'}];
function stations(map){const out=[];const add=(type,x,y,w=94,h=64,kind)=>out.push({id:'s'+out.length,type,x,y,w,h,kind,item:null,parts:[],timer:0});
const sources=['tomato','lettuce','mushroom','meat']; sources.forEach((k,i)=>add('source',125+i*107,126,94,64,k));
if(map===1){add('serve',690,126,184,64);add('prep',125,400);add('prep',236,400);add('stove',395,275);add('stove',506,275);add('assembly',675,400);add('assembly',786,400);add('bin',786,126); out.find(s=>s.type==='serve').w=85;}
else if(map===2){add('stove',565,126);add('serve',670,126,204);add('prep',125,390);add('prep',236,390);add('stove',405,390);add('assembly',600,390);add('assembly',711,390);add('bin',795,490,80,56);}
else {add('serve',690,126,184);add('prep',280,302);add('prep',387,302);add('stove',505,302);add('stove',612,302);add('assembly',125,478);add('assembly',236,478);add('bin',786,478);}
return out;}
const copy=x=>JSON.parse(JSON.stringify(x));
function create(map=0){return {map,phase:'lobby',players:{},stations:stations(map),orders:[],score:0,served:0,missed:0,combo:0,time:LIMIT,elapsed:0,orderClock:0,event:null,nextEvent:31,seq:0,notice:'',noticeTime:0,history:[],seed:Math.floor(Math.random()*2147483646)+1};}
function rand(g){g.seed=(g.seed*16807)%2147483647;return g.seed/2147483647;}
function addPlayer(g,id,name){if(g.players[id])return g.players[id];const i=Object.keys(g.players).length; if(i>=6)return null;return g.players[id]={id,name:String(name||'廚師').slice(0,12),color:COLORS[i],x:160+(i%6)*120,y:238,dir:1,dx:0,dy:0,hand:null,served:0,lastAction:0,active:true};}
function say(g,msg){g.notice=msg;g.noticeTime=3;}
function addOrder(g){const types=Object.keys(recipes);const k=types[Math.floor(rand(g)*types.length)];const max=Object.keys(g.players).length>2?65:82;g.orders.push({id:++g.seq,recipe:k,left:max,max,monster:Math.floor(rand(g)*6)});}
function start(g){g.phase='playing';g.stations=stations(g.map);g.orders=[];g.score=0;g.served=0;g.missed=0;g.combo=0;g.elapsed=0;g.time=LIMIT;g.orderClock=0;g.event=null;g.nextEvent=31;g.seq=0;g.history=[];Object.values(g.players).forEach((p,i)=>{p.x=160+(i%6)*120;p.y=238;p.hand=null;p.dx=0;p.dy=0;p.served=0;});addOrder(g);addOrder(g);say(g,'怪獸客人上門啦！');}
function distance(p,s){const x=Math.max(s.x,Math.min(p.x,s.x+s.w)),y=Math.max(s.y,Math.min(p.y,s.y+s.h));return Math.hypot(p.x-x,p.y-y);}
function near(g,p){let best=null,dist=39;for(const s of g.stations){const d=distance(p,s);if(d<dist){dist=d;best=s;}}return best;}
function handName(h){if(!h)return '空手';if(h.dish)return recipes[h.dish].name;if(h.stage==='burnt')return '燒焦的'+ingredients[h.kind].name;return ({raw:'',chopped:'切好的',cooked:'煮熟的'}[h.stage]||'')+ingredients[h.kind].name;}
function itemKey(h){return h.kind+':'+h.stage;}
function match(parts){return Object.keys(recipes).find(k=>recipes[k].needs.length===parts.length&&recipes[k].needs.every(n=>parts.some(p=>itemKey(p)===n)));}
function prompt(g,p){const s=near(g,p),h=p.hand;if(!s)return '靠近工作台';if(s.type==='source')return h?'先放下手中物品':'取'+ingredients[s.kind].name;if(s.type==='prep')return s.item?(s.timer>0?'切菜中…':h?'需要空手':'取切好的食材'):'放上生食材';if(s.type==='stove')return s.item?(s.timer>0?'烹煮中…':h?'需要空手':'取出鍋中食材'):'放上切好的肉／菇';if(s.type==='assembly')return s.item?'端走完成餐點':h?'放入食材':'取回食材';if(s.type==='serve')return '送餐';return '丟棄手中物品';}
function act(g,id){if(g.phase!=='playing')return;const p=g.players[id];if(!p)return;const s=near(g,p),h=p.hand;if(!s){say(g,'靠近工作台再操作');return;}const fail=m=>say(g,m);
if(s.type==='source'){if(h)return fail('一次只能拿一件食材');p.hand={kind:s.kind,stage:'raw'};}
if(s.type==='prep'){if(s.item){if(s.timer>0)return fail('還在切菜！');if(h)return fail('空手才能拿取');p.hand=s.item;s.item=null;}else{if(!h||h.dish||h.stage!=='raw')return fail('切菜台需要生食材');s.item=h;p.hand=null;s.timer=1.4;}}
if(s.type==='stove'){if(s.item){if(s.timer>0)return fail('還沒煮熟！');if(h)return fail('空手才能取鍋');p.hand=s.item;s.item=null;s.timer=0;s.burn=0;}else{if(!h||h.dish||h.stage!=='chopped'||!['meat','mushroom'].includes(h.kind))return fail('只有切好的肉排和菇菇可以下鍋');s.item=h;p.hand=null;s.timer=4;s.burn=0;}}
if(s.type==='assembly'){if(s.item){if(h)return fail('空手才能端餐');p.hand=s.item;s.item=null;}else if(!h){if(s.parts.length)p.hand=s.parts.pop();else return fail('先準備食材');}else{if(h.dish||!Object.values(recipes).some(r=>r.needs.includes(itemKey(h))))return fail('這個食材還不能組盤');const candidate=[...s.parts,h];if(!Object.values(recipes).some(r=>candidate.every(c=>r.needs.includes(itemKey(c)))&&new Set(candidate.map(itemKey)).size===candidate.length))return fail('搭配不合，空手可取回食材');s.parts.push(h);p.hand=null;const dish=match(s.parts);if(dish){s.item={dish};s.parts=[];say(g,recipes[dish].name+'完成！');}}}
if(s.type==='serve'){if(!h||!h.dish)return fail('出餐口只收完成的餐點');const i=g.orders.findIndex(o=>o.recipe===h.dish);if(i<0)return fail('目前沒有客人點這道菜');const o=g.orders.splice(i,1)[0];g.combo++;const bonus=Math.min(15,(g.combo-1)*3),pts=recipes[h.dish].points+Math.floor(8*o.left/o.max)+bonus;g.score+=pts;g.served++;p.served++;g.history.push({dish:h.dish,points:pts,player:p.name});p.hand=null;say(g,'出餐成功！ +'+pts+(bonus?'（連擊＋'+bonus+'）':''));}
if(s.type==='bin'){if(!h)return fail('手上沒有東西');p.hand=null;say(g,'已清理食材');}}
function collides(g,x,y){if(x<113||x>887||y<108||y>565)return true;return g.stations.some(s=>x>s.x-10&&x<s.x+s.w+10&&y>s.y-10&&y<s.y+s.h+10);}
function tick(g,dt){if(g.phase!=='playing')return;g.elapsed+=dt;g.time=Math.max(0,LIMIT-g.elapsed);if(g.noticeTime>0)g.noticeTime-=dt;
if(g.event){g.event.left-=dt;if(g.event.left<=0){g.event=null;say(g,'廚房恢復正常！');}}if(g.elapsed>=g.nextEvent){g.nextEvent+=35;const kinds=['rush','slippery','blackout'];const kind=kinds[Math.floor(rand(g)*3)];g.event={kind,left:10};if(kind==='rush'&&g.orders.length<4)addOrder(g);say(g,{rush:'客人暴增！',slippery:'地板打滑！移動速度變快',blackout:'停電！爐灶暫停加熱'}[kind]);}
const speed=g.event?.kind==='slippery'?235:190;Object.values(g.players).forEach(p=>{let {dx,dy}=p;if(!p.active)return;const n=Math.hypot(dx,dy)||1;dx=dx/n*Math.min(1,n);dy=dy/n*Math.min(1,n);if(dx)p.dir=dx>0?1:-1;const x=p.x+dx*speed*dt,y=p.y+dy*speed*dt;if(!collides(g,x,p.y))p.x=x;if(!collides(g,p.x,y))p.y=y;});
for(const s of g.stations){if(!s.item)continue;if(s.timer>0){if(s.type==='stove'&&g.event?.kind==='blackout')continue;s.timer-=dt;if(s.timer<=0){s.timer=0;s.item.stage=s.type==='prep'?'chopped':'cooked';if(s.type==='stove')s.burn=10;}}else if(s.type==='stove'&&s.item.stage==='cooked'){s.burn-=dt;if(s.burn<=0){s.item.stage='burnt';say(g,'有一鍋燒焦了！');}}}
for(const o of g.orders)o.left-=dt;const expired=g.orders.filter(o=>o.left<=0).length;if(expired){g.orders=g.orders.filter(o=>o.left>0);g.missed+=expired;g.combo=0;g.score=Math.max(0,g.score-8*expired);say(g,'有客人等不及離開了！');}
g.orderClock+=dt;const interval=g.event?.kind==='rush'?6:13;if(g.orderClock>=interval&&g.orders.length<4){g.orderClock=0;addOrder(g);}if(!g.orders.length){addOrder(g);g.orderClock=0;}
if(g.time<=0){g.phase='results';Object.values(g.players).forEach(p=>{p.dx=0;p.dy=0;});}}
function goals(g){const n=Object.keys(g.players).length;return [n>1?65:35,n>1?145:80,n>1?230:130].map(v=>Math.round(v*(n>2?1+(n-2)*.38:1)));}
const api={W,H,LIMIT,COLORS,ingredients,recipes,labels,maps,create,addPlayer,start,near,prompt,act,tick,goals,handName,copy};if(typeof module!=='undefined')module.exports=api;else root.Kitchen=api;
})(typeof window!=='undefined'?window:globalThis);
