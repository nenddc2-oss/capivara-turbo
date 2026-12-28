/* a tela: fica parada no mundo, tem barra para segurar, botões embaixo e as páginas */
import * as T from 'three';
import{R,cena,cabeca,quadro,lim,mix,ap,volta,cfg,salva,som,vibra,V,PI,TAU,D2R,suave}from'./nucleo.js';
import{M}from'./maos.js';
import{yawDe,pitchDe,K}from'./cabeca.js';
export const LG=1280,AL=800,COR={fundo:'#14161c',cart:'#23262f',cart2:'#30343f',txt:'#f4f5f7',fraco:'#a3a9b6',des:'#d6ff3f',tinta:'#12150a',per:'#ff5c5c'};
const v3=()=>new T.Vector3();
export const TV={g:new T.Group(),w:1.6,h:1,yaw:0,pitch:-.02,dist:1.75,alvo:{yaw:0,pitch:-.02,dist:1.75,esc:1},esc:1,pag:'inicio',suja:true,paginas:{},pego:null,aviso:'',avisoT:0,jogo:null,visivel:true,rola:0,dados:{}};
cena.add(TV.g);
/* ---- superfícies ---- */
const P=quadro(LG,AL),Dk=quadro(1120,150),Br=quadro(256,32,false),St=quadro(420,72);
const plano=(q,w,h,z,o)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:q.t,transparent:true,depthWrite:false,toneMapped:false}));m.position.z=z;m.renderOrder=o;TV.g.add(m);return m};
const YB=-TV.h/2;// base da tela
export const painel=plano(P,TV.w,TV.h,0,1);
const dock=plano(Dk,1.12,.15,.03,3),barra=plano(Br,.5,.0625,.035,3),stat=plano(St,.42,.072,.02,3);
dock.position.y=YB-.115;barra.position.y=YB-.225;stat.position.y=TV.h/2+.062;
/* sombra leve atrás, para a tela se soltar do fundo */
{const s=quadro(256,176);const g=s.g;g.filter='blur(14px)';g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.roundRect(26,24,204,128,16);g.fill();s.t.needsUpdate=true;const m=plano(s,TV.w*1.25,TV.h*1.375,-.02,0);m.position.y=-.03}
/* buraco: deixa ver o vídeo que está atrás do desenho */
export const buraco=new T.Mesh(new T.PlaneGeometry(TV.w,TV.w*9/16),new T.MeshBasicMaterial({color:0,opacity:0,transparent:true,blending:T.NoBlending,depthWrite:true}));buraco.renderOrder=2;buraco.position.set(0,-(TV.h-TV.w*9/16)/2,.004);buraco.visible=false;TV.g.add(buraco);
/* canto para aumentar */
const Ct=quadro(64,64);{const g=Ct.g;g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(8,8,40,0,PI/2);g.stroke();Ct.t.needsUpdate=true}
const canto=plano(Ct,.075,.075,.02,3);canto.position.set(TV.w/2+.012,YB-.012,.02);

