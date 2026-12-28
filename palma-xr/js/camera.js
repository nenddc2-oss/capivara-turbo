/* câmera: imagem do quarto, movimento da imagem e o quadro certo para cada mão */
import * as T from 'three';
import{cfg,lim,D2R,V,cena}from'./nucleo.js';
import{poseEm}from'./cabeca.js';
export const video=document.getElementById('cam');
let vez=0;
export const C={ligada:false,vw:640,vh:480,espelho:false,tQuadro:0,quadros:0,lentes:[],erro:'',novo:false,simulada:false};
/* cópias do quadro: a mão achada e a imagem mostrada são sempre do mesmo instante */
const cop=[0,1].map(()=>{const c=document.createElement('canvas');return{c,g:c.getContext('2d',{alpha:false,desynchronized:false}),t:0}});let ia=0;
export const tex=new T.CanvasTexture(cop[0].c);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
let fluxo=null;
export let fonte=video;
/* imagem que vem de outro lugar (a realidade aumentada): c é um desenho já com o quadro, f é o foco em pontos */
export function externa(c,f=0){fonte=c||video;C.fx=c?f:0;if(c){C.ligada=true;C.espelho=false;C.erro=''}}
export function entrega(t){pega(t)}
export function para(){vez++;for(const t of video.srcObject?.getTracks()||[])t.stop();video.srcObject=null;C.torch=false}
export async function liga(){
 C.erro='';if(!navigator.mediaDevices?.getUserMedia){C.erro='sem';return false}
 for(const t of video.srcObject?.getTracks()||[])t.stop();
 const q={width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}};
 const lente=C.lentes[cfg.lente];let s=null;
 const tent=lente&&cfg.lente?[{deviceId:{exact:lente.deviceId},...q}]:[];tent.push({facingMode:{ideal:'environment'},...q},true);
 for(const v of tent)try{s=await navigator.mediaDevices.getUserMedia({video:v,audio:false});break}catch(e){C.erro=e.name}
 if(!s)return false;
 video.srcObject=s;try{await video.play()}catch{}
 const st=s.getVideoTracks()[0].getSettings?.()||{};C.espelho=st.facingMode?st.facingMode==='user':!/Android|iPhone|iPad/i.test(navigator.userAgent);
 try{const d=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='videoinput');const tr=d.filter(x=>/back|rear|tr[aá]s|environment/i.test(x.label));C.lentes=[{label:'Automática'},...(tr.length?tr:d)]}catch{}
 C.ligada=true;C.erro='';laco();return true}
function laco(){const eu=++vez;if('requestVideoFrameCallback'in video){const f=(n,m)=>{if(eu!==vez)return;pega(m.captureTime&&Math.abs(n-m.captureTime)<600?m.captureTime:n-55);video.requestVideoFrameCallback(f)};video.requestVideoFrameCallback(f)}else{let u=-1;const f=()=>{if(eu!==vez)return;if(video.currentTime!==u){u=video.currentTime;pega(performance.now()-60)}requestAnimationFrame(f)};f()}}
export const aoQuadro=[];
function pega(t){const w=fonte===video?video.videoWidth:fonte.width;if(!w)return;C.vw=w;C.vh=fonte===video?video.videoHeight:fonte.height;C.quadros++;for(const f of aoQuadro)f(t)}
/* guarda o quadro atual; devolve a cópia que ainda não aparece */
export function copia(t){const k=cop[1-ia];if(k.c.width!==C.vw||k.c.height!==C.vh){k.c.width=C.vw;k.c.height=C.vh}k.g.drawImage(fonte,0,0,C.vw,C.vh);k.t=t;return k}
let tw=0,th=0;
export function mostra(k){ia=cop.indexOf(k);C.tQuadro=k.t;C.novo=true;if(tw!==k.c.width||th!==k.c.height){tex.dispose();tw=k.c.width;th=k.c.height}tex.image=k.c;tex.needsUpdate=true}
/* lente: metros <-> imagem */
export function foco(){if(C.fx)return C.fx;const L=Math.max(C.vw,C.vh);return L/2/Math.tan(cfg.fovCam*D2R/2)}
/* campo de visão que a imagem da câmera cobre num olho de proporção a */
export function fovV(a){const f=foco();return C.vw/C.vh>a?2*Math.atan(C.vh/2/f)/D2R:2*Math.atan(C.vw/2/f/a)/D2R}
/* fundo: a imagem do quarto atrás de tudo */
export const fundo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:tex},k:{value:new T.Vector2(1,1)},esp:{value:1},cor:{value:1}},
 vertexShader:'uniform vec2 k;uniform float esp;varying vec2 u;void main(){u=vec2(position.x*esp,position.y)*k*.5+.5;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'uniform sampler2D m;uniform float cor;varying vec2 u;void main(){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}gl_FragColor=vec4(texture2D(m,u).rgb*cor,1.);\n#include <colorspace_fragment>\n}'}));
