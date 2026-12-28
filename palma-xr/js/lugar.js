/* onde a pessoa está no quarto, só com a câmera e o giroscópio.
   O giro vem sempre do sensor. A posição só sai da comparação com fotos do lugar onde a tela foi presa: sem uma foto que bata, ela fica como estava, então o erro não se acumula ao virar e andar.
   A câmera sozinha não sabe o tamanho das coisas: a distância das paredes (FUNDO) é um palpite e a medida é aproximada */
export const FUNDO=2.1,LW=160;
const PR=4,PN=9,GR=7,GN=15,CW=40;
const inv3=(q,v,o)=>{const x=-q[0],y=-q[1],z=-q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);o[0]=v[0]+w*a+y*c-z*b;o[1]=v[1]+w*b+z*a-x*c;o[2]=v[2]+w*c+x*b-y*a;return o},gira=(q,v,o)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);o[0]=v[0]+w*a+y*c-z*b;o[1]=v[1]+w*b+z*a-x*c;o[2]=v[2]+w*c+x*b-y*a;return o};
function resolve(A,b,n=6){for(let i=0;i<n;i++){for(let j=0;j<=i;j++){let s=A[i*n+j];for(let k=0;k<j;k++)s-=A[i*n+k]*A[j*n+k];if(i===j){if(s<=0)return false;A[i*n+i]=Math.sqrt(s)}else A[i*n+j]=s/A[j*n+j]}}for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=A[i*n+k]*b[k];b[i]=s/A[i*n+i]}for(let i=n-1;i>=0;i--){let s=b[i];for(let k=i+1;k<n;k++)s-=A[k*n+i]*b[k];b[i]=s/A[i*n+i]}return true}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),angQ=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3])));
export class Lugar{
 constructor(){this.zera()}
 zera(){this.p=[0,0,0];this.F=[];this.t=0;this.q=null;this.n=0;this.firme=false;this.sem=0;this.bons=0;this.vistos=0;this.tF=0;this.cand=null;this.at=.0}
 /* g: imagem cinza (Float32), w x h, f: foco em pontos, q: giro da cabeça [x,y,z,w], t em ms; tapa: [x0,y0,x1,y1] da mão */
 le(g,w,h,f,q,t,{tapa=null}={}){const dt=Math.min(.2,Math.max(.001,(t-this.t)/1000));this.t=t;this.n++;let om=0;if(this.q)om=angQ(q,this.q)/dt;this.q=q.slice();this.om=om=Math.max(om,(this.om||0)*.6);this.info='';
  /* girando depressa a imagem sai borrada e atrasada: não vale */if(om>1.1)return this.segura('giro');
  if(tapa&&(Math.min(w,tapa[2])-Math.max(0,tapa[0]))*(Math.min(h,tapa[3])-Math.max(0,tapa[1]))>w*h*.45)return this.segura('mão');
  const ni=this.nitidez(g,w,h);if(!this.F.length){if(om<.25&&ni>2.2)this.guarda(g,w,h,f,q,tapa,ni);return this.F.length?(this.firme=true):this.segura('liso')}
  const fr=gira(q,[0,0,-1],[0,0,0]);const P=this.F.map(k=>({k,a:Math.acos(Math.max(-1,Math.min(1,fr[0]*k.d[0]+fr[1]*k.d[1]+fr[2]*k.d[2])))})).filter(o=>o.a<.62).sort((a,b)=>a.a+dist(a.k.p,this.p)*.35-b.a-dist(b.k.p,this.p)*.35);
  if(!P.length)return this.segura('longe');if(ni<P[0].k.ni*.3)return this.segura('borrão');
  /* seguindo: compara com a foto mais perto, em volta de onde a pessoa estava */
  if(this.firme||this.sem<4){for(const o of P.slice(0,2)){const r=this.bate(g,w,h,f,q,o.k,this.p,om>.5?8:5,.05+1.3*dt*(1+this.sem),tapa,o.a);if(r&&dist(r.p,this.p)<.07+1.8*dt*(1+this.sem)){this.aceita(r,o,g,w,h,f,q,tapa,ni,om,t);return true}}}
  this.segura('procura');
  /* perdido: compara a imagem toda, miudinha, com as fotos guardadas e só acredita se der o mesmo lugar duas vezes */
  if(om<.6&&this.n%4===0){let m=null;for(const o of P.slice(0,3)){const e=this.procura(g,w,h,f,q,o.k);if(e&&(!m||e.n>m.e.n))m={o,e}}
   if(m){const r=this.bate(g,w,h,f,q,m.o.k,m.e.p,9,.5,tapa,m.o.a,true);if(r&&dist(r.p,this.F[0].p)<3.5){const c=this.cand;if(c&&t-c.t<900&&dist(c.p,r.p)<.22){this.cand=null;this.aceita(r,m.o,g,w,h,f,q,tapa,ni,om,t);this.voltou=t;return true}this.cand={p:r.p,t}}}}
  return false}
 segura(m){this.firme=false;this.sem++;this.info=m;return false}
 aceita(r,o,g,w,h,f,q,tapa,ni,om,t){this.p=r.p;this.firme=true;this.sem=0;this.bons=r.ok;this.vistos=r.de;this.info='ok';
  /* foto nova só de lugar bem conhecido, com a mão quieta: é ela que deixa ir mais longe sem perder o fio */
  if(this.F.length<14&&om<.3&&r.ok>=14&&r.ok>=r.de*.6&&t-this.tF>250&&ni>o.k.ni*.6){let da=9,dp=9;for(const k of this.F){const a=angQ(q,k.q),d=dist(k.p,this.p);if(a<.3&&d<.42)return;void da;void dp}this.guarda(g,w,h,f,q,tapa,ni,r)}}
 nitidez(g,w,h){let s=0,n=0;for(let y=4;y<h-4;y+=4)for(let x=4;x<w-4;x+=3){const p=y*w+x;s+=Math.abs(g[p+1]-g[p-1])+Math.abs(g[p+w]-g[p-w]);n++}return s/n}
 mini(g,w,h){const k=w/CW,H=Math.floor(h/k),o=new Float32Array(CW*H);for(let y=0;y<H;y++)for(let x=0;x<CW;x++){let s=0;for(let j=0;j<k;j++){let p=(y*k+j)*w+x*k;for(let i=0;i<k;i++)s+=g[p+i]}o[y*CW+x]=s/(k*k)}return o}
 guarda(g,w,h,f,q,tapa,ni,r){const cx=(w-1)/2,cy=(h-1)/2,GX=10,GY=6,cw=w/GX,ch=h/GY,L=[],th=r?r.th:[0,0,0];const pai=r?r.k:null;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){let m=0,mx=0,my=0;const x0=Math.max(8,Math.ceil(i*cw)),x1=Math.min(w-9,(i+1)*cw),y0=Math.max(8,Math.ceil(j*ch)),y1=Math.min(h-9,(j+1)*ch);for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){if(tapa&&x>tapa[0]-4&&x<tapa[2]+4&&y>tapa[1]-4&&y<tapa[3]+4)continue;let a=0,b=0,c=0;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const p=(y+v)*w+x+u,dx=g[p+1]-g[p-1],dy=g[p+w]-g[p-w];a+=dx*dx;b+=dx*dy;c+=dy*dy}const e=(a+c-Math.sqrt((a-c)*(a-c)+4*b*b))/2;if(e>m){m=e;mx=x;my=y}}
   if(m<3200)continue;const G=new Float32Array(GN*GN);for(let y=0;y<GN;y++)for(let x=0;x<GN;x++)G[y*GN+x]=g[(my+y-GR)*w+mx+x-GR];L.push({m,u:mx,v:my,g:G})}
  if(L.length<10)return;L.sort((a,b)=>b.m-a.m);const Q=q.slice(),p=this.p.slice();
  /* o acerto pequeno do giro entra na foto, para ela ficar no mesmo mundo da primeira */const c=[0,0,0];const k={q:Q,p,ni,d:gira(q,[0,0,-1],[0,0,0]),L:L.slice(0,44),mini:null,W:w,H:h,f};for(const m of k.L){let x=(m.u-cx)/f,y=-(m.v-cy)/f,z=-1;const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const d=gira(q,[x-(th[2]*y-th[1]*z),y-(th[0]*z-th[2]*x),z-(th[1]*x-th[0]*y)],[0,0,0]);
   /* distância: a do ponto parecido na foto de antes, vista de onde a pessoa está agora */let D=FUNDO;if(pai){let b=.012,ac=null;for(const o of pai.L){c[0]=o.x[0]-p[0];c[1]=o.x[1]-p[1];c[2]=o.x[2]-p[2];const n=Math.hypot(...c),e=1-(c[0]*d[0]+c[1]*d[1]+c[2]*d[2])/n;if(e<b){b=e;ac=n}}if(ac==null){const N=pai.L.map(o=>dist(o.x,p)).sort((a,b)=>a-b);ac=N[N.length>>1]}D=Math.max(.8,Math.min(5,ac))}
   m.x=d.map((v,i)=>p[i]+v*D);m.z=-z*D;m.D=D}
  k.mini=this.mini(g,w,h);this.F.push(k);this.tF=this.t;return k}
 /* imagem toda em 40 pontos de largura: acha de quanto ela cresceu e andou em relação à foto */
 procura(g,w,h,f,q,k){const A=k.mini,B=this.mn===this.n?this.mb:(this.mn=this.n,this.mb=this.mini(g,w,h)),W=CW,H=A.length/W,fk=f*CW/w,cx=(W-1)/2,cy=(H-1)/2,c=inv3(q,k.d,[0,0,0]);if(c[2]>-.3)return null;const u0=-c[0]/c[2]*fk,v0=c[1]/c[2]*fk;let m=-1,best=null;const nota=(s,dx,dy,pas)=>{let n=0,a=0,b=0,aa=0,bb=0,ab=0;for(let y=0;y<H;y+=pas){const yb=Math.round(cy+(y-cy)*s+dy);if(yb<0||yb>=H)continue;for(let x=0;x<W;x+=pas){const xb=Math.round(cx+(x-cx)*s+dx);if(xb<0||xb>=W)continue;const p=A[y*W+x],r=B[yb*W+xb];n++;a+=p;b+=r;aa+=p*p;bb+=r*r;ab+=p*r}}if(n*pas*pas<W*H*.34)return-1;const va=aa-a*a/n,vb=bb-b*b/n;return va<n*12||vb<n*12?-1:(ab-a*b/n)/Math.sqrt(va*vb)};
  for(const s of[.62,.74,.87,1,1.15,1.33,1.55])for(let dy=-4;dy<=4;dy+=2)for(let dx=-14;dx<=14;dx+=2){const n=nota(s,u0+dx,v0+dy,2);if(n>m){m=n;best=[s,dx,dy]}}
  if(m<.5)return null;const[s0,x0,y0]=best;for(const s of[s0*.94,s0,s0*1.06])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const n=nota(s,u0+x0+dx,v0+y0+dy,1);if(n>m){m=n;best=[s,x0+dx,y0+dy]}}if(m<.62)return null;
  /* tamanho e deslocamento viram posição: a parede ficou a D/s de distância */const N=k.L.map(o=>o.D).sort((a,b)=>a-b),D=N[N.length>>1],z=D/best[0],ray=gira(q,[(u0+best[1])/fk,-(v0+best[2])/fk,-1],[0,0,0]);return{n:m,p:[0,1,2].map(i=>k.p[i]+k.d[i]*D-ray[i]*z)}}
 /* pontos da foto k na imagem de agora: devolve a posição que explica a maioria deles */
 bate(g,w,h,f,q,k,P,R,sp,tapa,an,larga=false){const cx=(w-1)/2,cy=(h-1)/2,c=[0,0,0],r=[0,0,0],V=[];for(const m of k.L){r[0]=m.x[0]-P[0];r[1]=m.x[1]-P[1];r[2]=m.x[2]-P[2];inv3(q,r,c);if(c[2]>-.25)continue;const u=cx-c[0]/c[2]*f,v=cy+c[1]/c[2]*f;if(u<5||v<5||u>w-6||v>h-6||tapa&&u>tapa[0]&&u<tapa[2]&&v>tapa[1]&&v<tapa[3])continue;const s=m.z/-c[2];if(s<.4||s>2.6)continue;V.push({m,u,v,s})}
  if(V.length<9)return null;const A=[];for(const o of V)if(this.acha(g,w,h,o,R))A.push(o);if(A.length<8||A.length<V.length*.35)return null;
  /* o deslocamento do meio (mediana) tira o erro do giro antes da conta */const md=a=>a.sort((x,y)=>x-y)[a.length>>1],mu=md(A.map(o=>o.a-o.u)),mv=md(A.map(o=>o.b-o.v));const X=P.slice(),th=[0,0,0],sr=.012+an*.1;void mu;void mv;let ok=0;
  const x2=q[0],y2=q[1],z2=q[2],w2=q[3],Rt=[1-2*(y2*y2+z2*z2),2*(x2*y2+w2*z2),2*(x2*z2-w2*y2),2*(x2*y2-w2*z2),1-2*(x2*x2+z2*z2),2*(y2*z2+w2*x2),2*(x2*z2+w2*y2),2*(y2*z2-w2*x2),1-2*(x2*x2+y2*y2)],H=new Float64Array(36),b=new Float64Array(6),J=new Float64Array(12);let er=0;
  for(let it=0;it<9;it++){H.fill(0);b.fill(0);ok=0;er=0;const lm=it<2?5:it<4?2.5:1.3,ba=dist(X,k.p);for(const o of A){r[0]=o.m.x[0]-X[0];r[1]=o.m.x[1]-X[1];r[2]=o.m.x[2]-X[2];inv3(q,r,c);const x=c[0]+(th[2]*c[1]-th[1]*c[2]),y=c[1]+(th[0]*c[2]-th[2]*c[0]),z=c[2]+(th[1]*c[0]-th[0]*c[1]);if(z>-.15)continue;const iz=1/z,eu=o.a-(cx-x*iz*f),ev=o.b-(cy+y*iz*f),e=Math.hypot(eu,ev),/* quem não sabe a distância pesa menos conforme a pessoa se afasta da foto */sg=.8+.16*f*ba/o.m.D,n=e/sg,wt=(n<lm?1:n<lm*4?lm/n:0)/(sg*sg);if(n<2.2){ok++;er+=e}if(!wt)continue;
    const du=[-f*iz,0,f*x*iz*iz],dv=[0,f*iz,-f*y*iz*iz];for(let i=0;i<3;i++){J[i]=-(du[0]*Rt[i]+du[2]*Rt[6+i]);J[6+i]=-(dv[1]*Rt[3+i]+dv[2]*Rt[6+i])}
    J[3]=du[2]*-c[1];J[4]=du[0]*-c[2]+du[2]*c[0];J[5]=du[0]*c[1];J[9]=dv[1]*c[2]+dv[2]*-c[1];J[10]=dv[2]*c[0];J[11]=dv[1]*-c[0];
    for(let i=0;i<6;i++){b[i]+=wt*(J[i]*eu+J[6+i]*ev);for(let j=0;j<=i;j++)H[i*6+j]+=wt*(J[i]*J[j]+J[6+i]*J[6+j])}}
   const w1=1/(sp*sp),w3=1/(sr*sr);for(let i=0;i<3;i++){/* a altura quase não muda: ninguém voa */const wy=i===1?Math.max(w1,60):w1;H[i*7]+=wy;b[i]+=wy*((i===1&&wy>w1?this.F[0].p[1]:P[i])-X[i]);H[(i+3)*7]+=w3;b[i+3]-=w3*th[i]}
   if(!resolve(H,b))return null;for(let i=0;i<3;i++){X[i]+=b[i];th[i]+=b[i+3]}if(Math.abs(b[0])+Math.abs(b[1])+Math.abs(b[2])<2e-4)break}
  if(!X.every(isFinite)||ok<(larga?10:7)||ok<A.length*(larga?.62:.5)||Math.hypot(...th)>sr*3.2)return null;return{p:X,th,ok,de:V.length,k,er:er/ok}}
 acha(g,w,h,o,R){const G=o.m.g,s=1/o.s,T=this._t??=new Float32Array(81);let mt=0;for(let j=-PR,k=0;j<=PR;j++)for(let i=-PR;i<=PR;i++,k++){let x=GR+i*s,y=GR+j*s;x=x<0?0:x>GN-1.001?GN-1.001:x;y=y<0?0:y>GN-1.001?GN-1.001:y;const a=x|0,b=y|0,fx=x-a,fy=y-b,p=b*GN+a;mt+=T[k]=(G[p]*(1-fx)+G[p+1]*fx)*(1-fy)+(G[p+GN]*(1-fx)+G[p+GN+1]*fx)*fy}mt/=81;let vt=0;for(let k=0;k<81;k++){T[k]-=mt;vt+=T[k]*T[k]}if(vt<300)return false;
  const nota=(x,y)=>{if(x<PR||y<PR||x>=w-PR||y>=h-PR)return-1;let s=0,s2=0,st=0;for(let j=-PR,k=0;j<=PR;j++){let p=(y+j)*w+x-PR;for(let i=0;i<PN;i++,k++,p++){const v=g[p];s+=v;s2+=v*v;st+=v*T[k]}}const va=s2-s*s/81;return va<200?-1:st/Math.sqrt(va*vt)};
  const X=Math.round(o.u),Y=Math.round(o.v);let m=-1,mx=0,my=0;for(let y=-R;y<=R;y+=2)for(let x=-R;x<=R;x+=2){const n=nota(X+x,Y+y);if(n>m){m=n;mx=x;my=y}}const ax=mx,ay=my;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const n=nota(X+ax+x,Y+ay+y);if(n>m){m=n;mx=ax+x;my=ay+y}}
  if(m<.72)return false;const x=X+mx,y=Y+my,n0=nota(x,y),l=nota(x-1,y),r=nota(x+1,y),u=nota(x,y-1),d=nota(x,y+1),sub=(a,b,c)=>{const q=a-2*b+c;return q<0?Math.max(-.5,Math.min(.5,.5*(a-c)/q)):0};o.a=x+sub(l,n0,r);o.b=y+sub(u,n0,d);return true}
}
