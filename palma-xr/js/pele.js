/* como a mão aparece: pele translúcida, ossos de verdade, contorno, preta... e acessórios */
import * as T from 'three';
import{R,bytes,cfg,lim,mix,V,PI,TAU,D2R,quadro}from'./nucleo.js';
import{tex as texCam,recorte,C}from'./camera.js';
import{M,monta}from'./maos.js';
const v3=()=>new T.Vector3(),NB=26,NO=21;
export const cenaPele=new T.Scene(),cenaOsso=new T.Scene();
{const h=new T.HemisphereLight(0xffffff,0x777788,1.6),d=new T.DirectionalLight(0xffffff,2.4);d.position.set(-.6,1,.8);cenaPele.add(h,d)}
export const GEO={};let D=null;
const I16=(b,e)=>{const a=new Int16Array(bytes(b).buffer),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]*e;return f},I8=b=>{const a=new Int8Array(bytes(b).buffer),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/127;return f};
export async function carrega(){D=await(await fetch(new URL('../dados/mao.json',import.meta.url))).json();
 for(const l of['right','left']){const g=D[l],P=[...I16(g.p,g.esc)],N=[...I8(g.nr)],B=[...bytes(g.b)],W=[...bytes(g.w)].map(x=>x/255),I=[...new Uint16Array(bytes(g.i).buffer)];const L=Array(P.length/3).fill(0);
  // antebraço: tubo que nasce dentro do pulso
  for(let i=0;i<P.length/3;i++){const y=P[i*3+1],t=Math.min(1,Math.max(0,(y-.05)/.028));if(t>0&&B[i*4]===0){const k=.5*t*t*(3-2*t);let m=0;for(let q=1;q<4;q++)if(W[i*4+q]<W[i*4+m])m=q;W[i*4+m]=0;let so=0;for(let q=0;q<4;q++)so+=W[i*4+q];for(let q=0;q<4;q++)W[i*4+q]*=(1-k)/(so||1);B[i*4+m]=25;W[i*4+m]=k}}
  const w=new T.Vector3(...g.j[0]),e=l==='right'?1:-1,nx=20,ny=7;const b0=P.length/3;// no repouso: dedos -y, costas = e*x, lado = z
  for(let j=0;j<=ny;j++){const t=j/ny,y=j?.004+t*.25:.004,rl=j?mix(.0258,.037,t**.9):.018,rn=mix(.0188,.032,t**.9)*(j?1:.7);for(let k=0;k<nx;k++){const a=k/nx*TAU,c=Math.cos(a),s=Math.sin(a);P.push(w.x+s*rn,w.y+(j?.022+(t-1/ny)*.26:.008),w.z+.0015+c*rl);N.push(s,0,c);const f=[1,.5,.86,1][Math.min(3,j)]*(j?1:0);B.push(25,0,0,0);W.push(f,1-f,0,0);L.push(t)}}
  for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){const a=b0+j*nx+k,b=b0+j*nx+(k+1)%nx;I.push(a,b,a+nx,b,b+nx,a+nx)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setAttribute('ob',new T.Float32BufferAttribute(B,4));q.setAttribute('op',new T.Float32BufferAttribute(W,4));q.setAttribute('lon',new T.Float32BufferAttribute(L,1));q.setIndex(I);GEO[l]=q}
 const g=D.osso,q=new T.BufferGeometry(),b=bytes(g.b),p=I16(g.p,g.esc),n=b.length,L=new Float32Array(n);const ant=new T.Vector3(...g.ant);for(let i=0;i<n;i++)if(b[i]===20)L[i]=Math.max(0,p[i*3]*ant.x+p[i*3+1]*ant.y+p[i*3+2]*ant.z)/.25;
 q.setAttribute('position',new T.BufferAttribute(p,3));q.setAttribute('normal',new T.BufferAttribute(I8(g.nr),3));q.setAttribute('ob',new T.Float32BufferAttribute(Float32Array.from(b),1));q.setAttribute('lon',new T.BufferAttribute(L,1));q.setIndex(new T.BufferAttribute(new Uint16Array(bytes(g.i).buffer),1));GEO.osso=q;
 preparaRepouso();GEO.bloco=blocos();for(const m of M)DES[m.i]=new Desenho()}
