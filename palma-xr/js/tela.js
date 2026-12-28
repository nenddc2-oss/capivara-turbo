/* a tela: fica parada no mundo, tem barra para segurar, botões embaixo e as páginas */
import * as T from 'three';
import{R,cena,cabeca,quadro,lim,mix,ap,volta,cfg,salva,som,vibra,V,PI,TAU,D2R,suave}from'./nucleo.js';
import{M}from'./maos.js';
import{yawDe,pitchDe,K}from'./cabeca.js';
export const LG=1280,AL=800,COR={fundo:'#14161c',cart:'rgba(255,255,255,.07)',cart2:'rgba(255,255,255,.13)',sob:'rgba(255,255,255,.22)',trilho:'rgba(255,255,255,.16)',txt:'#f4f5f7',fraco:'#a3a9b6',des:'#4f86ff',tinta:'#ffffff',per:'#ff5c5c'};
const v3=()=>new T.Vector3();
export const TV={g:new T.Group(),w:1.6,h:1,yaw:0,pitch:-.02,dist:1.75,alvo:{yaw:0,pitch:-.02,dist:1.75,esc:1},esc:1,braco:.58,pag:'inicio',suja:true,paginas:{},pego:null,aviso:'',avisoT:0,jogo:null,visivel:true,rola:0,dados:{}};
cena.add(TV.g);
/* costas da tela, para quem dá a volta por trás dela */
const costas=new T.Mesh(new T.PlaneGeometry(1.6,1),new T.MeshBasicMaterial({color:0x1b1f28,side:T.BackSide,transparent:true,opacity:.82}));costas.visible=false;costas.position.z=-.002;TV.g.add(costas);
/* ---- superfícies ---- */
const P=quadro(LG,AL),Dk=quadro(1120,150),Br=quadro(256,32,false),St=quadro(420,72);
const plano=(q,w,h,z,o)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:q.t,transparent:true,depthWrite:false,toneMapped:false}));m.position.z=z;m.renderOrder=o;TV.g.add(m);return m};
const YB=-TV.h/2;// base da tela
export const painel=plano(P,TV.w,TV.h,0,1);
export const DW=1.44;const dock=plano(Dk,DW,DW*150/1120,.03,3),barra=plano(Br,.5,.0625,.035,3),stat=plano(St,.42,.072,.02,3);
dock.position.y=YB-.135;barra.position.y=YB-.285;stat.position.y=TV.h/2+.062;
/* sombra leve atrás, para a tela se soltar do fundo */
{const s=quadro(256,176);const g=s.g;g.filter='blur(14px)';g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.roundRect(26,24,204,128,16);g.fill();s.t.needsUpdate=true;const m=plano(s,TV.w*1.25,TV.h*1.375,-.02,0);m.position.y=-.03}
/* buraco: deixa ver o vídeo que está atrás do desenho */
export const buraco=new T.Mesh(new T.PlaneGeometry(TV.w,TV.w*9/16),new T.MeshBasicMaterial({color:0,opacity:0,transparent:true,blending:T.NoBlending,depthWrite:true}));buraco.renderOrder=2;buraco.position.set(0,-(TV.h-TV.w*9/16)/2,.004);buraco.visible=false;TV.g.add(buraco);
/* canto para aumentar */
const Ct=quadro(64,64);{const g=Ct.g;g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(8,8,40,0,PI/2);g.stroke();Ct.t.needsUpdate=true}
const canto=plano(Ct,.075,.075,.02,3);canto.position.set(TV.w/2+.012,YB-.012,.02);

