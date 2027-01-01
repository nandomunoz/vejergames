'use strict';
/* La Plaza de los Pescaítos — Canvas 2D sin dependencias.
   El mundo es polar: p = avance en radianes desde la salida, carril 0 (dentro) a 2 (fuera), z = altura.
   suelo() lo convierte a pantalla siguiendo las elipses pintadas en la plaza. */
const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d');
const W=1344,H=840,TAU=Math.PI*2,VUELTAS=3,SALIDA=95*Math.PI/180;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mez=(a,b,k)=>a+(b-a)*k,azar=(a,b)=>a+Math.random()*(b-a),elige=a=>a[Math.random()*a.length|0];
const PJ=[
 {id:'alma',n:'ALMA',vel:4,res:3,v:1.03,vidas:3},{id:'manuel',n:'MANUEL',vel:3,res:4,v:1,vidas:4},
 {id:'paco',n:'PACO',vel:2,res:5,v:.96,vidas:5},{id:'basma',n:'BASMA',vel:5,res:2,v:1.07,vidas:2}];
const NIV=[
 {n:'DÍA',vuelta:12.5,prob:.6,tipos:['bajo','bajo','alto','carril'],t:42},
 {n:'ATARDECER',vuelta:11.3,prob:.8,tipos:['bajo','alto','carril','doble'],t:38},
 {n:'NOCHE',vuelta:10.2,prob:.95,tipos:['bajo','alto','carril','doble','doble'],t:34}];
const PECES={naranja:100,azul:200,rosa:300,dorado:500,arcoiris:1000,rey:2000};
// Ranas: ángulo de pantalla, posición en el agua y dibujo
const RANAS=[
 {a:50,x:770,y:526,e:.44,lado:1},{a:0,x:876,y:500,e:.4,lado:1},{a:-52,x:812,y:470,e:.33,detras:1},
 {a:-128,x:530,y:470,e:.33,detras:1},{a:-180,x:467,y:500,e:.4,lado:-1},{a:-230,x:572,y:526,e:.44,lado:-1}];
RANAS.forEach(r=>r.p=SALIDA-r.a*Math.PI/180);

/* ---------- carga ---------- */
const IMG={},LISTA=['plaza','fuente','atlas','logo',...PJ.map(p=>p.id),...GIROS.map(n=>n+'_giro')];let hechas=0;
function progreso(){const v=Math.round(++hechas/(LISTA.length+1)*100);$('#carga i').style.width=v+'%';$('#carga b').textContent=v+'%';$('#carga [role]').setAttribute('aria-valuenow',v)}
const carga=Promise.all([document.fonts.load('20px P').then(progreso),...LISTA.map(n=>new Promise((ok,mal)=>{const i=IMG[n]=new Image;i.onload=()=>{progreso();ok()};i.onerror=()=>mal(Error('No se pudo cargar '+n));i.src='img/'+n+'.webp'}))]);

