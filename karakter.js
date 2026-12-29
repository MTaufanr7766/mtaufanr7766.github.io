// ==== 2.5D engine (rebuild) : characters, office scene, overlays ====
const W=1080,H=1920;
const K={ink:'#ffffff',gold:'#F5C542',rose:'#E76F51',mint:'#2DD4A7',mute:'#c9cbe0',card:'#1f2340',bg:'#0f1222',out:'#15131a'};
const FONT='Rubik, "Segoe UI", Arial, sans-serif';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const E={io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out:t=>1-Math.pow(1-t,3),back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}};
function ease(t,t0,d=.4){return E.out(clamp((t-t0)/d));}
function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const f=x=>Math.round(clamp(p<0?x*(1+p):x+(255-x)*p,0,255));return'#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1);}
let c; // overlay ctx
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function fillRR(x,y,w,h,r,fill,stroke,lw){rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw||4;c.strokeStyle=stroke;c.stroke();}}
function T(txt,x,y,o={}){c.save();c.font=`${o.w||800} ${o.size||40}px ${FONT}`;c.fillStyle=o.col||K.ink;c.textAlign=o.align||'center';c.textBaseline='middle';
 let s=o.size||40;if(o.maxW){while(c.measureText(txt).width>o.maxW&&s>14){s-=2;c.font=`${o.w||800} ${s}px ${FONT}`;}}
 if(o.shadow!==false){c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8;c.shadowOffsetY=3;}c.fillText(txt,x,y);c.restore();}
function alpha(a,f){c.save();c.globalAlpha*=a;f();c.restore();}

// ---------- character ----------
const OUT='#15131a',LW=9;
function P(g,path,fill,lw){g.beginPath();path();if(fill){g.fillStyle=fill;g.fill();}if(lw!==0){g.lineWidth=lw||LW;g.strokeStyle=OUT;g.lineJoin='round';g.lineCap='round';g.stroke();}}
function limb(g,pts,w,col){g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.strokeStyle=OUT;g.lineWidth=w+LW*2;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();}
function hand(g,x,y,skin,up,glove){g.save();g.translate(x,y);if(up)g.scale(1,-1);if(glove){P(g,()=>{rr(g,-32,-14,64,58,20);},glove);g.fillStyle='#fff';g.fillRect(-30,-22,60,12);g.strokeStyle='#fff';g.lineWidth=5;for(const yy of[6,18,30]){g.beginPath();g.moveTo(-14,yy);g.lineTo(14,yy);g.stroke();}g.restore();return;}P(g,()=>{rr(g,-26,-6,52,46,16);},skin);g.lineWidth=4;g.strokeStyle=OUT;for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(k*13,26);g.lineTo(k*13,40);g.stroke();}g.restore();}
// arm poses return [shoulder, elbow, hand]
function arm(g,pts,o,shirt,skin,t,pose){if(o.tank){limb(g,pts,56,skin);}else if(o.shortSleeve){limb(g,pts,58,skin);const m=[pts[0],[pts[0][0]+(pts[1][0]-pts[0][0])*.55,pts[0][1]+(pts[1][1]-pts[0][1])*.55]];limb(g,m,66,shirt);if(o.camo)camoLimb(g,m);}else limb(g,pts,58,shirt);hand(g,pts[2][0],pts[2][1],skin,pose==='wave'||pose==='point'||pose==='fist',o.glove);}
function armPts(side,pose,t){const sx=side*112,sy=-735;
 if(pose==='mopU'){return [[sx,sy],[-175,-610],[-25,-650]];}
 if(pose==='mopD'){return [[sx,sy],[180,-560],[100,-420]];}
 if(pose==='wave'){const w=Math.sin(t*9)*14;return [[sx,sy],[side*175,-850],[side*165+w,-985]];}
 if(pose==='point'){return [[sx,sy],[side*190,-820],[side*210,-960]];}
 if(pose==='fwd'){return [[sx,sy],[side*175,-640],[side*230,-660]];}
 if(pose==='phone'){return [[sx,sy],[side*150,-560],[side*60,-640]];}
 if(pose==='slam'){const k=Math.max(0,Math.sin(t*7));return [[sx,sy],[side*200,-700+k*40],[side*285,-560+k*45]];}
 if(pose==='fist'){const w=Math.sin(t*12)*10;return [[sx,sy],[side*190,-840],[side*170+w,-1000]];}
 if(pose==='hand'){return [[sx,sy],[side*170,-620],[side*260,-690]];}
 if(pose==='hip'){return [[sx,sy],[side*190,-600],[side*120,-470]];}
 if(pose==='shrug'){return [[sx,sy],[side*175,-560],[side*230,-640]];}
 const sw=Math.sin(t*2+side)*4;return [[sx,sy],[side*140+sw,-560],[side*150+sw,-410]];}
