/* começo do app e o quadro a quadro */
import * as T from 'three';
import{R,V,cena,cabeca,mede,cfg,salva,som,lim,D2R,PI,vibra,reflexo}from'./nucleo.js';
import*as Cab from'./cabeca.js';import*as Cam from'./camera.js';import*as Ma from'./maos.js';import*as Pe from'./pele.js';import*as Te from'./tela.js';import*as Ce from'./cenarios.js';import*as Pg from'./paginas.js';import{visor,botoesVisor,traco}from'./visor.js';import*as Pr from'./preso.js';
const $=i=>document.getElementById(i),{M,sim}=Ma,{TV,toque}=Te;
export const ganchos={antes:[],olho:[],depois:[],toque:[]};
let t0=0,quadros=0,tF=0,lento=0;
function laco(t){requestAnimationFrame(laco);pinta(t)}
function pinta(t){if(!V.rodando)return;V.tPinta=performance.now();/* a imagem da câmera só é copiada quando alguém vai mostrar ela */V.semCam=!Ce.passa()&&![cfg.mao,cfg.maoE].some(e=>e==='contorno'||e==='real');const dt=lim((t-t0)/1000,.001,.05);t0=t;quadros++;if(t-tF>1000){V.fps=Math.round(quadros*1000/(t-tF));quadros=0;tF=t;if(V.fps<26&&t>V.t0+9000){if(++lento>3&&V.qualidade>.62){V.qualidade*=.82;lento=0;mede()}}else lento=0}
 const agora=performance.now(),pas=Ce.passa();
 Cab.poseEm(pas&&Cab.K.giro?Cam.C.tQuadro:agora,cabeca.quaternion);Pr.passo(dt);cabeca.updateMatrixWorld();
 Ma.vigia(agora);if(!pas&&!sim.on)for(const m of M)if(m.vis)m.adianta(agora);if(sim.on){Ma.simula(M[0],sim,agora,V.olhos[0].cam)}
 for(const f of ganchos.antes)f(dt,t);
 Ce.passo(t);V.maoUltima=!sim.on&&(M[0].vis||M[1].vis)?agora:V.maoUltima&&agora-V.maoUltima<6000?V.maoUltima:0;Te.passo(t,dt);for(const f of ganchos.depois)f(dt,t);
 seta(t);Pe.passo(t,cabeca.position,cabeca.quaternion);
 R.setScissorTest(true);
 for(const o of V.olhos){const c=o.cam,a=o.w/o.h;c.aspect=a;c.fov=V.fov?V.fov:pas?Cam.fovV(a):V.estereo?76:a>1?52:80;if(!o.i&&(o._f!==c.fov||o._a!==a)){o._f=c.fov;o._a=a;Te.encaixa(c.fov,a)}c.updateProjectionMatrix();c.quaternion.copy(cabeca.quaternion);const dx=new T.Vector3(o.dx,0,0).applyQuaternion(cabeca.quaternion);c.position.copy(cabeca.position).add(dx);c.updateMatrixWorld();const y=V.H-o.y-o.h;R.setViewport(o.x,y,o.w,o.h);R.setScissor(o.x,y,o.w,o.h);R.clear();if(!o.i)V.abre=pas||!Cam.C.ligada||sim.on?1:lim(Math.max(...Cam.recorte(c)),1,2.1);if(pas){const k=Cam.recorte(c);Cam.fundo.material.uniforms.k.value.set(k[0],k[1]);Cam.fundo.material.uniforms.esp.value=Cam.C.espelho?-1:1}
  R.render(cena,c);if(pas){c.position.copy(cabeca.position);c.updateMatrixWorld()}Pe.desenha(c,o);for(const f of ganchos.olho)f(o,c)}if(V.estereo)visor();if(V.foto){const f=V.foto;V.foto=null;f(cv)}}
