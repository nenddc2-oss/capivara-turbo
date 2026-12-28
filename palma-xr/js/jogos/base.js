/* o que todo jogo usa: abrir, pausar, sair, placar na tela, faíscas, letras no ar e o gatilho do polegar */
import * as T from 'three';
import{R,V,palco,cabeca,lim,mix,PI,TAU,rnd,som,vibra,guarda,quadro,volta}from'../nucleo.js';
import{TV,vai,botoes,rr,txt,par,icone,COR,LG,AL,sujo,encaixa,trazTela}from'../tela.js';
import{M,sim}from'../maos.js';
import*as Ce from'../cenarios.js';import*as Cam from'../camera.js';import{cena,cfg}from'../nucleo.js';
import{centra,K}from'../cabeca.js';
import{retratos}from'../pele.js';
import{ganchos}from'../principal.js';
export{T,V,M,sim,cabeca,lim,mix,PI,TAU,rnd,som,vibra,guarda,quadro,volta,TV,rr,txt,par,icone,COR,LG,AL,sujo,R};
export const CH=Ce.CH,v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const $=i=>document.getElementById(i);
export const J={on:null,est:'',g:null,t:0,hud:[],msg:'',msgT:0,rec:null,res:null,lento:1,foto:{},carrega:0};
/* no menu e na pausa a tela aparece na frente de tudo */
export const porCima=v=>{TV.semSeta=!v&&!!J.on;TV.g.traverse(o=>{if(!o.isMesh||!o.material)return;o.userData.ro??=o.renderOrder;o.userData.dt??=o.material.depthTest;o.renderOrder=o.userData.ro+(v?70:0);o.material.depthTest=v?false:o.userData.dt})};
const ORI=v3();let velho=null;
export async function abre(d){if(J.on)sai(true);J.on=d;J.est='abre';J.t=0;J.hud=[];J.res=null;J.modo=null;J.lento=1;J.rec=guarda.le('rec-'+d.id,{});
 velho={...TV.alvo,mexeu:TV.mexeu};TV.mexeu=true;TV.jogo=d;V.chama=pausa;V.fov=d.fov||0;
 const g=J.g=new T.Group();palco.add(g);if(!d.passa){Ce.esconde(true);if(d.luz)Ce.ilumina(...d.luz)}
 vai('jogo');dock();try{if(!history.state?.jogo)history.pushState({jogo:1},'')}catch{}
 try{await d.monta?.(g);if(J.on!==d)return;const L=d.passos||[];const F=retratos(L.map((p,i)=>({id:i,...p.mao})),190);J.foto=F}catch(e){console.error(e);J.erro=String(e);if(J.on===d){J.est='erro';sujo()}return}
 J.est='menu';porCima(true);sujo();$('sair')?.classList.add('on')}
