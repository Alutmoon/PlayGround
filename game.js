const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const W=960,H=540, horizon=178;
let state='menu', score=0,best=+(localStorage.frostBest||0), distance=0, speed=72;
let lane=0, laneV=0, jumpY=0, jumpV=0, boost=0, shake=0, particles=[];
let objects=[], spawn=0, coinSpawn=0, time=0;
const scoreEl=document.getElementById('score'), bestEl=document.getElementById('best'), speedEl=document.getElementById('speed');
bestEl.textContent=String(best).padStart(5,'0');

function reset(){
  score=0;distance=0;speed=72;lane=0;laneV=0;jumpY=0;jumpV=0;boost=0;objects=[];particles=[];spawn=250;coinSpawn=170;shake=0;
}
function start(){ reset(); state='playing'; document.getElementById('start').classList.add('hidden'); document.getElementById('gameover').classList.add('hidden'); }
function end(){ state='over'; if(score>best){best=Math.floor(score);localStorage.frostBest=best;}bestEl.textContent=String(best).padStart(5,'0'); document.getElementById('finalScore').textContent=String(Math.floor(score)).padStart(5,'0'); document.getElementById('gameover').classList.remove('hidden'); }
function toast(s){const el=document.getElementById('toast');el.textContent=s;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),850)}

document.getElementById('play').onclick=start;document.getElementById('retry').onclick=start;
const keys={};
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key===' '||e.key==='ArrowUp'||e.key==='w')e.preventDefault();});
addEventListener('keyup',e=>keys[e.key]=false);

function touchAction(a,on){
 if(a==='left') keys.ArrowLeft=on;
 if(a==='right') keys.ArrowRight=on;
 if(a==='jump'&&on&&jumpY===0) jumpV=520;
 if(a==='boost') keys[' ']=on;
}
document.querySelectorAll('#touch button').forEach(b=>{const a=b.dataset.action;b.addEventListener('pointerdown',e=>{e.preventPreventDefault?.();b.setPointerCapture(e.pointerId);touchAction(a,true)});b.addEventListener('pointerup',()=>touchAction(a,false));b.addEventListener('pointercancel',()=>touchAction(a,false));});

function roadX(l, z){ const curve=Math.sin((distance+z*900)*0.0018)*95*(1-z*.15); return W/2+curve+l*(150+z*300); }
function proj(l,d){
 const z=1-Math.max(0,d)/900;
 const p=Math.pow(Math.max(0,z),1.45);
 return {x:roadX(l,z),y:horizon+p*(H-horizon+35),s:.12+p*1.05,z:p};
}

function drawPoly(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fill();}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}

function drawWorld(){
 // sky
 ctx.fillStyle='#9dd8ed';ctx.fillRect(0,0,W,H);
 // sun
 ctx.fillStyle='#fff4c7';ctx.beginPath();ctx.arc(760,85,42,0,7);ctx.fill();
 // pixel mountains
 drawPoly([[0,205],[110,95],[205,178],[320,72],[470,192],[610,86],[750,180],[850,92],[960,180],[960,horizon],[0,horizon]],'#83bac8');
 drawPoly([[0,205],[110,95],[125,128],[98,118],[110,95],[205,178]],'#dbeae7');
 drawPoly([[250,190],[320,72],[350,119],[329,109],[320,72],[470,192]],'#dceae7');
 drawPoly([[540,190],[610,86],[646,126],[621,116],[610,86],[750,180]],'#e3efed');
 drawPoly([[800,190],[850,92],[882,137],[855,126],[850,92],[960,180]],'#dceae7');
 // distant treeline
 ctx.fillStyle='#557f82';for(let i=-20;i<W;i+=38){let hgt=22+((i*7)%20);ctx.beginPath();ctx.moveTo(i,horizon);ctx.lineTo(i+11,horizon-hgt);ctx.lineTo(i+22,horizon);ctx.fill();}
 // side and track as depth slices
 for(let i=0;i<15;i++){
  const z0=i/15,z1=(i+1)/15;
  const y0=horizon+Math.pow(z0,1.45)*(H-horizon+35), y1=horizon+Math.pow(z1,1.45)*(H-horizon+35);
  const c1=Math.sin((distance+i*40)*0.004)*6;
  ctx.fillStyle=i%2?'#eef3ed':'#f7f8f2';ctx.fillRect(0,y0,W,y1-y0+1);
  const road0=roadX(-1.48,z0),road1=roadX(1.48,z0),road2=roadX(1.48,z1),road3=roadX(-1.48,z1);
  drawPoly([[road0,y0],[road1,y0],[road2,y1],[road3,y1]],i%2?'#d8e2df':'#dfe7e3');
 }
 // track edge stripes
 ctx.strokeStyle='rgba(74,108,112,.22)';ctx.lineWidth=3;
 for(const l of [-1.48,1.48]){ctx.beginPath();for(let i=0;i<=30;i++){const z=i/30,p=proj(l,900*(1-z));if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}ctx.stroke();}
}

