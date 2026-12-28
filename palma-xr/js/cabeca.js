/* cabeça: giroscópio (ou a imagem da câmera), com histórico para a tela não balançar */
import * as T from 'three';
import{PI,D2R,cabeca,volta,lim}from'./nucleo.js';import{Passos}from'./passos.js';
export const K={giro:false,visto:0,fonte:'nada',yaw0:0,livre:{yaw:0,pitch:0},passos:0,tPasso:0,acc:0,anda:0};
const e=new T.Euler(),q1=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),qz=new T.Quaternion(),Z=new T.Vector3(0,0,1),Y=new T.Vector3(0,1,0),bruto=new T.Quaternion(),qy=new T.Quaternion(),v=new T.Vector3();
const H=[];for(let i=0;i<90;i++)H.push({t:-1,q:new T.Quaternion()});let hi=0;
const poe=(t,q)=>{hi=(hi+1)%90;H[hi].t=t;H[hi].q.copy(q)};
const angT=()=>((screen.orientation?.angle??window.orientation)||0)*D2R;
let temAlfa=false,primeiro=true,soInc=null;
function ori(ev){if(ev.beta==null)return;const t=performance.now();
 if(ev.alpha==null){soInc=[ev.beta*D2R,ev.gamma*D2R];return}
 temAlfa=true;e.set(ev.beta*D2R,ev.alpha*D2R,-ev.gamma*D2R,'YXZ');bruto.setFromEuler(e).multiply(q1).multiply(qz.setFromAxisAngle(Z,-angT()));
 K.giro=true;K.visto=t;K.fonte=K.falso?'giro e câmera':'giro';if(primeiro){primeiro=false;centra()}v.set(0,0,-1).applyQuaternion(bruto);const y=Math.atan2(-v.x,-v.z);if(yA!=null)somaG+=Math.abs(volta(y-yA));yA=y;poe(t,qy.setFromAxisAngle(Y,K.falso?K.livre.yaw-y:K.yaw0).multiply(bruto))}
let giroT=0,yA=null,somaG=0,somaF=0,tG=0;
let nMov=0;
/* sem giroscópio: inclinação pelo acelerômetro e giro pela câmera */
const inc={p:0,r:0,ok:false};
function mov(ev){const g=ev.accelerationIncludingGravity;if(!g||g.x==null)return;nMov++;const t=performance.now();
 const a=angT(),c=Math.cos(a),s=Math.sin(a),sg=/iPhone|iPad/.test(navigator.userAgent)?-1:1,x=sg*(g.x*c-g.y*s),y=sg*(g.x*s+g.y*c),z=sg*g.z;const n=Math.hypot(x,y,z)||1;
 const p=Math.asin(lim(-z/n,-1,1)),r=Math.atan2(x,y);inc.p+=(p-inc.p)*.12;inc.r+=volta(r-inc.r)*.12;inc.ok=true;const w=ev.rotationRate;if(pe.le(n,t,w?Math.hypot(w.alpha||0,w.beta||0,w.gamma||0):0)){K.tPasso=t}K.passos=pe.passos;K.andando=pe.andando;K.velPasso=pe.vel;if(ev.rotationRate?.alpha!=null&&!temAlfa)K.rot=1}
/* passos contados pelo sensor de movimento: pe.passos, K.andando e K.velPasso (metros por segundo) */
const pe=new Passos();setInterval(()=>{if(K.andando&&performance.now()-K.tPasso>1400){pe.andando=K.andando=false;pe.vel=K.velPasso=0}},300);
export async function liga(){for(const E of[window.DeviceOrientationEvent,window.DeviceMotionEvent])if(E?.requestPermission)try{await E.requestPermission()}catch{}addEventListener('deviceorientation',ori);addEventListener('devicemotion',mov)}
/* giro medido pela câmera entra aqui */
export function porImagem(ang){if(!ang)return;const n=performance.now();somaF+=Math.abs(ang[0]);if(!tG)tG=n;else if(n-tG>2500){/* giroscópio que não acompanha a imagem é trocado por ela, como no Quarto VR */if(K.giro){/* quem já provou que gira bem não é trocado: andar de lado também mexe a imagem */giroT+=somaG;if(!K.falso&&giroT<1.2&&!K.semArrasto&&somaF>.45&&somaG<somaF*.25){K.livre.yaw=yawDe(H[hi].q);K.falso=true}else if(K.falso&&somaG>.3&&somaG>somaF*.5){K.falso=false;K.yaw0=volta(K.livre.yaw-(yA||0))}}somaF=somaG=0;tG=n}
 if(K.giro){if(K.falso)K.livre.yaw=volta(K.livre.yaw-ang[0]);return}K.fonte='câmera';K.livre.yaw=volta(K.livre.yaw-ang[0]);if(!inc.ok)K.livre.pitch=lim(K.livre.pitch-ang[1],-1.3,1.3)}
export function arrasta(dx,dy){if(K.raq||K.semArrasto)return;K.livre.yaw=volta(K.livre.yaw+dx);K.livre.pitch=lim(K.livre.pitch+dy,-1.4,1.4);if(K.giro){K.yaw0=volta(K.yaw0+dx)}}
export const olhaPara=(yaw,pitch=0)=>{K.livre.yaw=yaw;K.livre.pitch=pitch};
/* a frente passa a ser para onde a pessoa olha agora */
export function centra(alvo=0){v.set(0,0,-1).applyQuaternion(bruto);const y=Math.atan2(-v.x,-v.z),a=K.giro&&!K.falso?K.yaw0:K.livre.yaw;K.yaw0=volta(alvo-y);K.livre.yaw=alvo;K.virou?.(volta((K.giro&&!K.falso?K.yaw0:alvo)-a))}
const tmp=new T.Quaternion();
/* onde a cabeça estava no instante t */
export function poseEm(t,out=new T.Quaternion()){if(K.raq)return out.copy(K.raq);if(!K.giro||performance.now()-K.visto>1500){if(K.giro&&performance.now()-K.visto>4000)K.giro=false;e.set(inc.ok?inc.p:K.livre.pitch,K.livre.yaw,inc.ok?inc.r:0,'YXZ');return out.setFromEuler(e)}
 let a=null,b=null;for(let k=0;k<90;k++){const h=H[(hi-k+90)%90];if(h.t<0)break;if(h.t<=t){a=h;break}b=h}
 if(!a)return out.copy((b||H[hi]).q);if(!b)return out.copy(a.q);return out.copy(a.q).slerp(b.q,(t-a.t)/(b.t-a.t))}
export const yawDe=q=>{v.set(0,0,-1).applyQuaternion(q);return Math.atan2(-v.x,-v.z)};
export const pitchDe=q=>{v.set(0,0,-1).applyQuaternion(q);return Math.asin(lim(v.y,-1,1))};