/* ---------- sonido ---------- */
let ac,maestro,silencio=false,pasoMus=0,sigMus=0;
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A;maestro=ac.createGain();maestro.connect(ac.destination);maestro.gain.value=silencio?0:.5}if(ac.state=='suspended')ac.resume()}
function nota(f,d=.1,tipo='square',v=.12,hasta,en=0){if(!ac)return;const t=ac.currentTime+en,o=ac.createOscillator(),q=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(hasta)o.frequency.exponentialRampToValueAtTime(hasta,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(maestro);o.start(t);o.stop(t+d)}
let ruidoBuf;function agua(d=.4,v=.15){if(!ac)return;if(!ruidoBuf){ruidoBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=ruidoBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;s.buffer=ruidoBuf;f.type='bandpass';f.frequency.value=1400;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(q);q.connect(maestro);s.start(t);s.stop(t+d)}
const SON={salta:()=>nota(280,.18,'square',.09,620),agacha:()=>nota(300,.12,'triangle',.12,140),pez:c=>{const b=660*Math.pow(1.12,c);nota(b,.07);nota(b*1.5,.12,'square',.1,0,.07)},
 aviso:()=>{nota(190,.09,'sawtooth',.09,120);nota(190,.12,'sawtooth',.09,110,.12)},chorro:()=>agua(.5),golpe:()=>{agua(.7,.35);nota(320,.4,'square',.12,70)},ayuda:()=>[523,659,784,1046].forEach((f,i)=>nota(f,.1,'square',.1,0,i*.07)),
 gana:()=>[523,523,659,784,659,784,1046].forEach((f,i)=>nota(f,.18,'square',.12,0,i*.12)),pierde:()=>[392,349,330,220].forEach((f,i)=>nota(f,.3,'triangle',.2,0,i*.22)),cuenta:f=>nota(f,.15,'square',.1)};
// Cadencia andaluza (la–sol–fa–mi) en arpegio
const ACO=[[220,262,330],[196,247,294],[175,220,262],[165,208,247]];
function musica(){if(!ac||silencio)return;const paso=.17-.012*(G.nivel||0);if(sigMus<ac.currentTime)sigMus=ac.currentTime+.05;while(sigMus<ac.currentTime+.15){const c=ACO[(pasoMus>>3)%4],i=pasoMus%8,en=sigMus-ac.currentTime;nota(c[[0,1,2,1,0,2,1,2][i]]*2,.13,'triangle',.07,0,en);if(i%4==0)nota(c[0]/2,.25,'triangle',.16,0,en);pasoMus++;sigMus+=paso}}

/* ---------- proyección ---------- */
const EL=[[330,538,106],[443,553,146],[565,573,190]];
function suelo(l,p,z=0){const i=l<1?0:1,k=l-i,A=EL[i],B=EL[i+1],t=SALIDA-p,s=Math.sin(t);
 const y=mez(A[1],B[1],k)+mez(A[2],B[2],k)*s,e=.4+.6*(y-383)/380;return {x:672+mez(A[0],B[0],k)*Math.cos(t),y:y-z*e,ys:y,e,s}}
const ritmo=(p,l)=>(1.1-.1*l)*(1.12-.24*Math.sin(SALIDA-p)); // algo más rápido por detrás, donde se ve peor

/* ---------- encuadre: en vertical se ve menos plaza y la cámara sigue al personaje ---------- */
let VW=W,camx=0;
function encuadre(){const w=innerWidth,h=innerHeight,ver=h>w*1.15;VW=ver?820:W;const e=ver?Math.min(w/VW,h*.72/H):Math.min(w/VW,h/H),s=$('#escena').style;if(cv.width!=VW)cv.width=VW;s.width=VW*e+'px';s.height=H*e+'px';s.setProperty('--u',(ver?Math.min(w*.0168,h*.0085):VW*e/100)+'px');document.body.classList.toggle('vertical',ver);camx=camx||(W-VW)/2;if(!ver)camx=0}
addEventListener('resize',encuadre);

/* ---------- estado ---------- */
let G={estado:'titulo',t:0,pj:0,nivel:0,total:0},part=[],textos=[],reloj=0;
// Vidas elegidas en Ajustes: 0 = las de cada personaje
const VIDAS=[0,10,50,100,200,999];let vidasX=0;try{const v=+localStorage.getItem('pescaitos-vidas');if(VIDAS.includes(v))vidasX=v}catch{}
const tope=p=>vidasX||p.vidas,corazones=n=>n>5?'♥ '+n:'♥'.repeat(Math.max(0,n));
let record=0;try{record=+localStorage.getItem('pescaitos-record')||0}catch{}
function nivelNuevo(n,vidas){
 const N=NIV[n],pj=PJ[G.pj];part=[];textos=[];
 Object.assign(G,{estado:'cuenta',nivel:n,t:0,cuenta:3.2,p:0,l:1,obj:1,z:0,vz:0,aire:false,agacha:0,bot:0,inv:0,mojado:0,estrella:0,escudo:false,combo:0,racha:0,energia:1,corre:false,cansado:false,pulsado:0,tiempo:N.t,pts:0,peces:0,golpes:0,vidas:vidas==null?tope(pj):vidas,ya:-1});
 // Un encuentro por rana y vuelta. El primero de la partida se deja libre para arrancar.
 G.ch=[];for(let v=0;v<VUELTAS;v++)RANAS.forEach((r,i)=>{const p=v*TAU+r.p;if(p<1||Math.random()>N.prob+v*.06)return;const tipo=elige(N.tipos);
  const l=tipo=='bajo'||tipo=='alto'?[0,1,2]:tipo=='carril'?[elige([0,0,1,2])]:elige([[0,1],[1,2],[0,2]]);G.ch.push({r:i,p,tipo,l,fase:0,t:0,dado:false})});
 // Peces y ayudas en los huecos entre ranas
 G.ob=[];const huecos=[];for(let v=0;v<VUELTAS;v++)for(let i=0;i<6;i++){const a=RANAS[i].p,b=i<5?RANAS[i+1].p:RANAS[0].p+TAU;huecos.push(v*TAU+(a+b)/2)}
 huecos.forEach((c,h)=>{if(c>VUELTAS*TAU-.25)return;
  if(h%6==2+(h/6|0)){const k=['escudo','tiempo','estrella'][h/6|0];G.ob.push({p:c,l:elige([0,1,2]),z:20,k:k=='escudo'&&G.vidas<tope(pj)?'vida':k,ay:1});return}
  const l=elige([0,1,2]),arco=Math.random()<.35,k=l==0?elige(['rosa','dorado','azul']):l==1?elige(['azul','naranja','rosa']):elige(['naranja','naranja','azul']);
  for(let j=-1;j<2;j++)G.ob.push({p:c+j*.12,l,z:arco?(j?55:95):15,k:arco&&!j?(Math.random()<.35?'arcoiris':'dorado'):k})});
 G.ob.push({p:VUELTAS*TAU-.5,l:elige([0,2]),z:15,k:'rey'});
 menu('');$('#hud').hidden=false;cara();tacS='';pinta($('#psalta'),6);pinta($('#pagacha'),7);pinta($('#pcorre'),2);eneS='';hud(true)}
function accion(a){audio();if(G.estado!='juego')return;
 if(a[0]=='c'&&a[1]<3){if(G.obj!=+a[1]){G.obj=+a[1];nota(420,.05,'triangle',.1)}return}
 if(a=='dentro'||a=='fuera'){const n=lim(G.obj+(a=='fuera'?1:-1),0,2);if(n!=G.obj){G.obj=n;nota(420,.05,'triangle',.1)}}
 if(a=='corre'){if(G.corre){G.corre=false;G.pulsado=0}else if(G.cansado)nota(140,.1,'triangle',.12);else{G.corre=true;G.pulsado=reloj;nota(240,.14,'sawtooth',.06,520)}return}
 if(a=='nocorre'){if(G.corre&&G.pulsado&&reloj-G.pulsado>.25)G.corre=false;return}
 if(a=='salta'){G.bot=.14;G.mantiene=false} if(a=='agacha'){if(G.aire)G.vz=-900;G.agacha=.6;G.mantiene=true;G.tm=0;SON.agacha()} if(a=='suelta')G.mantiene=false}
function chispas(x,y,n,col,f=1){for(let i=0;i<n;i++)part.push({x,y,vx:azar(-170,170)*f,vy:azar(-330,-60)*f,v:azar(.35,.8),c:elige(col),s:azar(3,8)*f})}
const AGUA=['#fff','#8fe3ff','#4aa8f0'],ORO=['#fff','#ffd94a','#ff9d2e'];
function texto(s,x,y,c='#ffd94a',t=20){textos.push({s,x,y,c,t,v:.9})}

/* ---------- simulación (paso fijo de 1/60) ---------- */
function paso(d){
 reloj+=d;G.t+=d;
 for(const q of part){q.v-=d;q.x+=q.vx*d;q.y+=q.vy*d;q.vy+=900*d}part=part.filter(q=>q.v>0);for(const q of textos){q.v-=d;q.y-=55*d}textos=textos.filter(q=>q.v>0);
 if(G.estado=='cuenta'){const a=Math.ceil(G.cuenta);G.cuenta-=d;const b=Math.ceil(G.cuenta);if(a!=b&&b>0)SON.cuenta(b==1?880:440);if(G.cuenta<=0)G.estado='juego';return}
 if(G.estado=='meta'){if(G.t>1.7)finNivel();return}
 if(G.estado=='caida'){if(G.t>1.5)finPartida();return}
 if(G.estado!='juego')return;
 const N=NIV[G.nivel],base=TAU/N.vuelta*PJ[G.pj].v;
 // energía: aguante de 2,8 a 3,7 s según el personaje; agotada, toca recuperar la mitad antes de volver a correr
 if(G.corre){G.energia-=d/(2.2+.3*PJ[G.pj].res);if(Math.random()<d*22){const q=suelo(G.l,G.p);part.push({x:q.x-(q.s>=0?1:-1)*24*q.e,y:q.y-4,vx:azar(-50,50)-(q.s>=0?90:-90),vy:azar(-130,-30),v:.4,c:'#fff3d6',s:azar(5,10)*q.e})}
  if(G.energia<=0){G.energia=0;G.corre=false;G.cansado=true;const q=suelo(G.l,G.p);texto('¡CANSANCIO!',q.x,q.y-175*q.e,'#ffb38a',20);nota(300,.35,'triangle',.14,120)}}
 else{G.energia=Math.min(1,G.energia+d/(G.cansado?5:6));if(G.cansado&&G.energia>=.5){G.cansado=false;nota(620,.08,'triangle',.1)}}
 G.w=base*ritmo(G.p,G.l)*(G.mojado>0?.45:G.estrella>0?1.15:1)*(G.corre?1.4:G.cansado?.75:1);G.p+=G.w*d;
 G.l+=lim(G.obj-G.l,-5.5*d,5.5*d);
 for(const k of ['bot','inv','mojado','estrella'])G[k]=Math.max(0,G[k]-d);
 if(G.mantiene&&(G.tm+=d)>1.6)G.mantiene=false;
 if(!(G.mantiene&&G.agacha>0))G.agacha=Math.max(0,G.agacha-d);
 if(G.bot>0&&!G.aire){G.bot=0;G.aire=true;G.vz=640;G.agacha=0;SON.salta()}
 if(G.aire){G.z+=G.vz*d;G.vz-=1750*d;if(G.z<=0){G.z=0;G.aire=false;G.vz=0}}
 G.tiempo-=d;
 const yo=suelo(G.l,G.p,G.z);
 for(const c of G.ch){const dist=c.p-G.p,falta=dist/G.w;
  if(c.fase==0&&dist>0&&falta<1.35){c.fase=1;c.t=0;SON.aviso()}
  else if(c.fase==1&&falta<.3){c.fase=2;c.t=0;SON.chorro()}
  else if(c.fase==2&&dist<-.3){c.fase=3;c.t=0}
  c.t+=d;
  if(c.fase==2&&!c.dado&&Math.abs(dist)<.05){
   const da=c.tipo=='bajo'?G.z<32:c.tipo=='alto'?!(G.agacha>0&&!G.aire):c.l.some(l=>Math.abs(l-G.l)<.55);
   if(da&&!G.inv){c.dado=true;if(G.estrella>0);else if(G.escudo){G.escudo=false;G.inv=1;chispas(yo.x,yo.y-60*yo.e,22,AGUA);texto('¡ESCUDO!',yo.x,yo.y-150*yo.e,'#8fe3ff');SON.chorro()}else golpe(yo)}
   else if(!da&&dist<-.02&&!c.ok&&!c.dado){c.ok=true;G.pts+=50;texto('+50',yo.x,yo.y-165*yo.e,'#fff',15)}}}
 if(G.estado!='juego')return;
 const cuerpo=G.agacha>0&&!G.aire?55:80;
 for(const o of G.ob){if(o.ido)continue;if(Math.abs(o.p-G.p)<.06&&Math.abs(o.l-G.l)<.5&&G.z<o.z+70&&G.z+cuerpo*1.35>o.z){o.ido=true;const q=suelo(o.l,o.p,o.z+40);
   if(o.ay){SON.ayuda();chispas(q.x,q.y,16,ORO);if(o.k=='vida')G.vidas++;if(o.k=='tiempo')G.tiempo+=5;if(o.k=='escudo')G.escudo=true;if(o.k=='estrella')G.estrella=5;texto({vida:'+1 VIDA',tiempo:'+5 SEG',escudo:'ESCUDO',estrella:'¡INVENCIBLE!'}[o.k],q.x,q.y-40,'#fff')}
   else{G.racha++;G.combo=Math.min(2,G.racha/5|0);const v=PECES[o.k]*(1+G.combo);G.pts+=v;G.peces++;SON.pez(Math.min(8,G.racha));chispas(q.x,q.y,9,ORO,.8);texto('+'+v,q.x,q.y-25,v>=1000?'#ff9df0':'#ffd94a',v>=1000?28:20)}}}
 if(G.p>=VUELTAS*TAU){G.estado='meta';G.t=0;G.p=VUELTAS*TAU;G.z=0;SON.gana()}
 else if(G.tiempo<=0){G.tiempo=0;G.causa='tiempo';G.estado='caida';G.t=0;SON.pierde()}
 hud()}
function golpe(y){G.corre=false;G.vidas--;G.golpes++;G.racha=G.combo=0;G.inv=2;G.mojado=.7;G.sacude=.35;SON.golpe();chispas(y.x,y.y-60*y.e,40,AGUA,1.2);texto('¡MOJADO!',y.x,y.y-170*y.e,'#8fe3ff',26);
 if(navigator.vibrate)navigator.vibrate(120);if(G.vidas<=0){G.causa='agua';G.estado='caida';G.t=0;G.z=0;SON.pierde()}}

/* ---------- dibujo ---------- */
function spr(n,x,y,e,flip=1,sy=1,ay=1){const a=ATLAS[n];g.save();g.translate(x,y);g.scale(e*flip,e*sy);g.drawImage(IMG.atlas,a[0],a[1],a[2],a[3],-a[2]/2,-a[3]*ay,a[2],a[3]);g.restore()}
function sombra(x,y,r,a=.3){g.fillStyle=`rgba(20,20,60,${a})`;g.beginPath();g.ellipse(x,y,r,r*.3,0,0,TAU);g.fill()}
function nino(){
 const q=suelo(G.l,G.p,G.z),id=PJ[G.pj].id,co=Math.cos(SALIDA-G.p),as=Math.abs(q.s);let f,sy=1,lev=0,img=IMG[id],dir=q.s>=0?1:-1,incl=0;
 // zancada ligada a la distancia recorrida, para que los pies no patinen
 const fase=G.p*(1.25+.3*G.l)*(1.15-.35*q.s),c6=((fase*6)%6+6)%6|0,corre=G.estado=='juego'&&G.mojado<=0;
 if(G.estado=='meta'||G.estado=='ganado'){f=9;dir=1;lev=Math.abs(Math.sin(G.t*7))*22}else if(G.estado=='caida'||G.mojado>0)f=8;else if(G.estado=='cuenta')f=1;
 else if(G.aire)f=6;else if(G.agacha>0){f=7;sy=.72}else{f=[1,2,0,4,5,3][c6];lev=[0,7,2,0,7,2][c6]}
 const giro=IMG[id+'_giro'];
 if(giro&&corre&&as<.9){ // hoja de giro: 0-3 espaldas 3/4, 4-5 espaldas, 6-9 frente 3/4, 10-11 frente
  img=giro;const base=co>0?0:6,c4=((fase*4)%4+4)%4|0;
  if(as>.36)f=base+(G.aire?0:c4);else{f=base+4+(G.aire?0:c4%2);dir=c4>1&&!G.aire?-1:1}
  if(!G.aire)lev=c4%2?0:5;sy=G.agacha>0&&!G.aire?.62:1}
 else if(corre){dir*=as<.1?mez(.45,1,as/.1):1;incl=lim(-co*q.s,-1,1)*.1} // sin hoja: giro corto e inclinación hacia la curva
 if(G.inv>0&&G.mojado<=0&&(reloj*14|0)%2&&G.estado=='juego')return;
 const e=q.e*.57;
 sombra(q.x,q.ys,48*q.e*(1-G.z/260));
 if(G.estrella>0){g.save();g.globalCompositeOperation='lighter';const r=105*q.e,h=g.createRadialGradient(q.x,q.y-75*q.e,5,q.x,q.y-75*q.e,r);h.addColorStop(0,`hsla(${reloj*400%360},100%,65%,.7)`);h.addColorStop(1,'transparent');g.fillStyle=h;g.fillRect(q.x-r,q.y-75*q.e-r,2*r,2*r);g.restore()}
 g.save();g.translate(q.x,q.y-lev*q.e);g.rotate(incl);g.scale(e*dir,e*sy);g.drawImage(img,f*288,0,288,320,-144,-318,288,320);g.restore();
 if(G.estado=='juego'&&(G.energia<1||G.corre)){const w=74*q.e+12,x=q.x-w/2,y=q.y-192*q.e,k=Math.max(5,9*q.e);g.fillStyle='#0b1a4a';g.fillRect(x-2,y-2,w+4,k+4);g.fillStyle=G.cansado?((reloj*6|0)%2?'#ff5a5a':'#b83232'):G.energia<.3?'#ff9d2e':'#7dff7a';g.fillRect(x,y,w*G.energia,k)}
 if(G.cansado&&G.estado=='juego')for(let i=0;i<3;i++){const k=(reloj*1.5+i/3)%1,l=i%2?1:-1;g.fillStyle='#8fe3ff';g.globalAlpha=1-k;g.fillRect(q.x+l*(28+k*22)*q.e,q.y-(150-k*k*50+i*6)*q.e,7*q.e,10*q.e);g.globalAlpha=1}
 if(G.escudo){g.strokeStyle='#8fe3ff';g.lineWidth=4*q.e+1;g.fillStyle='rgba(110,200,255,.22)';g.beginPath();g.ellipse(q.x,q.y-85*q.e,75*q.e,98*q.e,0,0,TAU);g.fill();g.stroke()}}
// Chorro pixelado que sigue una función k(0..1) -> punto
function hilo(fn,gr,hasta=1,n=46){for(let i=0;i<n*hasta;i++){const k=i/n,q=fn(k),s=Math.max(3,gr*q.e);for(let j=0;j<3;j++){const r=Math.sin(i*12.9+j*78.2+Math.floor(reloj*18)*3.7);g.fillStyle=j==0?'#3f8fe6':j==1?'#8fe3ff':'#fff';const t=s*(1-j*.28);g.fillRect(Math.round((q.x+r*s*.35-t/2)/3)*3,Math.round((q.y+Math.cos(r*9)*s*.35-t/2)/3)*3,t,t)}}}
function boca(r){return {x:r.x+(r.lado||0)*34*r.e/.4*.8,y:r.y-122*r.e}}
const COL={bajo:'#ff9d2e',alto:'#c45cff',carril:'#ff3b4e',doble:'#ff3b4e'};
function marca(c){const a=.35+.3*Math.sin(reloj*16);for(const l of c.l){g.fillStyle=COL[c.tipo];g.globalAlpha=a;g.beginPath();for(let i=0;i<=8;i++){const q=suelo(l-.46,c.p-.1+i*.025);g.lineTo(q.x,q.y)}for(let i=8;i>=0;i--){const q=suelo(l+.46,c.p-.1+i*.025);g.lineTo(q.x,q.y)}g.fill();g.globalAlpha=1}}
function aviso(c){const r=RANAS[c.r],e=r.detras?.85:1,y=r.y-176*r.e-34-Math.abs(Math.sin(reloj*9))*8;
 g.fillStyle='#0a1230';g.fillRect(r.x-25*e,y-27*e,50*e,54*e);g.fillStyle='#fff';g.fillRect(r.x-21*e,y-23*e,42*e,46*e);g.fillStyle=COL[c.tipo];g.font=`${26*e}px P`;g.textAlign='center';g.textBaseline='middle';
 // icono con la respuesta: saltar, agacharse o apartarse
 const k=c.tipo=='bajo'?[0,-1]:c.tipo=='alto'?[0,1]:null,s=15*e;g.beginPath();
 if(k){g.moveTo(r.x,y+k[1]*s);g.lineTo(r.x-s,y);g.lineTo(r.x-s*.4,y);g.lineTo(r.x-s*.4,y-k[1]*s);g.lineTo(r.x+s*.4,y-k[1]*s);g.lineTo(r.x+s*.4,y);g.lineTo(r.x+s,y);g.fill()}else g.fillText('!',r.x+2,y+2)}
function rana(i){const r=RANAS[i],c=G.ch&&G.ch.find(c=>c.r==i&&(c.fase==1||c.fase==2));let n=r.detras?'ranaDetras':r.lado?(r.a%180==0?'ranaLado':'ranaFrente'):'ranaFrente',sy=1,fl=r.a%180==0?r.lado:1;
 if(c&&c.fase==1){if(n=='ranaFrente')n='ranaAviso';sy=1+.07*Math.sin(reloj*30)}else if(c){if(n=='ranaFrente')n='ranaDispara';if(n=='ranaLado')n='ranaLadoDispara';sy=1.05}else sy=1+.015*Math.sin(reloj*2.5+i);
 g.fillStyle='rgba(190,235,255,.5)';g.beginPath();g.ellipse(r.x,r.y-3,92*r.e,20*r.e+2,0,0,TAU);g.fill();spr(n,r.x,r.y,r.e,fl,sy)}
function chorro(c,lista){const r=RANAS[c.r],b=boca(r),sal=lim(c.t/.22,0,1),e0=suelo(0,c.p).e;
 if(c.tipo=='bajo'){lista.push({y:suelo(0,c.p).y-40,f(){const q=suelo(-.25,c.p,18);hilo(k=>({x:mez(b.x,q.x,k),y:mez(b.y,q.y,k)-30*Math.sin(k*3.14),e:mez(r.e*1.3,e0,k)}),15,sal,22)}});
  for(let i=0;i<7;i++){const l=-.3+i*.45,q=suelo(l,c.p);if(i/7<sal)lista.push({y:q.y,f(){const k=(reloj*12+i|0)%2;spr(k?'salpica1':'salpica2',q.x,q.y+6*q.e,.52*q.e,k?1:-1,1)}});
   if(i/7<sal&&i<6)lista.push({y:q.y-1,f(){hilo(k=>{const s=suelo(l+k*.45,c.p,16+7*Math.sin((l+k*.45)*9+reloj*14));return s},15,1,9)}})}}
 else if(c.tipo=='alto'){for(let i=0;i<4;i++){const l=i-1+.5,q=suelo(l+.5,c.p);lista.push({y:i==0?suelo(0,c.p).y-30:q.y+1,f(){ // arco a la altura de la cabeza
   if(i==0)hilo(k=>{const s=suelo(-.5,c.p,128);return {x:mez(b.x,s.x,k),y:mez(b.y,s.y,k)-22*Math.sin(k*3.14),e:mez(r.e*1.4,s.e,k)}},19,lim(sal*4,0,1),22);
   else if(sal*4>i)hilo(k=>suelo(l-1+k,c.p,128+8*Math.sin((l+k)*2.2)),21,lim(sal*4-i,0,1),16)}})}
  const q=suelo(2.5,c.p);if(sal>=1)lista.push({y:q.y+2,f(){hilo(k=>suelo(2.5+k*.12,c.p,128*(1-k*k)),17,1,16);spr('salpica3',q.x,q.y+8,.4*q.e)}})}
 else for(const l of c.l){const q=suelo(l,c.p);lista.push({y:q.y+1,f(){const k=(reloj*10|0)%2;spr(k?'geiser1':'geiser2',q.x,q.y+8*q.e,.95*q.e*mez(.3,1,sal),k?1:-1)}});
  lista.push({y:suelo(0,c.p).y-40,f(){hilo(k=>({x:mez(b.x,q.x,k),y:mez(b.y,q.y-30*q.e,k)-95*Math.sin(k*3.14),e:mez(r.e*1.3,q.e,k)}),9,sal,30)}})}}
function objeto(o){const d=o.p-G.p,ap=lim((3.1-d)*2.2,0,1),q=suelo(o.l,o.p,o.z+6*Math.sin(reloj*5+o.p*9));let x=q.x,y=q.y;
 if(ap<1){const k=1-Math.pow(1-ap,2);x=mez(672+(q.x-672)*.35,q.x,k);y=mez(500,q.y,k)-130*Math.sin(k*3.14)}else sombra(q.x,q.ys,24*q.e,.22);
 const a=ATLAS[o.k],e=(o.k=='rey'?92:o.ay?66:64)/a[3]*q.e*(.5+.5*ap)*1.15;
 if(o.ay||PECES[o.k]>=1000){g.save();g.globalCompositeOperation='lighter';const r=55*q.e,h=g.createRadialGradient(x,y-32*q.e,2,x,y-32*q.e,r);h.addColorStop(0,'rgba(255,225,120,.6)');h.addColorStop(1,'transparent');g.fillStyle=h;g.fillRect(x-r,y-32*q.e-r,2*r,2*r);g.restore()}
 spr(o.k,x,y,e,q.s>=0?1:-1)}
const BRILLO=Array.from({length:26},()=>{const a=azar(0,TAU),r=Math.sqrt(azar(.2,.95));return [671+Math.cos(a)*218*r,487+Math.sin(a)*36*r,azar(0,6)]}).filter(b=>!(b[0]>595&&b[0]<748&&b[1]<505));
const LUZ=[[671,152,95],[599,222,85],[741,222,85],[168,240,60],[1187,237,60],[486,209,40],[1018,212,35],[541,212,40]];
const ESTR=Array.from({length:60},()=>[azar(0,W),azar(0,70),azar(0,6)]);
function dibuja(){
 if(VW<W){const q=G.estado=='titulo'||G.estado=='elige'?672:suelo(G.l,G.p+.25).x,m=lim(q-VW/2,0,W-VW);camx+=(m-camx)*.07}const CX=camx+VW/2;
 g.save();if(G.estado=='titulo'&&VW==W){g.scale(1.2,1.2);g.translate(0,-85)}g.translate(-Math.round(camx),0);if(G.sacude>0){G.sacude-=1/60;g.translate(azar(-7,7),azar(-5,5))}
 g.imageSmoothingEnabled=true;g.drawImage(IMG.plaza,0,0);
 // meta ajedrezada
 const en=G.estado!='titulo'&&G.estado!='elige';
 for(let i=0;i<12;i++)for(let j=0;j<2;j++){const l=-.5+i*.25;g.fillStyle=(i+j)%2?'#fff':'#1a1f3a';g.globalAlpha=.85;g.beginPath();for(const [a,b] of [[0,0],[.25,0],[.25,1],[0,1]]){const q=suelo(l+a,(j+b)*.028-.028);g.lineTo(q.x,q.y)}g.fill()}g.globalAlpha=1;
 const act=en?G.ch.filter(c=>c.fase==1||c.fase==2):[];for(const c of act)if(c.fase==1)marca(c);
 const L=[];
 if(en)for(const o of G.ob)if(!o.ido&&o.p-G.p<3.1&&o.p-G.p>-.35)L.push({y:suelo(o.l,o.p).y,f:()=>objeto(o)});
 for(const c of act)if(c.fase==2)chorro(c,L);
 if(en)L.push({y:suelo(G.l,G.p).y+.5,f:nino});
 // lo que queda detrás del eje de la fuente se dibuja antes que ella
 const tras=L.filter(o=>o.y<470).sort((a,b)=>a.y-b.y),del=L.filter(o=>o.y>=470).sort((a,b)=>a.y-b.y);
 tras.forEach(o=>o.f());g.drawImage(IMG.fuente,0,0);
 for(const b of BRILLO){const s=Math.sin(reloj*2.4+b[2]);if(s>.2){g.fillStyle=`rgba(225,248,255,${s*.8})`;g.fillRect(b[0]|0,b[1]|0,9,3)}}
 [2,3,1,4,0,5].forEach(rana);del.forEach(o=>o.f());
 const n=en?G.nivel:(reloj/7|0)%3;
 if(n){g.globalCompositeOperation='multiply';const h=g.createLinearGradient(0,0,0,H);if(n==1){h.addColorStop(0,'#ff9a6b');h.addColorStop(.35,'#ffb88f');h.addColorStop(1,'#ffd2b0')}else{h.addColorStop(0,'#2c3a7a');h.addColorStop(.4,'#7787cf');h.addColorStop(1,'#a3b0e6')}g.fillStyle=h;g.fillRect(-10,-10,W+20,H+20);
  g.globalCompositeOperation='lighter';for(const [x,y,r] of LUZ){const k=r*(n==2?2.1:1.1),q=g.createRadialGradient(x,y,2,x,y,k);q.addColorStop(0,`rgba(255,200,100,${n==2?.42:.3})`);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x-k,y-k,2*k,2*k)}
  if(n==2){g.save();g.translate(671,580);g.scale(1,.38);const q=g.createRadialGradient(0,0,60,0,0,620);q.addColorStop(0,'rgba(255,190,110,.3)');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(-640,-640,1280,1280);g.restore();
   g.fillStyle='#fff';for(const s of ESTR)if(s[0]>640&&s[0]<1060&&s[1]<62||s[0]>340&&s[0]<600&&s[1]<38){g.globalAlpha=.5+.5*Math.sin(reloj*2+s[2]);g.fillRect(s[0]|0,s[1]|0,3,3)}g.globalAlpha=1}
  g.globalCompositeOperation='source-over'}
 for(const c of act)if(c.fase==1)aviso(c);
 for(const q of part){g.fillStyle=q.c;g.globalAlpha=lim(q.v*3,0,1);g.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s)}g.globalAlpha=1;
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const rot=(s,x,y,t,c)=>{g.font=t*1.3+'px P';g.lineWidth=t*.35;g.strokeStyle='#0a1230';const m=g.measureText(s).width/2+10;x=lim(x,camx+m,camx+VW-m);g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
 for(const q of textos)rot(q.s,q.x,q.y,q.t,q.c);
 if(G.estado=='cuenta'){rot('NIVEL '+(G.nivel+1)+' · '+NIV[G.nivel].n,CX,300,38,'#ffd94a');const k=Math.ceil(G.cuenta);if(k<=3)rot(''+k,CX,420,110,'#fff')}
 if(G.estado=='juego'&&G.p<.35)rot('¡YA!',CX,400,90,'#7dff7a');
 if(G.estado=='juego'&&G.nivel==0&&G.p<TAU&&act[0]){const T=TECLA[disp],[s,k]={bajo:['¡SALTA!',T.s],alto:['¡AGÁCHATE!',T.a],carril:['¡CAMBIA DE CARRIL!',T.c],doble:['¡CAMBIA DE CARRIL!',T.c]}[act[0].tipo];rot(s+(k?'  '+k:''),CX,VW<W?265:190,46,'#fff')};
 g.restore()}

/* ---------- interfaz ---------- */
let disp='tecla';const TECLA={tecla:{s:'↑',a:'↓',c:'← →'},mando:{s:'A',a:'B',c:'◀ ▶'},tactil:{}};
const boton=(f,ico,t,cl='',ex='')=>`<button class="btn ${cl}" data-f="${f}" ${ex}>${ICO[ico]}<span>${t}</span></button>`,redondo=(f,ico,t)=>`<button class="red" data-f="${f}" aria-label="${t}" title="${t}">${ICO[ico]}</button>`;
const pinta=(c,f,id=PJ[G.pj].id)=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(IMG[id],f*288,0,288,320,0,0,c.width,c.height)};
let hudS='';
function hud(f){const v=Math.floor(G.p/TAU)+1,s=[G.vidas,G.pts,Math.ceil(G.tiempo),G.combo,v,(G.p*20|0)].join();if(s==hudS&&!f)return;hudS=s;
 $('#vidas').textContent=corazones(G.vidas)||'-';$('#puntos').textContent=String(G.total+G.pts).padStart(6,'0');$('#nivel').textContent=G.nivel+1;$('#vuelta').textContent=Math.min(v,VUELTAS)+'/'+VUELTAS;
 $('#tiempo').textContent=Math.ceil(G.tiempo);$('#tiempo').className=G.tiempo<10?'poco':'';$('#combo').textContent='x'+(1+G.combo);$('#barra i').style.width=G.p/(VUELTAS*TAU)*100+'%'}
