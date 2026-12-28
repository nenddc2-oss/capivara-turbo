/* teleporte: aponte para o chão e abaixe o polegar três vezes. Serve para qualquer jogo de andar */
import{K,yawDe}from'../cabeca.js';import{cfg}from'../nucleo.js';import{T,V,cabeca,lim,PI,TAU,som,vibra,CH,v3,quadro}from'./base.js';
/* polegar abaixado sobre a mão: distância da ponta até o dedo do meio, que cai pela metade ou mais em qualquer pose */
class Bate{constructor(){this.zera()}zera(){this.max=.72;this.alto=false;this.t=9}
 passo(v,dt){this.t+=dt;this.max=Math.max(.6,Math.min(1.25,Math.max(v,this.max*(1-dt*.15))));if(v>this.max*.78)this.alto=true;else if(this.alto&&v<this.max*.64){this.alto=false;if(this.t<.12)return false;this.t=0;return true}return false}}
const LONGE=8,d_=v3(),a_=v3();
let pano=null;const pisca=()=>{pano??=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#05060a;opacity:0;pointer-events:none;z-index:5';document.body.append(d);return d})();pano.style.transition='none';pano.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{pano.style.transition='opacity .26s';pano.style.opacity=0}))};
/* onde a linha do olho até o dedo encontra o chão; acima do horizonte, o mais longe que dá */
export function noChao(dir,out,longe=LONGE){const h=Math.hypot(dir.x,dir.z)||1e-4,alt=cabeca.position.y-CH;let r=dir.y<-.04?alt/-dir.y*h:longe;r=lim(r,.35,longe);return out.set(cabeca.position.x+dir.x/h*r,CH,cabeca.position.z+dir.z/h*r)}
export class Anda{
 constructor(g,{ajeita=p=>p,foi=()=>{},longe=LONGE}={}){this.ajeita=ajeita;this.foi=foi;this.longe=longe;this.alvo=v3();this.n=0;this.t=0;this.on=false;this.vezes=0;this.e=0;
  const o=this.o=new T.Group();o.visible=false;g.add(o);const mt=(c,a,o={})=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,toneMapped:false,side:T.DoubleSide,...o});
  const q=quadro(8,64);const gr=q.g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(214,255,63,0)');gr.addColorStop(1,'rgba(214,255,63,.75)');q.g.fillStyle=gr;q.g.fillRect(0,0,8,64);q.t.needsUpdate=true;
  this.anel=new T.Mesh(new T.RingGeometry(.3,.37,44).rotateX(-PI/2),mt(0xd6ff3f,.95,{depthTest:false}));this.disco=new T.Mesh(new T.CircleGeometry(.3,36).rotateX(-PI/2),mt(0xd6ff3f,.24,{depthTest:false}));this.luz=new T.Mesh(new T.CylinderGeometry(.335,.335,.5,36,1,true).translate(0,.25,0),mt(0xffffff,.8,{map:q.t,blending:T.AdditiveBlending}));
  this.b=[0,1,2].map(i=>{const m=new T.Mesh(new T.SphereGeometry(.05,16,12),mt(0xffffff,1,{depthTest:false}));m.position.set((i-1)*.15,.72,0);m.renderOrder=32;return m});this.pl=new T.Group();this.pl.add(...this.b);
  for(const m of[this.anel,this.disco])m.renderOrder=31;o.add(this.anel,this.disco,this.luz,this.pl);this.H=new Map()}
 de(m){let h=this.H.get(m);if(!h)this.H.set(m,h={g:new Bate(),n:0,t:9,ap:0,pi:false,al:v3(),mostra:0});return h}
 zera(m){const h=this.de(m);h.n=0;h.t=9;h.ap=0;h.g.zera()}
 /* uma mão por quadro. aponta: a pose ou a arma já dizem que é para andar. Devolve true enquanto a mão está escolhendo o lugar */
 mao(m,dir,aponta,dt,novo,calada=false){const h=this.de(m);h.t+=dt;h.ap=aponta?Math.min(.6,h.ap+dt):Math.max(0,h.ap-dt*2);if(h.n&&h.t>1.7)h.n=0;
  let bat=h.g.passo(m.tm,dt);if(m.pinca&&!h.pi&&h.t>.15)bat=true;h.pi=m.pinca;if(bat&&h.n&&h.t<.13)bat=false;
  noChao(dir,d_,this.longe);this.ajeita(d_);
  if(novo||!h.vis)h.al.copy(d_);/* enquanto o polegar bate, o lugar quase não se mexe */else h.al.lerp(d_,1-Math.exp(-(h.n?1.6:15)*dt));
  if(bat&&(h.ap>.28||h.n)){h.n++;h.t=0;som.nota([0,520,660,880][h.n],{d:.1,v:.16,t:'triangle'});vibra(18);if(h.n>=3){h.n=0;h.t=9;h.vis=false;this.vai(h.al);return true}}
  /* fechar a mão passa rápido por esta pose; só vale quando ela fica */h.vis=h.ap>.28&&!calada||h.n>0;if(h.vis){this.on=true;this.alvo.copy(h.al);this.n=h.n}return h.vis}
 vai(p){const a=cabeca.position,dx=p.x-a.x,dz=p.z-a.z;a.x=p.x;a.z=p.z;pisca();som.chiado({d:.22,f:500,f2:2600,v:.18});som.nota(300,{d:.2,f2:900,v:.1});vibra(35);this.vezes++;this.foi(dx,dz)}
 /* depois das mãos: desenha a marca */
 mostra(dt,t){const o=this.o;this.e+=((this.on?1:0)-this.e)*(1-Math.exp(-14*dt));o.visible=this.e>.03;if(o.visible){o.position.copy(this.alvo);o.position.y+=.012;const d=a_.copy(this.alvo).distanceTo(cabeca.position),k=this.e*Math.max(1,d*.24);o.scale.set(k,Math.max(1,d*.2)*this.e,k);this.disco.material.opacity=.2+.1*Math.sin(t/160);this.anel.scale.setScalar(1+.05*Math.sin(t/160));this.pl.rotation.y=Math.atan2(cabeca.position.x-this.alvo.x,cabeca.position.z-this.alvo.z);this.b.forEach((b,i)=>{const c=i<this.n;b.material.color.set(c?'#d6ff3f':'#ffffff');b.material.opacity=c?1:.45;b.scale.setScalar(c?1.35:1)})}this.on=false;this.n=0}}