/* no escuro a câmera não vê a mão: avisa uma vez por minuto e meio */
let esc=0,escT=-1e9;ganchos.depois.push((dt,t)=>{const e=Cam.C.ligada&&!sim.on&&!M[0].vis&&!M[1].vis&&Cam.F.luz<13&&!Cam.C.torch;esc=e?esc+dt:0;if(esc>4&&t-escT>9e4&&TV.visivel&&!TV.jogo){escT=t;Te.avisa('Está escuro para ver a sua mão. Ligue a Lanterna no painel da direita',5500)}});
/* seta que mostra onde a tela ficou */
const st=new T.Mesh(new T.ShapeGeometry((()=>{const s=new T.Shape();s.moveTo(.03,0);s.lineTo(-.012,.024);s.lineTo(-.002,0);s.lineTo(-.012,-.024);return s})()),new T.MeshBasicMaterial({color:0x7fb0ff,transparent:true,depthTest:false}));st.renderOrder=60;cena.add(st);const v=new T.Vector3(),qi=new T.Quaternion();
function seta(t){st.visible=false;if(!TV.visivel||TV.semSeta)return;v.copy(TV.g.position).sub(cabeca.position).applyQuaternion(qi.copy(cabeca.quaternion).invert()).normalize();const c=V.olhos[0].cam,ty=Math.tan(c.fov*D2R/2),tx=ty*c.aspect,mg=.32;const fora=v.z>-.1||Math.abs(v.x/-v.z)>tx+mg||Math.abs(v.y/-v.z)>ty+mg;if(!fora)return;const a=Math.atan2(v.y,v.x),rx=Math.min(tx,ty*1.6)*.72,ry=ty*.72;st.visible=true;st.position.set(Math.cos(a)*rx,Math.sin(a)*ry,-1).multiplyScalar(.9).applyQuaternion(cabeca.quaternion).add(cabeca.position);st.quaternion.copy(cabeca.quaternion).multiply(qi.setFromAxisAngle(new T.Vector3(0,0,1),a));st.scale.setScalar(1.5+.2*Math.sin(t/180))}

/* ---- toque na tela do celular ---- */
let tq=null;const dirDe=V.raio;
const cv=$('gl');
const naMao=e=>{const p=V.doOlho(e.clientX,e.clientY);sim.x=p.x;sim.y=p.y};
cv.addEventListener('pointerdown',e=>{if(!V.rodando)return;som.liga();cv.setPointerCapture?.(e.pointerId);tq={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,m:0,t:performance.now(),id:e.pointerId};if(sim.on){naMao(e);sim.pinca=1;return}for(const f of ganchos.toque)if(f('d',e)){tq=null;return}
 if(TV.visivel){dirDe(e.clientX,e.clientY,toque.dir);toque.on=true;toque.ap=true;toque.fila=true;toque.baixo=false;toque.mov=0}});
cv.addEventListener('pointermove',e=>{if(sim.on)naMao(e);if(!tq||e.pointerId!==tq.id)return;const dx=e.clientX-tq.lx,dy=e.clientY-tq.ly;tq.lx=e.clientX;tq.ly=e.clientY;tq.m=Math.max(tq.m,Math.hypot(e.clientX-tq.x,e.clientY-tq.y));if(sim.on)return;for(const f of ganchos.toque)if(f('m',e,dx,dy))return;dirDe(e.clientX,e.clientY,toque.dir);
 if(tq.m>10&&!TV.pego&&toque.no!=='painel'){const k=V.olhos[0].cam.fov*D2R/V.H;Cab.arrasta(dx*k,Cab.K.giro?0:dy*k)}});
const solta=e=>{if(sim.on){sim.pinca=0;tq=null;return}for(const f of ganchos.toque)f('u',e);if(!tq)return;const curto=tq.m<12&&performance.now()-tq.t<450,fora=toque.no==='';toque.ap=false;clearTimeout(solta.h);solta.h=setTimeout(()=>{if(!toque.ap)toque.on=false},260);if(curto&&fora&&TV.visivel){const a=performance.now();if(a-(solta.u||0)<420){Te.trazTela();solta.u=0}else solta.u=a}tq=null};
cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key;if(!V.rodando||/INPUT/.test(document.activeElement?.tagName))return;if(k==='ArrowLeft')Cab.arrasta(.12,0);if(k==='ArrowRight')Cab.arrasta(-.12,0);if(k==='ArrowUp')Cab.arrasta(0,.1);if(k==='ArrowDown')Cab.arrasta(0,-.1);if(sim.on){if(k==='f')sim.dobra=sim.dobra[2]>.5?[.15,.08,.1,.14,.2]:[.8,1,1,1,1];if(k==='g')sim.dobra=[sim.dobra[0]>.5?0:1,.85,1,1,1]}});
addEventListener('wheel',e=>{if(sim.on)sim.rot+=e.deltaY*.002});
/* palma virada para o rosto + pinça: chama a tela */
let pm=0;ganchos.antes.push((dt,t)=>{for(const m of M){if(!m.vis||V.semChamar)continue;if(m.palmaMim>.72&&m.dobra[2]<.4&&m.dobra[3]<.45){m.tp=(m.tp||0)+dt}else m.tp=Math.max(0,(m.tp||0)-dt*3);m.tq=m.tp>.45&&m.pinca&&!m.ocupada&&!m.punho?(m.tq||0)+dt:0;if(m.tq>.3&&t-pm>1500){pm=t;if(V.chama)V.chama();else{Te.trazTela();Te.avisa('Trouxe a tela para cá')}}}});