const dock=()=>botoes([{id:'sj',ic:'sair',s:'Sair',cor:'#ff8f8f',fn:()=>sai()},...(J.est==='pausa'?[{id:'cj',ic:'toca',s:'Continuar',fn:volta_}]:[]),{id:'rj',ic:'volta',s:'Início',fn:()=>{para();J.est='menu';dock();sujo()}}]);
export function comeca(modo){porCima(false);J.modo=modo;J.t=0;J.res=null;J.hud=[];J.lento=1;J.est='joga';/* a frente do jogo é para onde a pessoa olha agora; o mundo do jogo nunca gira */centra(0);cabeca.quaternion.setFromAxisAngle(v3(0,1,0),0);const y=0;const p={yaw:0,pitch:0,dist:1.6,esc:1,...(typeof J.on.tv==='function'?J.on.tv(modo):J.on.tv||{pitch:.5,dist:3})};Object.assign(TV.alvo,{yaw:volta(y+p.yaw),pitch:p.pitch,dist:p.dist,esc:p.esc||1});TV.ancora=ORI;TV.surda=!p.toca;J.toca=!!p.toca;TV.ver=p.some?false:true;TV.visivel=TV.ver;som.bom();J.on.comeca?.(modo);dock();sujo()}
function para(){porCima(true);J.on?.para?.();TV.surda=false;TV.visivel=true;TV.ancora=null;Object.assign(TV.alvo,{dist:velho.dist,esc:1});trazTela();J.lento=1}
export function pausa(){if(J.est!=='joga')return;J.est='pausa';porCima(true);TV.surda=false;TV.visivel=true;TV.ancora=cabeca.position.clone();J.tvJ={...TV.alvo};Object.assign(TV.alvo,{dist:velho.dist,esc:1});trazTela();dock();sujo()}
function volta_(){if(J.est!=='pausa')return;J.est='joga';porCima(false);Object.assign(TV.alvo,J.tvJ);TV.ancora=ORI;TV.surda=!J.toca;TV.visivel=TV.ver;dock();sujo()}
/* fim da partida: guarda o recorde e mostra o resultado */
export function fim(pontos,linhas=[],{titulo='Fim de jogo',unidade='pontos',menor=false}={}){if(J.est!=='joga')return;const k=J.modo||'x',a=J.rec[k],novo=a==null||(menor?pontos<a:pontos>a);if(novo&&pontos>0){J.rec[k]=pontos;guarda.poe('rec-'+J.on.id,J.rec)}J.res={pontos,linhas,titulo,unidade,novo:novo&&pontos>0,rec:J.rec[k]??pontos};para();J.est='fim';novo&&pontos>0?som.bom():som.nota(330,{d:.4,f2:260,t:'triangle'});dock();sujo()}
export function sai(q){const d=J.on;if(!d)return;const era=J.est;J.on=null;J.est='';try{d.para?.();d.fecha?.()}catch(e){console.error(e)}
 J.g?.traverse(o=>{if(o.geometry&&!o.geometry.userData.fica)o.geometry.dispose();const m=o.material;for(const x of Array.isArray(m)?m:m?[m]:[])if(!x.userData.fica&&x!==MPx){x.map?.dispose?.();x.dispose()}});J.g?.removeFromParent();J.g=null;for(const f of FX)f.limpa();
 R.shadowMap.enabled=false;cabeca.position.set(0,0,0);porCima(false);TV.semSeta=false;V.fov=0;V.chama=null;TV.jogo=null;TV.surda=false;TV.visivel=true;TV.ancora=null;sim.jogo=null;sim.agarra=false;if(velho)Object.assign(TV.alvo,velho),TV.mexeu=velho.mexeu;trazTela();Ce.esconde(false);botoes(null);$('sair')?.classList.remove('on');if(!q){vai('jogos');if(era!=='voltou')try{if(history.state?.jogo)history.back()}catch{}}}
let MPx=null;import('../pecas.js').then(m=>MPx=m.MP);
addEventListener('popstate',()=>{if(J.on){J.est='voltou';sai()}});
$('sair')?.addEventListener('click',()=>{if(J.est==='joga')pausa();else sai()});
export const recado=(s,ms=2200)=>{J.msg=s;J.msgT=performance.now()+ms;sujo()};

/* ---- a tela durante o jogo ---- */
TV.paginas.jogo={pai:'jogos',desenha(g,ui){const d=J.on;if(!d)return;
 if(J.est==='abre'){txt(g,d.nome,LG/2,340,72,COR.txt,800,'center');txt(g,'Montando o jogo…',LG/2,430,32,COR.fraco,500,'center');return}
 if(J.est==='erro'){txt(g,'O jogo não abriu',LG/2,320,52,COR.txt,700,'center');txt(g,'A internet pode ter falhado. Tente de novo.',LG/2,390,30,COR.fraco,500,'center');ui.bot('dn','Tentar de novo',LG/2-190,460,380,84,()=>{const x=d;sai(true);abre(x)},{cor:COR.des,t:32});return}
 if(J.est==='menu'){txt(g,d.nome,60,80,60,COR.txt,800);txt(g,d.sub,60,136,27,COR.fraco,400,'left',1140);const L=d.passos,w=(1160-(L.length-1)*18)/L.length;L.forEach((p,i)=>{const x=60+i*(w+18),y=178;rr(g,x,y,w,340,28,COR.cart);const F=J.foto[i];if(F)g.drawImage(F,x+w/2-110,y+8,220,220);par(g,p.txt,x+w/2,y+248,w-36,25,COR.txt,500,1.25,'center',3)});
  const Q=d.modos||[{id:'x',nome:'Jogar'}],bw=(1160-(Q.length-1)*18)/Q.length;Q.forEach((m,i)=>{const x=60+i*(bw+18);const e=ui.area('md'+m.id,x,548,bw,176,()=>comeca(m.id));rr(g,x,548,bw,176,30,e.sobre?'#fff':i?COR.cart2:COR.des);const c=e.sobre||!i?COR.tinta:COR.txt;txt(g,m.nome,x+bw/2,604,38,c,700,'center',bw-30);const r=J.rec[m.id];txt(g,m.sub||'',x+bw/2,650,23,c,500,'center',bw-36);if(r!=null)txt(g,'recorde '+fmt(r),x+bw/2,692,21,c,600,'center',bw-30)});return}
 if(J.est==='pausa'){txt(g,'Pausa',LG/2,270,72,COR.txt,800,'center');ui.bot('ct','Continuar',LG/2-420,380,400,104,volta_,{cor:COR.des,t:36});ui.bot('sr','Sair do jogo',LG/2+20,380,400,104,()=>sai(),{t:36});txt(g,'Palma virada para você e pinça: pausa de novo',LG/2,580,27,COR.fraco,400,'center');return}
 if(J.est==='fim'){const r=J.res;txt(g,r.titulo,LG/2,110,54,COR.txt,800,'center');txt(g,fmt(r.pontos),LG/2,250,150,COR.des,800,'center');txt(g,r.novo?'Novo recorde!':`${r.unidade}   recorde ${fmt(r.rec)}`,LG/2,356,34,r.novo?COR.des:COR.fraco,600,'center');r.linhas.forEach((l,i)=>txt(g,l,LG/2,420+i*42,29,COR.txt,500,'center'));ui.bot('dn','Jogar de novo',LG/2-420,620,400,100,()=>comeca(J.modo),{cor:COR.des,t:34});ui.bot('in','Início',LG/2+20,620,190,100,()=>{J.est='menu';sujo()},{t:32});ui.bot('sr','Sair',LG/2+230,620,190,100,()=>sai(),{t:32});return}
 if(d.painel)d.painel(g,ui);else placar(g)},passo(){if(J.msg&&performance.now()>J.msgT){J.msg='';sujo()}}};