function drawPine(p){ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);ctx.fillStyle='#315965';ctx.fillRect(-4, -34,8,38);ctx.fillStyle='#5e9690';ctx.beginPath();ctx.moveTo(0,-76);ctx.lineTo(-28,-25);ctx.lineTo(28,-25);ctx.fill();ctx.fillStyle='#3f7773';ctx.beginPath();ctx.moveTo(0,-58);ctx.lineTo(-36,-5);ctx.lineTo(36,-5);ctx.fill();ctx.restore();}
function drawRock(p){ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);ctx.fillStyle='#7e8986';ctx.beginPath();ctx.moveTo(-25,-7);ctx.lineTo(-17,-27);ctx.lineTo(10,-34);ctx.lineTo(29,-12);ctx.lineTo(22,0);ctx.lineTo(-28,0);ctx.fill();ctx.fillStyle='#adb8b3';ctx.beginPath();ctx.moveTo(-17,-27);ctx.lineTo(10,-34);ctx.lineTo(2,-20);ctx.fill();ctx.restore();}
function drawCoin(p){ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);ctx.fillStyle='#ef9d42';ctx.fillRect(-10,-21,20,42);ctx.fillStyle='#ffd66b';ctx.fillRect(-5,-16,10,32);ctx.fillStyle='#fff0a0';ctx.fillRect(-2,-12,4,24);ctx.restore();}

function drawObjects(){
 const sorted=[...objects].sort((a,b)=>b.d-a.d); // far first
 sorted.forEach(o=>{const d=o.d-distance; if(d<20||d>900)return;const p=proj(o.l,d); if(o.type==='pine')drawPine(p);if(o.type==='rock')drawRock(p);if(o.type==='coin')drawCoin(p);});
}

function drawPlayer(){
 const y=H-95-jumpY*0.8, x=W/2+lane*190;
 ctx.save();ctx.translate(x,y);ctx.rotate(laneV*.18);
 if(shake>0)ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);
 // shadow
 ctx.fillStyle='rgba(55,83,84,.25)';ctx.beginPath();ctx.ellipse(0,74-jumpY*.2,48,9,0,0,7);ctx.fill();
 // snowboard
 ctx.fillStyle='#252c35';ctx.beginPath();ctx.ellipse(0,58,58,10,-.08,0,7);ctx.fill();ctx.fillStyle='#74e2e7';ctx.fillRect(-48,53,96,5);ctx.fillStyle='#f3f5e8';ctx.fillRect(-42,49,84,5);
 // legs
 ctx.fillStyle='#26314a';ctx.fillRect(-18,25,14,31);ctx.fillRect(4,25,14,31);ctx.fillStyle='#e9eee6';ctx.fillRect(-18,47,14,9);ctx.fillRect(4,47,14,9);
 // torso
 ctx.fillStyle='#e66c43';ctx.fillRect(-25,-8,50,40);ctx.fillStyle='#f38c58';ctx.fillRect(-20,-4,40,20);
 // arms
 ctx.fillStyle='#273248';ctx.save();ctx.translate(-25,0);ctx.rotate(-.7);ctx.fillRect(-8,-2,12,38);ctx.restore();ctx.save();ctx.translate(25,0);ctx.rotate(.7);ctx.fillRect(-4,-2,12,38);ctx.restore();
 // head/helmet
 ctx.fillStyle='#30374a';ctx.fillRect(-17,-38,34,27);ctx.fillStyle='#f2b590';ctx.fillRect(-13,-28,26,17);ctx.fillStyle='#eff3df';ctx.fillRect(-16,-42,32,8);ctx.fillStyle='#79dfe5';ctx.fillRect(-10,-31,20,5);
 ctx.restore();
}

function spawnWorld(){
 const r=Math.random();
 if(r<.48)objects.push({type:'pine',d:distance+900,l:(Math.random()<.5?-1:1)*(1.15+Math.random()*.35)});
 else if(r<.72)objects.push({type:'rock',d:distance+900,l:Math.round(Math.random()*2-1)});
 else objects.push({type:'pine',d:distance+900,l:-1-Math.random()*.5});
}

function update(dt){
 time+=dt;
 if(state==='playing'){
  const target=(keys.ArrowLeft||keys.a?-1:0)+(keys.ArrowRight||keys.d?1:0);
  laneV+=(target-lane)*dt*6.5-laneV*dt*4;lane+=laneV*dt*1.5;lane=Math.max(-1.35,Math.min(1.35,lane));
  if((keys.ArrowUp||keys.w||keys[' '])&&jumpY===0&&keys[' ']===false){};
  if((keys.ArrowUp||keys.w)&&jumpV===0&&jumpY===0)jumpV=520;
  boost=keys[' '] ? 1:0;
  speed+=(boost?128:74-speed)*dt*1.2;
  const old=distance;distance+=speed*dt*2.1;score+=(distance-old)*.25;
  if(jumpV||jumpY){jumpV-=1450*dt;jumpY+=jumpV*dt;if(jumpY<0){jumpY=0;jumpV=0;}}
  spawn-=speed*dt*2.1;if(spawn<0){spawnWorld();spawn=210+Math.random()*180;}
  coinSpawn-=speed*dt*2.1;if(coinSpawn<0){const base=Math.round(Math.random()*2-1);for(let i=0;i<5;i++)objects.push({type:'coin',d:distance+900+i*62,l:base+(i%2)*.18});coinSpawn=300+Math.random()*400;}
  for(const o of objects){const d=o.d-distance;if(d<160&&d>110&&Math.abs(o.l-lane)<.48){if(o.type==='coin'){o.dead=true;score+=100;toast('COIN +100')}else if(jumpY<24){o.dead=true;shake=.35;end();}}}
  objects=objects.filter(o=>!o.dead&&o.d-distance>-80);
  scoreEl.textContent=String(Math.floor(score)).padStart(5,'0');speedEl.textContent=String(Math.round(speed));
 }
 if(shake>0)shake-=dt;
}

function render(){drawWorld();drawObjects();drawPlayer();
 // vignette / grain
 ctx.fillStyle='rgba(26,62,72,.06)';ctx.fillRect(0,H-8,W,8);
}
function loop(t){const dt=Math.min(.033,(t-(loop.last||t))/1000);loop.last=t;update(dt);render();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
