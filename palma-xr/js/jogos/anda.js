/* andar com a mão em L: aponte para o lugar e empurre a mão para a frente que o jogo anda até lá. Abaixar o polegar três vezes ainda teleporta */
import{K,yawDe}from'../cabeca.js';import{cfg}from'../nucleo.js';import{T,V,cabeca,lim,PI,TAU,som,vibra,CH,v3,quadro}from'./base.js';
/* polegar abaixado sobre a mão: distância da ponta até o dedo do meio, que cai pela metade ou mais em qualquer pose */
class Bate{constructor(){this.zera()}zera(){this.max=.72;this.alto=false;this.t=9}
 passo(v,dt){this.t+=dt;this.max=Math.max(.6,Math.min(1.25,Math.max(v,this.max*(1-dt*.15))));if(v>this.max*.78)this.alto=true;else if(this.alto&&v<this.max*.64){this.alto=false;if(this.t<.12)return false;this.t=0;return true}return false}}
const a0=v3();/* a mão em L da foto do senhor: indicador esticado, dedão aberto e os outros três dobrados (na foto: 0 · 1 · 1 · 1, dedão a 1,0 do indicador) */
export const maoEmL=m=>m.emL!==undefined?m.emL&&!m.pinca:m.dobra[1]<.38&&(m.dobra[2]+m.dobra[3]+m.dobra[4])/3>.6&&m.th>.58&&!m.pinca;
/* jeito mais simples, para quem preferir: mão aberta com os dedos apontando para a frente */
export const maoAFrente=m=>{const d=a0.subVectors(m.h[9],m.h[0]).normalize(),ab=m.emL!==undefined&&m.G?m.G[3]>(m.abA?.25:.5):(m.dobra[1]+m.dobra[2]+m.dobra[3])/3<.3;return m.abA=ab&&!m.pinca&&!m.punho&&d.z<.25&&m.palmaMim<(m.abA?.75:.6)};
export const querAndar=m=>cfg.andar==='aberta'?maoAFrente(m):maoEmL(m);
/* empurrão: a mão se afasta do rosto uns 4 cm ou mais em menos de 1 segundo. Vale a menor distância recente, e só arma de novo quando a mão volta */
export class Empurra{constructor(){this.zera()}zera(){this.B=[];this.l=0;this.solto=true;this.pk=0;this.f=0}
 passo(z,dt,al,vale){this.l=vale?Math.min(1,this.l+dt):Math.max(0,this.l-dt*3);if(!this.l){this.B.length=0;this.solto=true;this.f=0;return null}
  if(!vale)return null;const B=this.B;for(const b of B)b.t+=dt;while(B.length&&B[0].t>.95)B.shift();
  if(!this.solto){this.pk=Math.max(this.pk,z);this.f=0;if(z<this.pk*.945){this.solto=true;B.length=0}else return null}
  B.push({t:0,z,al:al.clone()});if(this.l<.22||B.length<4)return null;let k=0;for(let i=1;i<B.length;i++)if(B[i].z<=B[k].z*1.004)k=i;const b=B[k],g=z/b.z-1;this.f=lim(g/.11,0,1);
  if(g>.11&&z-b.z>.032&&b.t>.09){this.solto=false;this.pk=z;this.l=.4;B.length=0;return b.al}return null}}