const fmt=n=>typeof n==='number'?(Math.round(n*10)/10).toLocaleString('pt-BR'):n;
export function placar(g,y0=0){const L=J.hud,w=1160/Math.max(1,L.length);L.forEach(([n,v,c],i)=>{const x=60+w*(i+.5);txt(g,n,x,150+y0,40,COR.fraco,600,'center',w-20);txt(g,fmt(v),x,280+y0,L.length>2?118:160,c||COR.txt,800,'center',w-20)});if(J.msg){rr(g,60,480+y0,1160,180,40,COR.des);txt(g,J.msg,LG/2,572+y0,64,COR.tinta,800,'center',1100)}}
let hV='';export const mostraHud=(...L)=>{const k=JSON.stringify(L);if(k!==hV){hV=k;J.hud=L;sujo()}};

/* ---- espelho: quando a câmera não acha a mão, mostra o que ela está vendo ---- */
let es=null,esT=0,esU=0,esA=0;function espelho(dt,t){esA=K.andando&&cfg.passos===true?1.2:Math.max(0,esA-dt);const perigo=J.on&&J.on.anda&&J.est==='joga'&&esA>0&&Cam.C.ligada&&!sim.on;const falta=J.on&&J.est==='joga'&&Cam.C.ligada&&!sim.on&&!M[0].vis&&!M[1].vis&&!J.semMao;esT=falta?esT+dt:0;const v=perigo||esT>2.2;if(!v){if(es)es.g.visible=false;return}
 if(!es){const tx=new T.Texture(Cam.video);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;const q=quadro(512,72,false);const mt=o=>new T.MeshBasicMaterial({depthTest:false,depthWrite:false,toneMapped:false,transparent:true,...o});const g=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(1,1),mt({map:tx})),b=new T.Mesh(new T.PlaneGeometry(1.03,1.03),mt({color:0xd6ff3f})),c=new T.Mesh(new T.PlaneGeometry(.3,.3*72/512),mt({map:q.t}));b.renderOrder=80;a.renderOrder=81;c.renderOrder=82;g.add(b,a,c);cena.add(g);es={g,a,b,c,tx,q}}
 const fr=perigo?'Olhe por onde anda':'Ponha a mão aqui dentro';if(es.fr!==fr){es.fr=fr;const c=es.q;rr(c.g,0,0,512,72,36,perigo?'#ffb02e':'#d6ff3f');txt(c.g,fr,256,37,34,'#14161c',700,'center');c.t.needsUpdate=true;es.b.material.color.set(perigo?'#ffb02e':'#d6ff3f')}
 const w=.34,h=w*Cam.C.vh/Cam.C.vw,k=h>.4?.4/h:1;es.a.scale.set((Cam.C.espelho?-1:1)*w*k,h*k,1);es.a.material.side=T.DoubleSide;es.b.scale.set(w*k,h*k,1);es.c.position.y=h*k/2+.035;es.g.visible=true;es.g.position.set(0,-.24,-1).applyQuaternion(cabeca.quaternion).add(cabeca.position);es.g.quaternion.copy(cabeca.quaternion);if(t-esU>110&&Cam.video.videoWidth){esU=t;es.tx.needsUpdate=true}}