/* painéis dos lados: dobram como as abas de um biombo e respondem à mão igual à tela */
export const lados=[];
export function novoLado(id,lado,w,h,m,desenha,passo){const q=quadro(w,h),g=new T.Group(),mesh=plano(q,m,m*h/w,0,1);g.add(mesh);mesh.position.x=lado*m/2;g.position.set(lado*(TV.w/2+.045),0,0);g.rotation.y=-lado*1.5;TV.g.add(g);const L={id,s:lado,q,w,h,m,mh:m*h/w,g,mesh,desenha,passo,areas:[],suja:true,on:false,ab:0,k:'',tD:0};lados.push(L);return L}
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
 sobe(g,u){g.moveTo(-u*.7,u*.35);g.lineTo(0,-u*.4);g.lineTo(u*.7,u*.35)},desce(g,u){g.moveTo(-u*.7,-u*.35);g.lineTo(0,u*.4);g.lineTo(u*.7,-u*.35)},
 alfinete(g,u){g.moveTo(-u*.5,-u*.95);g.lineTo(u*.5,-u*.95);g.moveTo(-u*.3,-u*.9);g.lineTo(-u*.36,-u*.15);g.lineTo(-u*.68,u*.22);g.lineTo(u*.68,u*.22);g.lineTo(u*.36,-u*.15);g.lineTo(u*.3,-u*.9);g.moveTo(0,u*.25);g.lineTo(0,u)},
 mais(g,u){g.moveTo(-u*.7,0);g.lineTo(u*.7,0);g.moveTo(0,-u*.7);g.lineTo(0,u*.7)},menos(g,u){g.moveTo(-u*.7,0);g.lineTo(u*.7,0)},
 busca(g,u){g.arc(-u*.15,-u*.15,u*.55,0,TAU);g.moveTo(u*.27,u*.27);g.lineTo(u*.8,u*.8)},
 alvo(g,u){g.arc(0,0,u*.6,0,TAU);g.moveTo(0,-u);g.lineTo(0,-u*.35);g.moveTo(0,u*.35);g.lineTo(0,u);g.moveTo(-u,0);g.lineTo(-u*.35,0);g.moveTo(u*.35,0);g.lineTo(u,0)},
 som(g,u){g.moveTo(-u*.8,-u*.28);g.lineTo(-u*.45,-u*.28);g.lineTo(0,-u*.7);g.lineTo(0,u*.7);g.lineTo(-u*.45,u*.28);g.lineTo(-u*.8,u*.28);g.closePath()},
 mira(g,u){g.arc(0,0,u*.42,0,TAU);for(let k=0;k<4;k++){const a=k*PI/2+PI/4;g.moveTo(Math.cos(a+.45)*u*.9,Math.sin(a+.45)*u*.9);g.arc(0,0,u*.9,a+.45,a+PI/2-.45)}},
 foto(g,u){g.roundRect(-u*.95,-u*.5,u*1.9,u*1.3,u*.25);g.moveTo(-u*.45,-u*.5);g.lineTo(-u*.25,-u*.8);g.lineTo(u*.25,-u*.8);g.lineTo(u*.45,-u*.5);g.moveTo(u*.36,u*.14);g.arc(0,u*.14,u*.36,0,TAU)},
 luz(g,u){g.moveTo(-u*.55,-u*.95);g.lineTo(u*.55,-u*.95);g.lineTo(u*.55,-u*.55);g.lineTo(u*.28,-u*.12);g.lineTo(u*.28,u*.95);g.lineTo(-u*.28,u*.95);g.lineTo(-u*.28,-u*.12);g.lineTo(-u*.55,-u*.55);g.closePath();g.moveTo(-u*.55,-u*.55);g.lineTo(u*.55,-u*.55);g.moveTo(0,u*.1);g.lineTo(0,u*.36)},
 grava(g,u){g.arc(0,0,u*.85,0,TAU);g.moveTo(u*.36,0);g.arc(0,0,u*.36,0,TAU);g.moveTo(u*.18,0);g.arc(0,0,u*.18,0,TAU)},
 olho(g,u){g.moveTo(-u,0);g.quadraticCurveTo(0,-u*1.05,u,0);g.quadraticCurveTo(0,u*1.05,-u,0);g.moveTo(u*.32,0);g.arc(0,0,u*.32,0,TAU)},
 sol(g,u){g.arc(0,0,u*.4,0,TAU);for(let k=0;k<8;k++){const a=k*TAU/8;g.moveTo(Math.cos(a)*u*.68,Math.sin(a)*u*.68);g.lineTo(Math.cos(a)*u*.95,Math.sin(a)*u*.95)}},
 bloco(g,u){g.moveTo(0,-u*.9);g.lineTo(u*.82,-u*.45);g.lineTo(u*.82,u*.45);g.lineTo(0,u*.9);g.lineTo(-u*.82,u*.45);g.lineTo(-u*.82,-u*.45);g.closePath();g.moveTo(-u*.82,-u*.45);g.lineTo(0,0);g.lineTo(u*.82,-u*.45);g.moveTo(0,0);g.lineTo(0,u*.9)},
 mic(g,u){g.roundRect(-u*.3,-u*.95,u*.6,u*1.15,u*.3);g.moveTo(-u*.62,-u*.1);g.quadraticCurveTo(-u*.6,u*.55,0,u*.55);g.quadraticCurveTo(u*.6,u*.55,u*.62,-u*.1);g.moveTo(0,u*.55);g.lineTo(0,u*.95)},
};
export function icone(g,n,x,y,u,c=COR.txt,lw=0){g.save();g.translate(x,y);g.strokeStyle=c;g.lineWidth=lw||u*.19;g.lineCap=g.lineJoin='round';g.beginPath();IC[n]?.(g,u);g.stroke();g.restore()}

