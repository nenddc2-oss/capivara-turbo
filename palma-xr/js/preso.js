/* Prender no quarto: a tela fica num lugar de verdade e a pessoa anda em volta dela.
   Dois jeitos: 'ra' usa a realidade aumentada do celular (posição de verdade, em metros); 'cam' calcula pela própria imagem e é aproximado */
import*as T from'three';
import{V,cfg,salva,cabeca,lim,volta}from'./nucleo.js';
import*as Cab from'./cabeca.js';import*as Cam from'./camera.js';import{M}from'./maos.js';import{TV,avisa,sujo,reancora,trazTela}from'./tela.js';import{Lugar,LW}from'./lugar.js';import{est,poe}from'./cenarios.js';
const{K}=Cab,v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const P={modo:'',tem:null,espera:false,pos:v3(),alvo:v3(),visto:0,on:false,erro:'',ms:0,fps:0};
const xr=navigator.xr;if(xr?.isSessionSupported)xr.isSessionSupported('immersive-ar').then(v=>{P.tem=!!v;sujo();P.aoSaber?.()}).catch(()=>{P.tem=false;P.aoSaber?.()});else P.tem=false;
/* ---- realidade aumentada: só entrega a posição e a imagem da câmera; o desenho continua o mesmo de sempre, por cima ---- */
let ses=null,gl=null,ref=null,liga_=null,pr=null,fbo=null,alvoT=null,W=0,H=0,pb=null,pend=null,nT=0,off=0,p0=null,vira=true,ancR=null,anc0=null,dAnc=v3(),lat=45,latE=null;
const qa=new T.Quaternion(),qb=new T.Quaternion(),qg=new T.Quaternion(),pv=v3(),Y=v3(0,1,0),fr=v3(),ult=v3(),cQ=document.createElement('canvas');let cg=null,im=null,im32=null;
function prepara(){const c=document.createElement('canvas');c.width=c.height=8;gl=c.getContext('webgl2',{xrCompatible:true,alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl');const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};pr=gl.createProgram();
 /* a imagem sai de cabeça para cima, para não precisar virar depois */
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'#version 300 es\nout vec2 u;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision mediump float;uniform sampler2D m;in vec2 u;out vec4 c;void main(){c=vec4(texture(m,u).rgb,1.);}'));gl.linkProgram(pr);fbo=gl.createFramebuffer();alvoT=gl.createTexture();pb=gl.createBuffer();W=H=0}
function tamanho(w,h){if(w===W&&h===H)return;W=w;H=h;gl.bindTexture(gl.TEXTURE_2D,alvoT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,alvoT,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pb);gl.bufferData(gl.PIXEL_PACK_BUFFER,w*h*4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);cQ.width=w;cQ.height=h;cg=cQ.getContext('2d',{willReadFrequently:true});im=cg.createImageData(w,h);im32=new Uint8Array(im.data.buffer)}
/* pede ao celular; precisa vir de um toque de verdade na tela */
export async function ligaRA(){if(ses)return true;let s;try{s=await xr.requestSession('immersive-ar',{requiredFeatures:['local','camera-access','dom-overlay'],optionalFeatures:['anchors'],domOverlay:{root:document.body}})}catch(e){P.erro=e?.name||String(e);return false}
 try{prepara();s.updateRenderState({baseLayer:new XRWebGLLayer(s,gl,{alpha:true,antialias:false,depth:false,stencil:false,framebufferScaleFactor:.2})});liga_=new XRWebGLBinding(s,gl);ref=await s.requestReferenceSpace('local')}catch(e){P.erro=e?.name||String(e);try{await s.end()}catch{}return false}
 ses=s;p0=null;vira=true;tVira=0;ancR=anc0=null;dAnc.set(0,0,0);pend=null;P.modo='ra';P.erro='';K.raq=null;P.visto=0;
 s.addEventListener('end',()=>{if(ses!==s)return;ses=null;larga();Cam.externa(null);gl=null;P.modo='';if(P.on){/* a pessoa saiu da realidade aumentada (botão voltar): segue pela câmera */Cam.liga().then(()=>{if(P.on)P.modo='cam'});avisa('Seguindo só com a câmera',3000);L=null}});
 s.requestAnimationFrame(quadroRA);return true}