ganchos.antes.push(espelho);
/* ---- efeitos ---- */
const FX=[],o3=new T.Object3D(),co=new T.Color();
class Faisca{constructor(n=220){this.n=n;this.L=Array.from({length:n},()=>({v:0}));this.i=0;this.m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),n);this.m.geometry.userData.fica=true;this.m.material.userData.fica=true;this.m.frustumCulled=false;this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<n;i++)this.m.setColorAt(i,co.set('#fff'));this.limpa();FX.push(this)}
 limpa(){o3.position.set(0,-99,0);o3.scale.setScalar(0);o3.updateMatrix();for(let i=0;i<this.n;i++){this.L[i].v=0;this.m.setMatrixAt(i,o3.matrix)}this.m.instanceMatrix.needsUpdate=true;this.m.removeFromParent();this.viva=0}
 solta(p,n,cor,{e=.02,v=3,vida=.5,g=6,dir=null,chao=null,longa=0}={}){if(!this.m.parent&&J.g)J.g.add(this.m);for(let k=0;k<n;k++){const q=this.L[this.i=(this.i+1)%this.n];q.t=0;q.v=vida*rnd(.5,1);q.p=[p.x,p.y,p.z];const a=rnd(TAU),b=rnd(-1,1),s=Math.sqrt(1-b*b),w=v*rnd(.3,1);q.d=[Math.cos(a)*s*w,b*w,Math.sin(a)*s*w];if(dir){q.d[0]+=dir.x*v;q.d[1]+=dir.y*v;q.d[2]+=dir.z*v}q.e=e*rnd(.5,1.2);q.g=g;q.c=chao;q.l=longa;q.r=[rnd(6),rnd(6)];this.m.setColorAt(this.i,co.set(Array.isArray(cor)?cor[k%cor.length]:cor))}this.m.instanceColor.needsUpdate=true;this.viva=Math.max(this.viva,vida)}
 passo(dt){if(this.viva<=0||!this.m.parent)return;this.viva-=dt*.5;let al=false;for(let i=0;i<this.n;i++){const q=this.L[i];if(!q.v)continue;al=true;q.t+=dt;if(q.t>q.v){q.v=0;o3.scale.setScalar(0);o3.updateMatrix();this.m.setMatrixAt(i,o3.matrix);continue}q.d[1]-=q.g*dt;for(let k=0;k<3;k++)q.p[k]+=q.d[k]*dt;if(q.c!=null&&q.p[1]<q.c){q.p[1]=q.c;q.d[1]*=-.4;q.d[0]*=.6;q.d[2]*=.6}const s=q.e*(1-(q.t/q.v)**3);o3.position.set(...q.p);if(q.l){o3.lookAt(q.p[0]+q.d[0],q.p[1]+q.d[1],q.p[2]+q.d[2]);o3.scale.set(s*.4,s*.4,s*(1+q.l))}else{o3.rotation.set(q.r[0]+q.t*7,q.r[1]+q.t*5,0);o3.scale.setScalar(s)}o3.updateMatrix();this.m.setMatrixAt(i,o3.matrix)}if(al){this.viva=Math.max(this.viva,.1);this.m.instanceMatrix.needsUpdate=true}}}
