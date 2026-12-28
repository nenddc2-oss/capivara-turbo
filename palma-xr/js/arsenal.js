/* arsenal: mais de cem modelos grátis (CC0), guardados em grupos que só baixam quando a página da parede aparece */
import*as T from'three';import{MP}from'./pecas.js';
const base=new URL('../dados/armas/',import.meta.url).href;
export const A={};let L=null,pL=null;const G={},tx={};
const abreZip=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return new Response(new Blob([await r.arrayBuffer()]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
export const lista=()=>pL??=fetch(base+'lista.json').then(r=>r.json()).then(j=>{L=j;for(const g in j)for(const w of j[g]){w.g=g;A[w.id]=w}return j}).catch(e=>{pL=null;throw e});
const textura=(n,cor)=>tx[n]??=(()=>{const t=new T.TextureLoader().load(base+n+'.webp');t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;if(cor)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
const geo=(b,o,v,i,h,uv)=>{const g=new T.BufferGeometry(),P=new Float32Array(v*3),N=new Float32Array(v*3);let q=o;if(uv){g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b.slice(q,q+v*8)),2));q+=v*8}
 const p=new Int16Array(b.slice(q,q+v*6));q+=v*6;for(let k=0;k<v*3;k++)P[k]=p[k]/32767*h[k%3];const I=new Uint16Array(b.slice(q,q+i*2));q+=i*2;const n=new Int8Array(b,q,v*3);q+=v*3;for(let k=0;k<v*3;k++)N[k]=n[k]/127;
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(I,1));
 if(!uv){const c=new Uint8Array(b,q,v*5),C=new Float32Array(v*3),R=new Float32Array(v*3);for(let k=0;k<v;k++){for(let j=0;j<3;j++)C[k*3+j]=(c[k*5+j]/255)**2;const r=c[k*5+3],br=r===1;R[k*3]=br?.4:r/255;R[k*3+1]=c[k*5+4]/255;R[k*3+2]=br?1.3:0}g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('rm',new T.BufferAttribute(R,3))}
 g.userData.fica=true;return g};
export const grupo=g=>G[g]??=(async()=>{await lista();const b=await abreZip(base+g+'.bin');for(const w of L[g]){if(w.pt)w.partes=w.pt.map(p=>{const m=new T.MeshStandardMaterial({map:textura(p.t+'_c',1),roughnessMap:textura(p.t+'_r'),metalness:p.m??1,roughness:p.r??1,envMapIntensity:1.5});m.metalnessMap=m.roughnessMap;m.userData.fica=true;return[geo(b,p.o,p.v,p.i,w.h,1),m]});else w.partes=[[geo(b,w.o,w.v,w.i,w.h),MP]]}return true})().catch(e=>{delete G[g];throw e});
export const LISTA=()=>L,tem=g=>!!L?.[g]?.[0]?.partes;
export const pronto=id=>!!A[id]?.partes;
export function modelo(id){const w=A[id],g=new T.Group();for(const[q,m]of w.partes){const o=new T.Mesh(q,m);o.castShadow=true;g.add(o)}return g}