let tVira=0;
function quadroRA(t,f){const s=f.session;if(s!==ses)return;s.requestAnimationFrame(quadroRA);const n=performance.now();const g=gl;
 try{const b=s.renderState.baseLayer;g.bindFramebuffer(g.FRAMEBUFFER,b.framebuffer);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
  colhe();const po=f.getViewerPose(ref),v=po?.views[0];
  if(v){const p=v.transform.position,q=v.transform.orientation;pv.set(p.x,p.y,p.z);qa.set(q.x,q.y,q.z,q.w);posicao(n,!!po.emulatedPosition);
   if(ancR&&!ancR.p){const a=f.getPose?.(ancR.anchorSpace,ref);if(a){const x=a.transform.position;if(!anc0)anc0=v3(x.x,x.y,x.z);else dAnc.set(x.x-anc0.x,x.y-anc0.y,x.z-anc0.z).applyAxisAngle(Y,off)}}
   if(P.querAnc&&f.createAnchor){P.querAnc=false;const old=ancR;ancR={p:1};anc0=null;dAnc.set(0,0,0);old?.delete?.();f.createAnchor(new XRRigidTransform({x:p.x,y:p.y,z:p.z}),ref).then(a=>{ancR=a}).catch(()=>{ancR=null})}
   const c=v.camera;if(c&&!pend&&n-nT>27){nT=n;const L_=V.semCam?640:960,k=Math.min(1,L_/Math.max(c.width,c.height));tamanho(Math.round(c.width*k/2)*2,Math.round(c.height*k/2)*2);const x=liga_.getCameraImage(c);if(x){g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.viewport(0,0,W,H);g.disable(g.BLEND);g.useProgram(pr);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,x);g.drawArrays(g.TRIANGLES,0,3);g.bindBuffer(g.PIXEL_PACK_BUFFER,pb);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,0);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);const pj=v.projectionMatrix;pend={s:g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0),t:n-lat,f:[pj[0]/2,pj[5]/2]};g.flush()}}}
 }catch(e){P.erro=e?.message||String(e);if(!P.avisou){P.avisou=1;console.error(e)}}
 /* se o navegador segurar o desenho da página durante a realidade aumentada, quem puxa o desenho é este quadro */
 if(n-(V.tPinta||0)>42)V.pinta?.(n)}
/* pega a imagem que a placa já terminou de copiar */
function colhe(){if(!pend)return;const g=gl,r=g.clientWaitSync(pend.s,0,0);if(r===g.TIMEOUT_EXPIRED)return;const p=pend;pend=null;g.deleteSync(p.s);if(r===g.WAIT_FAILED)return;g.bindBuffer(g.PIXEL_PACK_BUFFER,pb);g.getBufferSubData(g.PIXEL_PACK_BUFFER,0,im32);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);cg.putImageData(im,0,0);Cam.externa(cQ,p.f[0]*W);Cam.entrega(p.t)}
const yw=q=>{fr.set(0,0,-1).applyQuaternion(q);return Math.abs(fr.y)>.86?null:Math.atan2(-fr.x,-fr.z)};
function posicao(n,falsa){const g=K.giro&&!K.falso,ya=yw(qa);K.raq=g?null:K.raq;
 if(g){/* o giro da tela continua vindo do sensor, que é mais rápido; a realidade aumentada só acerta o rumo dele, no instante da imagem */
  atraso(n);Cab.poseEm(n-lat,qg);const yg=yw(qg);if(ya!=null&&yg!=null){if(vira){off=volta(yg-ya);vira=false}else{const e=volta(ya+off-yg);if(falsa||om>.6){}else if(Math.abs(e)<.35){tVira=0;K.yaw0=volta(K.yaw0+e*.03)}else if(++tVira>40){/* o sensor e a realidade aumentada discordam faz tempo: o rumo de agora vira o certo, sem girar a tela */off=volta(yg-ya);if(p0)p0.copy(pv).sub(fr.copy(P.alvo).applyAxisAngle(Y,-off));tVira=0}}}}
 else{if(vira&&ya!=null){off=volta(K.livre.yaw-ya);vira=false}qb.setFromAxisAngle(Y,off).multiply(qa);(K.raq??=new T.Quaternion()).copy(qb)}
 if(vira||falsa){P.firme=false;return}if(!p0){/* só começa a contar quando a posição é de verdade */p0=pv.clone();ult.copy(pv)}/* salto que ninguém dá andando é o celular se achando de novo: guarda o lugar e segue dali */const d=ult.distanceTo(pv),s=Math.max(.02,(n-(P.visto||n))/1000);if(P.visto&&d>.25+3*s&&!ancR?.anchorSpace)p0.add(fr.copy(pv).sub(ult));ult.copy(pv);P.visto=n;P.firme=true;P.alvo.copy(pv).sub(p0).applyAxisAngle(Y,off)}