/* ---- botões: cada página registra as áreas que respondem ---- */
let areas=[],cobre=null;
export const ui={g:P.g,hov:()=>pon.map(p=>p.area?.id),
 area(id,x,y,w,h,fn,o={}){const a={id,x,y,w,h,fn,...o};areas.push(a);const p=pon.find(p=>p.area?.id===id);return{sobre:!!p,aperta:!!(p&&p.baixo)}},
 bot(id,s,x,y,w,h,fn,{ic='',ativo=false,t=28,cor='',tc='',r=0,al='center'}={}){const e=this.area(id,x,y,w,h,fn),g=this.g;const k=e.aperta?.97:1;g.save();g.translate(x+w/2,y+h/2);g.scale(k,k);rr(g,-w/2,-h/2,w,h,r||h/2,cor||(ativo?COR.des:e.sobre?COR.sob:COR.cart2),e.sobre?'#ffffff':'',4);const c=tc||(ativo||cor===COR.des?COR.tinta:COR.txt);
  if(ic&&s){g.font=fonte(600,t);const tw=Math.min(g.measureText(s).width,w-h);icone(g,ic,-tw/2-t*.35,0,t*.42,c);txt(g,s,-tw/2+t*.35,1,t,c,600,'left',w-h)}else if(ic)icone(g,ic,0,0,Math.min(w,h)*.24,c);else txt(g,s,al==='left'?-w/2+26:0,1,t,c,600,al,w-30);g.restore();return e},
 titulo(s,sub){this.bot('volta_','',52,34,80,80,()=>vai(TV.paginas[TV.pag]?.pai||'inicio'),{ic:'volta'});txt(this.g,s,156,sub?62:74,46,COR.txt,700);if(sub)txt(this.g,sub,156,106,25,COR.fraco,400,'left',900)},
 limpa(){const g=this.g;g.clearRect(0,0,LG,AL);const q=g.createLinearGradient(0,0,0,AL);q.addColorStop(0,'rgba(38,38,54,.78)');q.addColorStop(1,'rgba(16,16,28,.84)');rr(g,2,2,LG-4,AL-4,44,q,'rgba(255,255,255,.16)',3)}};
export const sujo=()=>{TV.suja=true;for(const l of lados)l.suja=true};
export function avisa(s,ms=2600){TV.aviso=s;TV.avisoT=performance.now()+ms;TV.suja=true}
export function vai(p,d={}){const a=TV.paginas[TV.pag];a?.sai?.(p);TV.pag=p;TV.dados=d;TV.rola=0;TV.suja=true;for(const x of pon){x.area=null;x.bt=null;x.solto=true;x.pt=-.7;x.pk='';x.hist.length=0}TV.paginas[p]?.abre?.(d)}

/* ---- ponteiros: mãos, toque na tela do celular e mira da cabeça ---- */
const ray=new T.Raycaster(),lc=v3(),ld=v3(),inv=new T.Matrix4();
class Pon{constructor(tipo,m){this.tipo=tipo;this.m=m;this.on=false;this.baixo=false;this.dir=v3();this.x=0;this.y=0;this.no='';this.area=null;this.solto=false;this.cap=null;this.hist=[];
  this.cur=new T.Mesh(new T.RingGeometry(.0085,.0125,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false,depthWrite:false}));this.cur.renderOrder=50;this.miolo=new T.Mesh(new T.CircleGeometry(.0085,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthTest:false,depthWrite:false}));this.miolo.renderOrder=50;this.cur.add(this.miolo);this.cur.visible=false;TV.g.add(this.cur)}}