/* andar com os próprios passos: o celular sente a pessoa andando (vale andar no lugar) e o jogo vai para onde ela olha */
export class Caminha{constructor({ajeita=p=>p}={}){this.ajeita=ajeita;this.v=0;this.n=K.passos;this.p=v3()}
 passo(dt){const on=cfg.passos!==false&&K.andando;if(on&&!this.on){/* os primeiros passos foram gastos para ter certeza: devolve um pedaço */this.v=(K.velPasso||1)*1.5}this.on=on;this.v+=((on?K.velPasso||1:0)-this.v)*(1-Math.exp(-dt*(on?4:9)));if(K.passos!==this.n){this.n=K.passos;if(on){som.chiado({d:.07,f:260,q:.7,v:.16});som.nota(88,{d:.07,f2:50,v:.14})}}
  if(this.v<.03)return false;const y0=yawDe(cabeca.quaternion),a=cabeca.position,d=this.v*dt,l=this.lado||1;/* coisa no caminho: contorna pelo lado */for(const g of[0,.5*l,.95*l,1.35*l,-.5*l,-.95*l,-1.35*l]){const y=y0+g;this.p.set(a.x-Math.sin(y)*d,a.y,a.z-Math.cos(y)*d);this.ajeita(this.p);if(Math.hypot(this.p.x-a.x,this.p.z-a.z)>d*.55&&-(this.p.x-a.x)*Math.sin(y0)-(this.p.z-a.z)*Math.cos(y0)>0){if(g)this.lado=Math.sign(g);a.x=this.p.x;a.z=this.p.z;return true}}return true}}
