(function(){const K=Kitchen;const palettes=[['#263a49','#354b57','#182a39','#cba474','#8db9b1'],['#254b58','#32606a','#133b4b','#a3d7ce','#e4a685'],['#4b3541','#65454a','#302532','#e8ad73','#e48163'],['#60465a','#73566c','#392d46','#f3c1aa','#dcb0e8'],['#354a47','#4a5d50','#212d2b','#c9a676','#9ec4a3'],['#293d5d','#3d5374','#202942','#9bbbe7','#cba1f4']];
function draw(canvas,g,me,now){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height, pal=palettes[g.map]||palettes[0];const player=g.players[me];const offset=w<1000?Math.max(0,Math.min(1000-w,(player?.x||500)-w/2)):0;c.setTransform(1,0,0,1,-offset,0);c.clearRect(offset,0,w,h);const round=(x,y,w,h,r=10)=>{c.beginPath();c.roundRect(x,y,w,h,r);};const rect=(x,y,w,h,r,fill,stroke)=>{round(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}};const ellipse=(x,y,rx,ry,fill)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();};const text=(s,x,y,size=14,color='#fff4db',weight=700)=>{c.fillStyle=color;c.font=`${weight} ${size}px system-ui, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);};const gradient=(x,y,x2,y2,a,b)=>{const q=c.createLinearGradient(x,y,x2,y2);q.addColorStop(0,a);q.addColorStop(1,b);return q;};const line=(x,y,x2,y2,color,width=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
const bg=c.createRadialGradient(500,250,40,500,280,650);bg.addColorStop(0,pal[0]);bg.addColorStop(1,'#111b29');c.fillStyle=bg;c.fillRect(0,0,1000,620);
for(let i=0;i<90;i++){let x=(i*173+11)%1000,y=(i*79+23)%620;ellipse(x,y,i%4===0?2:1,1,'#ffffff15');}
// Original themed decor, drawn locally with the existing miniature perspective.
if(g.map===3){for(let i=0;i<10;i++){const x=30+(i%2)*940,y=106+i*48;ellipse(x,y,10,10,'#e0abd63d');ellipse(x-3,y-3,3,3,'#ffdfeb55');}for(const x of [220,780]){text('✧',x,48,34,'#f6c6d9');}}
if(g.map===4){for(const x of [54,946])for(const y of [124,318,516]){c.save();c.translate(x,y);c.rotate(now/5000*(x===54?1:-1));for(let j=0;j<12;j++){c.rotate(Math.PI/6);rect(-4,-26,8,12,2,'#9a7951');}ellipse(0,0,21,21,'#9a7951');ellipse(0,0,12,12,'#233833');ellipse(0,0,5,5,'#c5ad79');c.restore();}}
if(g.map===5){for(let i=0;i<28;i++){const x=(i*137+29)%1000,y=(i*103+18)%620;const a=.45+.2*Math.sin(i+now/1100);c.globalAlpha=a;text(i%6===0?'✦':'·',x,y,i%6===0?15:12,'#a5d8ff');c.globalAlpha=1;}}
 // Deeply beveled miniature room, brass trim and tiled floor.
rect(92,82,816,500,25,'#101923');rect(99,91,802,489,19,'#6d5351');rect(104,99,792,476,16,pal[2]);c.save();round(108,103,784,468,13);c.clip();for(let y=100;y<575;y+=42)for(let x=108;x<900;x+=42){c.fillStyle=((x-108)/42+(y-100)/42)%2?pal[0]:pal[1];c.fillRect(x,y,41,41);line(x+1,y+1,x+39,y+1,'#ffffff0c',1);}
const floorLight=c.createRadialGradient(490,300,20,490,300,410);floorLight.addColorStop(0,'#f9d49a14');floorLight.addColorStop(1,'#00000035');c.fillStyle=floorLight;c.fillRect(108,103,784,468);c.restore();
rect(97,83,806,25,8,'#24323c','#a98261');for(let i=0;i<10;i++){rect(116+i*78,86,58,13,5,'#172631','#755e50');line(122+i*78,88,164+i*78,88,'#b6a27e35',1);}rect(96,565,808,13,5,'#68544c','#b28a64');
// Background counter decor, hanging lights, foliage and railings.
for(const x of [130,500,870]){const glow=c.createRadialGradient(x,82,1,x,82,72);glow.addColorStop(0,'#ffce8450');glow.addColorStop(1,'#ffce8400');c.fillStyle=glow;c.fillRect(x-75,8,150,150);line(x,13,x,43,'#a98b68',3);ellipse(x,53,20,9,'#987051');ellipse(x,56,16,6,'#ffe0a2');}
for(const x of [52,948])for(const y of [200,450]){ellipse(x,y+20,24,10,'#0005');rect(x-13,y,26,26,5,'#b27963');for(let j=0;j<5;j++){c.save();c.translate(x,y);c.rotate((j-2)*.5);ellipse(0,-14,6,19,j%2?'#6ba78e':'#397e72');c.restore();}}
text(['M I D N I G H T   D I N E R','C O R A L   C A F É','V O L C A N O   G R I L L','S T A R   S U G A R   S T U D I O','C L O C K W O R K   K I T C H E N','W O R M H O L E   S T A T I O N'][g.map],500,39,17,'#e6bf8b',800);text('✦',500,66,15,'#e6bf8b');
// Each new map has a readable, thematic architectural feature.
if(g.map===3){
 for(let x=115;x<875;x+=38){rect(x,106,35,12,3,x%2?'#d6aac2':'#f4d0b3');}
 for(const x of [168,832]){ellipse(x,353,35,24,'#e7abcb18');text('✦',x,353,31,'#edbad445');}
 rect(575,503,120,43,12,'#3d3048b0','#e8b8d143');text('✧  PATISSERIE',635,524,10,'#edc6d5',800);
}
if(g.map===4){
 const pts=K.shiftSlots.map(([x,y])=>[x+47,y+32]);
 c.save();c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.lineWidth=24;c.strokeStyle='#152b2b8c';c.stroke();c.lineWidth=2;c.strokeStyle=g.shift?.moving?'#ffe3a4':'#c4a87585';c.stroke();c.lineWidth=1;c.setLineDash([10,10]);c.strokeStyle='#e6c38b85';c.stroke();c.restore();
 pts.forEach(([x,y])=>{ellipse(x,y,34,24,'#a2a18429');ellipse(x,y,28,18,'#142d2c77');});
 for(const [x,y] of [[385,292],[600,292],[599,454],[385,454]])text('›',x,y,24,'#ebc58480');
 text('↓',713,372,24,'#ebc58480');text('↑',282,372,24,'#ebc58480');
 if(g.shift?.moving||g.phase==='playing'&&g.shift?.next-g.elapsed<=5){
 for(const [x,y] of pts){c.save();c.strokeStyle='#f9cc75';c.lineWidth=2;c.setLineDash([7,6]);round(x-50,y-38,100,76,9);c.stroke();c.restore();}
 }
}
if(g.map===5){
 // Two discrete, walkable floor plans separated by an open star-filled shaft.
 rect(108,103,367,462,12,'#29466033','#8eccc76c');rect(525,103,367,462,12,'#805b9c28','#b9a0e875');
 rect(475,102,50,466,9,'#10162d','#8b86ba');for(let y=119;y<550;y+=28){text('✧',500,y,12,'#8dc3eb7c');}
 line(415,306,585,306,'#ad99ed65',6);line(415,440,585,440,'#78e0ce4c',3);
 rect(110,536,359,28,7,'#173d4aee','#70bfbf55');rect(531,536,359,28,7,'#3a2b55ee','#c4a0f755');
 text('1F  食材・備料',290,550,17,'#b7f5e5',800);text('2F  烹調・出餐',710,550,17,'#e5cbff',800);
}
function item(h,x,y,size=23){if(!h)return;const icon=h.dish?K.recipes[h.dish].icon:K.ingredients[h.kind]?.icon||'•';ellipse(x,y+11,size*.65,7,'#0005');if(h.dish||h.stage==='chopped'||h.stage==='cooked'){ellipse(x,y+3,size*.72,10,'#e7dfcf');ellipse(x,y+2,size*.52,7,'#9ba9a4');}text(h.stage==='burnt'?'◼':icon,x,y-1,size,h.stage==='burnt'?'#29242b':'#fff');if(h.stage==='cooked')text('✦',x+size*.6,y-12,11,'#ffd478');}
const stationColor={source:['#788c76','#445f55'],prep:['#c7a47a','#85644b'],stove:['#64747e','#354a56'],assembly:['#c3b9a2','#807c71'],serve:['#a67d58','#705442'],bin:['#657879','#3c5058'],portal:['#8f99c5','#4d3d7b'],relay:['#6cb4ae','#355c66']};
function station(s){let {x,y,w,h}=s;const selected=player&&g.phase==='playing'&&K.near(g,player)?.id===s.id;if(s.type==='portal'){
 const cx=x+w/2,cy=y+h/2-2;
 ellipse(cx,y+h+4,45,12,'#0007');rect(x,y+9,w,h,10,'#30244e','#8b83c7');ellipse(cx,cy,39,29,'#bca8f5');ellipse(cx,cy,34,24,'#3c3a74');ellipse(cx,cy,27,18,'#151c3a');
 c.save();c.translate(cx,cy);c.scale(1,.68);c.rotate(now/850*(s.floor===1?1:-1));for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,10+j*6,j*2,j*2+4.3);c.lineWidth=3;c.strokeStyle=['#9ee8ed','#b5a4ff','#e0ceff'][j];c.stroke();}c.restore();
 text('→ '+(s.floor===1?'2F':'1F'),cx,y+h-9,13,'#f3e7ff',800);
 if(selected){round(x-3,y-7,w+6,h+13,12);c.strokeStyle='#ffe6ad';c.lineWidth=3;c.stroke();}
 return;
 }
 ellipse(x+w/2,y+h+5,w*.6,12,'#0005');rect(x,y+8,w,h+3,9,stationColor[s.type][1],'#182a35');rect(x+5,y+h-2,w-10,10,3,'#ffffff16');rect(x,y-7,w,h-7,9,gradient(x,y-7,x,y+h,stationColor[s.type][0],stationColor[s.type][1]),selected?'#ffe1a0':'#e2cf9c50');if(selected){c.save();c.shadowColor='#ffca6c';c.shadowBlur=13;round(x-2,y-9,w+4,h-3,10);c.strokeStyle='#ffd78b';c.lineWidth=2;c.stroke();c.restore();}
if(s.type==='source'){rect(x+8,y+1,w-16,h-26,6,'#2d4844','#b6c5a1');for(let j=0;j<3;j++)text(K.ingredients[s.kind].icon,x+w/2+(j-1)*21,y+19+(j%2)*5,25);}
if(s.type==='prep'){rect(x+13,y+3,w-26,33,6,'#dfbd8d','#8b6d4c');for(let j=0;j<3;j++)line(x+18,y+10+j*8,x+w-18,y+10+j*8,'#b38b6033',1);if(!s.item){line(x+w-31,y+8,x+w-51,y+26,'#f1f3e8',8);line(x+w-29,y+6,x+w-22,y+1,'#553d3a',6);}}
if(s.type==='stove'){rect(x+10,y+1,w-20,37,6,'#25353e','#b2b9b5');ellipse(x+w/2,y+20,26,15,'#111d27');ellipse(x+w/2,y+20,21,12,s.item&&s.timer>0?'#d97940':'#4d5f66');ellipse(x+w/2,y+18,17,9,'#27323b');line(x+w/2+14,y+17,x+w/2+30,y+12,'#a1b4b3',5);if(s.item&&s.timer>0&&g.event?.kind!=='blackout'){for(let i=0;i<4;i++){let v=Math.sin(now/130+i*2);ellipse(x+w/2-15+i*10,y+24+v*3,4,7,'#ffa34e');}}}
if(s.type==='assembly'){ellipse(x+w/2,y+19,32,18,'#e9e3d4');ellipse(x+w/2,y+19,25,13,'#afc0b8');ellipse(x+w/2,y+19,22,11,'#e5dfd3');s.parts.forEach((p,i)=>item(p,x+w/2+(i-(s.parts.length-1)/2)*24,y+17,19));}
if(s.type==='serve'){rect(x+8,y+1,w-16,37,5,'#483b3b','#dfb784');for(let i=0;i<Math.floor(w/38);i++){ellipse(x+24+i*37,y+20,14,9,'#e7d8c4');ellipse(x+24+i*37,y+20,10,6,'#a99e90');}text('♢',x+w/2,y+16,25,'#ffde9c');}
if(s.type==='bin'){rect(x+17,y+2,w-34,37,6,'#273c44','#b1a99b');line(x+19,y+9,x+w-19,y+9,'#9fb0ac',4);text('↻',x+w/2,y+22,24,'#a7bfb3');}
if(s.type==='relay'){rect(x+10,y+1,w-20,36,6,'#173d46','#9ae9d4');ellipse(x+w/2,y+19,25,13,'#306c72');text('⇄',x+w/2,y+18,29,'#9ff4df');if(g.relay)item(g.relay,x+w/2,y+19,23);}
if(s.item)item(s.item,x+w/2,y+19,25);if(s.timer>0){rect(x+12,y-12,w-24,6,3,'#17232f');rect(x+12,y-12,(w-24)*Math.max(0,1-s.timer/(s.type==='stove'?4:1.4)),6,3,'#ffc46e');}else if(s.type==='stove'&&s.item?.stage==='cooked'){rect(x+12,y-12,w-24,6,3,'#17232f');rect(x+12,y-12,(w-24)*Math.max(0,s.burn/10),6,3,s.burn<3?'#ff665d':'#84dbaf');}
text(s.type==='source'?K.ingredients[s.kind].name:K.labels[s.type],x+w/2,y+h-15,13,'#fff4e1',800);}
function chef(p){const {x,y,color}=p;const walking=Math.hypot(p.dx,p.dy)>.05;const bob=walking?Math.sin(now/80+x)*2:Math.sin(now/450+x)*.7;const yy=y+bob;ellipse(x,y+5,21,9,'#0006');if(p.id===me){c.beginPath();c.ellipse(x,y+5,25,12,0,0,Math.PI*2);c.strokeStyle='#ffe5a0';c.lineWidth=2;c.stroke();}ellipse(x-9,yy+2,6,5,'#25323d');ellipse(x+9,yy+2,6,5,'#25323d');ellipse(x,yy-11,19,18,color);ellipse(x-14,yy-9,7,8,color);ellipse(x+14,yy-9,7,8,color);ellipse(x,yy-26,19,16,color);ellipse(x-7,yy-28,5,6,'#fff7df');ellipse(x+7,yy-28,5,6,'#fff7df');ellipse(x-7+p.dir*1.5,yy-27,2.4,3.5,'#203040');ellipse(x+7+p.dir*1.5,yy-27,2.4,3.5,'#203040');ellipse(x,yy-20,4,2.5,'#704954');rect(x-13,yy-43,26,10,4,'#e9e3d5');ellipse(x-8,yy-45,9,8,'#fff6e6');ellipse(x+1,yy-50,10,9,'#fff6e6');ellipse(x+10,yy-45,8,8,'#fff6e6');rect(x-12,yy-42,24,5,2,'#d8d0c3');rect(x-10,yy-13,20,13,4,'#f6e6cf');ellipse(x,yy-9,2,2,'#af8965');if(p.hand)item(p.hand,x+p.dir*24,yy-10,23);text(p.name,x,yy+18,12,p.id===me?'#ffe0a0':'#e9f5f4');}
// Painter's algorithm keeps chefs correctly in front of or behind furniture.
[...g.stations.map(s=>({y:s.y+s.h,draw:()=>station(s)})),...Object.values(g.players).map(p=>({y:p.y,draw:()=>chef(p)}))].sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
if(g.event?.kind==='blackout'){c.fillStyle='#10152b55';c.fillRect(108,103,784,468);text('⚡ 停電',500,550,16,'#f0d6a5');}if(g.event?.kind==='slippery'){for(let i=0;i<12;i++)ellipse(145+i*65,235+(i%3)*104,18,5,'#b1e9f126');}
if(g.phase==='lobby'){rect(290,240,420,82,16,'#142332e8','#b58e63');text('今晚，由你掌廚。',500,267,24,'#f8e3bb');text('選擇模式，開始營業！',500,299,15,'#a5c5c5');}
}
window.drawKitchen=draw;})();