export const pon=[new Pon('mao',M[0]),new Pon('mao',M[1]),new Pon('toque'),new Pon('mira')];
export const toque=pon[2];
/* devolve o ponto da tela para onde a direção aponta, em metros da própria tela */
export function naTela(dir,z=0,o=v3(),org=cabeca.position,mat=TV.g.matrixWorld){inv.copy(mat).invert();lc.copy(org).applyMatrix4(inv);ld.copy(dir).transformDirection(inv);if(Math.abs(ld.z)<1e-4)return null;const t=(z-lc.z)/ld.z;if(t<0)return null;return o.copy(lc).addScaledVector(ld,t)}
const hit=v3();
function onde(p){for(const L of lados){if(!L.on||L.ab<.6)continue;const h=naTela(p.dir,0,hit,cabeca.position,L.mesh.matrixWorld);if(!h)continue;const seg=p.baixo&&p.no==='lado'&&p.lado===L&&p.area?.puxa;if(seg||Math.abs(h.x)<L.m/2+.015&&Math.abs(h.y)<L.mh/2+.02){p.lado=L;p.lx=h.x;p.ly=h.y;p.x=lim((h.x/L.m+.5)*L.w,0,L.w);p.y=lim((.5-h.y/L.mh)*L.h,0,L.h);return'lado'}}
 const h=naTela(p.dir,0,hit);if(!h)return'';p.lx=h.x;p.ly=h.y;const f=p.tipo==='toque'?1.25:1;
 if(h.y<barra.position.y+.05&&h.y>barra.position.y-.085*f&&Math.abs(h.x)<.36)return'barra';
 if(h.y<=dock.position.y+.13&&h.y>dock.position.y-.1&&Math.abs(h.x)<DW/2+.08)return'dock';
 if(Math.hypot(h.x-canto.position.x,h.y-canto.position.y)<.06*f)return'canto';
 const g=p.tipo==='mao'?.09:0;if(Math.abs(h.x)<TV.w/2+g&&h.y<TV.h/2+g&&h.y>-TV.h/2-.005){p.x=lim((h.x/TV.w+.5)*LG,0,LG);p.y=lim((.5-h.y/TV.h)*AL,0,AL);return'painel'}return''}
const dockB=[['inicio','casa','Início'],['youtube','video','YouTube'],['jogos','jogo','Jogos'],['maos','mao','Mãos'],['cenarios','monte','Cenário'],['ajustes','ajuste','Ajustes']];
let extra=null;/* botões do que está aberto (vídeo ou jogo) */
export const botoes=l=>{extra=l;desenhaDock()};
const lista=()=>extra||dockB.map(([p,ic,s])=>({id:p,ic,s,at:TV.pag===p||TV.paginas[TV.pag]?.pai===p,fn:()=>vai(p)}));
let dHov='';
let LD=[];/* os botões que estão desenhados agora, com o lugar de cada um */
function desenhaDock(){const g=Dk.g,L=LD=lista(),n=L.length,w=Math.min(1120,n*142+44),x0=(1120-w)/2;g.clearRect(0,0,1120,150);rr(g,x0+3,14,w-6,122,61,'rgba(30,31,44,.74)','rgba(255,255,255,.16)',3);const pas=(w-44)/n;L.forEach((b,i)=>{b._x=x0+22+pas*(i+.5);b._r=pas/2;const s=dHov===b.id;if(b.at||s){g.beginPath();g.arc(b._x,75,49,0,TAU);g.fillStyle=b.at?COR.des:'rgba(255,255,255,.22)';g.fill()}icone(g,b.ic,b._x,s?66:75,s?23:27,b.at?COR.tinta:b.cor||COR.txt,5.5);if(s)txt(g,b.s,b._x,105,19,b.at?COR.tinta:COR.txt,600,'center',96)});Dk.t.needsUpdate=true}
const dockEm=p=>{const x=(p.lx/DW+.5)*1120;let m=null,d=1e9;for(const b of LD){const k=Math.abs(b._x-x)-(p.bt?.id===b.id?14:0);if(k<d){d=k;m=b}}return d<(m?._r||0)+46?m:null};
let brE='';
function desenhaBarra(e){if(e===brE)return;brE=e;const g=Br.g;g.clearRect(0,0,256,32);const w=e==='pega'?190:e==='sobre'?210:170,h=e==='pega'?12:e==='sobre'?13:9;rr(g,128-w/2,16-h/2,w,h,h/2,e==='pega'?COR.des:e==='sobre'?'#ffffff':'rgba(255,255,255,.82)');Br.t.needsUpdate=true}
let stE='';
export const info={bat:null,fonte:''};navigator.getBattery?.().then(b=>{const f=()=>{info.bat=Math.round(b.level*100)};f();b.addEventListener('levelchange',f)}).catch(()=>{});
/* letra pequena em cima da tela: qual jeito de prender está ligado */
const Se=quadro(640,48),seM=plano(Se,.84,.063,.02,3);seM.position.y=stat.position.y+.072;seM.visible=false;let seE='';
function desenhaSelo(){const s=TV.selo||'';seM.visible=!!s;if(s===seE)return;seE=s;const g=Se.g;g.clearRect(0,0,640,48);if(s){g.font=fonte(500,24);const w=Math.min(636,g.measureText(s).width+44);rr(g,320-w/2,4,w,40,20,'rgba(20,22,28,.72)');txt(g,s,320,25,24,'#d5dae4',500,'center',600)}Se.t.needsUpdate=true}
function desenhaStat(){desenhaSelo();const n=new Date(),h=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),k=h+info.bat+(M[0].vis+M[1].vis);if(k===stE)return;stE=k;const g=St.g;g.clearRect(0,0,420,72);rr(g,30,8,360,56,28,'rgba(38,41,51,.88)','rgba(255,255,255,.18)',2);txt(g,h,60,37,29,COR.txt,700);const m=M[0].vis+M[1].vis;icone(g,'mao',198,37,14,m?COR.des:'#7a808d',3.4);txt(g,m||'0',222,38,24,m?COR.des:'#9aa0ad',600);if(info.bat!=null){rr(g,282,25,40,23,6,'','#cfd3db',2.5);rr(g,286,29,32*info.bat/100,15,3,info.bat<20?COR.per:'#cfd3db');txt(g,info.bat,334,38,23,COR.txt,600)}St.t.needsUpdate=true}