function drawChar(g,o,t,x,y,s){g.save();g.translate(x,y);g.scale(s*(o.flip?-1:1),s);
 const skin=o.skin||'#D9A274',shirt=o.bare?skin:(o.shirt||'#6b7280'),pants=o.pants||'#2f3640',breath=Math.sin(t*2.2)*5;
 // shadow
 g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(0,-6,150,26,0,0,7);g.fill();
 // legs
 if(o.shorts){for(const k of[-1,1]){const lx=k*14-(k<0?62:0);P(g,()=>rr(g,lx+6,-260,50,240,20),skin);P(g,()=>{g.ellipse(k*44,-14,62,18,0,0,7);},o.sandal||'#2f6fd6');P(g,()=>{g.ellipse(k*44,-24,46,14,0,0,7);},skin,5);P(g,()=>rr(g,lx-6,-410,74,190,16),pants);if(o.stripe!==false){g.fillStyle='#4aa3ff';g.fillRect(lx+(k<0?6:56),-405,6,180);}}}
 else for(const k of[-1,1]){P(g,()=>rr(g,k*14-(k<0?62:0),-400,62,370,22),pants);P(g,()=>{g.ellipse(k*48,-22,58,26,0,0,7);},'#1b1e2e');}
 g.translate(0,breath*.4);
 const pR=o.rpose||'down',pL=o.lpose||'down';
 if(o.longHair){g.save();g.translate(0,-935);const R=150;P(g,()=>{g.moveTo(-R-22,-40);g.quadraticCurveTo(-R-34,R+90,-R+4,R+150);g.lineTo(R-4,R+150);g.quadraticCurveTo(R+34,R+90,R+22,-40);g.closePath();},o.hair);g.restore();}
 // back arm (left side)
 const aL=armPts(-1,pL,t);arm(g,aL,o,shirt,skin,t,pL);if(o.watch){const w=aL[2];P(g,()=>rr(g,w[0]-30,w[1]-22,60,20,6),'#1b1e2e',4);}
 // torso
 P(g,()=>{g.moveTo(-118,-760);g.lineTo(118,-760);g.quadraticCurveTo(128,-600,112,-390);g.lineTo(-112,-390);g.quadraticCurveTo(-128,-600,-118,-760);g.closePath();},shirt);
 const torsoPath=()=>{g.beginPath();g.moveTo(-118,-760);g.lineTo(118,-760);g.quadraticCurveTo(128,-600,112,-390);g.lineTo(-112,-390);g.quadraticCurveTo(-128,-600,-118,-760);g.closePath();};
 if(o.camo){g.save();torsoPath();g.clip();camoFill(g,-140,-780,280,400);g.restore();}
 if(o.crop){g.save();torsoPath();g.clip();P(g,()=>{g.moveTo(-140,-515);g.quadraticCurveTo(0,-540,140,-505);g.lineTo(140,-380);g.lineTo(-140,-380);g.closePath();},skin,6);g.restore();g.fillStyle=shade(skin,-.4);g.beginPath();g.ellipse(0,-448,5,9,0,0,7);g.fill();g.strokeStyle=shade(skin,-.3);g.lineWidth=4;g.beginPath();g.moveTo(-60,-480);g.quadraticCurveTo(-30,-470,-10,-478);g.stroke();torsoPath();g.lineWidth=LW;g.strokeStyle=OUT;g.stroke();}
 if(o.tank){for(const k of[-1,1])P(g,()=>{g.moveTo(k*120,-762);g.lineTo(k*62,-762);g.quadraticCurveTo(k*70,-680,k*116,-640);g.closePath();},skin,6);P(g,()=>{g.moveTo(-58,-762);g.quadraticCurveTo(0,-700,58,-762);},skin,6);}
 if(o.bare){g.strokeStyle=shade(skin,-.35);g.lineWidth=5;for(const k of[-1,1]){g.beginPath();g.moveTo(k*10,-640);g.quadraticCurveTo(k*50,-622,k*82,-648);g.stroke();g.fillStyle=shade(skin,-.35);g.beginPath();g.arc(k*48,-655,5,0,7);g.fill();}g.beginPath();g.moveTo(0,-735);g.lineTo(0,-655);g.stroke();for(const yy of[-590,-545]){g.beginPath();g.moveTo(-34,yy);g.lineTo(-8,yy+4);g.moveTo(34,yy);g.lineTo(8,yy+4);g.stroke();}g.beginPath();g.moveTo(-2,-470);g.lineTo(2,-456);g.stroke();}
 else if(o.blazer){P(g,()=>{g.moveTo(-40,-762);g.lineTo(40,-762);g.lineTo(32,-392);g.lineTo(-32,-392);g.closePath();},o.tee||'#f3f3f1',6);
   P(g,()=>{g.moveTo(-42,-760);g.lineTo(-92,-700);g.lineTo(-40,-560);g.closePath();},shade(shirt,.18),6);P(g,()=>{g.moveTo(42,-760);g.lineTo(92,-700);g.lineTo(40,-560);g.closePath();},shade(shirt,.18),6);
   g.fillStyle=OUT;g.beginPath();g.arc(-52,-470,7,0,7);g.fill();}
 else if(o.crew){P(g,()=>{g.moveTo(-46,-762);g.quadraticCurveTo(0,-715,46,-762);},skin,6);}
 else if(o.tank){}
 else{ // open collar shirt + buttons
   P(g,()=>{g.moveTo(-44,-762);g.lineTo(0,-670);g.lineTo(44,-762);},skin,6);
   P(g,()=>{g.moveTo(-46,-762);g.lineTo(-86,-735);g.lineTo(-20,-690);g.closePath();},shade(shirt,.15),6);P(g,()=>{g.moveTo(46,-762);g.lineTo(86,-735);g.lineTo(20,-690);g.closePath();},shade(shirt,.15),6);
   g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.moveTo(0,-670);g.lineTo(0,-395);g.stroke();g.fillStyle=OUT;for(const yy of[-610,-540,-470]){g.beginPath();g.arc(10,yy,8,0,7);g.fill();}}
 if(o.tie){P(g,()=>{g.moveTo(0,-735);g.lineTo(-16,-700);g.lineTo(0,-520);g.lineTo(16,-700);g.closePath();},o.tie,6);}
 if(o.lanyard){g.strokeStyle='#e8b923';g.lineWidth=8;g.beginPath();g.moveTo(-40,-760);g.lineTo(0,-640);g.lineTo(40,-760);g.stroke();P(g,()=>rr(g,-26,-640,52,66,8),'#f7f3ea',6);}
 if(o.shirtText){g.fillStyle=OUT;g.font=`900 34px ${FONT}`;g.textAlign='center';g.textBaseline='middle';o.shirtText.split('|').forEach((l,i)=>g.fillText(l,0,-545+i*38));}
 if(o.badge){P(g,()=>rr(g,30,-690,60,40,6),o.badge,5);}
 if(o.belt){P(g,()=>rr(g,-116,-418,232,34,8),'#141218',5);g.strokeStyle=o.belt;g.lineWidth=4;g.beginPath();for(let x=-104;x<=100;x+=16){g.moveTo(x,-394);g.lineTo(x,-408);g.lineTo(x+10,-408);g.lineTo(x+10,-400);}g.stroke();g.fillStyle=o.belt;g.beginPath();g.arc(0,-401,9,0,7);g.fill();}
 // neck
 P(g,()=>rr(g,-34,-800,68,50,14),skin,6);
 // head
 g.save();g.translate(0,-935);const hb=Math.sin(t*1.7)*.03;g.rotate(hb+(o.tilt||0));drawHead(g,o,t,skin);g.restore();
 // front arm (right side)
 const aR=armPts(1,pR,t);arm(g,aR,o,shirt,skin,t,pR);if(pR==='phone'){P(g,()=>rr(g,aR[2][0]-34,aR[2][1]-70,52,92,10),'#2b2f45',6);g.fillStyle='#7cc4ff';g.fillRect(aR[2][0]-26,aR[2][1]-60,36,64);}
 
 if(o.towel){const c=o.towel;P(g,()=>{g.moveTo(40,-768);g.quadraticCurveTo(110,-790,140,-748);g.lineTo(150,-560);g.quadraticCurveTo(120,-540,96,-556);g.lineTo(92,-700);g.quadraticCurveTo(70,-740,40,-748);g.closePath();},c,7);g.strokeStyle=shade(c,.3);g.lineWidth=5;g.beginPath();g.moveTo(120,-740);g.lineTo(124,-580);g.stroke();}
 if(pR==='point'){g.save();g.translate(aR[2][0],aR[2][1]-30);P(g,()=>rr(g,-10,-60,22,62,11),skin,6);g.restore();}
 if(o.mop){drawMop(g,t,o);if(pL==='mopU')hand(g,aL[2][0],aL[2][1],skin,false);if(pR==='mopD')hand(g,aR[2][0],aR[2][1],skin,false);}
 g.restore();}
