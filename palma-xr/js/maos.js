/* mãos: 21 pontos por mão, em metros, com gestos prontos para a tela e os jogos */
import * as T from 'three';
import{lim,PI,cfg,V,cabeca,mix}from'./nucleo.js';
import{C,copia,mostra,foco,mede as medeFluxo,F,aoQuadro,video}from'./camera.js';
import{poseEm,porImagem,K}from'./cabeca.js';
const v3=()=>new T.Vector3();
/* filtro One Euro: parada não treme, rápida não atrasa */
class Um{constructor(mc,b){this.mc=mc;this.b=b;this.x=null;this.d=0}f(x,dt){if(this.x===null){this.x=x;return x}const a=c=>1/(1+1/(2*PI*c*dt));const dx=(x-this.x)/dt;this.d+=(dx-this.d)*a(1);this.x+=(x-this.x)*a(this.mc+this.b*Math.abs(this.d));return this.x}zera(){this.x=null;this.d=0}}
export const DEDOS=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
const a_=v3(),b_=v3(),c_=v3(),d_=v3(),q_=new T.Quaternion();
export class Mao{constructor(i){this.i=i;this.vis=false;this.lado='R';this.voto=0;this.visto=-1e9;this.nasce=0;
  this.im=Array.from({length:21},()=>[0,0]);           // ponto na imagem (0..1)
  this.h=Array.from({length:21},v3);                   // em relação à cabeça
  this.p=Array.from({length:21},v3);                   // no mundo
  this.q=new T.Quaternion();                           // cabeça no instante do quadro
  this.th=1;this.tm=1;this.fz=new Um(1.2,.4);this.fr=Array.from({length:21},()=>new Um(1.4,.6));
  this.dobra=[0,0,0,0,0];this.pinca=false;this.pincaV=1;this.punho=false;this.fecha=0;this.dedao=0;this.palma=v3();this.palmaMim=0;this.tam=.09;this.z=.4;
  this.dir=v3();this.ponta=v3();this.vel=v3();this.hist=[]}
 some(){this.vis=false;this.pinca=false;this.punho=false;this.fz.zera();for(const f of this.fr)f.zera();this.hist.length=0}
 /* um quadro novo: a = 21×(x,y,z imagem, x,y,z metros) */
 le(a,lado,nota,t,q){const dt=lim((t-this.visto)/1000,.008,.12);if(!this.vis||t-this.visto>350){this.some();this.vis=true;this.nasce=t;this.voto=0}this.visto=t;this.q.copy(q);
  this.voto=lim(this.voto+(lado==='R'?1:-1)*(nota||.6),-6,6);this.lado=this.voto>=0?'R':'L';
  const f=foco(),w=C.vw,h=C.vh;
  // distância: compara o tamanho em metros com o tamanho na imagem
  let sm=0,si=0;const L=[0,5,9,13,17,1];let mx=0,my=0,ux=0,uy=0;for(const k of L){mx+=a[k*6+3];my+=a[k*6+4];ux+=a[k*6]*w;uy+=a[k*6+1]*h}mx/=6;my/=6;ux/=6;uy/=6;for(const k of L){sm+=(a[k*6+3]-mx)**2+(a[k*6+4]-my)**2;si+=(a[k*6]*w-ux)**2+(a[k*6+1]*h-uy)**2}
  const z=this.z=lim(this.fz.f(lim(f*Math.sqrt(sm/Math.max(1,si)),.12,1.1),dt),.12,1.1);
  const wz=a[5];// pulso
  for(let k=0;k<21;k++){let x=a[k*6],y=a[k*6+1];if(C.espelho)x=1-x;this.im[k][0]=x;this.im[k][1]=y;const zk=z+this.fr[k].f(lim(a[k*6+5]-wz,-.13,.13),dt);this.h[k].set((x-.5)*w/f*zk,-(y-.5)*h/f*zk,-zk)}
  if(V.abre>1){const ex=(this.h[0].x+this.h[9].x)/2*(V.abre-1),ey=(this.h[0].y+this.h[9].y)/2*(V.abre-1);for(const p of this.h){p.x+=ex;p.y+=ey}}
  // polegar até o meio do indicador, medido na imagem (igual à arminha do jogo de zumbis)
  const dq=(i,j)=>Math.hypot((a[i*6]-a[j*6])*w,(a[i*6+1]-a[j*6+1])*h,(a[i*6+2]-a[j*6+2])*w);this.th=dq(4,6)/(dq(0,9)||1);this.tm=dq(4,10)/(dq(0,9)||1);
  /* os dedos são lidos nos pontos em metros: ali a mão inclinada para a frente não parece fechada */const W=this.W||=Array.from({length:21},v3);for(let k=0;k<21;k++)W[k].set(a[k*6+3],a[k*6+4],a[k*6+5]);
  this.gestos(t,W)}
 /* mesmos gestos para a mão da câmera e a mão de teste */
 gestos(t,W=this.h){const h=this.h,d=(a,b)=>h[a].distanceTo(h[b]);const tam=this.tam=(d(0,9)+d(0,5)+d(5,17)*1.25)/3||.09;
  for(let i=0;i<5;i++){const D=DEDOS[i],pt=[0,...D];let ang=0,cor=0;for(let j=i?1:2;j<pt.length-1;j++){a_.subVectors(W[pt[j]],W[pt[j-1]]).normalize();b_.subVectors(W[pt[j+1]],W[pt[j]]);const l=b_.length();if(j>(i?0:1))cor+=l;b_.divideScalar(l||1);ang+=Math.acos(lim(a_.dot(b_),-1,1))}
   let c;if(i){const reto=W[D[3]].distanceTo(W[D[0]])/(cor||1),alc=W[0].distanceTo(W[D[3]])/(W[0].distanceTo(W[D[0]])||1);c=.45*lim((ang-1.5)/1.6,0,1)+.25*lim((.93-reto)/.35,0,1)+.3*lim((1.55-alc)/.35,0,1)}else c=lim((ang-.25)/1.1,0,1);this.dobra[i]+=(c-this.dobra[i])*.62}
  // pinça do Quarto VR: distância do polegar ao indicador na imagem, dividida pelo tamanho da mão
  const im=this.im,di=(a,b)=>Math.hypot((im[a][0]-im[b][0])*C.vw,(im[a][1]-im[b][1])*C.vh),r=this.pincaV=di(4,8)/(di(0,9)||60);if(!this.pinca&&r<.32)this.pinca=true;else if(this.pinca&&r>.48)this.pinca=false;
  this.fecha=(this.dobra[1]+this.dobra[2]+this.dobra[3]+this.dobra[4])/4;/* quem manda no punho é o indicador: os outros dedos somem atrás da mão quando ela aponta para a frente */const d1=this.dobra[1],d2=this.dobra[2];if(!this.punho&&d1>.55&&d2>.5)this.punho=true;else if(this.punho&&d1<.36)this.punho=false;
  // polegar abaixado: ponta perto do lado do indicador
  const td=Math.min(d(4,6),d(4,5),d(4,7),d(4,10))/tam;this.dedao=lim((.95-td)/.55,0,1);
  // palma: sai de dentro da mão
  a_.subVectors(h[5],h[0]);b_.subVectors(h[17],h[0]);this.palmaH=(this.palmaH||v3()).crossVectors(a_,b_).normalize();if(this.lado==='L')this.palmaH.negate();this.palmaMim=this.palmaH.dot(c_.copy(h[9]).normalize().negate());
  this.mundo(t)}
 /* entre uma leitura e outra a mão continua no embalo (só quando a imagem da câmera não aparece atrás) */
 adianta(t){const dt=lim(t-this.visto,0,50)/1000*.55;if(!this.hv||t-this.nasce<120)return;d_.copy(this.hv).multiplyScalar(dt);const l=d_.length();if(l>.07)d_.multiplyScalar(.07/l);d_.applyQuaternion(this.q).add(cabeca.position);for(let k=0;k<21;k++)this.p[k].copy(this.h[k]).applyQuaternion(this.q).add(d_);this.ponta.copy(this.p[8])}
 mundo(t){{const x=(this.h[0].x+this.h[9].x)/2,y=(this.h[0].y+this.h[9].y)/2,o=this.ho,d=o?(t-o[2])/1000:0;this.hv??=v3();if(d>.005&&d<.2){this.hv.x=mix(this.hv.x,(x-o[0])/d,.6);this.hv.y=mix(this.hv.y,(y-o[1])/d,.6)}else this.hv.set(0,0,0);this.ho=[x,y,t]}
  for(let k=0;k<21;k++)this.p[k].copy(this.h[k]).applyQuaternion(this.q).add(cabeca.position);
  this.palma.copy(this.palmaH).applyQuaternion(this.q);
  // mira: o meio entre o polegar e o indicador, com a mesma suavização do Quarto VR
  c_.addVectors(this.h[4],this.h[8]).normalize();if(!this.dirH||t-this.nasce<20)this.dirH=(this.dirH||v3()).copy(c_);else this.dirH.lerp(c_,.6).normalize();this.dir.copy(this.dirH).applyQuaternion(this.q);
  this.ponta.copy(this.p[8]);const c=a_.addVectors(this.p[0],this.p[9]).multiplyScalar(.5);this.hist.push({t,x:c.x,y:c.y,z:c.z});while(this.hist.length>8||this.hist.length&&t-this.hist[0].t>220)this.hist.shift();
  const H=this.hist;if(H.length>2){const o=H[0],n=H[H.length-1],dt=Math.max(.03,(n.t-o.t)/1000);this.vel.set((n.x-o.x)/dt,(n.y-o.y)/dt,(n.z-o.z)/dt)}else this.vel.set(0,0,0)}
 meio(o){return o.addVectors(this.p[0],this.p[9]).multiplyScalar(.5)}}
