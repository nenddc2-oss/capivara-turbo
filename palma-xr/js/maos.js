/* mãos: 21 pontos por mão, em metros, com gestos prontos para a tela e os jogos */
import * as T from 'three';
import{lim,PI,cfg,V,cabeca,mix}from'./nucleo.js';
import{C,copia,mostra,foco,mede as medeFluxo,F,aoQuadro,fonte}from'./camera.js';
import{poseEm,porImagem,K}from'./cabeca.js';
const v3=()=>new T.Vector3();
/* filtro One Euro: parada não treme, rápida não atrasa */
class Um{constructor(mc,b){this.mc=mc;this.b=b;this.x=null;this.d=0}f(x,dt){if(this.x===null){this.x=x;return x}const a=c=>1/(1+1/(2*PI*c*dt));const dx=(x-this.x)/dt;this.d+=(dx-this.d)*a(1);this.x+=(x-this.x)*a(this.mc+this.b*Math.abs(this.d));return this.x}zera(){this.x=null;this.d=0}}
export const DEDOS=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
const SUA={mc:2,b:6,sol:6,par:.12};
/* leitor de sinais: uma rede pequena que aprendeu com milhares de mãos em todos os ângulos, inclusive com dedos escondidos. Olha os 21 pontos no referencial da palma */
export const NG=['anda','punho','joia','aberta','solta','pinca','dois'];let RG=null;const xg=new Float32Array(102),pg=new Float32Array(7);let hg=null;
export async function carregaGestos(){const j=await(await fetch(new URL('../dados/gestos.json',import.meta.url))).json();const f=([e,b])=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0)),i=new Int16Array(u.buffer);return Float32Array.from(i,v=>v*e)};RG={n:j.n,a:f(j.a),b:f(j.b),c:f(j.c),d:f(j.d)};hg=new Float32Array(j.n[1])}
/* a: 21×(x,y,z imagem, x,y,z metros); s: 1 direita, -1 esquerda; ra: largura/altura da imagem */
export function sinais(a,s,ra,out=pg){if(!RG)return null;const W=(k,c)=>a[k*6+3+c],l=(i,j)=>Math.hypot(W(i,0)-W(j,0),W(i,1)-W(j,1),W(i,2)-W(j,2)),tam=(l(9,0)+l(5,0)+l(17,5)*1.25)/3+1e-9;
 let y=[0,1,2].map(c=>W(9,c)-W(0,c)),x=[0,1,2].map(c=>W(17,c)-W(5,c));const no=v=>{const n=Math.hypot(...v)+1e-9;return v.map(q=>q/n)};y=no(y);const d=x[0]*y[0]+x[1]*y[1]+x[2]*y[2];x=no(x.map((v,i)=>v-y[i]*d));const z=[(x[1]*y[2]-x[2]*y[1])*s,(x[2]*y[0]-x[0]*y[2])*s,(x[0]*y[1]-x[1]*y[0])*s];
 let n=0;for(let k=1;k<21;k++){const u=W(k,0)-W(0,0),v=W(k,1)-W(0,1),w=W(k,2)-W(0,2);for(const e of[x,y,z])xg[n++]=(u*e[0]+v*e[1]+w*e[2])/tam}
 let mx=0,my=0;for(let k=0;k<21;k++){mx+=a[k*6]*ra/21;my+=a[k*6+1]/21}let r=0;for(let k=0;k<21;k++)r+=(a[k*6]*ra-mx)**2+(a[k*6+1]-my)**2;r=Math.sqrt(r/21)+1e-9;let vx=(a[54]-a[0])*ra,vy=a[55]-a[1];{const q=Math.hypot(vx,vy)+1e-9;vx/=q;vy/=q}for(let k=0;k<21;k++){const u=a[k*6]*ra-mx,v=a[k*6+1]-my;xg[n++]=(-u*vy+v*vx)*s/r;xg[n++]=(u*vx+v*vy)/r}
 const[I,H,K]=RG.n;for(let h=0;h<H;h++){let t=RG.b[h];for(let i=0;i<I;i++)t+=xg[i]*RG.a[i*H+h];hg[h]=Math.tanh(t)}let so=0,mm=-1e9;for(let k=0;k<K;k++){let t=RG.d[k];for(let h=0;h<H;h++)t+=hg[h]*RG.c[h*K+k];out[k]=t;if(t>mm)mm=t}for(let k=0;k<K;k++)so+=out[k]=Math.exp(out[k]-mm);for(let k=0;k<K;k++)out[k]/=so;return out}
