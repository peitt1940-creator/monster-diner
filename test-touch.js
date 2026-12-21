// Regression tests for native-touch and pointer-only input paths.
// A minimal DOM/event harness verifies handlers, not Safari's physical gesture recognizer.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const template=fs.readFileSync(__dirname+'/index.template','utf8');
const source=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
function events(target={}){
 const listeners={};
 target.addEventListener=(type,fn,options)=>{(listeners[type]||=[]).push({fn,options});};
 target.fire=(type,fields={})=>{const e={type,cancelable:true,defaultPrevented:false,preventDefault(){this.defaultPrevented=true;},...fields};for(const {fn} of listeners[type]||[])fn(e);if(typeof target['on'+type]==='function')target['on'+type](e);return e;};
 target.listeners=listeners;return target;
}
function classes(){const s=new Set();return {add:k=>s.add(k),remove:k=>s.delete(k),contains:k=>s.has(k),toggle(k,value){if(value)s.add(k);else s.delete(k);}};}
function makeGame(touch){
 const nodes={},dynamic=new Set();let nextFrame,now=0,selectionClears=0;
 function make(id,attrs){
  const el=events({id,style:{},classList:classes(),hidden:attrs.includes(' hidden'),value:'',textContent:'',disabled:false,
    getBoundingClientRect(){return {left:0,top:0,width:140,height:140};},
    setPointerCapture(id){this.captured=id;},hasPointerCapture(id){return this.captured===id;},releasePointerCapture(){this.captured=null;},
    get innerHTML(){return this.markup||'';},set innerHTML(html){this.markup=html;if(id==='modal'){for(const key of dynamic)delete nodes[key];dynamic.clear();parse(html,true);}}});
  return el;
 }
 function parse(html,dyn=false){for(const m of html.matchAll(/<[^>]*?\bid="([^"]+)"[^>]*>/g)){nodes[m[1]]=make(m[1],m[0]);if(dyn)dynamic.add(m[1]);}}
 parse(template);
 const body={classList:classes()},document=events({body,hidden:false,getElementById:id=>nodes[id]||null,querySelectorAll:()=>[]});
 const selection={isCollapsed:false,removeAllRanges(){selectionClears++;this.isCollapsed=true;}};
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 const win=events({document,URL,URLSearchParams,location:new URL('https://example.test/'),sessionStorage:storage,localStorage:storage,performance:{now:()=>now},navigator:{maxTouchPoints:touch?5:0},
  getSelection:()=>selection,requestAnimationFrame(fn){nextFrame=fn;},setInterval(){},drawKitchen(){},innerWidth:390,innerHeight:844,confirm:()=>true,alert(){}});
 if(touch){win.ontouchstart=null;win.TouchEvent=function(){};}
 win.window=win;vm.createContext(win);vm.runInContext(source('engine.js'),win);vm.runInContext(source('client.js'),win);
 const frame=()=>{now+=50;nextFrame(now);};
 return {win,document,body,nodes,selection,selectionClears:()=>selectionClears,frame,player:()=>win.__kitchenTest.state.players.local,state:()=>win.__kitchenTest.state};
}
const touch=(identifier,x,y)=>({identifier,clientX:x,clientY:y});
const event=(changed,touches=changed)=>({changedTouches:changed,touches});
function checkGameGuard(game){
 const {document,body,nodes}=game;
 assert.equal(body.classList.contains('game-playing'),false);
 assert.equal(document.fire('contextmenu').defaultPrevented,false);
 assert.equal(document.fire('gesturestart').defaultPrevented,false);
 nodes.solo.fire('click');
 assert(body.classList.contains('game-playing'));
 assert.equal(game.selectionClears(),1);
 for(const name of ['contextmenu','selectstart','dragstart','dblclick','gesturestart','gesturechange','gestureend'])assert(document.fire(name).defaultPrevented,name);
 assert(document.fire('touchstart',event([touch(1,0,0),touch(2,0,0)])).defaultPrevented);
 assert(nodes.joy.listeners.touchstart.every(x=>x.options.passive===false));
}
{
 const g=makeGame(true),{nodes,win,document,body}=g;checkGameGuard(g);
 const p=g.player();p.x=172;p.y=212;
 const left=touch(10,105,70),right=touch(11,70,70);
 // On an iOS-style browser PointerEvents can precede TouchEvents.
 nodes.joy.fire('pointerdown',{pointerType:'touch',pointerId:1,clientX:105,clientY:70});
 assert(nodes.joy.fire('touchstart',event([left])).defaultPrevented);
 assert(nodes.joy.classList.contains('held'));
 assert(win.fire('touchmove',event([left])).defaultPrevented);
 nodes.action.fire('pointerdown',{pointerType:'touch',pointerId:2,clientX:70,clientY:70});
 assert(nodes.action.fire('touchstart',event([right],[left,right])).defaultPrevented);
 assert.equal(p.hand.kind,'tomato');
 assert.notEqual(g.state().notice,'一次只能拿一件食材'); // no duplicate touch action
 const before=p.x;g.frame();assert(p.x>before);
 win.fire('touchend',event([right],[left]));assert(nodes.joy.classList.contains('held'));
 const before2=p.x;g.frame();assert(p.x>before2);
 win.fire('touchend',event([left],[]));assert(!nodes.joy.classList.contains('held'));
 const last=p.x;g.frame();assert.equal(p.x,last);
 nodes.joy.fire('touchstart',event([left]));win.fire('touchcancel',event([left],[]));assert(!nodes.joy.classList.contains('held'));
 nodes.joy.fire('touchstart',event([left]));win.fire('blur');assert(!nodes.joy.classList.contains('held'));
 nodes.help.fire('click');assert(!body.classList.contains('game-playing'));assert(!document.fire('contextmenu').defaultPrevented);assert(!document.fire('gesturestart').defaultPrevented);
 nodes.closeHelp.fire('click');assert(body.classList.contains('game-playing'));
 console.log('Native touch: long-press, zoom, two-thumb action, release/cancel, and overlay guards OK');
}
{
 const g=makeGame(false),{nodes,win}=g;checkGameGuard(g);
 const p=g.player();p.x=172;p.y=212;
 assert(nodes.joy.fire('pointerdown',{pointerType:'touch',pointerId:9,clientX:105,clientY:70}).defaultPrevented);
 assert.equal(nodes.joy.captured,9);
 nodes.action.fire('pointerdown',{pointerType:'touch',pointerId:10,clientX:70,clientY:70});assert.equal(p.hand.kind,'tomato');
 win.fire('pointerup',{pointerId:10});assert(nodes.joy.classList.contains('held'));
 const before=p.x;g.frame();assert(p.x>before);
 win.fire('pointercancel',{pointerId:9});assert(!nodes.joy.classList.contains('held'));
 assert.equal(nodes.joy.captured,null);
 nodes.joy.fire('pointerdown',{pointerType:'mouse',pointerId:12,button:0,clientX:105,clientY:70});
 win.fire('pointerup',{pointerId:12});assert(!nodes.joy.classList.contains('held'));
 console.log('Pointer-only: capture, second finger, cancellation and mouse input OK');
}