export const M=[new Mao(0),new Mao(1)];
export const E={pronto:false,modo:'',ms:0,erro:'',casado:true,simula:false,fps:0};
let D=null,tEnv=0,ts=0,fl=0,uFps=0;
/* detecção do Quarto VR: lê o vídeo direto, na hora, uma mão por vez; o desenho sai no mesmo quadro */
export async function carrega(prog){const base=new URL('../',import.meta.url).href;const r=await fetch(base+'dados/mao.task');if(!r.ok)throw Error('modelo');const tot=+r.headers.get('content-length')||7819105;const L=[];let n=0;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;prog?.(Math.min(1,n/tot))}
 const u=new Uint8Array(n);let o=0;for(const x of L){u.set(x,o);o+=x.length}
 const v=await import('../lib/mp/vision_bundle.mjs'),fs=await v.FilesetResolver.forVisionTasks(base+'lib/mp');const f=d=>v.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:u.slice(),delegate:d},runningMode:'VIDEO',numHands:cfg.mao2?2:1,minHandDetectionConfidence:.4,minHandPresenceConfidence:.35,minTrackingConfidence:.35});
 try{D=await f('GPU');E.modo='GPU'}catch{D=await f('CPU');E.modo='CPU'}
 /* confere o lado com o desenho de uma mão direita vista de costas: cada versão do detector chama os lados de um jeito, e trocado as costas da mão valem como palma */
 try{const im=new Image();im.src=base+'dados/mao-certa.webp';await im.decode();const c=document.createElement('canvas');c.width=c.height=384;c.getContext('2d').drawImage(im,0,0);for(let i=0;i<2;i++){const x=D.detectForVideo(c,ts+=40),h=(x.handednesses||x.handedness)?.[0]?.[0];if(h)E.troca=h.categoryName!=='Right'}}catch{}E.pronto=true}