const a_=v3(),b_=v3(),c_=v3(),d_=v3(),q_=new T.Quaternion();
/* toque com a ponta do dedo: o indicador mira, a mão vai para a frente e o botão aperta. Vale o vaivém do tamanho da mão na imagem, e só arma de novo quando ela volta */
export const TQ={ir:.055,volta:.03,jan:.6,lado:.025,sai:1.8,par:.15,min:.05};
export class Toca{constructor(){this.zera()}zera(){this.B=[];this.on=false;this.f=0;this.ap=0;this.pk=0;this.novo=false;this.des=0}
 /* uma leitura: z relativo, direção do dedo [x,y] em tangentes, vale: o indicador está esticado e a mão não está em pinça nem fechada */
 le(z,x,y,vale,t){this.novo=false;const B=this.B;if(B.length&&t-B.at(-1).t>320){this.zera()}this.ap=vale?Math.min(1,this.ap+.034):Math.max(0,this.ap-.12);if(!this.ap){this.zera();return}
  /* mediana de 3: um quadro ruim não aperta */B.push({z,x,y,t});if(B.length>26)B.shift();const n=B.length;const md=i=>{if(i<2)return B[i].z;const a=B[i].z,b=B[i-1].z,c=B[i-2].z;return Math.max(Math.min(a,b),Math.min(Math.max(a,b),c))};const zm=md(n-1);
  if(this.on){this.pk=Math.max(this.pk,zm);this.f=1;if(zm<this.pk*(1-TQ.volta)||!vale&&this.ap<.2||t-this.t0>2500||!this.segura&&Math.hypot(x-this.xf,y-this.yf)>.075){this.on=false;this.des=t;this.B=B.slice(-1);this.f=0}return}
  this.f=0;if(n<5||t-this.des<160||!vale)return;let k=-1,zb=1e9;for(let i=n-1;i>=0&&t-B[i].t<=TQ.jan*1000;i--){/* só vale o tempo em que a mão já estava parada em cima do botão */if(Math.hypot(x-B[i].x,y-B[i].y)>TQ.lado*(1+TQ.sai))break;const q=md(i);if(q<zb*.998){const v=B[Math.max(0,i-2)],w=B[Math.min(n-1,i+1)];if(Math.hypot(w.x-v.x,w.y-v.y)/Math.max(.03,(w.t-v.t)/1000)>TQ.par)continue;zb=q;k=i}}if(k<0)return;const b=B[k],g=zm/zb-1,l=Math.hypot(x-b.x,y-b.y);const p=lim(g/TQ.ir,0,1);if(l>TQ.lado*(1+p*TQ.sai)){this.f=0;return}this.f=p;this.b=b;
  if(g>TQ.ir&&t-b.t>=TQ.min*1000&&this.ap>.12){this.on=true;this.novo=true;this.pk=zm;this.t0=t;this.f=1;this.xf=x;this.yf=y;this.segura=false}}}