fundo.frustumCulled=false;fundo.renderOrder=-100;fundo.visible=false;cena.add(fundo);
/* quanto da imagem cabe no olho */
export function recorte(cam){const f=foco(),ty=Math.tan(cam.fov*D2R/2),tx=ty*cam.aspect;return[tx*f*2/C.vw,ty*f*2/C.vh]}

/* movimento da imagem: serve de giroscópio quando o celular não tem, e para perceber que a pessoa anda */
const fw=64,fh=48,fc=document.createElement('canvas');fc.width=fw;fc.height=fh;const fg=fc.getContext('2d',{willReadFrequently:true});let ant=null,antT=0;
export const F={dx:0,dy:0,zoom:0,textura:0,ang:[0,0],t:0};
export function mede(fonte,t){fg.drawImage(fonte,0,0,fw,fh);const d=fg.getImageData(0,0,fw,fh).data,g=new Float32Array(fw*fh);let m=0;for(let i=0;i<g.length;i++){g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;m+=g[i]}m/=g.length;F.luz=m;let v=0;for(let i=0;i<g.length;i+=5)v+=Math.abs(g[i]-m);F.textura=v/(g.length/5);const p=ant;ant=g;const dt=t-antT;antT=t;if(!p||dt>250||dt<=0||F.textura<4)return null;
 // três janelas (esquerda, meio, direita) mostram giro e aproximação
 const jan=(cx,cy,w,h,R)=>{let best=1e9,bx=0,by=0;const S=new Map(),sad=(dx,dy)=>{const k=dx*100+dy;if(S.has(k))return S.get(k);let s=0;for(let y=cy-h;y<cy+h;y+=2)for(let x=cx-w;x<cx+w;x+=2)s+=Math.abs(g[y*fw+x]-p[(y+dy)*fw+x+dx]);S.set(k,s);return s};for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const s=sad(dx,dy);if(s<best){best=s;bx=dx;by=dy}}
  const sub=(l,c,r)=>{const q=l-2*c+r;return q>0?.5*(l-r)/q:0};return[bx+(Math.abs(bx)<R?sub(sad(bx-1,by),best,sad(bx+1,by)):0),by+(Math.abs(by)<R?sub(sad(bx,by-1),best,sad(bx,by+1)):0)]};
 const R=7,a=jan(18,24,10,16,R),b=jan(32,24,12,16,R),c=jan(46,24,10,16,R),u=jan(32,16,16,8,R),e=jan(32,32,16,8,R);
 F.dx=b[0];F.dy=b[1];F.zoom=((a[0]-c[0])/28+(u[1]-e[1])/16)/2; // >0: a imagem abre, a pessoa vai para a frente
 const f=foco();F.ang=[Math.atan(F.dx*C.vw/fw/f),Math.atan(F.dy*C.vh/fh/f)];F.t=t;return F}

/* lanterna do celular: ajuda a câmera a ver a mão no escuro */
export async function lanterna(v){try{const t=video.srcObject?.getVideoTracks?.()[0];if(!t?.getCapabilities?.().torch)return false;await t.applyConstraints({advanced:[{torch:v}]});C.torch=v;return true}catch{return false}}