export const quantas=n=>{try{D?.setOptions({numHands:n})}catch{}};
aoQuadro.push(t=>{fl++;if(fl%2||!K.giro||K.falso){const f=medeFluxo(video,t);if(f)porImagem(f.ang);if(f)for(const g of aoFluxo)g(f,t)}
 const n=performance.now();if(!E.pronto||E.simula||n-tEnv<28){if(!E.pronto||E.simula||!M[0].vis&&!M[1].vis)mostra(copia(t));return}
 tEnv=n;ts=Math.max(ts+1,n);let r=null;try{r=D.detectForVideo(video,ts)}catch{}mostra(copia(t));
 aplica(r?r.landmarks.map((L,i)=>{const a=new Float32Array(126);L.forEach((p,j)=>{const w=r.worldLandmarks[i][j];a[j*6]=p.x;a[j*6+1]=p.y;a[j*6+2]=p.z;a[j*6+3]=w.x;a[j*6+4]=w.y;a[j*6+5]=w.z});const h=(r.handednesses||r.handedness)[i][0];return{a,lado:h.categoryName,nota:h.score}}):[],t);
 const g=performance.now();E.ms=E.ms?mix(E.ms,g-n,.1):g-n;if(uFps)E.fps=mix(E.fps,1000/Math.max(1,g-uFps),.1);uFps=g});
export const aoFluxo=[];
const qf=new T.Quaternion();
export function aplica(hs,t){poseEm(t,qf);const livre=[0,1];const L=hs.map(h=>({...h,lado:((h.lado==='Right')!==!!E.troca)!==!!C.espelho?'R':'L'}));
 // junta cada mão achada com a mão mais perto do quadro anterior
 const dist=(m,h)=>m.vis?Math.hypot(m.im[9][0]-(C.espelho?1-h.a[54]:h.a[54]),m.im[9][1]-h.a[55]):.6;
 L.sort((a,b)=>Math.min(dist(M[0],a),dist(M[1],a))-Math.min(dist(M[0],b),dist(M[1],b)));
 for(const h of L){if(!livre.length)break;livre.sort((a,b)=>dist(M[a],h)-dist(M[b],h));M[livre.shift()].le(h.a,h.lado,h.nota,t,qf)}
 for(const i of livre){const m=M[i];if(m.vis&&t-m.visto>400)m.some()}}