export class Mao{constructor(i){this.i=i;this.vis=false;this.lado='R';this.voto=0;this.visto=-1e9;this.nasce=0;
  this.im=Array.from({length:21},()=>[0,0]);           // ponto na imagem (0..1)
  this.h=Array.from({length:21},v3);                   // em relação à cabeça
  this.p=Array.from({length:21},v3);                   // no mundo
  this.q=new T.Quaternion();                           // cabeça no instante do quadro
  this.th=1;this.tm=1;this.fz=new Um(1.2,.4);this.fr=Array.from({length:21},()=>new Um(1.4,.6));
  this.dobra=[0,0,0,0,0];this.pinca=false;this.pincaV=1;this.punho=false;this.fecha=0;this.dedao=0;this.palma=v3();this.palmaMim=0;this.tam=.09;this.z=.4;
  this.dir=v3();this.dirP=v3();this.toca=new Toca();this.ponta=v3();this.vel=v3();this.hist=[]}
 some(){this.vis=false;this.toca.zera();this.emL=undefined;if(this.S){this.S.H.length=0;this.S.x=null}this.pinca=false;this.punho=false;this.fz.zera();for(const f of this.fr)f.zera();this.hist.length=0}
 /* um quadro novo: a = 21×(x,y,z imagem, x,y,z metros) */
 le(a,lado,nota,t,q){const dt=lim((t-this.visto)/1000,.008,.12);if(!this.vis||t-this.visto>350){this.some();this.vis=true;this.nasce=t;this.voto=0}this.visto=t;this.q.copy(q);
  this.voto=lim(this.voto+(lado==='R'?1:-1)*(nota||.6),-6,6);this.lado=this.voto>=0?'R':'L';
  const f=foco(),w=C.vw,h=C.vh;
  // distância: compara o tamanho em metros com o tamanho na imagem
  let sm=0,si=0;const L=[0,5,9,13,17,1];let mx=0,my=0,ux=0,uy=0;for(const k of L){mx+=a[k*6+3];my+=a[k*6+4];ux+=a[k*6]*w;uy+=a[k*6+1]*h}mx/=6;my/=6;ux/=6;uy/=6;for(const k of L){sm+=(a[k*6+3]-mx)**2+(a[k*6+4]-my)**2;si+=(a[k*6]*w-ux)**2+(a[k*6+1]*h-uy)**2}
  /* o tamanho da mão inteira na imagem quase não treme (1% contra 5% da conta em metros), mas muda com a pose. Então o vaivém rápido sai da imagem e a distância certa sai devagar dos metros */
  let ax=0,ay=0,rq=0;for(let k=0;k<21;k++){ax+=a[k*6]*w/21;ay+=a[k*6+1]*h/21}for(let k=0;k<21;k++)rq+=((a[k*6]*w-ax)**2+(a[k*6+1]*h-ay)**2)/21;const zi=this.zi=f*.045/Math.sqrt(Math.max(4,rq)),lb=Math.log(lim(f*Math.sqrt(sm/Math.max(1,si)),.12,1.1)/zi);this.bz=t===this.nasce||this.bz===undefined?lb:this.bz+(lb-this.bz)*(1-Math.exp(-dt/(t-this.nasce<500?.12:.4)));
  const z=this.z=lim(this.fz.f(lim(zi*Math.exp(this.bz),.12,1.1),dt),.12,1.1);
  const wz=a[5];// pulso
  for(let k=0;k<21;k++){let x=a[k*6],y=a[k*6+1];if(C.espelho)x=1-x;this.im[k][0]=x;this.im[k][1]=y;const zk=z+this.fr[k].f(lim(a[k*6+5]-wz,-.13,.13),dt);this.h[k].set((x-.5)*w/f*zk,-(y-.5)*h/f*zk,-zk)}
  if(V.abre>1){const ex=(this.h[0].x+this.h[9].x)/2*(V.abre-1),ey=(this.h[0].y+this.h[9].y)/2*(V.abre-1);for(const p of this.h){p.x+=ex;p.y+=ey}}
  // polegar até o meio do indicador, medido na imagem (igual à arminha do jogo de zumbis)
  const dq=(i,j)=>Math.hypot((a[i*6]-a[j*6])*w,(a[i*6+1]-a[j*6+1])*h,(a[i*6+2]-a[j*6+2])*w);this.th=dq(4,6)/(dq(0,9)||1);this.tm=dq(4,10)/(dq(0,9)||1);
  /* os dedos são lidos nos pontos em metros: ali a mão inclinada para a frente não parece fechada */const W=this.W||=Array.from({length:21},v3);for(let k=0;k<21;k++)W[k].set(a[k*6+3],a[k*6+4],a[k*6+5]);
  const g=sinais(a,(this.lado==='R')!==!!C.espelho?1:-1,w/h);if(g){const G=this.G||=new Float32Array(7);for(let k=0;k<7;k++)G[k]=t===this.nasce?g[k]:mix(G[k],g[k],.6);this.emL=G[0]>(this.emL?.2:.5)}
  this.gestos(t,W);
  /* o dedo aperta sem pinça */if(cfg.toca!==false){const d=a_.copy(this.h[8]).applyQuaternion(q),ab=V.abre||1;this.toca.le(this.zi,Math.atan2(d.x,-d.z)/ab,Math.atan2(d.y,Math.hypot(d.x,d.z))/ab,!this.pinca&&!this.punho&&(this.dobra[1]<.55||!!this.G&&this.G[0]>.5),t)}}
 /* mesmos gestos para a mão da câmera e a mão de teste */
 gestos(t,W=this.h){const h=this.h,d=(a,b)=>h[a].distanceTo(h[b]);const tam=this.tam=(d(0,9)+d(0,5)+d(5,17)*1.25)/3||.09;
  for(let i=0;i<5;i++){const D=DEDOS[i],pt=[0,...D];let ang=0,cor=0;for(let j=i?1:2;j<pt.length-1;j++){a_.subVectors(W[pt[j]],W[pt[j-1]]).normalize();b_.subVectors(W[pt[j+1]],W[pt[j]]);const l=b_.length();if(j>(i?0:1))cor+=l;b_.divideScalar(l||1);ang+=Math.acos(lim(a_.dot(b_),-1,1))}
   let c;if(i){const reto=W[D[3]].distanceTo(W[D[0]])/(cor||1),alc=W[0].distanceTo(W[D[3]])/(W[0].distanceTo(W[D[0]])||1);c=.45*lim((ang-1.5)/1.6,0,1)+.25*lim((.93-reto)/.35,0,1)+.3*lim((1.55-alc)/.35,0,1)}else c=lim((ang-.25)/1.1,0,1);this.dobra[i]+=(c-this.dobra[i])*.62}
  // pinça do Quarto VR: distância do polegar ao indicador na imagem, dividida pelo tamanho da mão
  const im=this.im,di=(a,b)=>Math.hypot((im[a][0]-im[b][0])*C.vw,(im[a][1]-im[b][1])*C.vh),r=this.pincaV=di(4,8)/(di(0,9)||60);const G=W!==this.h&&this.G;if(!this.pinca&&(G?r<.32&&G[5]>.1||r<.44&&G[5]>.6:r<.32))this.pinca=true;else if(this.pinca&&(r>(G&&G[5]>.45?.62:.48)||G&&G[5]<.03)){/* um quadro borrado não abre a pinça: precisa de dois seguidos, ou de abrir bem */if(r>.8||++this.ab>1)this.pinca=false}else this.ab=0;if(!this.pinca)this.ab=0;
  this.fecha=(this.dobra[1]+this.dobra[2]+this.dobra[3]+this.dobra[4])/4;/* quem manda no punho é o indicador: os outros dedos somem atrás da mão quando ela aponta para a frente */const d1=this.dobra[1],d2=this.dobra[2];if(!this.punho&&(d1>.55&&d2>.5&&!(G&&G[0]>.5)||G&&G[1]>.7))this.punho=true;else if(this.punho&&(d1<.36&&!(G&&G[1]>.4)||G&&G[0]>.6))this.punho=false;
  // polegar abaixado: ponta perto do lado do indicador
  const td=Math.min(d(4,6),d(4,5),d(4,7),d(4,10))/tam;this.dedao=lim((.95-td)/.55,0,1);
  // palma: sai de dentro da mão
  a_.subVectors(h[5],h[0]);b_.subVectors(h[17],h[0]);this.palmaH=(this.palmaH||v3()).crossVectors(a_,b_).normalize();if(this.lado==='L')this.palmaH.negate();this.palmaMim=this.palmaH.dot(c_.copy(h[9]).normalize().negate());
  this.mundo(t)}
 /* entre uma leitura e outra a mão continua no embalo, sem pulo quando a leitura nova chega (só quando a imagem da câmera não aparece atrás) */
 adianta(t){const O=SUA,s=this.S||={H:[],v:null,of:null,x:null,tl:0,vis:0,g:0};
  if(this.visto!==s.vis){const ant=s.H.at(-1);s.vis=this.visto;const cur=this.h.map(h=>[h.x/-h.z,h.y/-h.z]);if(ant&&this.visto-ant.t<250&&this.visto>ant.t){const d=(this.visto-ant.t)/1000;let vx=0,vy=0;for(const k of[0,5,9,17]){vx+=(cur[k][0]-ant.p[k][0])/4;vy+=(cur[k][1]-ant.p[k][1])/4}const sp=Math.hypot(vx,vy)/d,a=1/(1+1/(2*PI*(O.mc+O.b*sp)*d)),q=sp<O.par?.35+.65*sp/O.par:1;for(let k=0;k<21;k++){/* a mão inteira anda junto; o que sobra em cada ponto é dedo mexendo ou tremor */const A=ant.p[k],ex=A[0]+vx,ey=A[1]+vy,dx=cur[k][0]-ex,dy=cur[k][1]-ey,al=Math.min(1,a+Math.hypot(dx,dy)*O.sol);cur[k]=[A[0]+(ex+dx*al-A[0])*q,A[1]+(ey+dy*al-A[1])*q]}}else{s.H.length=0;s.x=null}
   s.H.push({t:this.visto,p:cur});if(s.H.length>3)s.H.shift();const H=s.H,n=H.length;s.v=cur.map(()=>[0,0]);s.g=0;if(n>1){let mt=0,den=0;for(const h of H)mt+=h.t/n;for(const h of H)den+=(h.t-mt)**2;const g=[0,0];for(let k=0;k<21;k++)for(let c=0;c<2;c++){let u=0;for(const h of H)u+=(h.t-mt)*h.p[k][c];s.v[k][c]=u/den*1000}for(const k of[0,5,9,17])for(let c=0;c<2;c++)g[c]+=s.v[k][c]/4;let fr=1;if(n>2){const e=(a,b)=>Math.hypot(a.p[9][0]-b.p[9][0],a.p[9][1]-b.p[9][1])/(a.t-b.t);fr=lim(e(H[2],H[1])/(e(H[1],H[0])+1e-6),.3,1)}for(const v of s.v)for(let c=0;c<2;c++)v[c]=(g[c]*.6+v[c]*.4)*fr;s.g=Math.min(1,Math.hypot(...g)/.25)}s.novo=true}
  const h=Math.min(45,(t-this.visto)*.6)/1000*s.g,L=s.H.at(-1).p,k_=Math.exp(-Math.max(1,t-s.tl)/12);s.tl=t;const ja=!!s.x;if(!ja){s.x=L.map(p=>[...p]);s.of=L.map(()=>[0,0])}for(let k=0;k<21;k++){for(let c=0;c<2;c++){const al=L[k][c]+s.v[k][c]*h;if(s.novo&&ja)s.of[k][c]=s.x[k][c]-al;s.of[k][c]*=k_;s.x[k][c]=al+s.of[k][c]}const z=-this.h[k].z;this.p[k].set(s.x[k][0]*z,s.x[k][1]*z,-z).applyQuaternion(this.q).add(cabeca.position)}s.novo=false;this.ponta.copy(this.p[8])}
 mundo(t){{const x=(this.h[0].x+this.h[9].x)/2,y=(this.h[0].y+this.h[9].y)/2,o=this.ho,d=o?(t-o[2])/1000:0;this.hv??=v3();if(d>.005&&d<.2){this.hv.x=mix(this.hv.x,(x-o[0])/d,.6);this.hv.y=mix(this.hv.y,(y-o[1])/d,.6)}else this.hv.set(0,0,0);this.ho=[x,y,t]}
  for(let k=0;k<21;k++)this.p[k].copy(this.h[k]).applyQuaternion(this.q).add(cabeca.position);
  this.palma.copy(this.palmaH).applyQuaternion(this.q);
  // mira: o meio entre o polegar e o indicador, com a mesma suavização do Quarto VR
  c_.addVectors(this.h[4],this.h[8]).normalize();if(!this.dirH||t-this.nasce<20)this.dirH=(this.dirH||v3()).copy(c_);else this.dirH.lerp(c_,.6).normalize();this.dir.copy(this.dirH).applyQuaternion(this.q);
  // nos painéis quem mira é a ponta do indicador; fechando a pinça, a mira escorrega para o meio dos dois dedos
  {const w=lim((this.pincaV-.33)/.17,0,1);d_.copy(this.h[4]).lerp(this.h[8],.5+.5*w).normalize();if(!this.dirPH||t-this.nasce<20)this.dirPH=(this.dirPH||v3()).copy(d_);else this.dirPH.lerp(d_,.6).normalize();this.dirP.copy(this.dirPH).applyQuaternion(this.q)}
  this.ponta.copy(this.p[8]);const c=a_.addVectors(this.p[0],this.p[9]).multiplyScalar(.5);this.hist.push({t,x:c.x,y:c.y,z:c.z});while(this.hist.length>8||this.hist.length&&t-this.hist[0].t>220)this.hist.shift();
  const H=this.hist;if(H.length>2){const o=H[0],n=H[H.length-1],dt=Math.max(.03,(n.t-o.t)/1000);this.vel.set((n.x-o.x)/dt,(n.y-o.y)/dt,(n.z-o.z)/dt)}else this.vel.set(0,0,0)}
 meio(o){return o.addVectors(this.p[0],this.p[9]).multiplyScalar(.5)}}