/* ---- desenho ---- */
export const fonte=(p,t)=>`${p} ${t}px Outfit,system-ui,sans-serif`;
export function rr(g,x,y,w,h,r,c,b,lw=2){g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=lw;g.stroke()}}
export function txt(g,s,x,y,t=28,c=COR.txt,p=500,al='left',mx=0){g.font=fonte(p,t);g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';s=String(s);if(mx&&g.measureText(s).width>mx){while(s.length>1&&g.measureText(s+'…').width>mx)s=s.slice(0,-1);s=s.trimEnd()+'…'}g.fillText(s,x,y)}
export function par(g,s,x,y,mx,t=26,c=COR.fraco,p=400,lh=1.32,al='left',maxL=9){g.font=fonte(p,t);g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';let l='',n=0;for(const w of String(s).split(' ')){if(g.measureText(l+w).width>mx&&l){g.fillText(l.trimEnd(),x,y+n*t*lh);n++;l='';if(n>=maxL)return n}l+=w+' '}if(l){g.fillText(l.trimEnd(),x,y+n*t*lh);n++}return n}
const IC={
 casa(g,u){g.moveTo(-u,-.05*u);g.lineTo(0,-u*.95);g.lineTo(u,-.05*u);g.moveTo(-u*.72,-.25*u);g.lineTo(-u*.72,u*.85);g.lineTo(u*.72,u*.85);g.lineTo(u*.72,-.25*u)},
 mao(g,u){const d=[[-.62,-.35],[-.22,-.85],[.18,-.92],[.56,-.62]];g.moveTo(-.62*u,.1*u);for(const[x,y]of d){g.moveTo(x*u,.12*u);g.lineTo(x*u,y*u)}g.moveTo(-.62*u,.12*u);g.lineTo(-.62*u,.4*u);g.quadraticCurveTo(-.55*u,.98*u,.02*u,.98*u);g.quadraticCurveTo(.56*u,.98*u,.56*u,.3*u);g.lineTo(.56*u,.12*u);g.moveTo(-.62*u,.42*u);g.lineTo(-1*u,.06*u)},
 video(g,u){g.roundRect(-u,-u*.7,u*2,u*1.4,u*.35);g.moveTo(-u*.25,-u*.32);g.lineTo(u*.35,0);g.lineTo(-u*.25,u*.32);g.closePath()},
 jogo(g,u){g.moveTo(-u*.5,-u*.5);g.lineTo(u*.5,-u*.5);g.bezierCurveTo(u*1.05,-u*.5,u*1.2,u*.75,u*.8,u*.72);g.bezierCurveTo(u*.55,u*.7,u*.5,u*.3,u*.3,u*.3);g.lineTo(-u*.3,u*.3);g.bezierCurveTo(-u*.5,u*.3,-u*.55,u*.7,-u*.8,u*.72);g.bezierCurveTo(-u*1.2,u*.75,-u*1.05,-u*.5,-u*.5,-u*.5);g.moveTo(-u*.62,-u*.1);g.lineTo(-u*.22,-u*.1);g.moveTo(-u*.42,-u*.3);g.lineTo(-u*.42,u*.1);g.moveTo(u*.45,-u*.12);g.arc(u*.4,-u*.12,u*.06,0,TAU)},
 monte(g,u){g.moveTo(-u,u*.7);g.lineTo(-u*.25,-u*.55);g.lineTo(u*.12,u*.05);g.lineTo(u*.42,-u*.3);g.lineTo(u,u*.7);g.closePath()},
 ajuste(g,u){g.arc(0,0,u*.34,0,TAU);for(let k=0;k<8;k++){const a=k*TAU/8;g.moveTo(Math.cos(a)*u*.62,Math.sin(a)*u*.62);g.lineTo(Math.cos(a)*u*.95,Math.sin(a)*u*.95)}g.moveTo(u*.62,0);g.arc(0,0,u*.62,0,TAU)},
 volta(g,u){g.moveTo(u*.8,0);g.lineTo(-u*.75,0);g.moveTo(-u*.15,-u*.6);g.lineTo(-u*.75,0);g.lineTo(-u*.15,u*.6)},
 sair(g,u){g.moveTo(-u*.65,-u*.65);g.lineTo(u*.65,u*.65);g.moveTo(u*.65,-u*.65);g.lineTo(-u*.65,u*.65)},
 toca(g,u){g.moveTo(-u*.45,-u*.75);g.lineTo(u*.75,0);g.lineTo(-u*.45,u*.75);g.closePath()},
 pausa(g,u){g.moveTo(-u*.35,-u*.65);g.lineTo(-u*.35,u*.65);g.moveTo(u*.35,-u*.65);g.lineTo(u*.35,u*.65)},
 mais(g,u){g.moveTo(-u*.7,0);g.lineTo(u*.7,0);g.moveTo(0,-u*.7);g.lineTo(0,u*.7)},menos(g,u){g.moveTo(-u*.7,0);g.lineTo(u*.7,0)},
 busca(g,u){g.arc(-u*.15,-u*.15,u*.55,0,TAU);g.moveTo(u*.27,u*.27);g.lineTo(u*.8,u*.8)},
 alvo(g,u){g.arc(0,0,u*.6,0,TAU);g.moveTo(0,-u);g.lineTo(0,-u*.35);g.moveTo(0,u*.35);g.lineTo(0,u);g.moveTo(-u,0);g.lineTo(-u*.35,0);g.moveTo(u*.35,0);g.lineTo(u,0)},
 som(g,u){g.moveTo(-u*.8,-u*.28);g.lineTo(-u*.45,-u*.28);g.lineTo(0,-u*.7);g.lineTo(0,u*.7);g.lineTo(-u*.45,u*.28);g.lineTo(-u*.8,u*.28);g.closePath()},
 mic(g,u){g.roundRect(-u*.3,-u*.95,u*.6,u*1.15,u*.3);g.moveTo(-u*.62,-u*.1);g.quadraticCurveTo(-u*.6,u*.55,0,u*.55);g.quadraticCurveTo(u*.6,u*.55,u*.62,-u*.1);g.moveTo(0,u*.55);g.lineTo(0,u*.95)},
};
export function icone(g,n,x,y,u,c=COR.txt,lw=0){g.save();g.translate(x,y);g.strokeStyle=c;g.lineWidth=lw||u*.19;g.lineCap=g.lineJoin='round';g.beginPath();IC[n]?.(g,u);g.stroke();g.restore()}

/* ---- botões: cada página registra as áreas que respondem ---- */
let areas=[],cobre=null;
export const ui={g:P.g,hov:()=>pon.map(p=>p.area?.id),
 area(id,x,y,w,h,fn,o={}){const a={id,x,y,w,h,fn,...o};areas.push(a);const p=pon.find(p=>p.area?.id===id);return{sobre:!!p,aperta:!!(p&&p.baixo)}},
 bot(id,s,x,y,w,h,fn,{ic='',ativo=false,t=28,cor='',tc='',r=0,al='center'}={}){const e=this.area(id,x,y,w,h,fn),g=this.g;const k=e.aperta?.97:1;g.save();g.translate(x+w/2,y+h/2);g.scale(k,k);rr(g,-w/2,-h/2,w,h,r||h/2,cor||(ativo?COR.des:e.sobre?'#474d5b':COR.cart2),e.sobre?'#ffffff':'',4);const c=tc||(ativo||cor===COR.des?COR.tinta:COR.txt);
  if(ic&&s){g.font=fonte(600,t);const tw=Math.min(g.measureText(s).width,w-h);icone(g,ic,-tw/2-t*.35,0,t*.42,c);txt(g,s,-tw/2+t*.35,1,t,c,600,'left',w-h)}else if(ic)icone(g,ic,0,0,Math.min(w,h)*.24,c);else txt(g,s,al==='left'?-w/2+26:0,1,t,c,600,al,w-30);g.restore();return e},
 titulo(s,sub){txt(this.g,s,60,70,46,COR.txt,700);if(sub)txt(this.g,sub,60,116,25,COR.fraco,400,'left',1000)},
 limpa(){const g=this.g;g.clearRect(0,0,LG,AL);const q=g.createLinearGradient(0,0,0,AL);q.addColorStop(0,'rgba(34,37,47,.95)');q.addColorStop(1,'rgba(18,20,26,.95)');rr(g,2,2,LG-4,AL-4,44,q,'rgba(255,255,255,.16)',3)}};
export const sujo=()=>{TV.suja=true};
export function avisa(s,ms=2600){TV.aviso=s;TV.avisoT=performance.now()+ms;TV.suja=true}
export function vai(p,d={}){const a=TV.paginas[TV.pag];a?.sai?.(p);TV.pag=p;TV.dados=d;TV.rola=0;TV.suja=true;for(const x of pon){x.area=null;x.solto=true}TV.paginas[p]?.abre?.(d)}

/* ---- ponteiros: mãos, toque na tela do celular e mira da cabeça ---- */
const ray=new T.Raycaster(),lc=v3(),ld=v3(),inv=new T.Matrix4();
class Pon{constructor(tipo,m){this.tipo=tipo;this.m=m;this.on=false;this.baixo=false;this.dir=v3();this.x=0;this.y=0;this.no='';this.area=null;this.solto=false;this.cap=null;this.hist=[];
  this.cur=new T.Mesh(new T.RingGeometry(.0085,.0125,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false,depthWrite:false}));this.cur.renderOrder=50;this.miolo=new T.Mesh(new T.CircleGeometry(.0085,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthTest:false,depthWrite:false}));this.miolo.renderOrder=50;this.cur.add(this.miolo);this.cur.visible=false;TV.g.add(this.cur)}}
