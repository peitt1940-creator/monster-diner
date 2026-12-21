(function(root){
'use strict';
const W=1000,H=620,LIMIT=150,COLORS=['#f5aa67','#67c9c0','#b6a1f1','#f4cf66','#ed849d','#8ac578'];
const ingredients={
 tomato:{name:'番茄',icon:'🍅',color:'#ef6659'},lettuce:{name:'生菜',icon:'🥬',color:'#8fd184'},
 mushroom:{name:'菇菇',icon:'🍄',color:'#e5b6a5',hot:true},meat:{name:'肉排',icon:'🥩',color:'#cc6577',hot:true},
 berry:{name:'星莓',icon:'🍓',color:'#f284ac'},peach:{name:'蜜桃',icon:'🍑',color:'#ffc084'},
 cocoa:{name:'可可',icon:'🍫',color:'#a4776a',hot:true},milk:{name:'鮮奶',icon:'🥛',color:'#f5eadb'}
};
const recipes={
 soup:{name:'熔岩菇菇湯',icon:'🍲',needs:['mushroom:cooked','tomato:chopped'],points:32},
 burger:{name:'獨眼怪漢堡',icon:'🍔',needs:['meat:cooked','lettuce:chopped'],points:36},
 salad:{name:'月光沙拉',icon:'🥗',needs:['tomato:chopped','lettuce:chopped'],points:24},
 berryShake:{name:'星莓奶昔',icon:'🍓',needs:['berry:chopped','milk:raw'],points:28},
 peachMilk:{name:'蜜桃雲朵杯',icon:'🍑',needs:['peach:chopped','milk:raw'],points:28},
 cocoaMilk:{name:'熔心可可',icon:'☕',needs:['cocoa:cooked','milk:raw'],points:38},
 nebula:{name:'三色星雲聖代',icon:'🍨',needs:['berry:chopped','peach:chopped','cocoa:cooked'],points:58}
};
const labels={source:'取食材',prep:'切菜台',stove:'爐灶',assembly:'組盤台',serve:'出餐口',bin:'廚餘桶',portal:'蟲洞',relay:'傳送箱'};
const maps=[
 {name:'午夜餐車',desc:'經典環形動線',theme:'night',hint:'經典：熟悉取材、切菜、烹煮與出餐。'},
 {name:'珊瑚海餐廳',desc:'中央雙島、左右分流',theme:'ocean',hint:'分工：兩側工作台適合分隊處理。'},
 {name:'火山快餐店',desc:'狹窄通道，火力與速度',theme:'lava',hint:'速度：走位與爐灶使用是關鍵。'},
 {name:'星糖甜點工坊',desc:'換季菜單・三料甜點',theme:'sweets',hint:'每 50 秒更換新訂單菜單；舊訂單仍可完成。鮮奶可直接組盤。'},
 {name:'發條旋轉廚房',desc:'工作台定時移位',theme:'clockwork',hint:'每 25 秒六座工作台沿環形軌道滑動換位；移動前有倒數，食材與進度不會消失。'},
 {name:'星門雙層餐廳',desc:'雙樓層・蟲洞與傳送箱',theme:'wormhole',hint:'1F 取材與切菜，2F 烹煮、組盤與出餐；靠近蟲洞按操作鍵穿越，傳送箱可跨樓層交接。'}
];
const classic=['soup','burger','salad'],dessert=['berryShake','peachMilk','cocoaMilk','nebula'];
const menuStages=[['berryShake','peachMilk'],['cocoaMilk','nebula'],dessert];
// Six equally spaced stops around the clockwork kitchen. Station identities travel with their contents.
const shiftSlots=[[235,260],[450,260],[665,260],[665,422],[450,422],[235,422]];
const SHIFT_INTERVAL=25,SHIFT_DURATION=1.6;
function allRecipeKeys(map){return map===3?dessert:classic;}
function menuKeys(g){return g.map===3?menuStages[Math.min(2,Math.floor(g.elapsed/50))]:classic;}
function menuStage(g){return Math.min(2,Math.floor(g.elapsed/50));}
function validMap(map){return Number.isInteger(map)&&map>=0&&map<maps.length;}
function stations(map){
 const out=[];const add=(type,x,y,w=94,h=64,kind,extra={})=>out.push({id:'s'+out.length,type,x,y,w,h,kind,item:null,parts:[],timer:0,...extra});
 const sources=map===3?['berry','peach','cocoa','milk']:['tomato','lettuce','mushroom','meat'];
 if(map===5){
  sources.slice(0,3).forEach((k,i)=>add('source',125+i*110,126,94,64,k));
  add('source',125,268,94,64,'meat');add('bin',235,268,80,64);
  add('prep',125,426);add('prep',235,426);
  add('portal',368,272,82,64,undefined,{floor:1});add('relay',350,426,94,64,undefined,{floor:1});
  add('stove',545,126);add('stove',655,126);add('serve',770,126);
  add('portal',545,272,82,64,undefined,{floor:2});add('bin',770,272,80,64);
  add('relay',545,426,94,64,undefined,{floor:2});add('assembly',655,426);add('assembly',770,426);
  return out;
 }
 sources.forEach((k,i)=>add('source',125+i*107,126,94,64,k));
 if(map===1){add('serve',690,126,184,64);add('prep',125,400);add('prep',236,400);add('stove',395,275);add('stove',506,275);add('assembly',675,400);add('assembly',786,400);add('bin',786,126);out.find(s=>s.type==='serve').w=85;}
 else if(map===2){add('stove',565,126);add('serve',670,126,204);add('prep',125,390);add('prep',236,390);add('stove',405,390);add('assembly',600,390);add('assembly',711,390);add('bin',795,490,80,56);}
 else if(map===3){add('serve',690,126,184);add('prep',235,285);add('prep',350,285);add('stove',530,285);add('stove',645,285);add('assembly',240,460);add('assembly',500,460);add('bin',786,460);}
 else if(map===4){add('serve',690,126,184);['prep','stove','assembly','prep','stove','assembly'].forEach((type,slot)=>{const [x,y]=shiftSlots[slot];add(type,x,y,94,64,undefined,{slot});});add('bin',786,496,80,56);}
 else {add('serve',690,126,184);add('prep',280,302);add('prep',387,302);add('stove',505,302);add('stove',612,302);add('assembly',125,478);add('assembly',236,478);add('bin',786,478);}
 return out;
}
const copy=x=>JSON.parse(JSON.stringify(x));
function create(map=0){if(!validMap(map))map=0;return {map,phase:'lobby',players:{},stations:stations(map),orders:[],score:0,served:0,missed:0,combo:0,time:LIMIT,elapsed:0,orderClock:0,event:null,nextEvent:31,seq:0,notice:'',noticeTime:0,history:[],seed:Math.floor(Math.random()*2147483646)+1,menuPhase:0,shift:map===4?{step:0,next:SHIFT_INTERVAL,moving:false,progress:0,warned:false}:null,relay:null};}
function rand(g){g.seed=(g.seed*16807)%2147483647;return g.seed/2147483647;}
function spawn(g,i){if(g.map===5){const xs=[178,586,288,696,398,814];return {x:xs[i%6],y:228};}return {x:160+(i%6)*120,y:238};}
function addPlayer(g,id,name){if(g.players[id])return g.players[id];const i=Object.keys(g.players).length;if(i>=6)return null;const p=g.players[id]={id,name:String(name||'廚師').slice(0,12),color:COLORS[i],...spawn(g,i),dir:1,dx:0,dy:0,hand:null,served:0,lastAction:0,active:true};relocate(g,p);return p;}
function say(g,msg){g.notice=msg;g.noticeTime=3;}
function addOrder(g){const types=menuKeys(g),k=types[Math.floor(rand(g)*types.length)],base=Object.keys(g.players).length>2?65:82,max=base+(g.map===5?15:k==='nebula'?15:0);g.orders.push({id:++g.seq,recipe:k,left:max,max,monster:Math.floor(rand(g)*6)});}
function start(g){
 g.phase='playing';g.stations=stations(g.map);g.orders=[];g.score=0;g.served=0;g.missed=0;g.combo=0;g.elapsed=0;g.time=LIMIT;g.orderClock=0;g.event=null;g.nextEvent=31;g.seq=0;g.history=[];g.menuPhase=0;g.shift=g.map===4?{step:0,next:SHIFT_INTERVAL,moving:false,progress:0,warned:false}:null;g.relay=null;
 Object.values(g.players).forEach((p,i)=>{Object.assign(p,spawn(g,i));p.hand=null;p.dx=0;p.dy=0;p.served=0;relocate(g,p);});
 addOrder(g);addOrder(g);say(g,'怪獸客人上門啦！');
}
function distance(p,s){const x=Math.max(s.x,Math.min(p.x,s.x+s.w)),y=Math.max(s.y,Math.min(p.y,s.y+s.h));return Math.hypot(p.x-x,p.y-y);}
function floor(x){return x<500?1:2;}
function near(g,p){let best=null,dist=39;for(const s of g.stations){if(g.map===5&&floor(p.x)!==floor(s.x+s.w/2))continue;const d=distance(p,s);if(d<dist){dist=d;best=s;}}return best;}
function handName(h){if(!h)return '空手';if(h.dish)return recipes[h.dish].name;if(h.stage==='burnt')return '燒焦的'+ingredients[h.kind].name;return ({raw:'',chopped:'切好的',cooked:'煮熟的'}[h.stage]||'')+ingredients[h.kind].name;}
function itemKey(h){return h.kind+':'+h.stage;}
function match(g,parts){return allRecipeKeys(g.map).find(k=>recipes[k].needs.length===parts.length&&recipes[k].needs.every(n=>parts.some(p=>itemKey(p)===n)));}
function prompt(g,p){
 const s=near(g,p),h=p.hand;if(!s)return '靠近工作台';
 if(s.slot!==undefined&&g.shift?.moving)return '工作台移動中';
 if(s.type==='portal')return '穿越蟲洞 → '+(s.floor===1?'2F':'1F');
 if(s.type==='relay')return g.relay?(h?'傳送箱已滿':'取出另一層送來的物品'):h?'傳送物品至另一層':'傳送箱空著';
 if(s.type==='source')return h?'先放下手中物品':'取'+ingredients[s.kind].name;
 if(s.type==='prep')return s.item?(s.timer>0?'切菜中…':h?'需要空手':'取切好的食材'):'放上生食材';
 if(s.type==='stove')return s.item?(s.timer>0?'烹煮中…':h?'需要空手':'取出鍋中食材'):g.map===3?'放上切好的可可':'放上切好的肉／菇';
 if(s.type==='assembly')return s.item?'端走完成餐點':h?'放入食材':'取回食材';
 if(s.type==='serve')return '送餐';return '丟棄手中物品';
}
function act(g,id){
 if(g.phase!=='playing')return;const p=g.players[id];if(!p)return;const s=near(g,p),h=p.hand;if(!s){say(g,'靠近工作台再操作');return;}const fail=m=>say(g,m);
 if(s.slot!==undefined&&g.shift?.moving)return fail('工作台正在移動，稍等一下！');
 if(s.type==='portal'){const target=g.stations.find(t=>t.type==='portal'&&t.floor!==s.floor);p.x=target.x+target.w/2;p.y=target.y+target.h+30;p.dx=0;p.dy=0;relocate(g,p);say(g,'已穿越至 '+target.floor+'F');return;}
 if(s.type==='relay'){if(h&&g.relay)return fail('傳送箱已滿，請先取出物品');if(h){g.relay=h;p.hand=null;say(g,'物品已傳送到另一層！');}else if(g.relay){p.hand=g.relay;g.relay=null;say(g,'已取出傳送物品');}else fail('傳送箱裡沒有物品');return;}
 if(s.type==='source'){if(h)return fail('一次只能拿一件食材');p.hand={kind:s.kind,stage:'raw'};}
 if(s.type==='prep'){if(s.item){if(s.timer>0)return fail('還在切菜！');if(h)return fail('空手才能拿取');p.hand=s.item;s.item=null;}else{if(!h||h.dish||h.stage!=='raw')return fail('切菜台需要生食材');if(h.kind==='milk')return fail('鮮奶不用切，直接組盤');s.item=h;p.hand=null;s.timer=1.4;}}
 if(s.type==='stove'){if(s.item){if(s.timer>0)return fail('還沒煮熟！');if(h)return fail('空手才能取鍋');p.hand=s.item;s.item=null;s.timer=0;s.burn=0;}else{if(!h||h.dish||h.stage!=='chopped'||!ingredients[h.kind]?.hot)return fail(g.map===3?'只有切好的可可可以下鍋':'只有切好的肉排和菇菇可以下鍋');s.item=h;p.hand=null;s.timer=4;s.burn=0;}}
 if(s.type==='assembly'){
  if(s.item){if(h)return fail('空手才能端餐');p.hand=s.item;s.item=null;}
  else if(!h){if(s.parts.length)p.hand=s.parts.pop();else return fail('先準備食材');}
  else{const candidates=allRecipeKeys(g.map).map(k=>recipes[k]);if(h.dish||!candidates.some(r=>r.needs.includes(itemKey(h))))return fail('這個食材還不能組盤');const candidate=[...s.parts,h];if(!candidates.some(r=>candidate.every(c=>r.needs.includes(itemKey(c)))&&new Set(candidate.map(itemKey)).size===candidate.length))return fail('搭配不合，空手可取回食材');s.parts.push(h);p.hand=null;const dish=match(g,s.parts);if(dish){s.item={dish};s.parts=[];say(g,recipes[dish].name+'完成！');}}
 }
 if(s.type==='serve'){if(!h||!h.dish)return fail('出餐口只收完成的餐點');const i=g.orders.findIndex(o=>o.recipe===h.dish);if(i<0)return fail('目前沒有客人點這道菜');const o=g.orders.splice(i,1)[0];g.combo++;const bonus=Math.min(15,(g.combo-1)*3),pts=recipes[h.dish].points+Math.floor(8*o.left/o.max)+bonus;g.score+=pts;g.served++;p.served++;g.history.push({dish:h.dish,points:pts,player:p.name});p.hand=null;say(g,'出餐成功！ +'+pts+(bonus?'（連擊＋'+bonus+'）':''));}
 if(s.type==='bin'){if(!h)return fail('手上沒有東西');p.hand=null;say(g,'已清理食材');}
}
function collides(g,x,y){if(x<113||x>887||y<108||y>565)return true;if(g.map===5&&x>475&&x<525)return true;return g.stations.some(s=>x>s.x-10&&x<s.x+s.w+10&&y>s.y-10&&y<s.y+s.h+10);}
// Position safety during shifting furniture and for late joiners. Keep carried items intact.
function relocate(g,p){
 if(!collides(g,p.x,p.y))return;
 const x=p.x,y=p.y,f=floor(x);
 for(let r=8;r<=840;r+=8){const steps=Math.max(8,Math.ceil(2*Math.PI*r/8));for(let i=0;i<steps;i++){const a=i*2*Math.PI/steps,nx=x+r*Math.cos(a),ny=y+r*Math.sin(a);if((g.map!==5||floor(nx)===f)&&!collides(g,nx,ny)){p.x=nx;p.y=ny;return;}}}
}
function updateChallenge(g,dt){
 if(g.map===3&&g.menuPhase!==menuStage(g)){g.menuPhase=menuStage(g);say(g,'新菜單上架！舊訂單仍可完成');}
 if(g.map!==4)return;
 const sh=g.shift;
 if(!sh.moving&&!sh.warned&&g.elapsed>=sh.next-5){sh.warned=true;say(g,'5 秒後工作台即將移位！');}
 if(!sh.moving&&g.elapsed>=sh.next){sh.moving=true;sh.progress=0;say(g,'發條轉動！工作台開始換位');}
 if(!sh.moving)return;
 sh.progress=Math.min(1,sh.progress+dt/SHIFT_DURATION);
 const t=sh.progress*sh.progress*(3-2*sh.progress);
 g.stations.filter(s=>s.slot!==undefined).forEach(s=>{const a=shiftSlots[(s.slot+sh.step)%6],b=shiftSlots[(s.slot+sh.step+1)%6];s.x=a[0]+(b[0]-a[0])*t;s.y=a[1]+(b[1]-a[1])*t;});
 Object.values(g.players).forEach(p=>relocate(g,p));
 if(sh.progress>=1){sh.step++;sh.next+=SHIFT_INTERVAL;sh.progress=0;sh.moving=false;sh.warned=false;say(g,'換位完成，繼續營業！');}
}
function tick(g,dt){
 if(g.phase!=='playing')return;g.elapsed+=dt;g.time=Math.max(0,LIMIT-g.elapsed);if(g.noticeTime>0)g.noticeTime-=dt;
 if(g.event){g.event.left-=dt;if(g.event.left<=0){g.event=null;say(g,'廚房恢復正常！');}}
 if(g.elapsed>=g.nextEvent){g.nextEvent+=35;const kinds=['rush','slippery','blackout'],kind=kinds[Math.floor(rand(g)*3)];g.event={kind,left:10};if(kind==='rush'&&g.orders.length<4)addOrder(g);say(g,{rush:'客人暴增！',slippery:'地板打滑！移動速度變快',blackout:'停電！爐灶暫停加熱'}[kind]);}
 updateChallenge(g,dt);
 const speed=g.event?.kind==='slippery'?235:190;
 Object.values(g.players).forEach(p=>{let {dx,dy}=p;if(!p.active)return;const n=Math.hypot(dx,dy)||1;dx=dx/n*Math.min(1,n);dy=dy/n*Math.min(1,n);if(dx)p.dir=dx>0?1:-1;const x=p.x+dx*speed*dt,y=p.y+dy*speed*dt;if(!collides(g,x,p.y))p.x=x;if(!collides(g,p.x,y))p.y=y;});
 for(const s of g.stations){if(!s.item)continue;if(s.timer>0){if(s.type==='stove'&&g.event?.kind==='blackout')continue;s.timer-=dt;if(s.timer<=0){s.timer=0;s.item.stage=s.type==='prep'?'chopped':'cooked';if(s.type==='stove')s.burn=10;}}else if(s.type==='stove'&&s.item.stage==='cooked'){s.burn-=dt;if(s.burn<=0){s.item.stage='burnt';say(g,'有一鍋燒焦了！');}}}
 for(const o of g.orders)o.left-=dt;const expired=g.orders.filter(o=>o.left<=0).length;if(expired){g.orders=g.orders.filter(o=>o.left>0);g.missed+=expired;g.combo=0;g.score=Math.max(0,g.score-8*expired);say(g,'有客人等不及離開了！');}
 g.orderClock+=dt;const interval=g.event?.kind==='rush'?6:13;if(g.orderClock>=interval&&g.orders.length<4){g.orderClock=0;addOrder(g);}if(!g.orders.length){addOrder(g);g.orderClock=0;}
 if(g.time<=0){g.phase='results';Object.values(g.players).forEach(p=>{p.dx=0;p.dy=0;});}
}
function goals(g){const n=Object.keys(g.players).length;return [n>1?65:35,n>1?145:80,n>1?230:130].map(v=>Math.round(v*(n>2?1+(n-2)*.38:1)));}
const api={W,H,LIMIT,COLORS,ingredients,recipes,labels,maps,shiftSlots,SHIFT_INTERVAL,SHIFT_DURATION,validMap,allRecipeKeys,menuKeys,menuStage,create,addPlayer,start,near,prompt,act,tick,goals,handName,copy,collides,floor};if(typeof module!=='undefined')module.exports=api;else root.Kitchen=api;
})(typeof window!=='undefined'?window:globalThis);
