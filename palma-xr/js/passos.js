/* passos: o corpo de quem anda sobe e desce num ritmo certinho. Lê o acelerômetro do celular (com a gravidade) e diz se a pessoa está andando */
export class Passos{
 constructor(){this.passos=0;this.vel=0;this.andando=false;this.zera()}
 zera(){this.med=9.81;this.a1=this.a2=0;this.env=.6;this.pico=0;this.sobe=false;this.vale=0;this.cad=0;this.ult=-1e9;this.fila=[];this.t=0;this.tAnda=0;this.giro=0}
 /* n = tamanho da aceleração; t em milésimos. Devolve true quando conta um passo */
 le(n,t,w=0){let dt=(t-this.t)/1000;this.t=t;if(!(dt>0)||dt>.4){this.med=n;this.a1=this.a2=0;return false}dt=Math.max(.002,dt);/* w = giro em graus por segundo: balançar a cabeça não é passo */this.giro+=(w-this.giro)*(1-Math.exp(-dt/.35));
  this.med+=(n-this.med)*(1-Math.exp(-dt/.9));const k=1-Math.exp(-dt*2*Math.PI*3.2);this.a1+=(n-this.med-this.a1)*k;this.a2+=(this.a1-this.a2)*k;const v=this.a2;this.v=v;
  this.env*=Math.exp(-dt/1.6);const th=Math.max(.28,this.env*.42);let foi=false;
  if(!this.sobe){this.vale=Math.min(this.vale,v);if(v>th&&this.vale<-th*.35){this.sobe=true;this.pico=v;this.tp=t}}
  else if(v>this.pico){this.pico=v;this.tp=t}else if(v<this.pico*.35){this.sobe=false;const f=this.pico-this.vale;this.env=Math.max(this.env,Math.min(this.pico,3));this.vale=v;foi=this.conta(this.tp,f)}
  if(this.andando&&t-this.ult>Math.max(620,this.cad*1.75)){this.andando=false;this.vel=0;this.fila=[]}
  return foi}
 conta(t,f){const d=t-this.ult;if(d<270)return false;this.ult=t;if(d>880||f<.55||this.giro>95){this.fila=f<.55?[]:[{f,d:0}];return false}
  const u=this.fila[this.fila.length-1];if(u&&u.d&&(d/u.d>1.75||d/u.d<.57)||u&&(f/u.f>3.6||f/u.f<.28)){this.fila=[{f,d:0}];return false}
  this.fila.push({f,d});if(this.fila.length>5)this.fila.shift();const D=this.fila.filter(x=>x.d);if(D.length<2)return false;
  const m=D.reduce((a,x)=>a+x.d,0)/D.length;this.cad=m;if(!this.andando){this.andando=true;this.tAnda=t;this.passos+=2}this.passos++;this.vel=Math.min(2.1,Math.max(.7,560/m*1.05));return true}}