export const pon=[new Pon('mao',M[0]),new Pon('mao',M[1]),new Pon('toque'),new Pon('mira')];
export const toque=pon[2];
/* devolve o ponto da tela para onde a direção aponta, em metros da própria tela */
export function naTela(dir,z=0,o=v3(),org=cabeca.position){inv.copy(TV.g.matrixWorld).invert();lc.copy(org).applyMatrix4(inv);ld.copy(dir).transformDirection(inv);if(Math.abs(ld.z)<1e-4)return null;const t=(z-lc.z)/ld.z;if(t<0)return null;return o.copy(lc).addScaledVector(ld,t)}
const hit=v3();
function onde(p){const h=naTela(p.dir,0,hit);if(!h)return'';p.lx=h.x;p.ly=h.y;const f=p.tipo==='toque'?1.25:1;
 if(Math.abs(h.y-barra.position.y)<.05*f&&Math.abs(h.x)<.3)return'barra';
 if(Math.abs(h.y-dock.position.y)<.08&&Math.abs(h.x)<.58)return'dock';
 if(Math.hypot(h.x-canto.position.x,h.y-canto.position.y)<.06*f)return'canto';
 if(Math.abs(h.x)<TV.w/2&&Math.abs(h.y)<TV.h/2){p.x=(h.x/TV.w+.5)*LG;p.y=(.5-h.y/TV.h)*AL;return'painel'}return''}
