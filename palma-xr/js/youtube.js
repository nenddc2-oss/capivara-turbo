/* YouTube: lista, busca e o vídeo de verdade preso na tela */
import * as T from 'three';
import{TV,ui,vai,avisa,rr,txt,par,icone,COR,LG,AL,sujo,botoes,buraco}from'./tela.js';
import{V,som,lim,guarda}from'./nucleo.js';
import{ganchos}from'./principal.js';
import{ouve,voz,para}from'./voz.js';
const P=TV.paginas,$=i=>document.getElementById(i);
const FONTES=['https://api.piped.private.coffee'];let inv=null;
const Y={itens:[],car:false,erro:'',aba:'Em alta',busca:'',cache:{},capas:{},atual:null,vol:70,ruins:new Set()};
const ABAS=['Em alta','Jogos','Futebol','Música','Minecraft','Animação'],TERMO={Jogos:'gameplay brasil',Futebol:'gols da rodada','Música':'musica brasileira 2026',Minecraft:'minecraft brasil','Animação':'animação curta dublado'};
const LIVRES=['aqz-KE-bpKQ','eRsGyueVLvQ','R6MlUcmOul8','WhWc3b3KhnY','_cMxraX_5RE'];
const js=async(u,ms=9000)=>{const r=await fetch(u,{signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(r.status);return r.json()};
const deP=l=>(l||[]).filter(v=>/watch\?v=/.test(v.url||'')).map(v=>({id:v.url.split('v=')[1].slice(0,11),t:String(v.title||''),c:String(v.uploaderName||''),d:v.duration>0?v.duration:0,vivo:v.duration===-1,curto:!!v.isShort}));
const deI=l=>(l||[]).filter(v=>v.videoId).map(v=>({id:v.videoId,t:String(v.title||''),c:String(v.author||''),d:v.lengthSeconds||0,vivo:!!v.liveNow}));
async function procura(q){for(const b of FONTES)try{const j=await js(b+(q?'/search?filter=videos&q='+encodeURIComponent(q):'/trending?region=BR'));const l=deP(Array.isArray(j)?j:j.items);if(l.length)return l}catch{}
 if(!inv)try{const j=await js('https://api.invidious.io/instances.json?sort_by=api,type');inv=j.filter(x=>x[1].api&&x[1].cors&&x[1].type==='https').map(x=>x[1].uri).slice(0,4)}catch{inv=[]}
 for(const b of inv)try{const l=deI(await js(b+(q?'/api/v1/search?type=video&region=BR&q='+encodeURIComponent(q):'/api/v1/trending?region=BR')));if(l.length)return l}catch{}
 throw Error('nada')}
const idDe=s=>(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/.exec(s)||/^([\w-]{11})$/.exec(s.trim())||[])[1];
const nomeDe=async id=>{try{return await js('https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v='+id)}catch{return null}};
async function carrega(aba,busca=''){Y.aba=busca?'':aba;Y.busca=busca;TV.rola=0;const k=busca||aba;if(Y.cache[k]){Y.itens=Y.cache[k];Y.erro='';sujo();return}Y.car=true;Y.erro='';Y.itens=[];sujo();
 try{let l=await procura(busca||TERMO[aba]||'');l=l.filter(v=>!v.vivo&&!v.curto);Y.itens=Y.cache[k]=l.slice(0,48)}catch{Y.erro=busca?'A busca do YouTube não respondeu agora. Dá para colar o link de um vídeo na lupa.':'A lista do YouTube não respondeu agora. Estes vídeos livres funcionam, ou cole um link na lupa.';if(!busca){const l=await Promise.all(LIVRES.map(async id=>{const j=await nomeDe(id);return j&&{id,t:j.title,c:j.author_name,d:0}}));Y.itens=l.filter(Boolean)}}
 Y.car=false;sujo()}
const capa=id=>{let c=Y.capas[id];if(!c){c=Y.capas[id]=new Image();c.crossOrigin='anonymous';c.onload=()=>{c.ok=1;if(TV.pag==='youtube')sujo()};c.src=`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}return c.ok?c:null};
const dura=s=>{const h=s/3600|0,m=(s%3600)/60|0,q=String(Math.floor(s%60)).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${q}`:`${m}:${q}`};
export function pesquisa(s){s=s.trim();if(!s)return;const id=/[/=]/.test(s)&&idDe(s);if(id){nomeDe(id).then(j=>toca({id,t:j?.title||'Vídeo',c:j?.author_name||''}));return}vai('youtube');carrega('',s)}
/* digitar com o teclado do celular */
const fm=$('txt'),tx=$('tx');let depois=null;
export function digita(ph,f){depois=f;tx.placeholder=ph;tx.value='';fm.style.display='flex';setTimeout(()=>tx.focus(),30)}
fm.addEventListener('submit',e=>{e.preventDefault();const s=tx.value;fm.style.display='none';tx.blur();depois?.(s)});tx.addEventListener('keydown',e=>e.stopPropagation());
export function falaBusca(){if(!voz.tem){avisa('Este navegador não ouve a voz. Use o teclado.');return}avisa('Pode falar o que quer ver…',8000);ouve(s=>avisa(s,8000),(s,e)=>{if(s)pesquisa(s);else avisa(e==='not-allowed'?'O microfone não foi liberado':'Não ouvi nada')})}
P.youtube={abre(){if(!Y.itens.length&&!Y.car)carrega('Em alta')},sai(){para()},
 desenha(g){const w=374,h=300,x0=60,y0=208,cols=3;const lin=Math.ceil(Y.itens.length/cols);TV.rolaMax=Math.max(0,lin*h-(AL-y0-20));
  g.save();g.beginPath();g.rect(0,y0-14,LG,AL-y0+4);g.clip();
  if(Y.car)txt(g,'Buscando vídeos…',LG/2,450,32,COR.fraco,500,'center');if(Y.erro)par(g,Y.erro,x0,y0+22,1160,26,'#ffc6a8');const dy=Y.erro?80:0;
  Y.itens.forEach((v,i)=>{const x=x0+(i%cols)*(w+19),y=y0+dy+Math.floor(i/cols)*h-TV.rola;if(y>AL||y+h<y0-14)return;const vis=y+60>y0;const e=vis&&y<AL-40?ui.area('v'+v.id,x,Math.max(y,y0-14),w,Math.min(h-14,AL-y),()=>toca(v)):{};const c=capa(v.id),hh=210;g.save();g.beginPath();g.roundRect(x,y,w,hh,20);g.fillStyle=COR.cart;g.fill();g.clip();if(c)g.drawImage(c,x,y,w,hh);if(Y.ruins.has(v.id)){g.fillStyle='rgba(10,11,15,.8)';g.fillRect(x,y,w,hh);txt(g,'não toca fora do YouTube',x+w/2,y+hh/2,24,'#ffb0a0',600,'center')}g.restore();if(e.sobre)rr(g,x,y,w,hh,20,'','#fff',5);if(v.d){const s=dura(v.d);g.font='600 20px Outfit';const q=g.measureText(s).width+18;rr(g,x+w-q-10,y+hh-40,q,30,8,'rgba(0,0,0,.82)');txt(g,s,x+w-q/2-10,y+hh-24,20,'#fff',600,'center')}txt(g,v.t,x+4,y+hh+27,23,COR.txt,600,'left',w-8);txt(g,v.c,x+4,y+hh+57,20,COR.fraco,400,'left',w-8)});g.restore();
  // topo
  rr(g,60,50,64,46,13,'#ff0033');g.fillStyle='#fff';g.beginPath();g.moveTo(84,61);g.lineTo(106,73);g.lineTo(84,85);g.fill();txt(g,'YouTube',140,74,38,COR.txt,700);
  const s=ui.area('busca',330,40,640,66,()=>V.estereo||V.maoUltima?vai('teclado'):digita('Pesquise ou cole o link de um vídeo',pesquisa));rr(g,330,40,640,66,33,s.sobre?'#474d5b':COR.cart,'rgba(255,255,255,.2)',2);icone(g,'busca',368,73,15,COR.fraco,4);txt(g,Y.busca||'Pesquisar ou colar um link',400,74,26,Y.busca?COR.txt:COR.fraco,500,'left',540);
  ui.bot('mic','Falar',990,40,230,66,falaBusca,{ic:'mic',t:28});
  let x=60;for(const a of ABAS){g.font='600 25px Outfit';const w=g.measureText(a).width+44;ui.bot('t'+a,a,x,128,w,50,()=>carrega(a),{ativo:Y.aba===a,t:25});x+=w+12}
  if(TV.rolaMax>0){const H=AL-y0-30,b=H*H/(H+TV.rolaMax);rr(g,LG-22,y0+(H-b)*TV.rola/TV.rolaMax,8,b,4,'rgba(255,255,255,.4)')}}};
/* teclado flutuante para a mão */
const TEC=['1234567890','qwertyuiop','asdfghjklç','zxcvbnm._/'];let esc='';
P.teclado={pai:'youtube',abre(d){esc='';this.f=d?.f||null;this.nome=d?.nome||'Pesquisar';this.pai=d?.pai||'youtube'},desenha(g){ui.titulo(this.nome);rr(g,60,130,1160,84,26,COR.cart,'rgba(255,255,255,.25)',2);txt(g,esc||'aponte e junte os dedos nas letras',92,173,36,esc?COR.txt:COR.fraco,500,'left',1080);const kw=108,kh=92;TEC.forEach((l,r)=>{const x0=LG/2-l.length*(kw+8)/2+(r===3?0:0);[...l].forEach((c,i)=>ui.bot('k'+c,c,x0+i*(kw+8),246+r*(kh+10),kw,kh,()=>{if(esc.length<60)esc+=c;sujo()},{t:40,r:20}))});const y=246+4*(kh+10);ui.bot('kv','Voltar',60,y,190,kh,()=>vai(this.pai),{r:20});ui.bot('ksp','espaço',264,y,430,kh,()=>{esc+=' ';sujo()},{r:20});ui.bot('kap','Apagar',708,y,200,kh,()=>{esc=esc.slice(0,-1);sujo()},{r:20});ui.bot('kok',this.f?'Pronto':'Buscar',922,y,298,kh,()=>this.f?this.f(esc):pesquisa(esc),{r:20,cor:COR.des,t:34})}};

/* ---- o vídeo ---- */
let api=null,pl=[null,null],est=-1,liberado=0;
const abreApi=()=>api??=new Promise(ok=>{if(window.YT?.Player)return ok(true);window.onYouTubeIframeAPIReady=()=>ok(true);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;ok(false)};document.head.appendChild(s)});
const cada=f=>pl.forEach(p=>{try{p&&f(p)}catch{}});
const faz=(el,mudo)=>{const d=document.createElement('div');$(el).textContent='';$(el).append(d);return new YT.Player(d,{width:1280,height:720,videoId:Y.atual.id,playerVars:{playsinline:1,autoplay:1,controls:0,rel:0,fs:0,iv_load_policy:3,disablekb:1,origin:location.origin,hl:'pt-BR'},events:{onReady:e=>{if(mudo)e.target.mute();else e.target.setVolume(Y.vol);e.target.playVideo()},onStateChange:e=>{if(mudo)return;est=e.data;if(est===0){const i=Y.itens.findIndex(q=>q.id===Y.atual?.id),n=Y.itens[i+1];if(n&&TV.pag==='video')toca(n)}dock();sujo()},onError:e=>{if(mudo)return;Y.ruins.add(Y.atual.id);avisa('Esse vídeo não deixa tocar fora do YouTube. Escolha outro.',4000);vai('youtube')}}})};
/* entrou no óculos com o vídeo aberto: o outro olho também precisa de um */
addEventListener('oculos',()=>{if(V.estereo&&TV.pag==='video'&&pl[0]&&!pl[1]&&Y.atual)pl[1]=faz('vD',true);if(!V.estereo)try{pl[1]?.pauseVideo()}catch{}});
export async function toca(v){if(Y.ruins.has(v.id)){avisa('O dono desse vídeo não deixa tocar fora do YouTube');return}Y.atual=v;vai('video');if(!await abreApi()){avisa('Não consegui abrir o YouTube. Veja a internet.');return}
 if(pl[0]&&(!V.estereo||pl[1])){cada(p=>p.loadVideoById(v.id));return}

 if(!pl[0])pl[0]=faz('vE',false);if(V.estereo&&!pl[1])pl[1]=faz('vD',true)}
const tempo=()=>{try{return[pl[0].getCurrentTime()||0,pl[0].getDuration()||0]}catch{return[0,0]}};
const pula=s=>{const[t]=tempo();cada(p=>p.seekTo(Math.max(0,t+s),true));avisa(s>0?'+10 segundos':'−10 segundos',900)};
function dock(){if(TV.pag!=='video')return;const vol=d=>{Y.vol=lim(Y.vol+d,0,100);try{pl[0].unMute();pl[0].setVolume(Y.vol)}catch{}avisa('Volume '+Y.vol+'%',900)};
 botoes([{id:'yv',ic:'volta',s:'Voltar',fn:()=>vai('youtube')},{id:'y-',ic:'menos',s:'−10 s',fn:()=>pula(-10)},{id:'yp',ic:est===1?'pausa':'toca',s:est===1?'Pausar':'Tocar',at:1,fn:()=>{const e=est;cada(p=>e===1?p.pauseVideo():p.playVideo())}},{id:'y+',ic:'mais',s:'+10 s',fn:()=>pula(10)},{id:'yb',ic:'som',s:'Baixar',fn:()=>vol(-20)},{id:'ya',ic:'som',cor:COR.des,s:'Aumentar',fn:()=>vol(20)},...(V.estereo?[]:[{id:'yt',ic:'alvo',s:'Anúncio',fn:()=>{liberado=performance.now()+9000;avisa('Por 9 segundos, seu toque vai direto no vídeo',2500)}}])])}
P.video={pai:'youtube',furo:true,abre(){est=-1;dock()},sai(p){cada(q=>q.pauseVideo());botoes(null);for(const e of['oE','oD'])$(e).style.display='none'},
 fundo(g){g.clearRect(0,0,LG,AL);rr(g,2,2,LG-4,AL-4,30,'rgba(20,22,28,.97)','rgba(255,255,255,.16)',3)},
 desenha(g){const v=Y.atual||{};txt(g,v.t||'',34,34,27,COR.txt,600,'left',900);const[t,d]=tempo();txt(g,d?dura(t)+' / '+dura(d):'abrindo…',LG-34,34,23,COR.fraco,500,'right');const e=ui.area('pg',30,54,1220,24,p=>{const[,D]=tempo();if(D)cada(q=>q.seekTo(D*lim((p.x-30)/1220,0,1),true))});rr(g,30,62,1220,e.sobre?12:7,4,'rgba(255,255,255,.22)');if(d)rr(g,30,62,1220*t/d,e.sobre?12:7,4,'#ff0033')},
 passo(dt,t){if(t-(this.t||0)>700){this.t=t;sujo();if(V.estereo&&pl[1])try{const a=pl[0].getCurrentTime(),b=pl[1].getCurrentTime();if(Math.abs(a-b)>.28)pl[1].seekTo(a+.06,true);const e=pl[0].getPlayerState();if(e===1&&pl[1].getPlayerState()!==1)pl[1].playVideo();if(e===2)pl[1].pauseVideo()}catch{}}const l=performance.now()<liberado;const c=$('gl');const pe=l?'none':'';if(c.style.pointerEvents!==pe){c.style.pointerEvents=pe;$('oE').style.pointerEvents=l?'auto':'none'}}};
/* prende o vídeo nos quatro cantos do buraco, em cada olho */
const q=[0,1,2,3].map(()=>new T.Vector3());
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mm=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)c.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return c};
const mv=(m,v)=>[0,1,2].map(i=>m[i*3]*v[0]+m[i*3+1]*v[1]+m[i*3+2]*v[2]);
const bas=(a,b,c,d)=>{const m=[a[0],b[0],c[0],a[1],b[1],c[1],1,1,1],v=mv(adj(m),[d[0],d[1],1]);return mm(m,[v[0],0,0,0,v[1],0,0,0,v[2]])};
export function matriz(w,h,p){const s=bas([0,0],[w,0],[0,h],[w,h]),d=bas(p[0],p[1],p[3],p[2]),t=mm(d,adj(s)).map((x,i,a)=>x/a[8]);return`matrix3d(${[t[0],t[3],0,t[6],t[1],t[4],0,t[7],0,0,1,0,t[2],t[5],0,t[8]].join()})`}
ganchos.olho.push((o,c)=>{const el=$(o.i?'oD':'oE'),pgF=TV.paginas[TV.pag];if(!pgF?.furo||!TV.visivel){if(el.style.display!=='none')el.style.display='none';return}const W=TV.w/2,H=TV.w*9/32;[[-W,H],[W,H],[W,-H],[-W,-H]].forEach(([x,y],i)=>{q[i].set(x,y,0);buraco.localToWorld(q[i]);q[i].applyMatrix4(c.matrixWorldInverse)});if(q.some(p=>p.z>-.08)){el.style.display='none';return}const L=V.estereo?{x:o.i*V.W/2,y:0,w:V.W/2,h:V.H}:o,na=(x,y)=>{const[a,b]=V.paraTela(o,x,y);return[a-L.x,b-L.y]};q.forEach(p=>p.applyMatrix4(c.projectionMatrix));let pt=q.map(p=>na(p.x,p.y));if(V.estereo){/* no visor a borda do buraco é curva: o vídeo cresce um pouco para cobrir a barriga */const cx=pt.reduce((s,p)=>s+p[0],0)/4,cy=pt.reduce((s,p)=>s+p[1],0)/4;let f=1.004;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],m=na((a.x+b.x)/2,(a.y+b.y)/2),A=pt[i],B=pt[(i+1)%4],nx=B[1]-A[1],ny=A[0]-B[0],r=((m[0]-cx)*nx+(m[1]-cy)*ny)/(((A[0]+B[0])/2-cx)*nx+((A[1]+B[1])/2-cy)*ny);if(isFinite(r))f=Math.max(f,r*1.004)}f=Math.min(f,1.5);pt=pt.map(p=>[cx+(p[0]-cx)*f,cy+(p[1]-cy)*f])}if(el.style.display!=='block')el.style.display='block';const s=`left:${L.x}px;top:${L.y}px;width:${L.w}px;height:${L.h}px;display:block;pointer-events:${el.style.pointerEvents||'none'}`;if(el._s!==s){el._s=s;el.style.cssText=s}const qual=pgF.quadro||0;[...el.children].forEach((k,i)=>{const d=i===qual?'block':'none';if(k.style.display!==d)k.style.display=d});el.children[qual].style.transform=matriz(1280,720,pt);/* dedo dentro do site: o desenho abre um furo de verdade */if(!o.i){const cl=el.style.pointerEvents==='auto'&&qual?`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${[...pt,pt[0]].map(p=>(p[0]+L.x).toFixed(1)+'px '+(p[1]+L.y).toFixed(1)+'px').join()})`:'';if($('gl').style.clipPath!==cl)$('gl').style.clipPath=cl}});
if(V.estereo===undefined)V.estereo=false;