/* se a câmera parou, a mão some */
export function vigia(t){if(E.simula)return;for(const m of M)if(m.vis&&t-m.visto>900)m.some()}

/* ---- mão montada por números: teste no dedo/mouse, exemplos e ícones ---- */
const TAM={mcp:[[-.026,.089],[-.004,.0925],[.0165,.086],[.034,.076]],l:[[.043,.026,.022],[.047,.030,.023],[.043,.028,.023],[.033,.020,.021]],ab:[.10,.0,-.09,-.2]};
/* dobra 0..1 por dedo [polegar..mínimo]; palma olhando para -z (costas para quem vê), dedos para +y; mão direita */
export function monta(o,{dobra=[0,0,0,0,0],abre=1,pinca=0,lado='R'}={}){const e=lado==='R'?1:-1;const P=(k,x,y,z)=>o[k].set(x*e,y,z);P(0,0,0,0);
 for(let i=0;i<4;i++){const b=5+i*4,[x,y]=TAM.mcp[i];P(b,x,y,0);let s=dobra[i+1];if(i&&pinca)s=Math.max(s,(.22+.07*i)*pinca);const pi=i===0?pinca:0;let an=mix(s*1.5,.72,pi),q=[s*1.75,s*1.15];if(pi)q=[mix(q[0],.95,pi),mix(q[1],.45,pi)];let a=an+.06;const sp=TAM.ab[i]*abre*(1-s*.8)*(1-pi);let px=x,py=y,pz=0;for(let j=0;j<3;j++){const l=TAM.l[i][j];px+=-Math.sin(sp)*Math.cos(a)*l;py+=Math.cos(sp)*Math.cos(a)*l;pz-=Math.sin(a)*l;P(b+j+1,px,py,pz);a+=q[j]??0}}
 const t=dobra[0];// polegar: aberto para o lado, dobrado sobre os dedos
 const A=[[-.024,.022,-.012],[-.050,.052,-.022],[-.070,.078,-.026],[-.083,.102,-.028]],B=[[-.022,.024,-.016],[-.036,.056,-.040],[-.022,.079,-.056],[-.002,.090,-.060]],G=[[-.024,.024,-.016],[-.044,.056,-.040],[-.042,.086,-.058],[0,0,0]];
 for(let j=0;j<4;j++){let q=A[j].map((v,k)=>mix(v,B[j][k],t));if(pinca){const g=j===3?[o[8].x*e-.004,o[8].y-.006,o[8].z-.002]:G[j];q=q.map((v,k)=>mix(v,g[k],pinca))}P(1+j,...q)}return o}
/* mão de teste: segue o dedo ou o mouse */
const loc=Array.from({length:21},v3),qm=new T.Quaternion(),eu=new T.Euler();
export const sim={on:false,x:0,y:0,z:.42,pinca:0,dobra:[.15,.08,.1,.14,.2],rot:0,incl:-.35,vira:0,lado:'R',cam:null};
export function simula(m,s,t,cam){monta(loc,{dobra:s.dobra,pinca:s.agarra?0:s.pinca,lado:s.lado,abre:s.abre??1});eu.set(s.incl,s.vira,s.rot,'YXZ');qm.setFromEuler(eu);const ty=Math.tan(cam.fov*PI/360),z=s.z;a_.set((s.x+(s.lado_||0))*ty*cam.aspect*z,(s.y-(s.baixo||0))*ty*z,-z);(s.dir??=v3()).set(s.x*ty*cam.aspect,s.y*ty,-1).normalize().applyQuaternion(cabeca.quaternion);b_.addVectors(loc[4],loc[8]).multiplyScalar(.5).applyQuaternion(qm);const an=s.ancora!=null?loc[s.ancora].clone().applyQuaternion(qm):b_;const f=foco();
 if(!m.vis){m.vis=true;m.nasce=t}m.visto=t;m.lado=s.lado;m.q.copy(cabeca.quaternion);for(let k=0;k<21;k++){m.h[k].copy(loc[k]).applyQuaternion(qm).sub(an).add(a_);const p=m.h[k];m.im[k][0]=.5+p.x/-p.z*f/C.vw;m.im[k][1]=.5-p.y/-p.z*f/C.vh}m.z=z;m.th=m.h[4].distanceTo(m.h[6])/(m.h[0].distanceTo(m.h[9])||1);m.tm=m.h[4].distanceTo(m.h[10])/(m.h[0].distanceTo(m.h[9])||1);m.gestos(t)}