/* um passo que contorna o que estiver na frente; devolve o quanto andou */
const p_=v3();function anda1(a,y0,d,ajeita,o){const l=o.lado||1;for(const g of[0,.5*l,.95*l,1.35*l,-.5*l,-.95*l,-1.35*l]){const y=y0+g;p_.set(a.x-Math.sin(y)*d,a.y,a.z-Math.cos(y)*d);ajeita(p_);const an=Math.hypot(p_.x-a.x,p_.z-a.z);if(an>d*.55&&-(p_.x-a.x)*Math.sin(y0)-(p_.z-a.z)*Math.cos(y0)>0){if(g)o.lado=Math.sign(g);a.x=p_.x;a.z=p_.z;return an}}return 0}
const m4=new T.Matrix4(),LONGE=8,d_=v3(),a_=v3();
let pano=null;const pisca=()=>{pano??=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#05060a;opacity:0;pointer-events:none;z-index:5';document.body.append(d);return d})();pano.style.transition='none';pano.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{pano.style.transition='opacity .26s';pano.style.opacity=0}))};
/* onde a linha do olho até o dedo encontra o chão; acima do horizonte, o mais longe que dá */
export function noChao(dir,out,longe=LONGE){const h=Math.hypot(dir.x,dir.z)||1e-4,alt=cabeca.position.y-CH;let r=dir.y<-.04?alt/-dir.y*h:longe;r=lim(r,.35,longe);return out.set(cabeca.position.x+dir.x/h*r,CH,cabeca.position.z+dir.z/h*r)}
export class Anda{
 constructor(g,{ajeita=p=>p,foi=()=>{},longe=LONGE}={}){this.ajeita=ajeita;this.foi=foi;this.longe=longe;this.alvo=v3();this.n=0;this.t=0;this.on=false;this.vezes=0;this.e=0;
  const o=this.o=new T.Group();o.visible=false;g.add(o);const mt=(c,a,o={})=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,toneMapped:false,side:T.DoubleSide,...o});
  const q=quadro(8,64);const gr=q.g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(214,255,63,0)');gr.addColorStop(1,'rgba(214,255,63,.75)');q.g.fillStyle=gr;q.g.fillRect(0,0,8,64);q.t.needsUpdate=true;
  this.anel=new T.Mesh(new T.RingGeometry(.3,.37,44).rotateX(-PI/2),mt(0xd6ff3f,.95,{depthTest:false}));this.disco=new T.Mesh(new T.CircleGeometry(.3,36).rotateX(-PI/2),mt(0xd6ff3f,.24,{depthTest:false}));this.luz=new T.Mesh(new T.CylinderGeometry(.335,.335,.5,36,1,true).translate(0,.25,0),mt(0xffffff,.8,{map:q.t,blending:T.AdditiveBlending}));
  this.b=[0,1,2].map(i=>{const m=new T.Mesh(new T.SphereGeometry(.05,16,12),mt(0xffffff,1,{depthTest:false}));m.position.set((i-1)*.15,.72,0);m.renderOrder=32;return m});this.pl=new T.Group();this.pl.add(...this.b);
  for(const m of[this.anel,this.disco])m.renderOrder=31;o.add(this.anel,this.disco,this.luz,this.pl);this.H=new Map();
  /* pontinhos que ligam o dedo ao lugar */this.fio=new T.InstancedMesh(new T.SphereGeometry(.011,8,6),mt(0xd6ff3f,.9),18);this.fio.frustumCulled=false;this.fio.visible=false;this.fio.renderOrder=33;g.add(this.fio);this.ida=null;this.v=0;this.so=0;this.andou=0;this.dedo=v3()}
 de(m){let h=this.H.get(m);if(!h)this.H.set(m,h={g:new Bate(),e:new Empurra(),n:0,t:9,ap:0,pi:false,al:v3(),mostra:0});return h}
 zera(m){const h=this.de(m);h.n=0;h.t=9;h.ap=0;h.g.zera();h.e.zera()}
 /* uma mão por quadro. aponta: a pose ou a arma já dizem que é para andar. Devolve true enquanto a mão está escolhendo o lugar */
 mao(m,dir,aponta,dt,novo,calada=false){const h=this.de(m),em=querAndar(m);aponta=aponta||em;/* o L parado não se confunde com agarrar: vale mesmo com uma coisa na mira */if(h.e.l>.16)calada=false;h.t+=dt;h.ap=aponta?Math.min(.6,h.ap+dt):Math.max(0,h.ap-dt*2);if(h.n&&h.t>1.7)h.n=0;
  let bat=h.g.passo(m.tm,dt);if(m.pinca&&!h.pi&&h.t>.15)bat=true;h.pi=m.pinca;if(bat&&h.n&&h.t<.13)bat=false;
  noChao(dir,d_,this.longe);this.ajeita(d_);
  if(novo||!h.vis)h.al.copy(d_);/* enquanto o polegar bate, o lugar quase não se mexe */else h.al.lerp(d_,1-Math.exp(-(h.n||h.e.f>.12?1.6:15)*dt));
  if(bat&&(h.ap>.28||h.n)){h.n++;h.t=0;som.nota([0,520,660,880][h.n],{d:.1,v:.16,t:'triangle'});vibra(18);if(h.n>=3){h.n=0;h.t=9;h.vis=false;this.vai(h.al);return true}}
  /* empurrou a mão: anda até o lugar que estava na mira antes do empurrão */{const v=h.e.passo(m.z,dt,h.al,em);this.f=Math.max(this.f||0,h.e.f);if(v&&!h.n){this.segue(v);h.vis=true;return true}}
  if(h.ap>.2&&!calada)this.dedo.copy(m.p[8]);
  /* fechar a mão passa rápido por esta pose; só vale quando ela fica */h.vis=h.ap>.28&&!calada||h.n>0;if(h.vis){this.on=true;this.alvo.copy(h.al);this.n=h.n}return h.vis}
 vai(p){const a=cabeca.position,dx=p.x-a.x,dz=p.z-a.z;a.x=p.x;a.z=p.z;pisca();som.chiado({d:.22,f:500,f2:2600,v:.18});som.nota(300,{d:.2,f2:900,v:.1});vibra(35);this.vezes++;this.foi(dx,dz)}
 segue(p){this.ida=p.clone();this.so=0;this.andou=0;this.pr=0;this.empurroes=(this.empurroes||0)+1;som.nota(420,{d:.12,f2:760,v:.14,t:'triangle'});vibra(30)}
 passeia(dt){const a=cabeca.position,i=this.ida;const l=i?Math.hypot(i.x-a.x,i.z-a.z):0;const q=i?Math.min(2.7,l*2.6+.35):0;this.v+=(q-this.v)*(1-Math.exp(-dt*(q>this.v?6:10)));if(!i)return;const d=Math.min(l,this.v*dt),an=d>0?anda1(a,Math.atan2(-(i.x-a.x),-(i.z-a.z)),d,this.ajeita,this):0;this.andou+=an;this.pr=an<d*.4?this.pr+dt:Math.max(0,this.pr-dt);if((this.so+=an)>.72){this.so=0;som.chiado({d:.07,f:260,q:.7,v:.14});som.nota(88,{d:.07,f2:50,v:.12})}if(l<.12||this.pr>.45||this.andou>16)this.ida=null}
 /* depois das mãos: anda e desenha a marca */
 mostra(dt,t){const o=this.o;this.passeia(dt);const f=this.f||0;this.f=0;const mira=this.on;if(!mira&&this.ida){this.on=true;this.alvo.copy(this.ida);this.alvo.y=CH}this.e+=((this.on?1:0)-this.e)*(1-Math.exp(-14*dt));o.visible=this.e>.03;if(o.visible){o.position.copy(this.alvo);o.position.y+=.012;const d=a_.copy(this.alvo).distanceTo(cabeca.position),k=this.e*Math.max(1,d*.24);o.scale.set(k,Math.max(1,d*.2)*this.e,k);this.disco.material.opacity=.2+.1*Math.sin(t/160);this.anel.scale.setScalar(1+.05*Math.sin(t/160));this.pl.rotation.y=Math.atan2(cabeca.position.x-this.alvo.x,cabeca.position.z-this.alvo.z);this.b.forEach((b,i)=>{const c=i<this.n;b.material.color.set(c?'#d6ff3f':'#ffffff');b.material.opacity=c?1:.45;b.scale.setScalar(c?1.35:1)})}this.disco.scale.setScalar(1+.0*f);if(f>.02)this.disco.material.opacity=.2+.7*f;this.pl.visible=this.n>0;
  /* o fio do dedo até lá, com uma barriga para cima */const w=this.fio;w.visible=mira&&this.e>.3;if(w.visible){const D=this.dedo,A=this.alvo,al=D.distanceTo(A)*.05;for(let i=0;i<18;i++){const u=((i+(t/900%1)*(1+f*2))/18)%1;m4.makeTranslation(D.x+(A.x-D.x)*u,D.y+(A.y-D.y)*u+al*4*u*(1-u),D.z+(A.z-D.z)*u);const s=.55+u*2.2;m4.scale(a_.set(s,s,s));w.setMatrixAt(i,m4)}w.instanceMatrix.needsUpdate=true}
  this.on=false;this.n=0}}

/* andar com os próprios passos: o celular sente a pessoa andando (vale andar no lugar) e o jogo vai para onde ela olha */
export class Caminha{constructor({ajeita=p=>p}={}){this.ajeita=ajeita;this.v=0;this.n=K.passos;this.p=v3()}
 passo(dt){const on=cfg.passos===true&&K.andando;if(on&&!this.on){/* os primeiros passos foram gastos para ter certeza: devolve um pedaço */this.v=(K.velPasso||1)*1.5}this.on=on;this.v+=((on?K.velPasso||1:0)-this.v)*(1-Math.exp(-dt*(on?4:9)));if(K.passos!==this.n){this.n=K.passos;if(on){som.chiado({d:.07,f:260,q:.7,v:.16});som.nota(88,{d:.07,f2:50,v:.14})}}
  if(this.v<.03)return false;anda1(cabeca.position,yawDe(cabeca.quaternion),this.v*dt,this.ajeita,this);return true}}