/* ---- segurar e mover ---- */
const angD=d=>[Math.atan2(-d.x,-d.z),Math.asin(lim(d.y,-1,1))];
function comeca(p,no){if(TV.presa)reancora();TV.mexeu=true;som.pega();vibra(18);const[a,b]=angD(p.dir);TV.pego={p,no,a:volta(TV.alvo.yaw-a),b:TV.alvo.pitch-b,z:p.m?.z||1,zl:p.m?.z||1,d:TV.alvo.dist,e:TV.alvo.esc,x0:Math.max(.05,Math.hypot(p.lx,p.ly)*TV.esc)}}
function arrasta(dt){const k=TV.pego,p=k.p;if(!p.on||!p.baixo){if(!p.on&&performance.now()-(p.sumiu||0)<350)return;TV.pego=null;som.solta();vibra(10);guardaTela();return}
 if(k.no==='barra'){const[a,b]=angD(p.dir);TV.alvo.yaw=volta(a+k.a);TV.alvo.pitch=lim(b+k.b,-1,1.1);if(p.m){k.zl=ap(k.zl,p.m.z,6,dt);const r=k.zl/k.z,f=r>1.14?r-.14:r<.88?r+.12:1;TV.alvo.dist=lim(k.d*f*f,.9,4.5)}}
 else{const h=naTela(p.dir,0,hit);if(h)TV.alvo.esc=lim(k.e*Math.hypot(h.x,h.y)*TV.esc/k.x0,.5,2.2)}}
export const guardaTela=()=>{};
/* distância em que a tela e os botões cabem na vista */
export function encaixa(fov,asp){if(TV.mexeu||TV.presa&&performance.now()-TV.tPresa>500)return;const y=Math.tan(fov*D2R/2);TV.alvo.dist=lim(Math.max(.72/(y*.92),.84/(y*asp*.95)),1.1,3.8);TV.alvo.pitch=.05}
/* a tela presa passa a ser medida do lugar onde a pessoa está agora, sem sair de onde ficou */
const ra_=v3();export function reancora(){const d=ra_.copy(TV.g.position).sub(cabeca.position),l=Math.max(.3,d.length());TV.vira??=TV.yaw;TV.yaw=TV.alvo.yaw=Math.atan2(-d.x,-d.z);TV.pitch=TV.alvo.pitch=Math.asin(lim(d.y/l,-1,1));TV.dist=TV.alvo.dist=l;TV.ancora=cabeca.position.clone();TV.ajuste?.set(0,0,0)}
export function trazTela(){if(TV.presa){reancora();TV.alvo.dist=lim(TV.alvo.dist,1.1,1.9);TV.aoTrazer?.()}const y=yawDe(cabeca.quaternion),p=lim(pitchDe(cabeca.quaternion),-.5,.5);TV.alvo.yaw=y;TV.alvo.pitch=p-.03;avisaPos()}
const avisaPos=()=>{som.pega();vibra(12)};
const parado={p:0,de:null};
/* o alvo puxa a mira: vale o botão embaixo dela ou o mais perto */
function acha(p){const AR=p.no==='lado'?p.lado.areas:areas;let m=null,d=62;for(let i=AR.length-1;i>=0;i--){const q=AR[i],dx=Math.max(q.x-p.x,0,p.x-q.x-q.w),dy=Math.max(q.y-p.y,0,p.y-q.y-q.h),k=Math.hypot(dx,dy);if(k===0)return q;const w=k-(q.id===p.area?.id?26:0);if(w<d&&p.tipo!=='toque'||k<18&&k<d){d=w;m=q}}return m}
function aperta(p){const f=p.area?.fn||p.bt?.fn;if(!f)return;som.clique();vibra(18);const a=p.area,b=p.bt;p.area=null;p.bt=null;p.ult=a?.id||b?.id;f(p)}
export const usaMira={on:false,t:0,id:'',p:0};
const anel=new T.Mesh(new T.RingGeometry(.018,.024,40,1,PI/2,TAU),new T.MeshBasicMaterial({color:0x7fb0ff,transparent:true,depthTest:false,side:T.DoubleSide}));anel.renderOrder=51;anel.visible=false;TV.g.add(anel);

