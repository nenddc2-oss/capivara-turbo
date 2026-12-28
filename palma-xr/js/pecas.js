/* peças: modelos feitos de partes coladas numa malha só, móveis prontos (AI2-THOR) e textura desenhada */
import * as T from 'three';
import{quadro,rnd,PI,TAU}from'./nucleo.js';
const lixo=new T.Matrix4(),qq=new T.Quaternion(),ee=new T.Euler(),ps=new T.Vector3(),es=new T.Vector3(),cr=new T.Color();
/* um material para tudo: cor, aspereza, metal e brilho vêm de cada vértice */
export const MP=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:1.15});
MP.onBeforeCompile=s=>{s.vertexShader='attribute vec3 rm;varying vec3 vRM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=rm;');s.fragmentShader='varying vec3 vRM;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vRM.z;')};MP.customProgramCacheKey=()=>'peca';
/* caixa com quina arredondada */
export function cxr(w,h,d,r=.02,n=1){r=Math.min(r,w/2.01,h/2.01,d/2.01);const k=n*2+1,g=new T.BoxGeometry(1,1,1,k,k,k),p=g.attributes.position,N=g.attributes.normal,m=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],q=[],o=[];for(let a=0;a<3;a++){const s=Math.round((c[a]+.5)*k),l=s<=n?-1:1,t=s<=n?(n-s)/n:(s-n-1)/n;q[a]=l*(m[a]-r);o[a]=l*Math.tan(t*PI/4)}const e=Math.hypot(...o)||1;if(o[0]||o[1]||o[2]){N.setXYZ(i,o[0]/e,o[1]/e,o[2]/e);p.setXYZ(i,q[0]+o[0]/e*r,q[1]+o[1]/e*r,q[2]+o[2]/e*r)}else p.setXYZ(i,...q)}return g}
/* a normal das faces retas fica reta: o canto recebe a mistura */
export class Peca{constructor(){this.P=[];this.N=[];this.C=[];this.R=[];this.I=[];this.n=0}
 geo(g,cor,x=0,y=0,z=0,rx=0,ry=0,rz=0,{r=.6,m=0,e=0,s=1,sy=0,sz=0}={}){const p=g.attributes.position,n=g.attributes.normal,ix=g.index,v=ps;lixo.compose(ps.set(x,y,z).clone(),qq.setFromEuler(ee.set(rx,ry,rz)),es.set(s,sy||s,sz||s).clone());const nm=new T.Matrix3().getNormalMatrix(lixo);cr.set(cor);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(lixo);this.P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();this.N.push(v.x,v.y,v.z);this.C.push(cr.r,cr.g,cr.b);this.R.push(r,m,e)}if(ix)for(let i=0;i<ix.count;i++)this.I.push(ix.getX(i)+this.n);else for(let i=0;i<p.count;i++)this.I.push(i+this.n);this.n+=p.count;return this}
 cx(w,h,d,cor,x,y,z,o={}){return this.geo(cxr(w,h,d,o.q??Math.min(w,h,d)*.18),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 re(w,h,d,cor,x,y,z,o={}){return this.geo(new T.BoxGeometry(w,h,d),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 ci(a,b,h,cor,x,y,z,o={}){return this.geo(new T.CylinderGeometry(a,b,h,o.n||20,1,!!o.oco),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 es(a,cor,x,y,z,o={}){return this.geo(new T.SphereGeometry(a,o.n||18,o.n2||12),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 to(a,b,cor,x,y,z,o={}){return this.geo(new T.TorusGeometry(a,b,o.n2||8,o.n||24,o.arco||TAU),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 ca(a,h,cor,x,y,z,o={}){return this.geo(new T.CapsuleGeometry(a,h,6,o.n||16),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 to_(pts,cor,x,y,z,o={}){return this.geo(new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),o.n||24),cor,x,y,z,o.rx,o.ry,o.rz,o)}
 tubo(pts,a,cor,o={}){return this.geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),o.seg||18,a,o.n||8),cor,0,0,0,0,0,0,o)}
 fim(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));g.setAttribute('color',new T.Float32BufferAttribute(this.C,3));g.setAttribute('rm',new T.Float32BufferAttribute(this.R,3));g.setIndex(this.n>65535?new T.Uint32BufferAttribute(this.I,1):new T.Uint16BufferAttribute(this.I,1));this.P=this.N=this.C=this.R=this.I=null;return g}
 malha(s=true){const m=new T.Mesh(this.fim(),MP);m.castShadow=m.receiveShadow=s;return m}}
/* modelo guardado: faz uma vez, repete quantas quiser */
const feitas={};export const peca=(k,f)=>{const g=feitas[k]??=(()=>{const p=new Peca();f(p);const q=p.fim();q.userData.fica=true;return q})();const m=new T.Mesh(g,MP);m.castShadow=m.receiveShadow=true;return m};

/* ---- móveis e eletrodomésticos ---- */
const base=new URL('../dados/',import.meta.url).href;let D=null,B=null,texA=null,abr=null;const GEO={},mats=new Map();export const CX={};
export function carregaMoveis(){return abr??=(async()=>{const[j,b,im]=await Promise.all([fetch(base+'moveis.json').then(r=>r.json()),fetch(base+'moveis.bin').then(r=>r.arrayBuffer()),new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=base+'moveis.webp'})]);D=j;B=b;for(const k in D)CX[k]=D[k].slice(4);
  const S=256,N=24,A=new Uint8Array(S*S*4*N),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<N;i++){g.clearRect(0,0,S,S);g.drawImage(im,(i%4)*S,(i/4|0)*S,S,S,0,0,S,S);A.set(g.getImageData(0,0,S,S).data,i*S*S*4)}
  texA=new T.DataArrayTexture(A,S,S,N);texA.colorSpace=T.SRGBColorSpace;texA.wrapS=texA.wrapT=T.RepeatWrapping;texA.minFilter=T.LinearMipmapLinearFilter;texA.magFilter=T.LinearFilter;texA.generateMipmaps=true;texA.anisotropy=4;texA.needsUpdate=true})().catch(e=>{abr=null;throw e})}
const meio=h=>{const s=h>>15?-1:1,e=h>>10&31,f=h&1023;return e?s*2**(e-15)*(1+f/1024):s*2**-14*(f/1024)};
export function geoMovel(k){if(GEO[k])return GEO[k];const[v0,nv,i0,ni]=D[k],q=new DataView(B,v0,nv*20),P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3),A=new Float32Array(nv*4);
 for(let i=0;i<nv;i++){const o=i*20;for(let j=0;j<3;j++){P[i*3+j]=q.getInt16(o+j*2,true)/2500;N[i*3+j]=q.getInt8(o+8+j)/127;C[i*3+j]=q.getUint8(o+12+j)/255}A[i*4]=q.getUint8(o+6);A[i*4+1]=q.getUint8(o+7);A[i*4+2]=q.getUint8(o+11)/255;U[i*2]=meio(q.getUint16(o+16,true));U[i*2+1]=meio(q.getUint16(o+18,true))}
 const g=new T.BufferGeometry();for(const[n,a,z]of[['position',P,3],['normal',N,3],['uv',U,2],['cor',C,3],['dad',A,4]])g.setAttribute(n,new T.BufferAttribute(a,z));g.setIndex(new T.BufferAttribute(new Uint16Array(B.slice(i0,i0+ni*2)),1));g.userData.fica=true;return GEO[k]=g}