export const M=[new Mao(0),new Mao(1)];
export const E={pronto:false,modo:'',ms:0,erro:'',casado:true,simula:false,fps:0};
let D=null,D2=null,faz2=null,vz=0,tem2=0,tEnv=0,ts=0,fl=0,uFps=0;
/* detecção do Quarto VR: lê o vídeo direto, na hora, uma mão por vez; o desenho sai no mesmo quadro */
export async function carrega(prog){carregaGestos().catch(()=>{});const base=new URL('../',import.meta.url).href;const r=await fetch(base+'dados/mao.task');if(!r.ok)throw Error('modelo');const tot=+r.headers.get('content-length')||7819105;const L=[];let n=0;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;prog?.(Math.min(1,n/tot))}
 const u=new Uint8Array(n);let o=0;for(const x of L){u.set(x,o);o+=x.length}
 const v=await import('../lib/mp/vision_bundle.mjs'),fs=await v.FilesetResolver.forVisionTasks(base+'lib/mp');const f=(d,n)=>v.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:u.slice(),delegate:d},runningMode:'VIDEO',numHands:n,minHandDetectionConfidence:.12,minHandPresenceConfidence:.25,minTrackingConfidence:.25});
 try{D=await f('GPU',1);E.modo='GPU'}catch{D=await f('CPU',1);E.modo='CPU'}
 /* a leitura de duas mãos custa o dobro: ela só nasce quando alguém pede, e só trabalha quando há duas mãos na frente */faz2=()=>f(E.modo,2);if(cfg.mao2)quantas(2);
 /* confere o lado com o desenho de uma mão direita vista de costas: cada versão do detector chama os lados de um jeito, e trocado as costas da mão valem como palma */
 try{const im=new Image();im.src=base+'dados/mao-certa.webp';await im.decode();const c=document.createElement('canvas');c.width=c.height=384;c.getContext('2d').drawImage(im,0,0);for(let i=0;i<2;i++){const x=D.detectForVideo(c,ts+=40),h=(x.handednesses||x.handedness)?.[0]?.[0];if(h)E.troca=h.categoryName!=='Right'}}catch{}E.pronto=true}