/* mão de blocos: placas claras sobre um miolo escuro, uma por osso, com folga nas juntas */
function blocos(){const o=REP.osso,j=o.j,P=[],N=[],B=[],L=[],I=[],lat=new T.Vector3().subVectors(j[17],j[5]).normalize(),x=v3(),y=v3(),z=v3(),q=v3(),c=v3();
 const cx=(k,A,dir,la,w0,w1,h,e0,e1,cl)=>{/* tronco chanfrado de A na direção dir */y.copy(dir).normalize();x.copy(la).addScaledVector(y,-la.dot(y)).normalize();z.crossVectors(x,y);const S=[[-1,-1],[1,-1],[1,1],[-1,1]],R=[[0,.80],[.09,1],[.91,1],[1,.80]],n0=P.length/3;const V=[];for(const[t,k_]of R){const w=mix(w0,w1,t)*k_,e=mix(e0[0],e0[1],t),d=mix(e1[0],e1[1],t)*(k_<1?.9:1);V.push(S.map(([a,b])=>c.copy(A).addScaledVector(y,h*t).addScaledVector(x,a*w).addScaledVector(z,e+b*d).toArray()))}
  const f=(a,b,d,e)=>{const n=P.length/3,u=new T.Vector3(...b).sub(q.set(...a)),v=new T.Vector3(...d).sub(q),m=v.cross(u).normalize();for(const p of[a,b,d,e]){P.push(...p);N.push(m.x,m.y,m.z);B.push(k);L.push(cl?-1:0)}I.push(n,n+2,n+1,n,n+3,n+2)};
  for(let t=0;t<3;t++)for(let i=0;i<4;i++){const u=(i+1)%4;f(V[t][i],V[t][u],V[t+1][u],V[t+1][i])}f(V[0][3],V[0][2],V[0][1],V[0][0]);f(V[3][0],V[3][1],V[3][2],V[3][3]);void n0};
 D.osso.bones.forEach((b,k)=>{if(b[0]==='s'){const A=j[b[1]],E=j[b[2]],d=v3().subVectors(E,A),l=d.length(),pol=b[1]<4,la=pol?o.n:lat,pt=b[2]%4===0,g=pol?.0098:b[1]>16?.0074:.0086,w=g*(1-.06*((b[1]-1)%4));const u=d.clone().normalize();cx(k,A.clone().addScaledVector(u,l*(pol&&b[1]===1?.25:-.02)),u,la,w*.62,w*.58,l*(pol&&b[1]===1?.75:1.04),[0,0],[.0055,.005],0);cx(k,A.clone().addScaledVector(u,l*(pol&&b[1]===1?.34:.13)),u,la,w,w*(pt?.82:.95),l*(pol&&b[1]===1?.56:pt?.98:.72),[0,0],[.0085,pt?.0062:.0078],1)}
  else if(b[0]==='p'){const m=v3().addVectors(j[5],j[17]).multiplyScalar(.5),d=v3().subVectors(m,j[0]),l=d.length(),u=d.clone().normalize();cx(k,j[0].clone().addScaledVector(u,l*.10),u,lat,.021,.036,l*.86,[0,0],[.0085,.0105],0);const nn=v3().crossVectors(lat,u).normalize();for(const s of[1,-1])cx(k,j[0].clone().addScaledVector(u,l*.22).addScaledVector(nn,s*.0085),u,lat,.0175,.029,l*.62,[0,0],[.0045,.0055],1);cx(k,j[0].clone().addScaledVector(u,-l*.18),u,lat,.017,.019,l*.24,[0,0],[.011,.011],0)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('ob',new T.Float32BufferAttribute(B,1));g.setAttribute('lon',new T.Float32BufferAttribute(L,1));g.setIndex(I);return g}

/* ---- matrizes: leva cada osso do repouso para a pose ---- */
const quad=(o,x,y,s)=>{// base: y = osso, x = lado da mão, z = costas
 o.y.copy(y).normalize();o.x.copy(x).addScaledVector(o.y,-x.dot(o.y)).normalize();o.z.crossVectors(o.x,o.y).multiplyScalar(s);return o};
const Q=()=>({x:v3(),y:v3(),z:v3()}),f0=Q(),f1=Q(),d0=v3(),d1=v3();
function leva(m,A0,B0,X0,A1,B1,X1,s,w,semEsc){d0.subVectors(B0,A0);d1.subVectors(B1,A1);quad(f0,X0,d0,1);quad(f1,X1,d1,s);const l=semEsc?w:mix(d1.length()/d0.length(),w,.0);const e=m.elements;
 const c=(a,b)=>f1.x.getComponent(a)*f0.x.getComponent(b)*w+f1.y.getComponent(a)*f0.y.getComponent(b)*l+f1.z.getComponent(a)*f0.z.getComponent(b)*w;
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)e[j*4+i]=c(i,j);e[3]=e[7]=e[11]=0;e[15]=1;for(let i=0;i<3;i++)e[12+i]=A1.getComponent(i)-(e[i]*A0.x+e[4+i]*A0.y+e[8+i]*A0.z)}
const REP={};
function preparaRepouso(){const V3=a=>new T.Vector3(...a);
 for(const l of['right','left'])REP[l]=D[l].j.map(V3);
 const o=D.osso;REP.osso={j:o.j.map(V3),mb:o.mb.map(V3),ant:V3(o.ant),n:V3(o.n)};
 // plano da palma no repouso
 const pl=(w,i,m)=>({w,i,m});REP.pR=pl(REP.right[0],REP.right[6],REP.right[21]);REP.pL=pl(REP.left[0],REP.left[6],REP.left[21]);REP.pO=pl(REP.osso.j[0],REP.osso.j[5],REP.osso.j[17])}
const t1=v3(),t2=v3(),t3=v3(),t4=v3(),lat=v3(),lat0=v3(),pn=v3(),cot=v3(),fim=v3();
/* ponto da palma em repouso -> pose */
function naPalma(out,pt,pl,p,s,w){t1.subVectors(pl.i,pl.w);t2.subVectors(pl.m,pl.w);t3.crossVectors(t1,t2).normalize();t4.subVectors(pt,pl.w);
 const a11=t1.dot(t1),a12=t1.dot(t2),a22=t2.dot(t2),b1=t4.dot(t1),b2=t4.dot(t2),det=a11*a22-a12*a12,u=(b1*a22-b2*a12)/det,v=(b2*a11-b1*a12)/det,h=t4.dot(t3);
 t1.subVectors(p[5],p[0]);t2.subVectors(p[17],p[0]);t3.crossVectors(t1,t2).normalize().multiplyScalar(s);return out.copy(p[0]).addScaledVector(t1,u).addScaledVector(t2,v).addScaledVector(t3,h*w)}
class Desenho{constructor(){this.bP=Array.from({length:NB},()=>new T.Matrix4());this.bO=Array.from({length:NO},()=>new T.Matrix4());this.w=1;this.ant=new T.Matrix4();this.antD=v3();this.malhas=[];this.estilo='';this.lado='';this.tin={value:new T.Vector4(1,1,1,0)};this.ac=new T.Group();this.ac.matrixAutoUpdate=false;cenaPele.add(this.ac);this.t=0}
 /* p: 21 pontos no mundo; origem: olho, para adivinhar o cotovelo */
 pose(p,lado,olho,giro,suave=true){const s=lado==='R'?1:-1,rp=REP[lado==='R'?'right':'left'],pl=lado==='R'?REP.pR:REP.pL;
  const wq=(p[0].distanceTo(p[9])/rp[0].distanceTo(rp[11])+p[5].distanceTo(p[17])/rp[6].distanceTo(rp[21]))/2;this.w=suave?mix(this.w,wq,.25):wq;const w=this.w;
  lat.subVectors(p[17],p[5]);lat0.subVectors(rp[21],rp[6]);const S=s;
  // pele: 25 juntas WebXR
  const m=(i,A0,B0,A1,B1,X0=lat0,X1=lat)=>leva(this.bP[i],A0,B0,X0,A1,B1,X1,1,w);
  leva(this.bP[0],rp[0],rp[11],lat0,p[0],p[9],lat,1,w);
  // polegar: o lado dele é a normal da palma
  const n0=t1.crossVectors(t2.subVectors(rp[6],rp[0]),t3.subVectors(rp[21],rp[0])).normalize().clone(),n1=t1.crossVectors(t2.subVectors(p[5],p[0]),t3.subVectors(p[17],p[0])).normalize().clone();
  for(let j=0;j<3;j++)leva(this.bP[1+j],rp[1+j],rp[2+j],n0,p[1+j],p[2+j],n1,1,w);this.bP[4].copy(this.bP[3]);
  for(let f=0;f<4;f++){const b=5+f*5,q=5+f*4;naPalma(fim,rp[b],pl,p,1,w);m(b,rp[b],rp[b+1],fim,p[q]);for(let j=0;j<3;j++)m(b+1+j,rp[b+1+j],rp[b+2+j],p[q+j],p[q+j+1]);this.bP[b+4].copy(this.bP[b+3])}
  // antebraço: segue a mão, puxando para o cotovelo
  cot.set(s*.2,-.42,-.02).applyQuaternion(giro).add(olho);t1.subVectors(p[0],p[9]).normalize();t2.subVectors(cot,p[0]).normalize();this.antD.copy(t1).multiplyScalar(.62).addScaledVector(t2,.38).normalize();
  const A=t3.copy(p[0]).addScaledVector(this.antD,.1).clone(),R0=t4.copy(rp[0]).setY(rp[0].y+.1).clone();leva(this.bP[25],rp[0],R0,lat0,p[0],A,lat,1,w,true);
  // ossos
  const o=REP.osso,j=o.j,so=s;lat0.subVectors(j[17],j[5]);const nO=o.n;
  for(let k=0;k<D.osso.bones.length;k++){const B=D.osso.bones[k],mt=this.bO[k];if(B[0]==='s'){const pol=B[1]<4;leva(mt,j[B[1]],j[B[2]],pol?nO:lat0,p[B[1]],p[B[2]],pol?n1:lat,pol?so:so,w)}
   else if(B[0]==='m'){const f=(B[1]-5)/4;naPalma(fim,o.mb[f],REP.pO,p,so,w);leva(mt,o.mb[f],j[B[1]],lat0,fim,p[B[1]],lat,so,w)}
   else if(B[0]==='p')leva(mt,j[0],j[9],lat0,p[0],p[9],lat,so,w,true);
   else{const C0=t2.copy(j[0]).addScaledVector(o.ant,.1);leva(mt,j[0],C0.clone(),lat0.clone(),p[0],A,lat,so,w,true)}}
  this.pulso=this.bP[25]}
 veste(lado){const e=lado==='L'&&cfg.maoE||cfg.mao,co=this.corFixa??((lado==='L'?cfg.corE:cfg.corD)||'');if(co!==this.co){this.co=co;const k=CTIN.set(co||'#fff');this.tin.value.set(k.r,k.g,k.b,co?1:0)}if(this.estilo===e&&this.lado===lado)return;this.estilo=e;this.lado=lado;for(const x of this.malhas){x.removeFromParent();x.material.dispose()}this.malhas=[];const g=GEO[lado==='R'?'right':'left'];
  const add=(cenaX,geo,mat,ord)=>{const m=new T.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=ord;cenaX.add(m);this.malhas.push(m);return m};
  (EST[e]||EST.esqueleto).faz(this,g,add,lado)}
 mostra(v){for(const m of this.malhas)m.visible=v;this.ac.visible=v}
 fora(){for(const m of this.malhas){m.removeFromParent();m.material.dispose()}this.ac.removeFromParent()}}
export const DES=[];const CTIN=new T.Color();

/* ---- materiais ---- */
export const UH={tempo:{value:0},cam:{value:texCam},kc:{value:new T.Vector2(1,1)},esp:{value:1},res:{value:new T.Vector2(1,1)},org:{value:new T.Vector2()},temCam:{value:0},arm:{value:new T.Vector2(.45,.98)}};
/* cor escolhida: guarda o claro e escuro do estilo e troca só a tinta */
const TINGE='uniform vec4 tin;vec3 tinge(vec3 c){float l=clamp(dot(c,vec3(.32,.52,.16)),0.,1.);return mix(c,tin.rgb*(.07+1.05*sqrt(l)*l+.22*l)+pow(l,4.)*.22,tin.a);}\n';
const VP=(n,extra='')=>`uniform mat4 B[${n}];uniform float infla;uniform vec2 res;attribute float lon;varying vec3 vN;varying vec3 vP;varying float vL;varying vec3 vO;${extra}`;
const pele=(frag,{infla=0,uni={},...o}={},des)=>new T.ShaderMaterial({uniforms:{B:{value:des.bP},tin:des.tin,infla:{value:infla},...UH,...uni},vertexShader:VP(NB,'attribute vec4 ob;attribute vec4 op;')+`void main(){mat4 m=B[int(ob.x)]*op.x+B[int(ob.y)]*op.y+B[int(ob.z)]*op.z+B[int(ob.w)]*op.w;vec4 p=m*vec4(position,1.);vN=normalize(mat3(m)*normal);vL=lon;vO=position;vec4 q=viewMatrix*p;vN=normalize(mat3(viewMatrix)*vN);vP=q.xyz;gl_Position=projectionMatrix*q;if(infla!=0.){vec2 d=(projectionMatrix*vec4(vN,0.)).xy;gl_Position.xy+=normalize(d+1e-6)*infla/res*2.*gl_Position.w;}}`,
 fragmentShader:TINGE+'uniform vec2 arm;uniform float tempo;uniform sampler2D cam;uniform vec2 kc,res,org;uniform float esp,temCam;varying vec3 vN,vP,vO;varying float vL;\nvec3 lin(vec3 c){return pow(c,vec3(2.2));}\nvec3 real(){vec2 n=(gl_FragCoord.xy-org)/res*2.-1.;return texture2D(cam,vec2(n.x*esp,n.y)*kc*.5+.5).rgb;}\n'+frag+'\n',transparent:true,...o});
const osso=(frag,{infla=0,uni={},...o}={},des)=>new T.ShaderMaterial({uniforms:{B:{value:des.bO},tin:des.tin,infla:{value:infla},...UH,...uni},vertexShader:VP(NO,'attribute float ob;')+'void main(){mat4 m=B[int(ob)];vec4 p=m*vec4(position,1.);vN=normalize(mat3(m)*normal);vL=lon;vO=position;vec4 q=viewMatrix*p;vN=normalize(mat3(viewMatrix)*vN);vP=q.xyz;gl_Position=projectionMatrix*q;if(infla!=0.){vec2 d=(projectionMatrix*vec4(vN,0.)).xy;gl_Position.xy+=normalize(d+1e-6)*infla/res*2.*gl_Position.w;}}',
 fragmentShader:TINGE+'uniform vec2 arm;uniform float tempo;varying vec3 vN,vP,vO;varying float vL;\nvec3 lin(vec3 c){return pow(c,vec3(2.2));}\n'+frag+'\n',...o});
const FIMC='\ngl_FragColor.rgb=tinge(gl_FragColor.rgb);\n#include <colorspace_fragment>\n';
/* o braço some aos poucos */
const SOME='float br=1.-smoothstep(arm.x,arm.y,vL);';
const prof=(d,g,add)=>add(cenaPele,g,pele('void main(){'+SOME+'if(br<.02)discard;gl_FragColor=vec4(0.);}',{colorWrite:false,side:T.DoubleSide,transparent:false,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp},d),0);
const cor=(d,g,add,frag,o={})=>add(cenaPele,g,pele('void main(){vec3 N=normalize(vN),W=normalize(-vP);if(dot(N,W)<0.)N=-N;float nv=clamp(dot(N,W),0.,1.);'+SOME+frag+FIMC+'}',{depthFunc:T.LessEqualDepth,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,...o},d),1);
/* linha em volta: a mão um pouco maior, só onde ela não está */
const linha=(d,g,add,px,c,a,ord=2)=>add(cenaPele,g,pele(`uniform vec3 co;uniform float al;void main(){${SOME}gl_FragColor=vec4(co,al*br);${FIMC}}`,{infla:px,uni:{co:{value:new T.Color(c)},al:{value:a}},depthTest:false,depthWrite:false,side:T.DoubleSide,stencilWrite:true,stencilRef:0,stencilFunc:T.EqualStencilFunc,stencilZPass:T.IncrementStencilOp},d),ord);
const linhas=(d,g,add,c='#ffffff',b='#cfe2ff',e=1)=>{linha(d,g,add,2.1*e,c,.98,2);linha(d,g,add,4.4*e,b,.42,3);linha(d,g,add,7*e,b,.18,4);linha(d,g,add,10.5*e,b,.08,5)};
const ossos=(d,add,l,frag,borda='#26262b',px=1.7,geo=GEO.osso)=>{const inv=l==='L';add(cenaOsso,geo,osso(`uniform vec3 co;void main(){if(vL>arm.y*.86)discard;gl_FragColor=vec4(co,1.);${FIMC}}`,{infla:px,uni:{co:{value:new T.Color(borda)}},side:inv?T.FrontSide:T.BackSide},d),0);add(cenaOsso,geo,osso('void main(){if(vL>arm.y*.86)discard;vec3 N=normalize(vN),W=normalize(-vP);float nv=clamp(dot(N,W),0.,1.);float lu=dot(N,normalize(vec3(-.35,.75,.55)));'+frag+FIMC+'}',{side:inv?T.BackSide:T.FrontSide},d),1)};
const BRANCO='float s=smoothstep(-.55,.25,lu);vec3 c=mix(vec3(.70,.71,.75),vec3(1.),s);c*=mix(.72,1.,smoothstep(.0,.42,nv));gl_FragColor=vec4(lin(c),1.);';
export const EST={
 esqueleto:{nome:'Esqueleto',faz(d,g,add,l){prof(d,g,add);cor(d,g,add,'float e=pow(1.-nv,2.6);vec3 c=mix(vec3(.60,.61,.64),vec3(.80,.82,.86),e);gl_FragColor=vec4(lin(c),(.50+.28*e)*br);');linha(d,g,add,1.3,'#55585f',.55);ossos(d,add,l,BRANCO)}},
 contorno:{nome:'Contorno',faz(d,g,add){prof(d,g,add);cor(d,g,add,'if(temCam>.5){vec3 c=real();gl_FragColor=vec4(c*.55,.92*br);}else gl_FragColor=vec4(lin(vec3(.05,.05,.07)),.55*br);');linhas(d,g,add)}},
 preta:{nome:'Preta',faz(d,g,add){prof(d,g,add);cor(d,g,add,'float e=pow(1.-nv,4.);gl_FragColor=vec4(lin(vec3(.012)+e*.05),br);');linha(d,g,add,1.8,'#ffffff',.9)}},
 transparente:{nome:'Transparente',faz(d,g,add){prof(d,g,add);cor(d,g,add,'float e=pow(1.-nv,2.2);vec3 H=normalize(W+normalize(vec3(-.4,.9,.5)));float s=pow(max(dot(N,H),0.),60.);vec3 c=mix(vec3(.75,.86,1.),vec3(1.),e)+s;gl_FragColor=vec4(lin(min(c,1.)),clamp(.07+.75*e+s*.8,0.,1.)*br);')}},
 real:{nome:'De verdade',faz(d,g,add){prof(d,g,add);cor(d,g,add,'if(temCam>.5)gl_FragColor=vec4(real(),br);else{float k=.45+.55*max(dot(N,normalize(vec3(-.3,.8,.5))),0.);gl_FragColor=vec4(lin(vec3(.86,.62,.49)*k),br);}')}},
 raiox:{nome:'Raio X',faz(d,g,add,l){prof(d,g,add);cor(d,g,add,'float e=pow(1.-nv,1.4);gl_FragColor=vec4(lin(mix(vec3(.02,.07,.16),vec3(.20,.55,.95),e)),(.72)*br);');linhas(d,g,add,'#9fdcff','#2f9bff',.8);ossos(d,add,l,'float e=pow(1.-nv,1.2);vec3 c=mix(vec3(.62,.86,1.),vec3(1.),e);gl_FragColor=vec4(lin(c),1.);','#0b3a66',1.2)}},
 neon:{nome:'Neon',faz(d,g,add){prof(d,g,add);cor(d,g,add,'float f=fract(vO.y*38.+vO.z*9.-tempo*.55),k=smoothstep(.0,.09,f)*smoothstep(.2,.1,f);vec3 a=.5+.5*cos(6.283*(vec3(0.,.33,.67)+vO.y*3.+tempo*.12));float e=pow(1.-nv,2.);gl_FragColor=vec4(lin(a*(.12+e*.9+k)),(.35+.6*max(e,k))*br);');linhas(d,g,add,'#ff7af0','#8a4bff',.9)}},
 ouro:{nome:'Ouro',faz(d,g,add){prof(d,g,add);cor(d,g,add,'vec3 r=reflect(-W,N);float b=r.y*.5+.5;float f=smoothstep(.40,.52,b)*.7+smoothstep(.72,.95,b)*.6+pow(max(dot(r,normalize(vec3(-.5,.6,.6))),0.),24.);vec3 c=mix(vec3(.34,.17,.03),vec3(1.,.78,.30),f)+vec3(.5,.42,.2)*pow(1.-nv,3.);gl_FragColor=vec4(lin(min(c,1.)),br);')}},
 lava:{nome:'Lava',faz(d,g,add){prof(d,g,add);cor(d,g,add,'vec3 q=vO*95.;float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*abs(sin(q.x+sin(q.y*1.3+tempo*.7)+sin(q.z*1.1-tempo*.5)));q=q.yzx*1.9+3.1;a*=.5;}float r=1.-smoothstep(.10,.34,n);float l=.35+.65*max(dot(N,normalize(vec3(-.3,.8,.5))),0.);vec3 c=vec3(.10,.07,.07)*l+mix(vec3(1.,.22,.02),vec3(1.,.85,.35),r)*r*(.8+.2*sin(tempo*3.));gl_FragColor=vec4(lin(min(c,1.)),br);');linha(d,g,add,3,'#ff5a1a',.35)}},
 blocos:{nome:'Blocos',faz(d,g,add,l){ossos(d,add,l,'float s=smoothstep(-.6,.5,lu);vec3 c=vL<-.5?mix(vec3(.60,.63,.70),vec3(.97,.98,1.),s):mix(vec3(.05,.055,.07),vec3(.17,.18,.22),s);c+=pow(1.-nv,4.)*.10;gl_FragColor=vec4(lin(min(c,1.)),1.);','#0b0d12',1.1,GEO.bloco)}},
 robo:{nome:'Robô',faz(d,g,add,l){prof(d,g,add);cor(d,g,add,'gl_FragColor=vec4(lin(vec3(.10,.12,.15)),(.34+.4*pow(1.-nv,2.))*br);');linha(d,g,add,1.2,'#2ff0d0',.6);ossos(d,add,l,'vec3 r=reflect(-W,N);float b=r.y*.5+.5;vec3 c=mix(vec3(.10,.12,.15),vec3(.80,.86,.92),smoothstep(.35,.9,b))+vec3(.1,.95,.8)*pow(1.-nv,3.)*.8;gl_FragColor=vec4(lin(min(c,1.)),1.);','#0a1013',1.4)}},
};
export const ORDEM=['esqueleto','contorno','preta','transparente','blocos','real','raiox','neon','ouro','lava','robo'];

/* ---- acessórios: presos no pulso e nos dedos ---- */
const metal=(c,r=.25)=>new T.MeshStandardMaterial({color:c,metalness:.9,roughness:r}),fosco=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r});
let amb=null;export const ambiente=t=>{amb=t;cenaPele.environment=t};
const mostrador=quadro(256,256);let minuto='';
function hora(){const n=new Date(),h=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');if(h===minuto)return;minuto=h;const g=mostrador.g;g.fillStyle='#05070c';g.fillRect(0,0,256,256);g.strokeStyle='#28e0c0';g.lineWidth=10;g.beginPath();g.arc(128,128,112,-PI/2,-PI/2+TAU*(n.getMinutes()/60));g.stroke();g.fillStyle='#fff';g.font='700 76px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(h,128,122);g.font='500 26px system-ui';g.fillStyle='#8fa3b8';g.fillText(n.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}),128,176);mostrador.t.needsUpdate=true}
export const ACES={
 relogio:{nome:'Relógio',faz(){const g=new T.Group();const al=new T.Mesh(new T.TorusGeometry(.031,.0055,10,40),fosco(0x15171c,.6));al.scale.set(1,.78,1.9);const cx=new T.Mesh(new T.CylinderGeometry(.0185,.0195,.009,36),metal(0xb9c0c8,.22));cx.rotation.x=PI/2;cx.position.set(0,.0275,0);cx.rotation.set(0,0,0);const v=new T.Mesh(new T.CircleGeometry(.0165,36),new T.MeshBasicMaterial({map:mostrador.t}));v.rotation.x=-PI/2;v.position.y=.0323;v.rotation.z=PI;const b=new T.Mesh(new T.CylinderGeometry(.003,.003,.006,12),metal(0xd8b25a));b.rotation.z=PI/2;b.position.set(.021,.0275,0);g.add(al,cx,v,b);g.userData={em:'pulso',d:.035};return g}},
 pulseira:{nome:'Pulseira',faz(){const g=new T.Group();const cs=['#ff4d6d','#ffd23f','#2ec4b6','#3a86ff','#8338ec'];for(let i=0;i<22;i++){const a=i/22*TAU,m=new T.Mesh(new T.SphereGeometry(.0052,12,10),fosco(cs[i%5],.35));m.position.set(Math.cos(a)*.0325,Math.sin(a)*.0255,0);g.add(m)}g.userData={em:'pulso',d:.058};return g}},
 anel:{nome:'Anel',faz(){const g=new T.Group();const a=new T.Mesh(new T.TorusGeometry(.0092,.0016,12,32),metal(0xf2c14e,.18));const p=new T.Mesh(new T.OctahedronGeometry(.0052),new T.MeshStandardMaterial({color:0x36e0ff,roughness:.05,metalness:.1,emissive:0x0a5a70}));p.position.y=.0125;g.add(a,p);g.userData={em:[13,14,.45]};return g}},
 garras:{nome:'Garras',faz(){const g=new T.Group();g.userData={em:'pontas'};for(let i=0;i<5;i++){const c=new T.Mesh(new T.ConeGeometry(.0062,.034,14),metal(0x8f98a6,.2));c.geometry.translate(0,.012,0);g.add(c)}return g}},
};
const x_=v3(),y_=v3(),z_=v3(),mt=new T.Matrix4();
function poeAces(d,m){const q=Object.keys(ACES).filter(k=>cfg.aces[k]).join();if(d.acK!==q){d.acK=q;d.ac.clear();for(const k of q.split(','))if(ACES[k])d.ac.add(ACES[k].faz())}
 const p=m.p,s=m.lado==='R'?1:-1;for(const g of d.ac.children){g.matrixAutoUpdate=false;const e=g.userData.em;
  if(e==='pulso'){z_.copy(d.antD);x_.subVectors(p[17],p[5]).multiplyScalar(-s);x_.addScaledVector(z_,-x_.dot(z_)).normalize();y_.crossVectors(z_,x_).normalize();if(y_.dot(m.palma)>0){y_.negate();x_.negate()}mt.makeBasis(x_,y_,z_);mt.scale(x_.setScalar(d.w));mt.setPosition(y_.copy(p[0]).addScaledVector(d.antD,g.userData.d*d.w));g.matrix.copy(mt)}
  else if(Array.isArray(e)){z_.subVectors(p[e[1]],p[e[0]]).normalize();y_.copy(m.palma).negate();y_.addScaledVector(z_,-y_.dot(z_)).normalize();x_.crossVectors(y_,z_);mt.makeBasis(x_,y_,z_);mt.scale(x_.setScalar(d.w));mt.setPosition(y_.lerpVectors(p[e[0]],p[e[1]],e[2]));g.matrix.copy(mt)}
  else{g.matrix.identity();[[3,4],[7,8],[11,12],[15,16],[19,20]].forEach(([a,b],i)=>{const c=g.children[i];c.matrixAutoUpdate=false;y_.subVectors(p[b],p[a]).normalize();x_.crossVectors(y_,m.palma).normalize();z_.crossVectors(x_,y_);mt.makeBasis(x_,y_,z_);mt.scale(x_.setScalar(d.w));mt.setPosition(p[b]);c.matrix.copy(mt)})}
  g.matrixWorldNeedsUpdate=true}}

/* ---- por quadro ---- */
let noQuarto=()=>false;export const quarto=f=>noQuarto=f;
export function passo(t,olho,giro){UH.tempo.value=t/1000;UH.temCam.value=C.ligada?1:0;{const q=noQuarto();UH.arm.value.set(q?.06:.45,q?(cfg.mao==='esqueleto'||cfg.mao==='raiox'||cfg.mao==='robo'?.8:.42):.98)}UH.esp.value=C.espelho?-1:1;hora();for(const m of M){const d=DES[m.i];if(!d)continue;if(!m.vis||m.oculta){d.mostra(false);continue}d.veste(m.lado);d.pose(m.p,m.lado,olho,giro,t-m.nasce>120);poeAces(d,m);d.mostra(true)}}
export function desenha(cam,o){const px=V.dpr;UH.res.value.set(o.w*px,o.h*px);UH.org.value.set(o.x*px,(V.H-o.y-o.h)*px);const k=recorte(cam);UH.kc.value.set(k[0],k[1]);if(!M[0].vis&&!M[1].vis)return;
 const e=Math.max(1,px*(o.h/420));for(const d of DES)for(const m of d.malhas){const u=m.material.uniforms.infla;if(m.userData.i0===undefined)m.userData.i0=u.value;u.value=m.userData.i0*e}
 R.clearDepth();R.clearStencil();R.render(cenaPele,cam);if(cenaOsso.children.some(x=>x.visible)){R.clearDepth();R.render(cenaOsso,cam)}}

/* ---- retratos dos estilos e dos sinais, tirados com a mão de verdade do app ---- */
export function retratos(lista,tam=220){const rt=new T.WebGLRenderTarget(tam*2,tam*2,{stencilBuffer:true,samples:4});rt.texture.colorSpace=T.SRGBColorSpace;const cam=new T.PerspectiveCamera(24,1,.01,5);const out={};const vis=M.map(m=>m.vis);const guardaE=cfg.mao;DES.forEach(d=>d.mostra(false));const d=new Desenho(),p=Array.from({length:21},v3),z=new T.Quaternion(),o0=v3();const px=new Uint8Array(tam*tam*16);
 const uc=UH.temCam.value;UH.temCam.value=0;UH.res.value.set(tam*2,tam*2);UH.org.value.set(0,0);UH.kc.value.set(1,1);
 for(const it of lista){cfg.mao=it.estilo||'esqueleto';d.corFixa=it.cor||'';monta(p,{dobra:it.dobra||[.1,.02,.0,.03,.06],pinca:it.pinca||0,lado:'R'});const q=new T.Quaternion().setFromEuler(new T.Euler(it.incl??-.12,it.vira??.0,it.rot??.0));for(const a of p)a.applyQuaternion(q);d.veste('R');d.pose(p,'R',o0.set(0,-.1,.5),z,false);d.mostra(true);
  cam.position.set(it.cx??-.012,it.cy??.075,it.dist??.62);cam.lookAt(it.cx??-.012,it.cy??.075,0);cam.updateMatrixWorld();for(const m of d.malhas){const u=m.material.uniforms.infla;m.userData.i0??=u.value;u.value=m.userData.i0*2}
  R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(cenaPele,cam);R.clearDepth();R.render(cenaOsso,cam);R.readRenderTargetPixels(rt,0,0,tam*2,tam*2,px);
  const c=document.createElement('canvas');c.width=c.height=tam*2;const g=c.getContext('2d'),im=g.createImageData(tam*2,tam*2);for(let y=0;y<tam*2;y++)for(let x=0;x<tam*2;x++){const a=((tam*2-1-y)*tam*2+x)*4,b=(y*tam*2+x)*4,al=px[a+3]/255||1;im.data[b]=Math.min(255,px[a]/al);im.data[b+1]=Math.min(255,px[a+1]/al);im.data[b+2]=Math.min(255,px[a+2]/al);im.data[b+3]=px[a+3]}g.putImageData(im,0,0);out[it.id]=c}
 R.setRenderTarget(null);rt.dispose();d.fora();cfg.mao=guardaE;UH.temCam.value=uc;M.forEach((m,i)=>m.vis=vis[i]);return out}
