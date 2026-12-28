/* base: desenho 3D, olhos, sons e utilidades */
import * as T from 'three';
export const PI=Math.PI,TAU=PI*2,D2R=PI/180;
export const lim=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ap=(a,b,v,dt)=>a+(b-a)*(1-Math.exp(-v*dt)),suave=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)},volta=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),esc=l=>l[Math.random()*l.length|0];
export const guarda={le(k,d){try{const v=localStorage.getItem('palma-'+k);return v==null?d:JSON.parse(v)}catch{return d}},poe(k,v){try{localStorage.setItem('palma-'+k,JSON.stringify(v))}catch{}}};
export const cfg=Object.assign({mao:'esqueleto',aces:{},cenario:'quarto',fovCam:66,vol:.7,escala:1,ipd:.063,mao2:false,lente:0,mira:false,nome:''},guarda.le('cfg',{}));
/* lentes já ajustadas no Quarto VR valem aqui também */
{let q={};try{q=JSON.parse(localStorage.getItem('vr-cfg')||'{}')||{}}catch{}const n=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;/* medidas do visor: iguais às do Cardboard, sem traço no meio */if(cfg.lenteOk!==3){Object.assign(cfg,{escala:1,lado:0,alt:0,curva:.28,traco:false,lenteOk:3})}}
/* a sala nova vira o lugar de começo, uma vez só; quem escolher outro cenário fica com o que escolheu */if(!cfg.salaOk){cfg.salaOk=1;cfg.cenario='sala'}
/* andar é com a mão em L; os passos de verdade ficam desligados até a pessoa ligar */if(!cfg.andaOk){cfg.andaOk=1;cfg.passos=false}
export const salva=()=>guarda.poe('cfg',cfg);

export const tela=document.getElementById('gl');
export const R=new T.WebGLRenderer({canvas:tela,alpha:true,antialias:true,stencil:true,powerPreference:'high-performance',premultipliedAlpha:true});
R.autoClear=false;R.setClearColor(0,0);R.outputColorSpace=T.SRGBColorSpace;
export const cena=new T.Scene();          // mundo
export const palco=new T.Group();cena.add(palco); // jogos e casa
export const V={estereo:false,rodando:false,W:1,H:1,dpr:1,olhos:[],qualidade:1,abre:1};
const camE=new T.PerspectiveCamera(60,1,.03,200),camD=new T.PerspectiveCamera(60,1,.03,200);
export const cabeca=new T.Object3D();cena.add(cabeca);    // posição e giro da cabeça
export function mede(){
 V.W=innerWidth;V.H=innerHeight;V.dpr=Math.min(V.estereo?1.6:1.75,devicePixelRatio||1)*V.qualidade;
 R.setPixelRatio(V.dpr);R.setSize(V.W,V.H,false);
 if(V.estereo){/* desenha cada olho num quadrado e depois o visor entorta; o lugar final de cada imagem fica em V.visor */const l=Math.min(V.W/2,V.H),r=Math.min(.412*V.H,V.W*.2465)*cfg.escala,d=Math.max(V.W*.1955,Math.min(r,V.W*.2465)+V.W*.0025)+cfg.lado/2,cy=lim(V.H*.538,r,Math.max(r,V.H-r))+cfg.alt;V.olhos=[0,1].map(i=>({i,x:i*l,y:0,w:l,h:l,cam:i?camD:camE,dx:(i?1:-1)*cfg.ipd/2}));V.visor=[0,1].map(i=>({cx:V.W/2+(i?1:-1)*d,cy,r}))}
 else V.olhos=[{i:0,x:0,y:0,w:V.W,h:V.H,cam:camE,dx:0}];
}
addEventListener('resize',mede);
/* ponto da imagem do olho (-1 a 1) para a tela do celular, e o caminho de volta; é a conta da curva da lente */
V.paraTela=(o,x,y)=>{if(!V.estereo)return[o.x+(x+1)/2*o.w,o.y+(1-y)/2*o.h];const v=V.visor[o.i],k=cfg.curva,s=Math.hypot(x,y);let r=s;for(let i=0;i<8;i++)r-=(r*(1+k*r*r)-s*(1+k))/(1+3*k*r*r);const f=s?r/s:0;return[v.cx+x*f*v.r,v.cy-y*f*v.r]};
V.doOlho=(px,py)=>{if(!V.estereo){const o=V.olhos[0];return{o,x:(px-o.x)/o.w*2-1,y:1-(py-o.y)/o.h*2}}const o=V.olhos[px<V.W/2?0:1],v=V.visor[o.i],k=cfg.curva,x=(px-v.cx)/v.r,y=(v.cy-py)/v.r,f=(1+k*(x*x+y*y))/(1+k);return{o,x:x*f,y:y*f}};
/* direção no mundo de um toque na tela */
V.raio=(px,py,out=new T.Vector3())=>{const{o,x,y}=V.doOlho(px,py),ty=Math.tan(o.cam.fov*D2R/2);return out.set(x*ty*o.cam.aspect,y*ty,-1).normalize().applyQuaternion(cabeca.quaternion)};
export const luz={ceu:new T.HemisphereLight(0xffffff,0x8a8478,1.5),sol:new T.DirectionalLight(0xffffff,2)};
luz.sol.position.set(1.5,3,2);cena.add(luz.ceu,luz.sol);