function drawHead(g,o,t,skin){const R=150,hair=o.hair||'#141218',m=o.mood||'flat';
 // back hair
 if(o.durag){const sw=Math.sin(t*2.2)*6;P(g,()=>{g.moveTo(96,-50);g.quadraticCurveTo(150+sw,40,140+sw,150);g.lineTo(108+sw,156);g.quadraticCurveTo(112,50,70,-40);g.closePath();},shade(o.durag,.1),6);}
 if(o.capBack){P(g,()=>g.ellipse(0,-R-8,96,30,0,0,7),shade(o.capBack,-.15),7);}
 if(o.curly){for(let a=Math.PI*.95;a<=Math.PI*2.05;a+=Math.PI/12){P(g,()=>g.arc(Math.cos(a)*142,Math.sin(a)*142-10,40,0,7),hair,7);}}
 // ears
 for(const k of[-1,1])P(g,()=>g.ellipse(k*148,10,22,30,0,0,7),skin,7);
 if(o.earring)for(const k of[-1,1])P(g,()=>g.arc(k*150,40,10,0,7),'#f4f6fb',4);
 P(g,()=>g.arc(0,0,R,0,7),skin);
 // beard/jaw
 if(o.beard){g.save();g.beginPath();g.arc(0,0,R-4,0,7);g.clip();g.fillStyle=o.beard;g.beginPath();g.moveTo(-R,10);g.quadraticCurveTo(-R+10,R+20,0,R+10);g.quadraticCurveTo(R-10,R+20,R,10);g.lineTo(R-34,10);g.quadraticCurveTo(R-40,R-30,0,R-40);g.quadraticCurveTo(-R+40,R-30,-R+34,10);g.closePath();g.fill();g.restore();g.lineWidth=LW;g.strokeStyle=OUT;g.beginPath();g.arc(0,0,R,0,7);g.stroke();}
 // hair top
 if(o.mohawk){g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();g.fillStyle=o.side||'#5a4636';g.fillRect(-R,-R,2*R,R*.62);g.restore();P(g,()=>g.arc(0,0,R,Math.PI*1.08,Math.PI*1.92),null);
   P(g,()=>{const b=-R+18;g.moveTo(-58,b+30);for(let i=0;i<=6;i++){const x=-58+i*19.3;g.lineTo(x+(i%2?0:0),b-(i%2?95:40)-(i==3?20:0));}g.lineTo(58,b+30);g.closePath();},hair);}
 else if(o.curly){P(g,()=>{g.moveTo(-R,-10);g.bezierCurveTo(-R,-R-30,R,-R-30,R,-10);g.quadraticCurveTo(70,-70,0,-80);g.quadraticCurveTo(-70,-70,-R,-10);},hair);for(let a=Math.PI*1.1;a<=Math.PI*1.9;a+=Math.PI/9){P(g,()=>g.arc(Math.cos(a)*128,Math.sin(a)*128-14,30,0,7),hair,6);}}
 else if(o.buzz){g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();g.fillStyle=o.hair||'#5b4636';g.globalAlpha=.75;g.beginPath();g.moveTo(-R,-30);g.bezierCurveTo(-R+10,-R-60,R-10,-R-60,R,-30);g.quadraticCurveTo(R-30,-95,0,-100);g.quadraticCurveTo(-R+30,-95,-R,-30);g.closePath();g.fill();g.restore();P(g,()=>g.arc(0,0,R,0,7),null);}
 else if(o.longHair){P(g,()=>{g.moveTo(-R-8,40);g.bezierCurveTo(-R-20,-R-40,R+20,-R-40,R+8,40);g.lineTo(R-14,10);g.quadraticCurveTo(R-30,-80,40,-92);g.lineTo(20,-60);g.lineTo(-10,-92);g.quadraticCurveTo(-R+30,-80,-R+14,10);g.closePath();},hair);}
 else{P(g,()=>{g.moveTo(-R-4,20);g.bezierCurveTo(-R-20,-R-40,R+20,-R-40,R+4,20);g.lineTo(R-18,20);g.quadraticCurveTo(R-20,-70,60,-82);g.quadraticCurveTo(0,-60,-90,-80);g.quadraticCurveTo(-R+20,-60,-R+18,20);g.closePath();},hair);
   if(o.quiff){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=8;g.beginPath();g.moveTo(-60,-128);g.quadraticCurveTo(0,-142,60,-130);g.stroke();}}
 if(m==='angry'){g.fillStyle='rgba(220,40,40,.22)';g.beginPath();g.arc(0,0,R-6,0,7);g.fill();g.strokeStyle='#d62828';g.lineWidth=7;const ax=R-40,ay=-R+40;for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){g.beginPath();g.moveTo(ax+a*6,ay+b*20);g.quadraticCurveTo(ax+a*6,ay+b*6,ax+a*20,ay+b*6);g.stroke();}}
 if(m==='sad'){g.fillStyle='rgba(80,120,200,.18)';g.beginPath();g.arc(0,-40,R-10,Math.PI,0);g.fill();}
 if(o.witch){g.save();g.translate(0,-112);P(g,()=>g.ellipse(0,0,205,42,0,0,7),'#15131a',0);g.lineWidth=9;g.strokeStyle='#d9d4e8';g.beginPath();g.ellipse(0,0,205,42,0,0,7);g.stroke();P(g,()=>{g.moveTo(-95,-4);g.lineTo(-10,-190);g.lineTo(95,-4);g.closePath();},'#15131a',0);g.strokeStyle='#d9d4e8';g.lineWidth=8;g.beginPath();g.moveTo(-95,-4);g.lineTo(-10,-190);g.lineTo(95,-4);g.stroke();g.fillStyle='#8b5cf6';g.beginPath();g.moveTo(-92,-6);g.lineTo(92,-6);g.lineTo(82,-34);g.lineTo(-82,-34);g.closePath();g.fill();g.restore();}
 if(o.durag){const c=o.durag;P(g,()=>{g.moveTo(-R-6,-6);g.bezierCurveTo(-R-14,-R-46,R+14,-R-46,R+6,-6);g.quadraticCurveTo(0,-58,-R-6,-6);g.closePath();},c,7);g.strokeStyle=shade(c,.35);g.lineWidth=6;g.beginPath();g.moveTo(0,-R+6);g.quadraticCurveTo(4,-100,0,-56);g.stroke();g.beginPath();g.moveTo(-R+6,-40);g.quadraticCurveTo(0,-70,R-6,-40);g.stroke();
}
 if(o.capBack){const c=o.capBack;P(g,()=>{g.moveTo(-R-8,-22);g.bezierCurveTo(-R-16,-R-60,R+16,-R-60,R+8,-22);g.quadraticCurveTo(0,-62,-R-8,-22);g.closePath();},c,7);P(g,()=>rr(g,-58,-78,116,44,16),shade(c,-.45),6);P(g,()=>rr(g,-50,-60,100,14,6),shade(c,.25),4);g.fillStyle=shade(c,.5);for(let i=-2;i<=2;i++){g.beginPath();g.arc(i*16,-53,3,0,7);g.fill();}}
 if(o.cap){g.save();g.translate(0,-118);P(g,()=>{g.moveTo(-130,20);g.quadraticCurveTo(0,-90,130,20);g.closePath();},o.cap);P(g,()=>g.ellipse(0,22,150,20,0,0,7),shade(o.cap,-.2));g.fillStyle='#f5c542';g.beginPath();g.arc(0,-20,16,0,7);g.fill();g.restore();}
 if(o.wrinkle){g.strokeStyle=shade(skin,-.3);g.lineWidth=4;for(const k of[-1,1]){for(const d of[-10,4]){g.beginPath();g.moveTo(k*95,d-8);g.lineTo(k*118,d-14);g.stroke();}g.beginPath();g.moveTo(k*40,40);g.quadraticCurveTo(k*62,80,k*48,112);g.stroke();}}
 // blush
 g.fillStyle='rgba(231,111,81,.35)';for(const k of[-1,1]){g.beginPath();g.ellipse(k*92,52,24,13,0,0,7);g.fill();}
 // eyes
 const blink=(t*1.0%3.7)<.12;const ey=-8,ex=52;
 for(const k of[-1,1]){if(blink){g.strokeStyle=OUT;g.lineWidth=7;g.beginPath();g.moveTo(k*ex-22,ey);g.lineTo(k*ex+22,ey);g.stroke();}
   else{const rr_=m==='surprised'?32:27;P(g,()=>g.arc(k*ex,ey,rr_,0,7),'#fff',7);g.fillStyle=OUT;g.beginPath();g.arc(k*ex+3,ey+2,m==='surprised'?11:13,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(k*ex+8,ey-4,4,0,7);g.fill();}}
 if(o.glasses){g.strokeStyle=OUT;g.lineWidth=10;for(const k of[-1,1]){rr(g,k*ex-44,ey-36,88,70,14);g.stroke();}g.beginPath();g.moveTo(-8,ey-6);g.lineTo(8,ey-6);g.stroke();}
 // brows
 g.strokeStyle=o.hair&&!o.mohawk?hair:OUT;g.lineWidth=11;g.lineCap='round';
 for(const k of[-1,1]){g.beginPath();const by=ey-(o.glasses?52:46);
   if(m==='angry'){g.moveTo(k*ex-k*26,by+12);g.lineTo(k*ex+k*22,by-8);}
   else if(m==='sad'){g.moveTo(k*ex-k*24,by-12);g.lineTo(k*ex+k*22,by+6);}
   else if(m==='surprised'){g.moveTo(k*ex-26,by-16);g.quadraticCurveTo(k*ex,by-30,k*ex+26,by-16);}
   else if(m==='skeptic'&&k>0){g.moveTo(k*ex-24,by-14);g.lineTo(k*ex+24,by-6);}
   else{g.moveTo(k*ex-24,by);g.quadraticCurveTo(k*ex,by-10,k*ex+24,by);}g.stroke();}
 // nose
 g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(4,22);g.quadraticCurveTo(18,44,0,50);g.stroke();
 // mustache
 if(o.mustache||o.thinMus){g.fillStyle=o.mcol||OUT;g.beginPath();g.moveTo(-52,78);g.quadraticCurveTo(0,o.thinMus?58:50,52,78);g.quadraticCurveTo(0,o.thinMus?70:72,-52,78);g.fill();}
 if(o.circleBeard){g.fillStyle=o.mcol||OUT;g.beginPath();g.moveTo(-56,76);g.quadraticCurveTo(-60,150,0,164);g.quadraticCurveTo(60,150,56,76);g.lineTo(44,82);g.quadraticCurveTo(46,132,0,140);g.quadraticCurveTo(-46,132,-44,82);g.closePath();g.fill();}
 if(o.goatee){g.fillStyle=o.mcol||OUT;g.beginPath();g.moveTo(-26,118);g.quadraticCurveTo(0,152,26,118);g.quadraticCurveTo(0,128,-26,118);g.fill();}
 // mouth
 const talk=(m==='talk'||o.talking)?Math.abs(Math.sin(t*14)):0;
 g.strokeStyle=OUT;g.lineWidth=7;
 const lips=o.lips;
 if(m==='smile'){P(g,()=>{g.moveTo(-42,88);g.quadraticCurveTo(0,140,42,88);g.closePath();},'#7a2d2d',7);g.fillStyle='#fff';g.fillRect(-28,90,56,10);}
 else if(m==='sad'){g.beginPath();g.moveTo(-34,112);g.quadraticCurveTo(0,84,34,112);g.stroke();}
 else if(m==='surprised'){P(g,()=>g.ellipse(0,104,22,28,0,0,7),'#5a1f24',7);}
 else if(m==='angry'){P(g,()=>{rr(g,-40,92,80,30,12);},'#5a1f24',7);g.fillStyle='#fff';g.fillRect(-30,96,60,9);}
 else if(talk>0){P(g,()=>g.ellipse(0,100,30,6+talk*20,0,0,7),'#5a1f24',7);}
 else if(lips){P(g,()=>{g.ellipse(0,98,38,16,0,0,7);},lips,6);g.beginPath();g.moveTo(-36,98);g.lineTo(36,98);g.stroke();}
 else{g.beginPath();g.moveTo(-28,100);g.quadraticCurveTo(0,108,28,100);g.stroke();}
 if(o.mole){g.fillStyle=OUT;g.beginPath();g.arc(o.mole,128,6,0,7);g.fill();}
 // tears
 if(o.tears){g.fillStyle='#7cc4ff';for(const k of[-1,1])for(let j=0;j<2;j++){const ph=(t*1.2+j*.5+(k>0?.25:0))%1;g.globalAlpha=1-ph;g.beginPath();g.ellipse(k*ex,ey+30+ph*110,8,13,0,0,7);g.fill();}g.globalAlpha=1;}
 // sweat drop
 if(o.sweat){g.fillStyle='#9fd8ff';g.beginPath();g.ellipse(R-10,-60+((t*40)%40),10,16,0,0,7);g.fill();}
}
function nameTag(g,x,y,s,txt){g.save();const sz=Math.round(46*s);g.font=`800 ${sz}px ${FONT}`;const w=g.measureText(txt).width+56*s,h=70*s,ty=y-1235*s;
 rr(g,x-w/2,ty-h/2,w,h,h/2);g.fillStyle='#F5C542';g.fill();g.lineWidth=5*s;g.strokeStyle=OUT;g.stroke();
 g.fillStyle=OUT;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,ty+2*s);g.restore();}