let tacS='',eneS='';function pads(){if($('#tactil').hidden||G.estado!='juego')return;const es=[G.energia*40|0,G.corre,G.cansado].join();if(es!=eneS){eneS=es;const b=$('[data-a=corre]');b.style.setProperty('--k',G.energia);b.classList.toggle('on',G.corre);b.classList.toggle('no',G.cansado)}const c=G.ch.filter(c=>(c.fase==1||c.fase==2)&&c.p>G.p-.05).sort((a,b)=>a.p-b.p)[0],k=c&&c.tipo,s=[G.obj,k,c&&c.l].join();if(s==tacS)return;tacS=s;const otro=k=='carril'||k=='doble';
 document.querySelectorAll('#carriles button').forEach((b,i)=>{b.classList.toggle('aqui',i==G.obj);b.classList.toggle('mal',otro&&c.l.includes(i));b.classList.toggle('bien',otro&&!c.l.includes(i)&&c.l.includes(G.obj))});$('[data-a=salta]').classList.toggle('ya',k=='bajo');$('[data-a=agacha]').classList.toggle('ya',k=='alto')}
function cara(){const c=$('#cara').getContext('2d');c.clearRect(0,0,64,64);c.drawImage(IMG[PJ[G.pj].id],9*288+74,0,140,140,0,0,64,64)}
function menu(h,osc=true,fn={},foco){const m=$('#menu');m.innerHTML=h;m.className=osc?'osc':'';document.body.classList.toggle('en-menu',!!h);m.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{audio();nota(620,.07);fn[b.dataset.f](b)});const b=m.querySelector(foco||'.btn:not(.sec)');if(b)b.focus({preventScroll:true});else if(document.activeElement)document.activeElement.blur()}
function titulo(){G.estado='titulo';G.total=0;part=[];textos=[];$('#hud').hidden=true;
 menu(`<div class="lado"><img class="logo" src="img/logo.webp" alt="La Plaza de los Pescaítos"><div class="acciones">${boton('ir','jugar','Jugar','gran')}${boton('como','ayuda','Cómo jugar','sec')}${boton('aj','ajustes','Ajustes','sec')}</div></div><div class="esq">${redondo('son',silencio?'mudo':'son',silencio?'Activar sonido':'Silenciar')}${document.fullscreenEnabled?redondo('pc','pc','Pantalla completa'):''}</div>${record?`<div class="rec">Récord <b>${record.toLocaleString('es')}</b></div>`:''}`,false,{ir:()=>elegir(),como:comoJugar,aj:()=>ajustes(),son(){sonido();titulo()},pc:completa});$('#menu').className='portada'}