const dockB=[['inicio','casa','Início'],['youtube','video','YouTube'],['jogos','jogo','Jogos'],['maos','mao','Mãos'],['cenarios','monte','Cenário'],['ajustes','ajuste','Ajustes']];
let extra=null;/* botões do que está aberto (vídeo ou jogo) */
export const botoes=l=>{extra=l;desenhaDock()};
const lista=()=>extra||dockB.map(([p,ic,s])=>({id:p,ic,s,at:TV.pag===p||TV.paginas[TV.pag]?.pai===p,fn:()=>vai(p)}));
let dHov='';
function desenhaDock(){const g=Dk.g,L=lista(),n=L.length,w=Math.min(1120,n*142+44),x0=(1120-w)/2;g.clearRect(0,0,1120,150);rr(g,x0+3,14,w-6,122,61,'rgba(38,41,51,.9)','rgba(255,255,255,.2)',3);const pas=(w-44)/n;L.forEach((b,i)=>{b._x=x0+22+pas*(i+.5);b._r=pas/2;const s=dHov===b.id;if(b.at||s){g.beginPath();g.arc(b._x,75,49,0,TAU);g.fillStyle=b.at?COR.des:'rgba(255,255,255,.22)';g.fill()}icone(g,b.ic,b._x,s?66:75,s?23:27,b.at?COR.tinta:b.cor||COR.txt,5.5);if(s)txt(g,b.s,b._x,105,19,b.at?COR.tinta:COR.txt,600,'center',96)});Dk.t.needsUpdate=true}
const dockEm=p=>{const x=(p.lx/1.12+.5)*1120;return lista().find(b=>Math.abs(b._x-x)<b._r)};
let brE='';
function desenhaBarra(e){if(e===brE)return;brE=e;const g=Br.g;g.clearRect(0,0,256,32);const w=e==='pega'?190:e==='sobre'?210:170,h=e==='pega'?12:e==='sobre'?13:9;rr(g,128-w/2,16-h/2,w,h,h/2,e==='pega'?COR.des:e==='sobre'?'#ffffff':'rgba(255,255,255,.82)');Br.t.needsUpdate=true}
let stE='';
export const info={bat:null,fonte:''};navigator.getBattery?.().then(b=>{const f=()=>{info.bat=Math.round(b.level*100)};f();b.addEventListener('levelchange',f)}).catch(()=>{});
function desenhaStat(){const n=new Date(),h=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),k=h+info.bat+(M[0].vis+M[1].vis);if(k===stE)return;stE=k;const g=St.g;g.clearRect(0,0,420,72);rr(g,30,8,360,56,28,'rgba(38,41,51,.88)','rgba(255,255,255,.18)',2);txt(g,h,60,37,29,COR.txt,700);const m=M[0].vis+M[1].vis;icone(g,'mao',198,37,14,m?COR.des:'#7a808d',3.4);txt(g,m||'0',222,38,24,m?COR.des:'#9aa0ad',600);if(info.bat!=null){rr(g,282,25,40,23,6,'','#cfd3db',2.5);rr(g,286,29,32*info.bat/100,15,3,info.bat<20?COR.per:'#cfd3db');txt(g,info.bat,334,38,23,COR.txt,600)}St.t.needsUpdate=true}