function camoFill(g,x,y,w,h){const cols=['#4b5a2a','#6f7a3c','#2f3a1c','#8a8a55'];let r=7;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};g.fillStyle='#5d6b34';g.fillRect(x,y,w,h);for(let i=0;i<46;i++){g.fillStyle=cols[i%4];const cx=x+rnd()*w,cy=y+rnd()*h;g.beginPath();g.ellipse(cx,cy,18+rnd()*30,10+rnd()*18,rnd()*3,0,7);g.fill();}}
function camoLimb(g,m){g.save();g.beginPath();g.lineCap='round';g.lineWidth=66;g.moveTo(m[0][0],m[0][1]);g.lineTo(m[1][0],m[1][1]);const p=new Path2D();g.restore();
 const dx=m[1][0]-m[0][0],dy=m[1][1]-m[0][1],L=Math.hypot(dx,dy),a=Math.atan2(dy,dx);g.save();g.translate(m[0][0],m[0][1]);g.rotate(a);g.beginPath();rr(g,-26,-30,L+30,60,28);g.clip();camoFill(g,-40,-40,L+60,80);g.restore();}
function drawMop(g,t,o){const sw=Math.sin(t*2.4)*8;g.save();g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=26;g.beginPath();g.moveTo(-90,-770);g.lineTo(300+sw,-10);g.stroke();g.strokeStyle='#c9ced8';g.lineWidth=12;g.beginPath();g.moveTo(-90,-770);g.lineTo(300+sw,-10);g.stroke();
 g.translate(310+sw,-8);P(g,()=>{g.ellipse(0,-20,60,16,0,0,7);},'#6f86b0',6);for(let i=-7;i<=7;i++){g.strokeStyle=OUT;g.lineWidth=14;g.beginPath();g.moveTo(i*8,-14);g.quadraticCurveTo(i*12,14,i*14+Math.sin(t*3+i)*4,36);g.stroke();g.strokeStyle='#b8c4d6';g.lineWidth=8;g.stroke();}g.restore();}