/* a frente mudou (começo de jogo, por exemplo): o mundo gira em volta da pessoa, sem ela sair do lugar */
K.virou=d=>{if(!P.on||!d)return;if(P.modo==='ra'){if(vira)return;off=volta(off+d);if(p0)p0.copy(pv).sub(fr.copy(P.alvo).applyAxisAngle(Y,-off))}else if(L)L=null};
/* quanto a imagem chega atrasada: o atraso em que o sensor mais combina com a realidade aumentada */
const LA=[0,20,40,60,80,100,120,140];let om=0,yAn=null,tAn=0;
function atraso(n){const y=yw(qa);if(y==null){yAn=null;return}if(yAn!=null&&n>tAn){om=Math.abs(volta(y-yAn))/((n-tAn)/1000);if(om>.45&&om<5&&!vira){latE??=LA.map(()=>[0,0]);LA.forEach((d,i)=>{const g=yw(Cab.poseEm(n-d,qb));if(g==null)return;const e=volta(y+off-g)*Math.sign(volta(y-yAn));latE[i][0]+=(e*e-latE[i][0])*.02;latE[i][1]++});if(latE[0][1]>40){let b=0;for(let i=1;i<LA.length;i++)if(latE[i][0]<latE[b][0])b=i;lat+=(LA[b]-lat)*.02}}}yAn=y;tAn=n}
/* ---- só com a câmera ---- */
let L=null,cz=null,czg=null,cinza=null;const rL=new T.Quaternion(),vL=v3();
Cam.aoQuadro.push(t=>{if(P.modo!=='cam'||!P.on||TV.jogo&&!TV.jogo.livre)return;/* sem giroscópio bom não dá para saber a posição: a tela fica parada só no giro */if(!K.giro||K.falso){P.firme=false;P.info='sensor';return}const n=performance.now(),f=Cam.fonte,w=LW,h=Math.round(LW*Cam.C.vh/Cam.C.vw/2)*2;if(!cz||cz.height!==h){cz=document.createElement('canvas');cz.width=w;cz.height=h;czg=cz.getContext('2d',{willReadFrequently:true});cinza=new Float32Array(w*h);L=null}if(!L){L=new Lugar();L.p=P.alvo.toArray()}czg.drawImage(f,0,0,w,h);const d=czg.getImageData(0,0,w,h).data;for(let i=0,j=0;i<cinza.length;i++,j+=4)cinza[i]=d[j]*.3+d[j+1]*.59+d[j+2]*.11;
 /* a mão não conta como parede */let tapa=null;for(const m of M)if(m.vis){tapa??=[1e9,1e9,-1e9,-1e9];for(const p of m.im){tapa[0]=Math.min(tapa[0],p[0]*w-5);tapa[1]=Math.min(tapa[1],p[1]*h-5);tapa[2]=Math.max(tapa[2],p[0]*w+5);tapa[3]=Math.max(tapa[3],p[1]*h+5)}/* e o braço, da mão para baixo */tapa[3]=h}
 Cab.poseEm(t,qg);P.firme=L.le(cinza,w,h,Cam.foco()*w/Cam.C.vw,[qg.x,qg.y,qg.z,qg.w],t,{tapa});P.info=L.info;P.sem=L.sem;P.fotos=L.F.length;P.alvo.set(...L.p);P.visto=n;P.ms+=(performance.now()-n-P.ms)*.05});