/* ---- sons feitos na hora, sem arquivo ---- */
let ac=null,bus=null,ruido=null;
export const som={
 get ac(){return ac},get bus(){return bus},
 liga(){try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();if(!bus){bus=ac.createGain();bus.gain.value=cfg.vol;const c=ac.createDynamicsCompressor();bus.connect(c);c.connect(ac.destination);ruido=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch{}},
 volume(v){cfg.vol=lim(v,0,1);if(bus)bus.gain.value=cfg.vol;salva()},
 nota(f=600,{d=.12,v=.12,t='sine',f2=0,em=0,at=.004,pan=0}={}){if(!ac||!bus)return;const q=ac.currentTime+em,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,q);if(f2)o.frequency.exponentialRampToValueAtTime(f2,q+d);g.gain.setValueAtTime(.0001,q);g.gain.linearRampToValueAtTime(v,q+at);g.gain.exponentialRampToValueAtTime(.0001,q+d);let s=g;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);s=p}o.connect(g);s.connect(bus);o.start(q);o.stop(q+d+.02)},
 chiado({d=.2,v=.15,f=1200,q=1,f2=0,tipo='bandpass',em=0,at=.004}={}){if(!ac||!bus)return;const t=ac.currentTime+em,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;s.loop=true;b.type=tipo;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(bus);s.start(t,Math.random()*.5);s.stop(t+d+.02)},
 clique(){som.nota(820,{d:.06,v:.1});som.nota(1320,{d:.07,v:.06,em:.02})},passa(){som.nota(1300,{d:.035,v:.045})},pega(){som.nota(260,{d:.09,v:.14,f2:380})},solta(){som.nota(380,{d:.1,v:.12,f2:240})},
 bom(){[523,659,784,1047].forEach((f,i)=>som.nota(f,{d:.22,v:.1,em:i*.07,t:'triangle'}))},ruim(){som.nota(220,{d:.3,v:.16,f2:110,t:'sawtooth'})},
};
export const vibra=n=>{try{navigator.vibrate?.(n)}catch{}};

export function bytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
/* textura desenhada */
export function quadro(w,h,mip=true){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=4;return{c,g:c.getContext('2d'),t}}
export const ouvintes={passo:[]};

/* reflexo para metal e vidro: um estúdio simples, feito uma vez */
let refl=null;export function reflexo(){if(refl)return refl;const s=new T.Scene(),g=new T.SphereGeometry(10,24,16);s.add(new T.Mesh(g,new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float y=normalize(p).y;gl_FragColor=vec4(mix(mix(vec3(.16,.15,.16),vec3(.42,.45,.52),smoothstep(-.4,.15,y)),vec3(.75,.8,.9),smoothstep(.1,.9,y)),1.);}'})));for(const[x,y,z,w,h,i]of[[-4,5,-3,4,2,9],[5,4,2,2,4,7],[0,7,3,5,2,8],[3,1,-6,1,3,4]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 const P=new T.PMREMGenerator(R);refl=P.fromScene(s,.03).texture;P.dispose();cena.environment=refl;cena.environmentIntensity=.55;return refl}