async function completa(){try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}}catch(e){}}
function sonido(){silencio=!silencio;if(maestro)maestro.gain.value=silencio?0:.5}
ICO.ajustes='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 7h7M18 7h3M3 17h3M14 17h7"/><circle cx="14" cy="7" r="3"/><circle cx="10" cy="17" r="3"/></svg>';
function ajustes(){
 menu(`<h1>Ajustes</h1><p id="tvidas">Vidas al empezar</p><div class="fila vidas" role="group" aria-labelledby="tvidas">${VIDAS.map(v=>`<button class="btn sec ${v==vidasX?'sel':''}" data-f="vid" data-v="${v}" aria-pressed="${v==vidasX}">${v?'♥ '+v:'Las del personaje'}</button>`).join('')}</div>${boton('v','atras','Volver','gran','data-atras')}`,true,
 {vid(b){vidasX=+b.dataset.v;try{localStorage.setItem('pescaitos-vidas',vidasX)}catch{}ajustes()},v:titulo},'.vidas .sel')}
function comoJugar(){const T={tecla:['↑ o espacio','↓','← →','Mayús o Intro'],mando:['Botón A','Botón B','Cruceta','Botón X o RT'],tactil:['Saltar','Agachar','Toca el carril','Correr']}[disp];
 menu(`<h1>Cómo jugar</h1><p>Da 3 vueltas a la fuente sin que te mojen las ranas.</p><div class="fila">${[['Chorro bajo','Salta','#ff9d2e',6],['Chorro alto','Agáchate','#c45cff',7],['Carril en rojo','Cambia','#ff3b4e',1],['Con energía','Corre','#3ecf5d',2]].map((x,i)=>`<div class="carta" style="--c:${x[2]}"><small>${x[0]}</small><canvas data-k="${x[3]}" width="288" height="320"></canvas><strong>${x[1]}</strong><kbd>${T[i]}</kbd></div>`).join('')}</div><p>Si agotas la energía irás más lento hasta recuperarte. 5 peces seguidos suben el combo.</p>${boton('v','atras','Volver','','data-atras')}`,true,{v:titulo});document.querySelectorAll('.carta canvas').forEach(c=>pinta(c,+c.dataset.k))}