/* ---- liga, desliga e segura a tela no lugar ---- */
const larga=()=>{if(K.raq)Cab.olhaPara(Cab.yawDe(K.raq),Cab.pitchDe(K.raq));K.raq=null};
/* trouxe a tela para outro canto: as fotos do lugar passam a ser as daqui */TV.aoTrazer=()=>{if(P.modo==='cam')L=null};
const zera=()=>{L=null;TV.espera=false;P.alvo.set(0,0,0);P.pos.set(0,0,0)};
export const texto=()=>P.modo==='ra'?'presa: ande em volta dela':P.on?P.espera?'toque na tela do celular para ficar mais firme':'presa pela câmera (aproximado)':'a tela fica no lugar quando você anda pela casa';
/* quem anda pela casa precisa ver a casa: mostra a câmera no lugar da sala desenhada */let antes=null;export const verQuarto=()=>{P.verQ=!Cam.C.ligada;if(Cam.C.ligada&&est.atual!=='quarto'){antes=est.atual;poe('quarto',false)}};
export async function prende(v){P.on=v;K.semArrasto=v;cfg.preso=v;salva();sujo();if(!v){P.espera=false;TV.presa=false;TV.ancora=null;TV.selo='';const s=ses;if(s){ses=null;try{await s.end()}catch{}larga();Cam.externa(null);gl=null;await Cam.liga()}P.modo='';zera();cabeca.position.set(0,0,0);if(antes&&est.atual==='quarto')poe(antes,false);antes=null;trazTela();avisa('A tela anda com você de novo');return}
 zera();verQuarto();if(P.modo==='ra')return;P.modo='cam';if(P.tem===true){if(navigator.userActivation?.isActive)await sobe();else{P.espera=true;avisa('Toque uma vez na tela do celular para prender bem firme',6000)}}else avisa('Tela presa pela câmera. Ande devagar',3500);sujo()}
async function sobe(){P.espera=false;const tinha=Cam.C.ligada;Cam.para();const ok=await ligaRA();if(ok){zera();verQuarto();TV.presa=false;avisa('Tela presa no quarto',2600)}else{if(tinha)await Cam.liga();P.modo='cam';avisa('Presa pela câmera. Ande devagar',3500)}sujo()}
addEventListener('pointerup',()=>{if(P.espera&&P.on&&V.rodando)sobe()},true);
/* no começo: chamado de dentro do toque no botão */
export function comeca(){if(!cfg.preso)return null;P.on=K.semArrasto=true;P.modo='cam';if(!P.tem)return null;return ligaRA().then(ok=>{if(!ok)P.modo='cam';return ok})}
/* a cada quadro, antes das mãos e da tela */
export function passo(dt){if(!P.on||!P.modo)return;const j=TV.jogo;if(j&&TV.presa){/* no jogo a tela obedece ao jogo */reancora();TV.presa=false;TV.ancora=null;cabeca.position.set(0,0,0)}if(j&&!j.livre)return;
 if(P.verQ&&Cam.C.ligada&&Cam.C.quadros>1)verQuarto();
 const cam=P.modo==='cam',dd=P.pos.distanceTo(P.alvo);
 /* só com a câmera: quando a pessoa volta a olhar para o lugar da tela, espera um instante a câmera reconhecer o lugar, para a tela não aparecer num canto e escorregar para o outro */
 let esp=false;if(cam&&!j&&TV.presa&&!TV.pego&&P.fotos){vL.copy(TV.g.position).sub(P.pos).normalize();const a=fr.set(0,0,-1).applyQuaternion(cabeca.quaternion).dot(vL),t=performance.now();if(a<.55)P.fora=t;P.longe=a<.55?P.longe||P.sem>25:P.longe;if(P.longe&&a>=.55){if(P.firme){P.longe=false;P.pos.copy(P.alvo)}else if(t-P.fora<1100)esp=true;else P.longe=false}}TV.espera=esp;
 if(dd>1.5)P.pos.copy(P.alvo);else P.pos.lerp(P.alvo,1-Math.exp(-dt*(cam?dd<.05?2:7:24)));
 TV.selo=P.modo==='ra'?P.firme?'Realidade aumentada':'Realidade aumentada: mexa o celular devagar':P.info==='sensor'?'Só o giro: sem posição':P.firme?'Só a câmera: lugar reconhecido':P.fotos?'Só a câmera: procurando o lugar':'Só o giro: aponte para um canto com coisas';
 /* nos mundos abertos o corpo também anda: soma o que a pessoa andou de verdade ao lugar em que ela está no jogo */if(j){if(P.jogo!==j){P.jogo=j;P.jp=P.pos.clone()}else{cabeca.position.add(fr.copy(P.pos).sub(P.jp));P.jp.copy(P.pos)}TV.presa=false;return}
 P.jogo=null;cabeca.position.copy(P.pos);if(est.atual!=='quarto'&&Cam.C.ligada&&TV.presa&&Math.hypot(P.pos.x-TV.ancora.x,P.pos.z-TV.ancora.z)>1.3){verQuarto();avisa('Mostrei o seu quarto para você andar sem bater em nada',4200)}if(!TV.presa){TV.presa=true;TV.tPresa=performance.now();TV.ancora=cabeca.position.clone();P.querAnc=true}
 TV.ajuste=P.modo==='ra'?dAnc:null}
