/* lugares: o quarto de verdade pela câmera, ou um cenário desenhado */
import * as T from 'three';
import{cena,luz,V,cfg,salva,PI,TAU,quadro,lim,mix,rnd}from'./nucleo.js';
import{C,fundo}from'./camera.js';import{sala,passo as passoSala}from'./sala.js';
export const CH=-1.5;const pai=new T.Group();cena.add(pai);
const U={t:{value:0}};
export const ceu=(frag)=>{const m=new T.Mesh(new T.SphereGeometry(90,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}float es(vec3 v,float k,float q){vec3 a=abs(v);vec2 p=a.x>a.y&&a.x>a.z?v.yz/a.x:a.y>a.z?v.xz/a.y+9.:v.xy/a.z+19.;p*=k;vec2 i=floor(p);float r=h(i);if(r<q)return 0.;vec2 c=vec2(h(i+3.1),h(i+7.7))*.6+.2;return smoothstep(.09,.0,length(fract(p)-c))*(r-q)/(1.-q);}
void main(){vec3 v=normalize(d);vec3 c;${frag}gl_FragColor=vec4(lin(clamp(c,0.,1.)),1.);
#include <colorspace_fragment>
}`}));m.renderOrder=-90;return m};
const mad=(c1,c2,w=1024,h=1024,tab=8)=>{const q=quadro(w,h),g=q.g;for(let i=0;i<tab;i++){const y=i*h/tab,s=rnd(.86,1.08);let x=-rnd(w*.6);while(x<w){const l=rnd(w*.45,w*.8);g.fillStyle=c1;g.fillRect(x,y,l,h/tab);g.globalAlpha=1-s*.8+.1;g.fillStyle=c2;g.fillRect(x,y,l,h/tab);for(let k=0;k<46;k++){g.globalAlpha=rnd(.03,.13);g.fillStyle=Math.random()<.7?c2:'#fff';g.fillRect(x+rnd(l),y+rnd(h/tab),rnd(40,300),rnd(1,3))}g.globalAlpha=.6;g.fillStyle='rgba(0,0,0,.65)';g.fillRect(x+l-2,y,3,h/tab);x+=l}g.globalAlpha=.6;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,y,w,3);g.globalAlpha=1}q.t.wrapS=q.t.wrapT=T.RepeatWrapping;q.t.needsUpdate=true;return q.t};
const caixa=(g,m,x,y,z,a,b,c,ry=0)=>{const q=new T.Mesh(new T.BoxGeometry(a,b,c),m);q.position.set(x,y,z);q.rotation.y=ry;g.add(q);return q};
export const CEN={
 sala:{nome:'Sala do Mirante',sub:'lareira, rede e a baía no fim da tarde',cor:['#ff9a5a','#3a2350'],luz:[.62,.35,0xffc7a0,0x6a4a3a],faz(g){sala(g,{ceu,mad})}},
 quarto:{nome:'Seu quarto',sub:'a câmera mostra tudo em volta',cor:['#6b7280','#374151'],luz:[1.5,2]},
 orbita:{nome:'Órbita',sub:'uma nave com janela para a Terra',cor:['#0b1a3a','#3aa0ff'],luz:[1.1,2.2,0xbfd8ff],faz(g){
   g.add(ceu(`c=vec3(.004,.006,.014);float s=es(v,46.,.955)+es(v.zxy,90.,.965)*.7;c+=s*vec3(.95,.97,1.);c+=vec3(.05,.03,.09)*fb(v.xy*3.+v.z)*smoothstep(-.2,.8,v.y);
   vec3 o=normalize(vec3(0.,-.70,-.72));float a=dot(v,o),R=.655;float b=acos(a),r=acos(R);if(b<r){vec3 q=normalize(v-o*a);float k=b/r;vec3 n=normalize(o*-1.*sqrt(max(0.,1.-k*k))*-1.+q*k);vec2 u=vec2(atan(n.x,-n.z)*2.2+t*.006,n.y*3.2);float ter=smoothstep(.50,.56,fb(u*1.5+3.)),nu=smoothstep(.46,.78,fb(u*2.6+vec2(t*.008,2.)));vec3 mar=mix(vec3(.02,.16,.38),vec3(.05,.34,.58),fb(u*4.)),sol=mix(vec3(.24,.36,.15),vec3(.66,.52,.32),fb(u*5.+9.));c=mix(mar,sol,ter);c=mix(c,vec3(.97),nu*.92);float lu=clamp(dot(n,normalize(vec3(.5,.6,.45)))*1.1+.35,.06,1.);c*=lu;c=mix(c,vec3(.35,.65,1.),pow(k,7.)*.8);}else c+=vec3(.22,.52,1.)*exp(-(b-r)*22.)*.95;`));
   const cl=new T.MeshStandardMaterial({color:0xe9ecf0,roughness:.45}),es=new T.MeshStandardMaterial({color:0x2a2f3a,roughness:.6}),me=new T.MeshStandardMaterial({color:0x9aa3b0,roughness:.35,metalness:.7}),lu=new T.MeshBasicMaterial({color:0xd6ff3f}),fri=new T.MeshBasicMaterial({color:0xbfe4ff});
   const ch=mad('#6d4a30','#3a2414');ch.repeat.set(3,3);const c=new T.Mesh(new T.CircleGeometry(4.4,64),new T.MeshStandardMaterial({map:ch,roughness:.42}));c.rotation.x=-PI/2;c.position.y=CH;g.add(c);
   // parede curva com janelão na frente (abertura de -75 a 75 graus)
   const ab=1.32;const par=(r,y0,y1,a0,a1,m)=>{const q=new T.Mesh(new T.CylinderGeometry(r,r,y1-y0,48,1,true,a0,a1-a0),m);m.side=T.DoubleSide;q.position.y=(y0+y1)/2;g.add(q);return q};// ângulo 0 = +z
   par(4.3,CH,-.75,PI-ab,PI+ab,cl);par(4.22,-.80,-.70,PI-ab,PI+ab,me);par(4.3,1.75,2.5,PI-ab,PI+ab,cl);par(4.22,1.70,1.78,PI-ab,PI+ab,fri);par(4.3,CH,2.5,-(PI-ab),PI-ab,cl);par(4.24,CH+.02,CH+.12,0,TAU,es);par(4.25,.95,1.0,-(PI-ab),PI-ab,lu);
   for(const a of[-ab,-ab/3,ab/3,ab]){const q=caixa(g,me,-Math.sin(a)*4.22,.5,-Math.cos(a)*4.22,.09,2.6,.12,a)}
   const t=new T.Mesh(new T.CircleGeometry(4.4,48),cl);t.rotation.x=PI/2;t.position.y=2.5;g.add(t);for(let i=0;i<8;i++){const a=i/8*TAU+.2;const q=new T.Mesh(new T.CylinderGeometry(.16,.16,.03,20),fri);q.position.set(Math.sin(a)*2.7,2.48,Math.cos(a)*2.7);g.add(q)}
   // sofá baixo e mesinha
   for(const s of[-1,1]){const k=new T.Group();caixa(k,es,0,CH+.2,0,1.5,.24,.62);caixa(k,cl,0,CH+.36,.02,1.42,.12,.56);caixa(k,cl,0,CH+.6,.28,1.42,.42,.12);k.position.set(s*2.75,0,-1.4);k.rotation.y=-s*1.15;g.add(k)}
   const ms=new T.Mesh(new T.CylinderGeometry(.42,.36,.06,36),es);ms.position.set(0,CH+.42,-2.55);g.add(ms);const pe=new T.Mesh(new T.CylinderGeometry(.06,.18,.42,20),me);pe.position.set(0,CH+.2,-2.55);g.add(pe)}},
 praia:{nome:'Pôr do sol',sub:'um deck na beira do mar',cor:['#ff9a5a','#5b3a8c'],luz:[1.25,2.3,0xffb27a],faz(g){
   g.add(ceu(`float y=v.y;vec3 a=vec3(1.,.62,.32),b=vec3(.93,.38,.42),e=vec3(.27,.24,.52);c=mix(a,b,smoothstep(0.,.22,y));c=mix(c,e,smoothstep(.16,.75,y));vec3 S=normalize(vec3(-.18,.085,-1.));float s=dot(v,S);c+=vec3(1.,.75,.4)*pow(max(s,0.),380.)*2.;c+=vec3(1.,.5,.2)*pow(max(s,0.),14.)*.35;
   float nu=fb(vec2(v.x/(y+.16)*1.1+t*.006,v.z/(y+.16)*1.1));c=mix(c,vec3(1.,.72,.62)*mix(.75,1.15,pow(max(s,0.),3.)),smoothstep(.5,.85,nu)*.65*smoothstep(.01,.2,y));
   float mt=.035+.075*fb(vec2(atan(v.x,-v.z)*3.2+4.,1.))*smoothstep(.35,1.2,abs(atan(v.x,-v.z)+.18));if(y<mt&&y>-.01)c=mix(vec3(.24,.16,.32),c,.22);
   if(y<0.){vec2 p=v.xz/-y;float w=fb(p*vec2(1.2,3.)+vec2(0.,t*.35))+.5*fb(p*vec2(3.,8.)-vec2(t*.2,0.));vec3 m=mix(vec3(.15,.16,.34),vec3(.85,.45,.38),pow(1.+y,6.));m+=vec3(1.,.66,.36)*smoothstep(.78,1.02,w)*smoothstep(.45,.0,abs(v.x+.18*-v.z*1.)/( .16+abs(y)))*1.1;m*=.8+.35*w;c=m;}`));
   const ch=mad('#9a6a42','#54331c');ch.repeat.set(2,2);const c=new T.Mesh(new T.PlaneGeometry(6,5),new T.MeshStandardMaterial({map:ch,roughness:.75}));c.rotation.x=-PI/2;c.position.set(0,CH,.4);g.add(c);const m=new T.MeshStandardMaterial({color:0x6b4428,roughness:.8}),co=new T.MeshStandardMaterial({color:0xe9d9b6,roughness:.9});
   for(let i=0;i<7;i++){caixa(g,m,-3+i,CH+.4,-2.05,.09,.85,.09)}caixa(g,m,0,CH+.84,-2.05,6.2,.07,.13);for(const y of[.28,.56])caixa(g,co,0,CH+y,-2.05,6,.022,.022);
   for(const s of[-1,1]){caixa(g,m,s*3,CH+1.35,-2.05,.12,2.7,.12);caixa(g,m,s*3,CH+1.35,2.6,.12,2.7,.12)}caixa(g,m,0,CH+2.7,-2.05,6.3,.12,.12);
   // varal de luzes
   const lz=new T.MeshBasicMaterial({color:0xffe2a0}),geo=new T.SphereGeometry(.035,12,10);const pts=[];for(let i=0;i<=16;i++){const u=i/16,x=-3+6*u,y=CH+2.62-Math.sin(u*PI)*.35;pts.push(new T.Vector3(x,y,-1.95));if(i%2){const b=new T.Mesh(geo,lz);b.position.set(x,y-.05,-1.95);g.add(b)}}g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.006,5),m))}},
 neon:{nome:'Cidade neon',sub:'telhado de noite, no alto',cor:['#2a0b4f','#ff3fa4'],luz:[1.0,1.6,0xc9b2ff],faz(g){
   g.add(ceu(`float y=v.y,an=atan(v.x,-v.z);c=mix(vec3(.36,.10,.42),vec3(.03,.03,.10),smoothstep(-.05,.6,y));c+=es(v,50.,.96)*.7*smoothstep(.1,.5,y);vec2 L=vec2(an-.55,y-.42);float l=length(L);c=mix(c,vec3(.98,.93,.82)*(.86+.14*n(L*40.)),smoothstep(.075,.072,l));c+=vec3(.7,.5,.8)*exp(-l*9.)*.25;
   for(int k=0;k<3;k++){float q=float(k),es2=9.+q*7.;float i=floor(an*es2+q*13.),f=fract(an*es2+q*13.);float H=(.42-q*.14)*pow(h(vec2(i,q+2.)),1.6)+.03-.02*q;H=k==0?H*.55+.02:H;if(y<H&&f>.04&&f<.96){vec3 pr=mix(vec3(.10,.05,.19),vec3(.03,.025,.07),q/2.);vec2 j=vec2(f*(6.-q),(y+1.)*(70.-q*22.));vec2 ij=floor(j),fj=fract(j);float ac=step(.62,h(ij+i*3.7+q));float jn=step(.22,fj.x)*step(fj.x,.8)*step(.3,fj.y)*step(fj.y,.78);vec3 lz=mix(vec3(1.,.75,.35),h(vec2(i,9.))>.6?vec3(1.,.25,.65):vec3(.25,.85,1.),step(.55,h(ij*1.7+i)));c=pr+lz*ac*jn*(.35+.3*q);if(H-y<.006)c+=(h(vec2(i,5.))>.5?vec3(1.,.2,.6):vec3(.2,.9,1.))*.8;}}
   c=mix(c,vec3(.45,.12,.45),smoothstep(.02,-.16,y)*.9);`));
   const q=quadro(512,512),x=q.g;x.fillStyle='#17131f';x.fillRect(0,0,512,512);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.5?255:0},${rnd()<.5?200:0},255,${rnd(.02,.06)})`;x.fillRect(rnd(512),rnd(512),rnd(1,30),rnd(1,3))}x.strokeStyle='rgba(255,63,164,.55)';x.lineWidth=5;x.strokeRect(0,0,512,512);q.t.wrapS=q.t.wrapT=T.RepeatWrapping;q.t.repeat.set(5,5);q.t.needsUpdate=true;
   const c=new T.Mesh(new T.PlaneGeometry(6,6),new T.MeshStandardMaterial({map:q.t,roughness:.3,metalness:.3}));c.rotation.x=-PI/2;c.position.y=CH;g.add(c);const b=new T.MeshStandardMaterial({color:0x231d33,roughness:.6}),r=new T.MeshBasicMaterial({color:0xff3fa4}),a=new T.MeshBasicMaterial({color:0x35e6ff});for(let i=0;i<4;i++){const k=new T.Group();caixa(k,b,0,CH+.4,-3,6.1,.8,.16);caixa(k,i%2?r:a,0,CH+.83,-3,6.1,.035,.05);k.rotation.y=i*PI/2;g.add(k)}
   const v=new T.MeshStandardMaterial({color:0x3d8a4a,roughness:.8,side:T.DoubleSide});for(const s of[-1,1]){const p=new T.Group();const va=new T.Mesh(new T.CylinderGeometry(.24,.18,.45,24),b);va.position.y=CH+.22;p.add(va);for(let i=0;i<9;i++){const f=new T.Mesh(new T.PlaneGeometry(.12,.95,1,6),v);const P=f.geometry.attributes.position;for(let j=0;j<P.count;j++){const t=P.getY(j)/.95+.5;P.setZ(j,t*t*.35);P.setX(j,P.getX(j)*Math.sin(t*2.6+.3))}f.geometry.translate(0,.47,0);f.geometry.computeVertexNormals();f.position.y=CH+.42;f.rotation.y=i*TAU/9;p.add(f)}p.position.set(s*2.3,0,-2.2);g.add(p)}}},
};
export const CORDEM=['sala','quarto','orbita','praia','neon'];
const feito={};export const est={atual:'',escondido:false};
export function poe(id,grava=true){if(!CEN[id])id='quarto';if(grava){cfg.cenario=id;salva()}est.atual=id;for(const k in feito)feito[k].visible=k===id&&!est.escondido;if(CEN[id].faz&&!feito[id]){const g=feito[id]=new T.Group();CEN[id].faz(g);pai.add(g);g.visible=!est.escondido}ilumina(...CEN[id].luz)}
export function ilumina(c,s,cor=0xffffff,ch=0x8a8478){luz.ceu.intensity=c;luz.ceu.color.set(cor);luz.ceu.groundColor.set(ch);luz.sol.intensity=s;luz.sol.color.set(cor)}
/* a casa e os jogos grandes escondem o cenário */
export function esconde(v){est.escondido=v;for(const k in feito)feito[k].visible=!v&&k===est.atual;if(!v)ilumina(...CEN[est.atual].luz)}
export const passa=()=>est.atual==='quarto'&&!est.escondido&&C.ligada;
export function passo(t){U.t.value=t/1000;if(est.atual==='sala'&&!est.escondido)passoSala(t);fundo.visible=passa()}