export const faisca=new Faisca();
/* letras no ar: +50, Boa! */
class Letras{constructor(){this.L=[];FX.push(this)}
 poe(s,p,{cor='#fff',t=.16,sobe=.5,vida=.9,g=null}={}){let o=this.L.find(o=>!o.on);if(!o){if(this.L.length>9)o=this.L[0];else{const q=quadro(384,96,false);const m=new T.Sprite(new T.SpriteMaterial({map:q.t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.material.userData.fica=true;m.geometry.userData.fica=true;m.renderOrder=40;o={q,m};this.L.push(o)}}const c=o.q.g;c.clearRect(0,0,384,96);c.lineJoin='round';c.font='800 62px Outfit,system-ui';c.textAlign='center';c.textBaseline='middle';c.lineWidth=14;c.strokeStyle='rgba(12,13,18,.85)';c.strokeText(s,192,50,360);c.fillStyle=cor;c.fillText(s,192,50,360);o.q.t.needsUpdate=true;o.on=true;o.t=0;o.vida=vida;o.y=p.y;o.sobe=sobe;o.e=t;o.m.position.copy(p);o.m.visible=true;(g||J.g)?.add(o.m)}
 passo(dt){for(const o of this.L){if(!o.on)continue;o.t+=dt/o.vida;if(o.t>=1){o.on=false;o.m.visible=false;continue}const k=o.t<.18?1.25*Math.sin(o.t/.18*PI/2)-.25*(o.t/.18):1,d=o.m.position.distanceTo(cabeca.position);o.m.position.y=o.y+o.sobe*(1-(1-o.t)**2);const s=o.e*k*Math.max(.35,d*.55);o.m.scale.set(s*4,s,1);o.m.material.opacity=o.t>.7?(1-o.t)/.3:1}}
 limpa(){for(const o of this.L){o.on=false;o.m.removeFromParent()}}}
export const letras=new Letras();
/* mancha de sombra barata */
let mS=null;export function manchaSombra(r=.3,a=.5){mS??=(()=>{const q=quadro(64,64);const g=q.g.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');q.g.fillStyle=g;q.g.fillRect(0,0,64,64);q.t.needsUpdate=true;q.t.dispose=()=>{};return q.t})();const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:mS,transparent:true,opacity:a,depthWrite:false}));m.rotation.x=-PI/2;m.renderOrder=1;return m}
/* sombra de verdade, só nos jogos grandes */
export function sombra(luz,{tam=1024,r=7,longe=40}={}){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;luz.castShadow=true;luz.shadow.mapSize.setScalar(tam);Object.assign(luz.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:longe});luz.shadow.bias=-.0006;luz.shadow.normalBias=.03;luz.shadow.camera.updateProjectionMatrix()}

/* ---- gatilho: polegar levanta, polegar abaixa, atira. A mesma conta da arminha do jogo de zumbis ---- */
export class Gatilho{constructor(){this.zera()}zera(){this.max=.5;this.min=.5;this.arma=false;this.on=false;this.t=0}
 passo(m,dt){const v=m.th;this.t+=dt;this.max=Math.max(this.max*(1-dt*.12),v,.42);this.min=Math.min(this.min+dt*.04,v);const sobe=Math.max(this.max*.74,this.min+(this.max-this.min)*.62),desce=Math.min(this.max*.56,this.min+(this.max-this.min)*.4);
  if(!this.arma&&v>sobe&&v>.4){this.arma=true;this.on=false}else if(this.arma&&v<desce&&this.t>.15){this.arma=false;this.on=true;this.t=0;return true}return false}}
/* sons gravados */
const SG={};export async function gravados(...L){await Promise.all(L.map(async k=>{if(SG[k]||!som.ac)return;try{const b=await(await fetch(new URL('../../dados/sons/'+k+'.mp3',import.meta.url))).arrayBuffer();SG[k]=await som.ac.decodeAudioData(b)}catch{}}))}
export function grav(k,{v=1,r=1,pan=0}={}){const a=som.ac;if(!a||!SG[k]||v<.01)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=SG[k];s.playbackRate.value=r;g.gain.value=v;s.connect(g);let o=g;if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=lim(pan,-1,1);g.connect(p);o=p}o.connect(som.bus);s.start()}
/* de que lado vem o som */
const tv=v3(),qi=new T.Quaternion();export const lado=p=>{tv.copy(p).sub(cabeca.position).applyQuaternion(qi.copy(cabeca.quaternion).invert());const d=tv.length()||1;return{pan:lim(tv.x/d,-1,1)*.8,v:1/(1+d*.16)}};
export const metal=(p,f=900,v=.2)=>{const l=lado(p);for(const[k,d]of[[1,.28],[2.76,.18],[5.4,.1]])som.nota(f*k*rnd(.96,1.04),{d,v:v*l.v/k**.6,t:'triangle',pan:l.pan})};
export const baque=(p,v=.3,f=120)=>{const l=lado(p);som.nota(f,{d:.16,f2:f*.4,v:v*l.v,pan:l.pan});som.chiado({d:.07,f:f*8,v:v*.5*l.v,q:.7})};

ganchos.antes.push((dt,t)=>{const d=J.on;if(!d)return;const h=J.est==='joga'?dt*J.lento:dt;if(J.est==='joga'){J.t+=h;d.passo?.(h,t)}else if(J.est!=='abre'&&J.est!=='erro'&&J.est!=='pausa')d.espera?.(dt,t);if(J.on)for(const f of FX)f.passo(h)});
ganchos.toque.push((k,e,dx,dy)=>J.on&&J.est==='joga'&&J.on.toque?J.on.toque(k,e,dx,dy):false);