function matMovel(cor){if(mats.has(cor))return mats.get(cor);const m=new T.MeshStandardMaterial({side:T.DoubleSide}),u={uX:{value:texA},uC:{value:new T.Color(cor)}};m.userData.fica=true;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec3 cor;attribute vec4 dad;varying vec3 vCo;varying vec4 vDa;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCo=cor;vDa=dad;vU=uv;');
  s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray uX;uniform vec3 uC;varying vec3 vCo;varying vec4 vDa;varying vec2 vU;\n'+s.fragmentShader.replace('#include <map_fragment>','vec3 cc=pow(vCo,vec3(2.2));if(vDa.x<99.){vec4 tt=texture(uX,vec3(vU,floor(vDa.x+.5)));if(vDa.y>14.5&&vDa.y<15.5&&tt.a<.45)discard;cc*=tt.rgb*(vDa.x<20.5?1.25:1.);}if(vDa.y>15.5)cc*=uC;diffuseColor.rgb=cc;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.22,vDa.z);').replace('#include <emissivemap_fragment>','if(vDa.y<10.5)totalEmissiveRadiance+=vec3(1.,.72,.4)*1.6;')};
 m.customProgramCacheKey=()=>'movel';mats.set(cor,m);return m}
export function movel(k,cor=0xffffff,e=1){const m=new T.Mesh(geoMovel(k),matMovel(cor));m.scale.setScalar(e);m.castShadow=m.receiveShadow=true;return m}
/* armas: modelos de Quaternius (CC0), repintados */
let arm=null;const GA={};
export function carregaArmas(){return arm??=fetch(base+'armas.json').then(r=>r.json()).then(D=>{for(const k in D){const g=new T.BufferGeometry(),d=D[k],n=d.P.length/3,c=new Float32Array(n*3),rm=new Float32Array(n*3);const L=[];for(let i=0;i<n;i++){const q=d.C.slice(i*5,i*5+5);c.set(q.slice(0,3),i*3);rm[i*3]=q[3];rm[i*3+1]=q[4]}g.setAttribute('position',new T.Float32BufferAttribute(d.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.N,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('rm',new T.BufferAttribute(rm,3));g.setIndex(d.I);g.userData.fica=true;GA[k]=g}}).catch(e=>{arm=null;throw e})}
/* pinta: escuro vira a cor 1, claro vira a cor 2 */
export function arma(k,c1,c2){const id=k+c1+c2;let g=GA[id];if(!g){g=GA[id]=GA[k].clone();const c=g.attributes.color=GA[k].attributes.color.clone(),a=new T.Color(c1),b=new T.Color(c2),rm=g.attributes.rm=GA[k].attributes.rm.clone();const lu=i=>c.getX(i)*.3+c.getY(i)*.6+c.getZ(i)*.1,L=[];for(let i=0;i<c.count;i++)L.push(lu(i));const O=[...L].sort((x,y)=>x-y),me=O[O.length*(k==='38'?.42:.5)|0],P=g.attributes.position;for(let i=0;i<c.count;i++){const l=L[i],cano=k==='38'?P.getY(i)>.028&&P.getZ(i)<.12:P.getY(i)>.02&&P.getZ(i)<.42&&P.getZ(i)>-.05,q=cano?b:l>me?new T.Color('#8d949e'):a,s=.85+Math.min(.3,l);c.setXYZ(i,q.r*s,q.g*s,q.b*s);rm.setXYZ(i,.38,.15,0)}g.userData.fica=true}const m=new T.Mesh(g,MP);m.castShadow=true;return m}

/* textura de chão, parede e madeira, com sujeira */
export function pintura(w,h,f,{rx=1,ry=1,grao=14}={}){const q=quadro(w,h);f(q.g,w,h);if(grao){const n=w*h/260;for(let i=0;i<n;i++){q.g.fillStyle=Math.random()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.06)';const s=rnd(1,3.5);q.g.fillRect(rnd(w),rnd(h),s*rnd(1,3),s)}}q.t.wrapS=q.t.wrapT=T.RepeatWrapping;q.t.repeat.set(rx,ry);q.t.needsUpdate=true;return q.t}
export function manchas(g,w,h,n,c='0,0,0',a=.08){for(let i=0;i<n;i++){const x=rnd(w),y=rnd(h),r=rnd(w*.02,w*.16),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},${a*rnd(.4,1)})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}}