E.quer=1;export const quantas=n=>{E.quer=n;tem2=0;if(n===2&&!D2&&faz2){const f=faz2;faz2=null;f().then(d=>{D2=d}).catch(()=>{faz2=f})}};
aoQuadro.push(t=>{fl++;if(!K.giro||K.falso||(cfg.passos===true?fl%2:fl%20<2)){const f=medeFluxo(fonte,t);if(f)porImagem(f.ang);if(f)for(const g of aoFluxo)g(f,t)}
 const n=performance.now();if(!E.pronto||E.simula||n-tEnv<22){if(!E.pronto||E.simula||!M[0].vis&&!M[1].vis){if(V.semCam)C.tQuadro=t;else mostra(copia(t))}return}
 tEnv=n;ts=Math.max(ts+1,n);let r=null;const dois=E.quer===2&&D2&&(tem2>0||++vz%8===0);try{r=(dois?D2:D).detectForVideo(fonte,ts)}catch{}if(dois)tem2=r?.landmarks.length===2?12:Math.max(0,tem2-1);if(V.semCam)C.tQuadro=t;else mostra(copia(t));/* a conferida da segunda mão, quando não acha nada, não vale como mão perdida */if(dois&&!tem2&&!r?.landmarks.length&&(M[0].vis||M[1].vis)&&t-Math.max(M[0].visto,M[1].visto)<150)return;
 aplica(r?r.landmarks.map((L,i)=>{const a=new Float32Array(126);L.forEach((p,j)=>{const w=r.worldLandmarks[i][j];a[j*6]=p.x;a[j*6+1]=p.y;a[j*6+2]=p.z;a[j*6+3]=w.x;a[j*6+4]=w.y;a[j*6+5]=w.z});const h=(r.handednesses||r.handedness)[i][0];return{a,lado:h.categoryName,nota:h.score}}):[],t);
 const g=performance.now();E.ms=E.ms?mix(E.ms,g-n,.1):g-n;if(uFps)E.fps=mix(E.fps,1000/Math.max(1,g-uFps),.1);uFps=g});