function elegir(foco='.pj.sel'){G.estado='elige';
 menu(`<h1>Elige personaje</h1><div class="fila pjs">${PJ.map((p,i)=>`<button class="pj ${i==G.pj?'sel':''}" data-f="pj" data-i="${i}" aria-pressed="${i==G.pj}"><canvas width="288" height="320"></canvas><strong>${p.n}</strong><span class="vel" role="img" aria-label="Velocidad ${p.vel} de 5"><em>Velocidad</em>${[1,2,3,4,5].map(k=>`<i class="${k<=p.vel?'on':''}"></i>`).join('')}</span><span class="vel agu" role="img" aria-label="Aguante ${p.res} de 5"><em>Aguante</em>${[1,2,3,4,5].map(k=>`<i class="${k<=p.res?'on':''}"></i>`).join('')}</span><span class="cor"><em>Vidas</em>${corazones(tope(p))}</span></button>`).join('')}</div><div class="fila">${boton('v','atras','Atrás','sec','data-atras')}${boton('ir','jugar','¡A correr!','gran')}</div>`,true,
 {pj(b){G.pj=+b.dataset.i;elegir('.gran')},v:titulo,ir(){G.total=0;G.vidasIni=undefined;nivelNuevo(0)}},foco);
 document.querySelectorAll('.pj canvas').forEach((c,i)=>c.getContext('2d').drawImage(IMG[PJ[i].id],(i==G.pj?9:0)*288,0,288,320,0,0,288,320))}