/* ---- segurar e mover ---- */
const angD=d=>[Math.atan2(-d.x,-d.z),Math.asin(lim(d.y,-1,1))];
function comeca(p,no){TV.mexeu=true;som.pega();vibra(18);const[a,b]=angD(p.dir);TV.pego={p,no,a:volta(TV.alvo.yaw-a),b:TV.alvo.pitch-b,z:p.m?.z||1,zl:p.m?.z||1,d:TV.alvo.dist,e:TV.alvo.esc,x0:Math.max(.05,Math.hypot(p.lx,p.ly)*TV.esc)}}
function arrasta(dt){const k=TV.pego,p=k.p;if(!p.on||!p.baixo){if(!p.on&&performance.now()-(p.sumiu||0)<350)return;TV.pego=null;som.solta();vibra(10);guardaTela();return}
 if(k.no==='barra'){const[a,b]=angD(p.dir);TV.alvo.yaw=volta(a+k.a);TV.alvo.pitch=lim(b+k.b,-1,1.1);if(p.m){k.zl=ap(k.zl,p.m.z,6,dt);const r=k.zl/k.z,f=r>1.14?r-.14:r<.88?r+.12:1;TV.alvo.dist=lim(k.d*f*f,.9,4.5)}}
 else{const h=naTela(p.dir,0,hit);if(h)TV.alvo.esc=lim(k.e*Math.hypot(h.x,h.y)*TV.esc/k.x0,.5,2.2)}}
export const guardaTela=()=>{};
/* distância em que a tela e os botões cabem na vista */
export function encaixa(fov,asp){if(TV.mexeu)return;const y=Math.tan(fov*D2R/2);TV.alvo.dist=lim(Math.max(.68/(y*.9),.84/(y*asp*.95)),1.1,3.8);TV.alvo.pitch=.015}
export function trazTela(){const y=yawDe(cabeca.quaternion),p=lim(pitchDe(cabeca.quaternion),-.5,.5);TV.alvo.yaw=y;TV.alvo.pitch=p-.03;avisaPos()}
const avisaPos=()=>{som.pega();vibra(12)};
export const usaMira={on:false,t:0,id:'',p:0};
const anel=new T.Mesh(new T.RingGeometry(.018,.024,40,1,PI/2,TAU),new T.MeshBasicMaterial({color:0xd6ff3f,transparent:true,depthTest:false,side:T.DoubleSide}));anel.renderOrder=51;anel.visible=false;TV.g.add(anel);