export const aoFluxo=[];
const qf=new T.Quaternion();
export function aplica(hs,t){poseEm(t,qf);const livre=[0,1];const L=hs.map(h=>({...h,lado:((h.lado==='Right')!==!!E.troca)!==!!C.espelho?'R':'L'}));
 // junta cada mão achada com a mão mais perto do quadro anterior
 const dist=(m,h)=>m.vis?Math.hypot(m.im[9][0]-(C.espelho?1-h.a[54]:h.a[54]),m.im[9][1]-h.a[55]):.6;
 L.sort((a,b)=>Math.min(dist(M[0],a),dist(M[1],a))-Math.min(dist(M[0],b),dist(M[1],b)));
 for(const h of L){if(!livre.length)break;livre.sort((a,b)=>dist(M[a],h)-dist(M[b],h));M[livre.shift()].le(h.a,h.lado,h.nota,t,qf)}
 for(const i of livre){const m=M[i];if(m.vis&&(t-m.visto>400||hs.length&&E.quer!==2))m.some()}}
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
 m.emL=undefined;if(!m.vis){m.vis=true;m.nasce=t}m.visto=t;m.lado=s.lado;m.q.copy(cabeca.quaternion);for(let k=0;k<21;k++){m.h[k].copy(loc[k]).applyQuaternion(qm).sub(an).add(a_);const p=m.h[k];m.im[k][0]=.5+p.x/-p.z*f/C.vw;m.im[k][1]=.5-p.y/-p.z*f/C.vh}m.z=z;m.th=m.h[4].distanceTo(m.h[6])/(m.h[0].distanceTo(m.h[9])||1);m.tm=m.h[4].distanceTo(m.h[10])/(m.h[0].distanceTo(m.h[9])||1);m.gestos(t)}