function pausa(){if(G.estado!='juego'&&G.estado!='cuenta')return;const antes=G.estado;G.estado='pausa';G.seguir=()=>{menu('');G.estado=antes};
 menu(`<h1>Pausa</h1><div class="acciones">${boton('s','jugar','Continuar','gran','data-atras')}${boton('r','otra','Reiniciar nivel','sec')}${boton('m',silencio?'mudo':'son','Sonido: '+(silencio?'no':'sí'),'sec')}${boton('t','casa','Salir','sec')}</div>`,true,{s:()=>G.seguir(),r:()=>nivelNuevo(G.nivel,G.vidasIni),m(){sonido();G.estado=antes;pausa()},t:titulo})}
function guarda(){const n=G.total>record;if(n){record=G.total;try{localStorage.setItem('pescaitos-record',record)}catch{}}return n}
const RANGO=[[24000,'S'],[17000,'A'],[11000,'B'],[6000,'C'],[0,'D']];
function finNivel(){G.estado='ganado';const bt=Math.ceil(G.tiempo)*100,bv=G.golpes?0:1000,tot=G.pts+bt+bv,r=RANGO.find(x=>tot>=x[0])[1];G.total+=tot;G.rango=r;G.ptsNivel=tot;const ult=G.nivel==NIV.length-1,rec=ult&&guarda();G.pts=0;hud(true);
 menu(`<h1>${ult?'¡ENHORABUENA!':'¡NIVEL SUPERADO!'}</h1>${ult?'<p>¡La plaza está de fiesta!</p>':''}<div class="datos"><span>PECES</span><b>${G.peces}</b><span>TIEMPO</span><b>+${bt}</b><span>SIN MOJARTE</span><b>+${bv}</b><span>NIVEL</span><b>${tot}</b><span>TOTAL</span><b>${G.total}</b><span>RANGO</span><b>${r}</b></div>${rec?'<p style="color:#7dff7a">¡NUEVO RÉCORD!</p>':''}${boton('s','jugar',ult?'Jugar otra vez':'Siguiente nivel','gran')}`,true,{s(){if(ult)elegir();else{G.vidasIni=Math.min(tope(PJ[G.pj]),G.vidas+1);nivelNuevo(G.nivel+1,G.vidasIni)}}})}