export function passo(t,dt){const a=TV.alvo;const v=TV.pego?22:14;TV.yaw+=volta(a.yaw-TV.yaw)*(1-Math.exp(-v*dt));TV.pitch=ap(TV.pitch,a.pitch,v,dt);TV.dist=ap(TV.dist,a.dist,v*.7,dt);TV.esc=ap(TV.esc,a.esc,v,dt);
 const c=Math.cos(TV.pitch);TV.g.position.set(-Math.sin(TV.yaw)*c,Math.sin(TV.pitch),-Math.cos(TV.yaw)*c).multiplyScalar(TV.dist).add(TV.ancora||cabeca.position);TV.g.rotation.set(TV.pitch,TV.yaw,0,'YXZ');TV.g.scale.setScalar(TV.esc);TV.g.visible=TV.visivel;TV.g.updateMatrixWorld(true);
 let bE='',dH='';const antes=pon.map(p=>p.area?.id+(p.baixo?1:0)).join();
 // mãos
 for(const p of pon){if(p.tipo!=='mao')continue;const m=p.m,on=m.vis&&!m.oculta&&TV.visivel;if(p.on&&!on)p.sumiu=performance.now();p.on=on;if(!on){if(!TV.pego||TV.pego.p!==p)p.baixo=false;continue}
  // a mira congela um instante enquanto os dedos fecham, para não escorregar
  p.hist.push([t,m.dir.x,m.dir.y,m.dir.z]);while(p.hist.length>12)p.hist.shift();if(!p.d0)p.d0=m.dir.clone();const fe=m.pincaV<.5&&!m.pinca;p.d0.lerp(m.dir,1-Math.exp(-(fe?7:26)*dt)).normalize();p.dir.copy(p.d0);p.novo=m.pinca}
 {const p=pon[3],y=usaMira.on&&!pon[0].on&&!pon[1].on&&TV.visivel;p.on=y;if(y){p.dir.set(0,0,-1).applyQuaternion(cabeca.quaternion);p.novo=false}else usaMira.p=0}
 for(const p of pon){if(p.tipo==='toque'&&!p.on){p.area=null;p.cur.visible=false;continue}if(!p.on){p.area=null;p.no='';p.cur.visible=false;continue}
  if(p.tipo==='toque')p.novo=p.ap;const era=p.baixo;p.no=onde(p);
  if(!p.baixo||p.tipo==='mira'){const ar=p.no==='painel'?[...areas].reverse().find(q=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h):null;if(ar&&ar.id!==p.area?.id&&p.tipo!=='toque')som.passa();p.area=ar;p.bt=p.no==='dock'?dockEm(p):null}
  if(p.novo&&!era){p.baixo=true;p.solto=false;p.t0=t;p.x0=p.x;p.y0=p.y;p.yl=p.y;p.mov=0;if((p.no==='barra'||p.no==='canto')&&!TV.pego)comeca(p,p.no);if(p.area?.ja){p.area.fn?.(p);p.solto=true}}
  else if(p.novo&&era){if(p.no==='painel'){p.mov=Math.max(p.mov,Math.hypot(p.x-p.x0,p.y-p.y0));if(p.mov>26&&TV.rolaMax>0&&!p.area?.puxa){TV.rola=lim(TV.rola-(p.y-p.yl)*1.25,0,TV.rolaMax);TV.suja=true}p.area?.puxa?.(p.x,p.y);p.yl=p.y}}
  else if(!p.novo&&era){p.baixo=false;if(!TV.pego||TV.pego.p!==p){if(!p.solto&&p.mov<(p.tipo==='mao'?46:22)){if(p.area?.fn&&!p.area.ja){som.clique();vibra(14);const f=p.area.fn;p.area=null;f(p)}else if(p.bt){som.clique();vibra(14);const f=p.bt.fn;p.bt=null;f()}}}}
  if(p.no==='barra'&&!bE)bE='sobre';if(p.bt)dH=p.bt.id;
  // mira da cabeça: parar em cima aperta
  if(p.tipo==='mira'){const id=p.area?.id||p.bt?.id||(p.no==='barra'?'barra':'');if(id!==usaMira.id){usaMira.id=id;usaMira.t=t;usaMira.p=0}else if(id){usaMira.p=(t-usaMira.t)/1400;if(usaMira.p>=1){usaMira.t=t+700;usaMira.p=0;if(TV.pego){TV.pego=null;p.baixo=false;som.solta()}else if(id==='barra'){p.baixo=true;comeca(p,'barra')}else{som.clique();(p.area||p.bt).fn(p)}}}else usaMira.p=0}
  p.cur.visible=!!p.no&&p.tipo!=='toque';if(p.cur.visible){p.cur.position.set(p.lx,p.ly,.05);const s=(p.baixo?.72:1.15)/TV.esc*TV.dist/1.75;p.cur.scale.setScalar(ap(p.cur.scale.x,s,24,dt));p.miolo.material.opacity=p.baixo?.95:.3;p.cur.material.color.set(p.baixo?0xd6ff3f:0xffffff);p.miolo.material.color.copy(p.cur.material.color)}}
 {const p=pon[3];anel.visible=p.on&&usaMira.p>.05;if(anel.visible){anel.position.copy(p.cur.position);anel.geometry.setDrawRange(0,Math.floor(40*lim(usaMira.p,0,1))*6)}}
 if(TV.pego)arrasta(dt);if(TV.pego)bE='pega';desenhaBarra(bE);if(dH!==dHov){dHov=dH;desenhaDock()}desenhaStat();
 if(antes!==pon.map(p=>p.area?.id+(p.baixo?1:0)).join())TV.suja=true;
 const pg=TV.paginas[TV.pag];pg?.passo?.(dt,t);if(TV.avisoT&&t>TV.avisoT){TV.avisoT=0;TV.aviso='';TV.suja=true}
 if(TV.suja&&t-(TV.tD||0)>(TV.jogo?48:28)){TV.tD=t;TV.suja=false;desenhaPag(pg)}
 buraco.visible=!!pg?.furo}
let pgD='';
function desenhaPag(pg){areas=[];TV.rolaMax=0;ui.g.setTransform(1,0,0,1,0,0);if(pg?.fundo)pg.fundo(ui.g);else ui.limpa();pg?.desenha?.(ui.g,ui);if(TV.aviso){const g=ui.g;g.font=fonte(600,30);const w=Math.min(1160,g.measureText(TV.aviso).width+80);rr(g,LG/2-w/2,AL-112,w,68,34,'rgba(8,9,12,.94)','rgba(255,255,255,.28)',2);txt(g,TV.aviso,LG/2,AL-77,30,COR.txt,600,'center',w-50)}P.t.needsUpdate=true;if(pgD!==TV.pag){pgD=TV.pag;desenhaDock()}}
export const redock=()=>desenhaDock();
document.fonts?.load?.('600 30px Outfit').then(()=>{TV.suja=true;desenhaDock();stE=''});desenhaDock();desenhaBarra('x');