/* ---- entrar ---- */
async function oculos(l){V.estereo=l;document.body.classList.toggle('vr',l);if(l){try{if(Pr.P.modo!=='ra')await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch{}try{await screen.orientation.lock('landscape')}catch{}}else{try{screen.orientation.unlock?.()}catch{}$('oD').style.display='none'}mede();traco();dispatchEvent(new Event('oculos'));setTimeout(mede,400)}
TV.paginas.ajustes.oculos=oculos;botoesVisor(()=>oculos(false));
let trava=null;const acorda=async()=>{try{trava=await navigator.wakeLock?.request('screen')}catch{}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&V.rodando){acorda();som.liga()}});
let carregou=null;const barraP=p=>{$('bp').style.width=Math.round(p*100)+'%'};
const recado=s=>{$('st').textContent=s};
async function base(){await Pe.carrega();mede();Pe.ambiente(reflexo());Pg.fotografa()}
Pe.quarto(Ce.passa);const pronto=base().catch(e=>{recado('Não consegui abrir. Recarregue a página.');throw e});
async function entra(modo,pag){som.liga();/* a realidade aumentada só abre dentro do toque no botão */const pre=modo==='dedo'?null:Pr.comeca();$('ini').classList.add('indo');recado('Abrindo a câmera…');const mov=Cab.liga();
 if(modo!=='dedo'){const ra=pre&&await pre,c=ra?true:Cam.liga();await mov;const ok=await c;if(!ok){recado(Cam.C.erro==='NotAllowedError'?'A câmera não foi liberada. Toque no cadeado do endereço, libere a câmera e tente de novo.':'Não achei uma câmera livre neste aparelho.');$('ini').classList.remove('indo');$('dedo').classList.add('dest');return}
  recado('Aprendendo a ver a sua mão…');$('ini').classList.add('carga');carregou??=Ma.carrega(barraP);try{await carregou}catch(e){Ma.E.erro='falhou';carregou=null;recado('A leitura da mão não abriu. Dá para usar com o toque.');await new Promise(r=>setTimeout(r,1800))}}
 else await mov;
 await pronto;if(modo==='dedo'&&!Ma.E.pronto)Ma.E.simula=sim.on=true;Te.usaMira.on=cfg.mira||(modo==='vr'&&!Ma.E.pronto);
 if(modo==='vr'||/oculos/.test(location.search))await oculos(true);else{mede();try{if(Pr.P.modo!=='ra')await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch{}mede();setTimeout(mede,400)}
 Ce.poe(modo==='dedo'&&cfg.cenario==='quarto'?'sala':cfg.cenario,false);if(Pr.P.on)Pr.verQuarto();acorda();V.rodando=true;if(pag)Te.vai(pag);V.t0=performance.now();document.body.classList.add('on');Cab.centra();setTimeout(()=>{Cab.centra();Te.avisa(modo==='dedo'?'Mova o dedo: a mão vai junto. Encoste para apertar':'Mostre a sua mão para a câmera',4200)},500);som.bom()}
$('mao').onclick=()=>entra('mao');$('vr').onclick=()=>entra('vr');$('dedo').onclick=()=>entra('dedo');const bq=$('preso'),pq=()=>{bq.setAttribute('aria-pressed',!!cfg.preso);const tm=Pr.P.tem;$('presoT').textContent=(cfg.preso?'Ligado: ande pela casa e ela fica lá':'Desligado: a tela anda com você')+(tm===true?'. Este celular tem realidade aumentada':tm===false?'. Neste celular é pela câmera, aproximado':'')};Pr.P.aoSaber=()=>bq&&pq();if(bq){bq.onclick=()=>{cfg.preso=!cfg.preso;salva();pq()};pq()}$('test')&&($('test').onclick=()=>entra('mao','teste'));
V.pinta=pinta;requestAnimationFrame(laco);
for(const m of['lados','anel','youtube','jogos'])import(`./${m}.js`).catch(e=>console.error(m,e));
window.__p={Pr,V,TV,M,sim,cfg,Ma,Cab,Cam,Te,Ce,Pe,Pg,entra,cabeca,ganchos,R,cena,T,vai:Te.vai};
document.body.dataset.pronto='1';import('./medidor.js');