function finPartida(){G.estado='fin';G.total+=G.pts;const rec=guarda();G.pts=0;
 menu(`<h1 class="agua">${G.causa=='agua'?'¡TE MOJARON!':'¡SE ACABÓ EL TIEMPO!'}</h1><div class="datos"><span>PUNTOS</span><b>${G.total}</b><span>PECES</span><b>${G.peces}</b><span>NIVEL</span><b>${G.nivel+1}</b></div>${rec?'<p style="color:#7dff7a">¡NUEVO RÉCORD!</p>':''}<div class="fila">${boton('t','casa','Menú','sec','data-atras')}${boton('s','otra','Reintentar','gran')}</div>`,true,{s(){G.total=0;G.vidasIni=undefined;nivelNuevo(0)},t:titulo})}

/* ---------- controles ---------- */
const TEC={ArrowLeft:'dentro',KeyA:'dentro',ArrowRight:'fuera',KeyD:'fuera',ArrowUp:'salta',KeyW:'salta',Space:'salta',ArrowDown:'agacha',KeyS:'agacha'};
TEC.Enter=TEC.NumpadEnter=TEC.ShiftLeft=TEC.ShiftRight=TEC.KeyX='corre'; // OK de la tele = correr (↑ ya salta)
const DIR={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},LEG={37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',13:'Enter'}; // LEG: mandos de tele sin e.code
const enMenu=()=>!!$('#menu').firstChild;
function tactil(v,d='tecla'){document.body.classList.toggle('conTactil',v);$('#tactil').hidden=!v;disp=v?'tactil':d}
function navega(dx,dy){const bs=[...document.querySelectorAll('#menu button')],f=document.activeElement;if(!bs.includes(f)){if(bs[0])bs[0].focus();return}
 const c=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},o=c(f);let m=1e9,q;
 for(const b of bs){if(b==f)continue;const p=c(b),x=p[0]-o[0],y=p[1]-o[1],av=x*dx+y*dy,la=Math.abs(x*dy)+Math.abs(y*dx);if(av<8||(dx&&la>f.offsetHeight*.6))continue;const k=av+la*(dx?2:.5);if(k<m){m=k;q=b}}
 if(q){q.focus();nota(500,.04,'triangle',.07)}}