export function passo(t,dt){const a=TV.alvo;const v=TV.pego?22:14;TV.yaw+=volta(a.yaw-TV.yaw)*(1-Math.exp(-v*dt));TV.pitch=ap(TV.pitch,a.pitch,v,dt);TV.dist=ap(TV.dist,a.dist,v*.7,dt);TV.esc=ap(TV.esc,a.esc,v,dt);
 const c=Math.cos(TV.pitch);/* o painel mora ao alcance do braço: mesma imagem na vista, só que perto, logo atrás da ponta do dedo */{let z=0;for(const m of M)if(m.vis&&!m.toca.on&&m.toca.ap>.9)z=Math.max(z,m.p[8].distanceTo(cabeca.position));if(z)TV.braco=ap(TV.braco,lim(z*1.09,.46,.74),.7,dt)}/* presa no quarto, ela fica na distância de verdade, para a pessoa poder andar em volta */const D_=TV.presa?TV.dist:TV.braco,F_=TV.perto=D_/TV.dist;TV.vira=TV.presa?volta((TV.vira??TV.yaw)+volta(TV.yaw-(TV.vira??TV.yaw))*(1-Math.exp(-9*dt))):TV.yaw;TV.g.position.set(-Math.sin(TV.yaw)*c,Math.sin(TV.pitch),-Math.cos(TV.yaw)*c).multiplyScalar(D_).add(TV.ancora||cabeca.position);if(TV.presa&&TV.ajuste)TV.g.position.add(TV.ajuste);costas.visible=!!TV.presa;TV.g.rotation.set(TV.pitch,TV.vira,0,'YXZ');TV.g.scale.setScalar(TV.esc*F_);TV.g.visible=TV.visivel&&!TV.espera;TV.g.updateMatrixWorld(true);
 let bE='',dH='';const antes=pon.map(p=>p.area?.id+(p.baixo?1:0)).join();
 // mãos
 for(const p of pon){if(p.tipo!=='mao')continue;const m=p.m,on=m.vis&&!m.oculta&&!m.ocupada&&TV.visivel&&!TV.surda;if(p.on&&!on)p.sumiu=performance.now();p.on=on;if(!on){if(!TV.pego||TV.pego.p!==p)p.baixo=false;p.pt=0;continue}
  // quando os dedos começam a fechar, a mira segura no lugar
  const tc=m.toca,cai=(p.pv0??m.pincaV)-m.pincaV;p.pv0=ap(p.pv0??m.pincaV,m.pincaV,9,dt);if(!p.d0)p.d0=m.dirP.clone();const v=m.pinca?26:tc.on?14:tc.f>.12?3:m.pincaV<.45?5:m.pincaV<.62||cai>.1&&m.pincaV<.95?9:40;p.d0.lerp(m.dirP,1-Math.exp(-v*dt)).normalize();p.dir.copy(p.d0);p.novo=m.pinca||tc.on;p.dedo=tc.on&&!m.pinca;tc.segura=tc.on&&p.baixo&&!!(p.area?.puxa||TV.pego||!p.solto)}
 {const p=pon[3],y=usaMira.on&&!pon[0].on&&!pon[1].on&&TV.visivel;p.on=y;if(y){p.dir.set(0,0,-1).applyQuaternion(cabeca.quaternion);p.novo=false}else usaMira.p=0}
 parado.p=0;const rolaT=TV.rolaMax>0;for(const L of lados)L.k2='';
 for(const p of pon){if(!p.on){p.area=null;p.no='';p.cur.visible=false;continue}
  const mao=p.tipo==='mao',tq=p.tipo==='toque';if(tq){p.novo=p.ap||p.fila;p.fila=false}const era=p.baixo;p.no=onde(p);const nl=p.no==='lado',rola=rolaT&&!nl;
  if(!p.baixo||p.tipo==='mira'){const ar=p.no==='painel'||nl?acha(p):null;if(ar&&ar.id!==p.area?.id&&!tq)som.passa();p.area=ar;p.bt=p.no==='dock'?dockEm(p):null}
  if(mao&&!p.baixo){p.hist.push({t,no:p.no,id:p.area?.id,bt:p.bt?.id});while(p.hist.length&&t-p.hist[0].t>620)p.hist.shift()}
  if(p.novo&&!era){p.baixo=true;p.solto=false;p.t0=t;p.pt=0;
   // vale o botão que estava na mira um instante antes: fechar os dedos sempre mexe a mão
   /* no toque, vale o que estava debaixo do dedo antes de ele começar a empurrar */const tb=p.dedo?p.m.toca.b?.t:0;if(tb){const h=p.hist.find(h=>h.t>=tb-20);if(h&&(h.id!==p.area?.id||h.bt!==p.bt?.id)){p.area=null;p.bt=null;p.hist=[h]}}
   if(mao&&!p.area&&!p.bt&&p.no!=='barra'){const h=[...p.hist].reverse().find(h=>(tb||t-h.t<260)&&(h.id||h.bt||h.no==='barra'));if(h){if(h.id){p.area=areas.find(a=>a.id===h.id)||null;p.no='painel';if(!p.area)for(const L of lados){const a=L.on&&L.areas.find(a=>a.id===h.id);if(a){p.area=a;p.no='lado';p.lado=L}}}else if(h.bt){p.bt=LD.find(b=>b.id===h.bt);p.no='dock'}else p.no='barra'}}
   p.x0=p.x;p.y0=p.y;p.yl=p.y;p.mov=0;if((p.no==='barra'||p.no==='canto')&&!TV.pego)comeca(p,p.no);else if(p.area?.ja){p.area.fn?.(p);p.solto=true}else if(p.area?.puxa){}else if((p.area||p.bt)&&!(rola&&p.area)){p.solto=true;aperta(p)}}
  else if(p.novo&&era){if(p.no==='painel'||p.no==='lado'){p.mov=Math.max(p.mov,Math.hypot(p.x-p.x0,p.y-p.y0));if(p.mov>(mao?80:34)&&rola&&!p.area?.puxa){TV.rola=lim(TV.rola-(p.y-p.yl)*1.3,0,TV.rolaMax);TV.suja=true}p.area?.puxa?.(p.x,p.y);p.yl=p.y}}
  else if(!p.novo&&era){p.baixo=false;if((!TV.pego||TV.pego.p!==p)&&!p.solto&&p.mov<(mao?120:50))aperta(p)}
  if(p.no==='barra'&&!bE)bE='sobre';if(p.bt)dH=p.bt.id;
  // mão parada em cima do botão também aperta
  if(mao&&!p.baixo&&p.m.toca.f>.2&&(p.area||p.bt)){parado.p=p.m.toca.f;parado.de=p}else if(mao&&!p.baixo&&cfg.parar!==false){const k=p.area?.id||(p.bt?'d:'+p.bt.id:'');if(k!==p.pk){if(k||t-(p.pv||0)>220){p.pk=k;p.pt=Math.min(0,p.pt);p.gasto=0}}else{p.pv=t;if(k&&!p.gasto){p.pt+=dt;const T_=rola&&p.area?1.7:1.1;if(p.pt>.2){parado.p=Math.min(1,(p.pt-.2)/(T_-.2));parado.de=p}if(p.pt>=T_){const rep=/[+-]$/.test(k);p.pt=rep?.35:0;p.gasto=rep?0:1;aperta(p)}}}}
  // mira da cabeça: parar em cima aperta
  if(p.tipo==='mira'){const id=p.area?.id||p.bt?.id||(p.no==='barra'?'barra':'');if(id!==usaMira.id){usaMira.id=id;usaMira.t=t;usaMira.p=0}else if(id){usaMira.p=(t-usaMira.t)/1400;if(usaMira.p>=1){usaMira.t=t+700;usaMira.p=0;if(TV.pego){TV.pego=null;p.baixo=false;som.solta()}else if(id==='barra'){p.baixo=true;comeca(p,'barra')}else aperta(p)}}else usaMira.p=0;parado.p=usaMira.p;parado.de=p}
  if(p.no==='lado'&&p.lado)p.lado.k2+=p.area?.id+(p.baixo?1:0)+',';
  p.cur.visible=!!p.no&&!tq;if(p.cur.visible){p.cur.position.set(p.lx,p.ly,.05);if(p.no==='lado'){p.cur.position.applyMatrix4(p.lado.mesh.matrix).applyMatrix4(p.lado.g.matrix);p.cur.quaternion.copy(p.lado.g.quaternion)}else p.cur.quaternion.identity();const s=(p.baixo?.9:1.5-.5*(mao?p.m.toca.f:0))/TV.esc*TV.dist/1.75;p.cur.scale.setScalar(ap(p.cur.scale.x,s,24,dt));p.miolo.material.opacity=p.baixo?.95:.35;p.cur.material.color.set(p.baixo||p.area||p.bt?0x8fbaff:0xffffff);p.miolo.material.color.copy(p.cur.material.color)}}
 {const p=parado.de;anel.visible=!!p?.on&&parado.p>.03;if(anel.visible){anel.position.copy(p.cur.position);anel.quaternion.copy(p.cur.quaternion);anel.scale.setScalar(p.cur.scale.x*1.15);anel.geometry.setDrawRange(0,Math.floor(40*lim(parado.p,0,1))*6)}}
 if(TV.pego)arrasta(dt);if(TV.pego)bE='pega';desenhaBarra(bE);if(dH!==dHov){dHov=dH;desenhaDock()}desenhaStat();
 if(antes!==pon.map(p=>p.area?.id+(p.baixo?1:0)).join())TV.suja=true;
 const pg=TV.paginas[TV.pag];pg?.passo?.(dt,t);if(TV.avisoT&&t>TV.avisoT){TV.avisoT=0;TV.aviso='';TV.suja=true}
 if(TV.suja&&t-(TV.tD||0)>(TV.jogo?48:28)){TV.tD=t;TV.suja=false;desenhaPag(pg)}
 passaLados(t,dt,pg);buraco.visible=!!pg?.furo}