function atras(){if(G.estado=='juego'||G.estado=='cuenta')return pausa();const b=$('#menu [data-atras]');if(b)b.click()}
addEventListener('keydown',e=>{const k=e.code||LEG[e.keyCode]||e.key;
 if([10009,461].includes(e.keyCode)||['GoBack','BrowserBack','Escape','Backspace'].includes(e.key)){e.preventDefault();if(!e.repeat)atras();return}
 if(k=='KeyP'||['MediaPlayPause','MediaPlay','MediaPause'].includes(e.key)){if(G.estado=='pausa')G.seguir();else pausa();return}
 if(DIR[k]||TEC[k])tactil(false);
 if(enMenu()){if(DIR[k]){e.preventDefault();navega(...DIR[k])}else if(k=='Enter'&&!document.activeElement.closest('#menu')){e.preventDefault();navega(0,1)}return}
 const a=TEC[k];if(a){e.preventDefault();if(!e.repeat)accion(a)}});
addEventListener('keyup',e=>{const a=TEC[e.code||LEG[e.keyCode]];if(a=='agacha')accion('suelta');if(a=='corre')accion('nocorre')});
addEventListener('touchstart',()=>tactil(true),{passive:true});
// Gamepad: se sondea en cada fotograma y se compara con el anterior
const previo={};
function mandos(){const l=navigator.getGamepads?navigator.getGamepads():[];for(const m of l){if(!m||!m.connected)continue;const b=i=>!!(m.buttons[i]&&m.buttons[i].pressed),x=m.axes[0]||0,y=m.axes[1]||0,std=m.mapping=='standard',c=!std&&m.axes.length>9?m.axes[9]:9,cr=v=>Math.abs(c-v)<.2;
  const n={iz:(std&&(b(14)||b(4)))||x<-.55||cr(.714),de:(std&&(b(15)||b(5)))||x>.55||cr(-.428),ar:(std&&b(12))||y<-.6||cr(-1),ab:(std&&b(13))||y>.6||cr(.143),A:b(0),B:b(1),X:b(2),Y:b(3),st:b(9),rt:std&&b(7)};
  const p=previo[m.index]||{},da=k=>n[k]&&!p[k];previo[m.index]=n;if(Object.keys(n).some(da))tactil(false,'mando');
  if(enMenu()){if(da('iz'))navega(-1,0);if(da('de'))navega(1,0);if(da('ar'))navega(0,-1);if(da('ab'))navega(0,1);
   if(da('B'))atras();else if(da('A')||da('st')){if(G.estado=='pausa'&&da('st'))G.seguir();else{const f=document.activeElement;if(f&&f.closest('#menu'))f.click();else navega(0,1)}}continue}
  if(da('st')){pausa();continue}
  if(da('iz'))accion('dentro');if(da('de'))accion('fuera');if(da('ar')||da('A')||da('Y'))accion('salta');if(da('ab')||da('B'))accion('agacha');if(da('X')||da('rt'))accion('corre');if((p.X||p.rt)&&!(n.X||n.rt))accion('nocorre');
  if((p.ab||p.B)&&!(n.ab||n.B))accion('suelta')}}
function cartel(s){let d=$('#aviso');if(d)d.remove();d=document.createElement('div');d.id='aviso';d.textContent=s;document.body.append(d);setTimeout(()=>d.remove(),2500)}
addEventListener('gamepadconnected',()=>{tactil(false);cartel('MANDO CONECTADO')});addEventListener('gamepaddisconnected',e=>{delete previo[e.gamepad.index];cartel('MANDO DESCONECTADO');pausa()});
document.querySelectorAll('#tactil button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();accion(b.dataset.a)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{if(b.dataset.a=='agacha')accion('suelta');if(b.dataset.a=='corre')accion('nocorre')};b.oncontextmenu=e=>e.preventDefault()});
if(matchMedia('(pointer:coarse)').matches)tactil(true);
let toque;cv.onpointerdown=e=>{audio();toque=[e.clientX,e.clientY]};cv.onpointermove=e=>{if(!toque)return;const x=e.clientX-toque[0],y=e.clientY-toque[1];if(Math.hypot(x,y)<28)return;toque=null;accion(Math.abs(x)>Math.abs(y)?(x<0?'dentro':'fuera'):(y<0?'salta':'agacha'));accion('suelta')};addEventListener('pointerup',()=>toque=null);
$('#bpausa').onclick=()=>{pausa()};addEventListener('blur',()=>{G.mantiene=false;pausa()});document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});

/* ---------- bucle ---------- */
let ant=0,acum=0,manual=false;
function bucle(t){requestAnimationFrame(bucle);const d=Math.min(.1,(t-ant)/1000||0);ant=t;mandos();if(manual)return;acum+=d;while(acum>=1/60){acum-=1/60;if(G.estado!='pausa')paso(1/60)}if(G.estado=='juego'||G.estado=='cuenta')musica();pads();dibuja()}
carga.then(()=>{$('#carga').remove();encuadre();titulo();requestAnimationFrame(bucle)}).catch(e=>{const c=$('#carga');if(c)c.remove();encuadre();menu(`<h1>ERROR DE CARGA</h1><p>${e.message}</p><button class="btn" data-f="r">REINTENTAR</button>`,true,{r:()=>location.reload()})});
$('#bpausa').innerHTML=ICO.pausa;
window.__juego={IMG,pads,get G(){return G},paso,dibuja,accion,nivelNuevo,suelo,manual(v){manual=v}}; // para pruebas