function passaLados(t,dt,pg){const on=TV.visivel&&!TV.jogo&&!pg?.furo&&cfg.lados!==false;for(const L of lados){L.on=on;L.ab=ap(L.ab,on?1:0,on?5:12,dt);L.g.visible=L.ab>.04;if(!L.g.visible)continue;L.g.rotation.y=-L.s*mix(1.62,.66,suave(0,1,L.ab));L.passo?.(dt,t,L);if(L.k2!==L.k){L.k=L.k2;L.suja=true}if(L.suja&&t-L.tD>45){L.tD=t;L.suja=false;const a0=areas,g0=ui.g;areas=[];ui.g=L.q.g;ui.g.setTransform(1,0,0,1,0,0);ui.g.clearRect(0,0,L.w,L.h);const q=ui.g.createLinearGradient(0,0,0,L.h);q.addColorStop(0,'rgba(38,38,54,.78)');q.addColorStop(1,'rgba(16,16,28,.84)');rr(ui.g,2,2,L.w-4,L.h-4,40,q,'rgba(255,255,255,.16)',3);L.desenha(ui.g,L);L.areas=areas;areas=a0;ui.g=g0;L.q.t.needsUpdate=true}}}
let pgD='';
function desenhaPag(pg){areas=[];TV.rolaMax=0;ui.g.setTransform(1,0,0,1,0,0);if(pg?.fundo)pg.fundo(ui.g);else ui.limpa();pg?.desenha?.(ui.g,ui);if(TV.aviso){const g=ui.g;g.font=fonte(600,30);const w=Math.min(1160,g.measureText(TV.aviso).width+80);rr(g,LG/2-w/2,AL-112,w,68,34,'rgba(8,9,12,.94)','rgba(255,255,255,.28)',2);txt(g,TV.aviso,LG/2,AL-77,30,COR.txt,600,'center',w-50)}P.t.needsUpdate=true;if(pgD!==TV.pag){pgD=TV.pag;desenhaDock()}}
export const redock=()=>desenhaDock();
document.fonts?.load?.('600 30px Outfit').then(()=>{TV.suja=true;desenhaDock();stE=''});desenhaDock();desenhaBarra('x');
