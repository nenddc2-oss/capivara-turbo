/* tela inicial: ícones redondos soltos no ar, em fileiras de 4, 5 e 4, com camadas que se separam quando a mão aponta */
import*as T from'three';
import{TV,ui,vai,avisa,rr,txt,icone,COR,LG,AL,sujo,pon}from'./tela.js';
import{cfg,salva,som,vibra,lim,mix,ap,TAU,PI,guarda}from'./nucleo.js';
import{EST,ORDEM}from'./pele.js';import{CEN,CORDEM,poe}from'./cenarios.js';import{C}from'./camera.js';
import{APPS,FOTO,capa,miniCen}from'./paginas.js';
const P=TV.paginas;
/* ---- desenho dos ícones. Raio 1, centro no zero: fundo, meio e frente ---- */
const rg=(g,a,b,x=-.35,y=-.5)=>{const q=g.createRadialGradient(x,y,.05,0,0,1.25);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const ch=(g,c)=>{g.fillStyle=c;g.fillRect(-1,-1,2,2)},ret=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},bol=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},pol=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.fill()},tr=(g,c,w,f)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();f();g.stroke()};
const gira=(g,a,f)=>{g.save();g.rotate(a);f();g.restore()};
const coracao=(g,x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(0,.8);g.bezierCurveTo(-1.5,-.2,-.8,-1.15,0,-.45);g.bezierCurveTo(.8,-1.15,1.5,-.2,0,.8);g.fill();g.restore()};
const IC={
 youtube:[g=>ch(g,rg(g,'#ff6b5e','#c4122a')),g=>{tr(g,'#fff',.07,()=>{g.moveTo(-.3,-.72);g.lineTo(0,-.4);g.lineTo(.34,-.7)});ret(g,-.62,-.42,1.24,.88,.2,'#fff');ret(g,-.36,.44,.14,.14,.03,'#fff');ret(g,.22,.44,.14,.14,.03,'#fff')},g=>{ret(g,-.5,-.31,1,.66,.12,'#2a0d12');pol(g,'#ff4b45',[-.15,-.2],[.23,.02],[-.15,.24])}],
 tiktok:[g=>ch(g,rg(g,'#3a3150','#120d1e')),g=>{gira(g,-.24,()=>ret(g,-.5,-.6,.62,1.08,.12,'#38d6cf'));gira(g,.24,()=>ret(g,-.1,-.6,.62,1.08,.12,'#ff5c86'))},g=>{ret(g,-.32,-.6,.64,1.16,.13,'#fff');pol(g,'#1a1428',[-.13,-.26],[.2,-.04],[-.13,.18]);ret(g,-.18,.35,.36,.06,.03,'#c9c3d6')}],
 instagram:[g=>{const q=g.createLinearGradient(-.6,1,.6,-1);q.addColorStop(0,'#ffc46b');q.addColorStop(.55,'#ff7d6e');q.addColorStop(1,'#8f6be8');ch(g,q)},g=>gira(g,-.12,()=>{ret(g,-.55,-.6,1.1,1.22,.07,'#fff');g.save();g.beginPath();g.rect(-.46,-.51,.92,.82);g.clip();const q=g.createLinearGradient(0,-.5,0,.3);q.addColorStop(0,'#7cc8ff');q.addColorStop(1,'#d8f1ff');ch(g,q);bol(g,.22,-.25,.12,'#ffd75e');pol(g,'#3f9b78',[-.5,.35],[-.15,-.18],[.2,.35]);pol(g,'#2c7a62',[-.1,.35],[.24,-.02],[.55,.35]);g.restore()}),g=>coracao(g,.42,.44,.27,'#ff3f63')],
 email:[g=>ch(g,rg(g,'#7cc4ff','#1c63e0')),g=>{ret(g,-.64,-.4,1.28,.86,.1,'#f4f8ff');pol(g,'#d3e2fb',[-.6,.44],[0,-.06],[.6,.44])},g=>{pol(g,'#fff',[-.6,-.37],[.6,-.37],[0,.12]);tr(g,'#9fbdf0',.035,()=>{g.moveTo(-.6,-.36);g.lineTo(0,.12);g.lineTo(.6,-.36)});bol(g,.56,-.38,.17,'#ff5a4d')}],
 bancada:[g=>ch(g,rg(g,'#54489a','#17142e')),g=>{const p=[...Array(6)].map((_,i)=>[Math.sin(i*PI/3)*.62,-Math.cos(i*PI/3)*.62]);pol(g,'#8a6bff',...p);pol(g,'#b79dff',p[0],p[1],[.34,.18],[-.34,.18],p[5]);pol(g,'#d9ccff',p[0],[.34,.18],[-.34,.18]);pol(g,'#6a4bdc',p[3],[.34,.18],[-.34,.18])},g=>{gira(g,.75,()=>{ret(g,-.08,-.95,.16,.72,.06,'#ffcf5e');ret(g,-.08,-.26,.16,.12,.02,'#e6e9f0');pol(g,'#d6ff3f',[-.09,-.13],[.09,-.13],[0,.12])})}],
 navegador:[g=>ch(g,rg(g,'#c9fff1','#17a58f')),g=>{bol(g,0,0,.62,'#0d6f78');g.save();g.beginPath();g.arc(0,0,.62,0,TAU);g.clip();pol(g,'#54d08a',[-.7,-.3],[-.3,-.55],[-.02,-.38],[-.18,-.08],[-.42,.04],[-.36,.4],[-.62,.3]);pol(g,'#54d08a',[.1,-.1],[.42,-.34],[.7,-.1],[.6,.32],[.28,.44],[.2,.16]);g.restore();tr(g,'rgba(255,255,255,.75)',.035,()=>{g.arc(0,0,.62,0,TAU);g.moveTo(.27,0);g.ellipse(0,0,.27,.62,0,0,TAU);g.moveTo(-.62,0);g.lineTo(.62,0)})},g=>{g.save();g.translate(.12,.06);pol(g,'#fff',[0,0],[.12,.72],[.29,.5],[.5,.78],[.64,.67],[.43,.41],[.68,.34]);pol(g,'#ff8a3c',[.07,.09],[.15,.56],[.28,.39],[.5,.68],[.55,.65],[.33,.35],[.52,.3]);g.restore()}],
 jogos:[g=>ch(g,rg(g,'#f0ff9a','#9fd01a')),g=>{g.fillStyle='#1c2210';g.beginPath();g.moveTo(-.42,-.36);g.lineTo(.42,-.36);g.bezierCurveTo(.82,-.36,.92,.55,.62,.52);g.bezierCurveTo(.42,.5,.4,.2,.24,.2);g.lineTo(-.24,.2);g.bezierCurveTo(-.4,.2,-.42,.5,-.62,.52);g.bezierCurveTo(-.92,.55,-.82,-.36,-.42,-.36);g.fill()},g=>{ret(g,-.5,-.14,.3,.09,.02,'#fff');ret(g,-.395,-.245,.09,.3,.02,'#fff');bol(g,.27,-.09,.065,'#ff5c5c');bol(g,.47,-.09,.065,'#4db8ff');bol(g,.37,-.19,.065,'#ffd23f');bol(g,.37,.01,.065,'#6be08a')}],
 foto:[g=>ch(g,rg(g,'#ffffff','#b9c0cc')),g=>{bol(g,0,0,.66,'#22262f');bol(g,0,0,.54,'#0d1016');tr(g,'#4a5261',.03,()=>g.arc(0,0,.44,0,TAU))},g=>{bol(g,0,0,.33,rg(g,'#6d7dff','#141033',-.1,-.15));bol(g,-.12,-.13,.09,'rgba(255,255,255,.85)');bol(g,.12,.13,.045,'rgba(255,255,255,.5)')}],
 cenarios:[g=>{const q=g.createLinearGradient(0,-1,0,1);q.addColorStop(0,'#4a3b8f');q.addColorStop(.55,'#ff7f6b');q.addColorStop(1,'#ffcf86');ch(g,q)},g=>{bol(g,.18,-.06,.27,'#fff0c4');pol(g,'#6a4a8c',[-1,.5],[-.5,-.12],[-.12,.3],[.36,.02],[1,.55],[1,1],[-1,1])},g=>{pol(g,'#2d2350',[-1,.62],[-.55,.32],[-.1,.62],[.42,.3],[1,.7],[1,1],[-1,1]);for(const[x,s]of[[-.62,.3],[-.4,.22],[.55,.28]])pol(g,'#1d1738',[x-s*.42,.72],[x,.72-s*1.5],[x+s*.42,.72])}],
 maos:[g=>ch(g,rg(g,'#5f6b80','#1a1e28')),g=>{const f=FOTO[cfg.mao];if(f)g.drawImage(f,-.86,-.8,1.72,1.72)},g=>{tr(g,'#d6ff3f',.06,()=>{g.arc(.42,-.44,.17,-PI/2,PI)})}],
 teste:[g=>ch(g,rg(g,'#ffd9a6','#f0763a')),g=>{for(const[r,c]of[[.64,'#fff'],[.48,'#f0763a'],[.32,'#fff'],[.16,'#f0763a']])bol(g,0,.02,r,c)},g=>{gira(g,.7,()=>{ret(g,-.045,-.86,.09,.86,.04,'#3a2a22');pol(g,'#d6ff3f',[-.045,-.86],[-.17,-.98],[-.17,-.72],[-.045,-.58]);pol(g,'#d6ff3f',[.045,-.86],[.17,-.98],[.17,-.72],[.045,-.58])})}],
 vento:[g=>ch(g,rg(g,'#9be7ff','#2067b8')),g=>{tr(g,'rgba(255,255,255,.92)',.075,()=>{g.moveTo(-.72,-.2);g.lineTo(.2,-.2);g.bezierCurveTo(.6,-.2,.5,-.7,.18,-.56);g.moveTo(-.55,.04);g.lineTo(.55,.04);g.moveTo(-.7,.28);g.lineTo(.12,.28);g.bezierCurveTo(.5,.28,.42,.74,.1,.62)})},g=>{pol(g,'#ff5a4d',[.28,.12],[.72,.12],[.5,.62]);bol(g,.5,0,.24,'#ff5a4d');bol(g,.5,0,.095,'#fff')}],
 ajustes:[g=>ch(g,rg(g,'#d8dde6','#7c8595')),g=>{for(const y of[-.38,0,.38])ret(g,-.6,y-.045,1.2,.09,.045,'#444c5b')},g=>{for(const[x,y]of[[.26,-.38],[-.28,0],[.1,.38]]){bol(g,x,y,.155,'#fff');bol(g,x,y,.075,'#444c5b')}}],
 zumbis:[g=>ch(g,rg(g,'#5a6b8f','#10141f')),g=>{ret(g,-.42,-.52,.84,1,.24,'#8fbf6a');ret(g,-.42,-.56,.84,.24,.1,'#2f3b28');ret(g,-.2,.4,.4,.5,.05,'#7aa659')},g=>{bol(g,-.18,-.1,.12,'#fff');bol(g,.2,-.1,.15,'#ffe36b');bol(g,-.16,-.08,.045,'#111');bol(g,.2,-.08,.045,'#111');ret(g,-.2,.17,.4,.13,.03,'#3b1f1f');for(const x of[-.15,.02,.11])ret(g,x,.17,.06,.06,.01,'#fff')}],
 penalti:[g=>ch(g,rg(g,'#8be07a','#1f8a3c')),g=>{tr(g,'#fff',.06,()=>{g.moveTo(-.6,.36);g.lineTo(-.6,-.42);g.lineTo(.6,-.42);g.lineTo(.6,.36)});tr(g,'rgba(255,255,255,.45)',.018,()=>{for(let i=1;i<8;i++){g.moveTo(-.6+i*.15,-.4);g.lineTo(-.6+i*.15,.34)}for(let i=1;i<6;i++){g.moveTo(-.58,-.42+i*.13);g.lineTo(.58,-.42+i*.13)}})},g=>{bol(g,.08,.36,.3,'#fff');const p=(x,y,r)=>pol(g,'#1c2028',...[0,1,2,3,4].map(i=>[x+Math.sin(i*TAU/5)*r,y-Math.cos(i*TAU/5)*r]));p(.08,.36,.12);p(.26,.22,.06);p(-.1,.22,.06);p(.19,.56,.06);p(-.05,.56,.06)}],
 quartovr:[g=>ch(g,rg(g,'#ffc7e6','#c2478f')),g=>{tr(g,'#3b1230',.09,()=>{g.moveTo(-.6,-.05);g.bezierCurveTo(-.55,-.7,.55,-.7,.6,-.05)});ret(g,-.64,-.3,1.28,.68,.2,'#2a0e23')},g=>{for(const x of[-.3,.3]){bol(g,x,.03,.2,'#5ad8ff');bol(g,x-.06,-.04,.07,'#d6f7ff')}pol(g,'#ffc7e6',[-.1,.4],[.1,.4],[0,.22])}],
 noticias:[g=>ch(g,rg(g,'#ffe6a3','#e0a11e')),g=>{ret(g,-.5,-.6,1,1.2,.07,'#fff');ret(g,-.4,-.48,.8,.15,.02,'#23262f');for(let i=0;i<4;i++)ret(g,.04,-.22+i*.14,.36,.06,.02,'#aab0bd');for(let i=0;i<2;i++)ret(g,-.4,.32+i*.13,.8,.06,.02,'#aab0bd')},g=>{ret(g,-.42,-.24,.4,.46,.03,'#2f7fd6');bol(g,-.13,-.12,.06,'#ffe36b');pol(g,'#1d5a9c',[-.42,.22],[-.27,-.02],[-.12,.12],[-.02,.03],[-.02,.22])}],
 enciclopedia:[g=>ch(g,rg(g,'#c7b299','#5e4230')),g=>{ret(g,-.68,-.36,.68,.84,.05,'#fffaf0');ret(g,0,-.36,.68,.84,.05,'#f1e7d4');for(let i=0;i<5;i++){ret(g,-.57,-.22+i*.13,.44,.05,.02,'#b7a58c');if(i>2)ret(g,.13,-.22+i*.13,.44,.05,.02,'#b7a58c')}},g=>{bol(g,.35,-.08,.17,'#d95b43');ret(g,-.03,-.4,.06,.92,.02,'#8d6a4f')}],
 desenho:[g=>ch(g,rg(g,'#ffffff','#d5dcea')),g=>{tr(g,'#5b6cff',.085,()=>{g.moveTo(-.6,.3);g.bezierCurveTo(-.4,-.6,-.2,.7,.02,.05);g.bezierCurveTo(.14,-.3,.2,.5,.5,.42)})},g=>gira(g,.65,()=>{ret(g,-.1,-.86,.2,.14,.05,'#ff8fa3');ret(g,-.1,-.73,.2,.6,0,'#ffc93c');pol(g,'#f4d9b4',[-.1,-.13],[.1,-.13],[0,.13]);pol(g,'#30343f',[-.038,.035],[.038,.035],[0,.13])})]};
/* ---- o que cada ícone abre ---- */
const site=(u,n,o={})=>()=>vai('web',{u,n,...o});
const jogo=id=>()=>{const a=APPS.find(a=>a.id===id);a?a.abre():avisa('Esse jogo ainda está carregando')};
const MINHA=new URL('../../',import.meta.url).href;
const lista1=()=>[['youtube','YouTube',()=>vai('youtube')],['tiktok','TikTok',()=>vai('social',{rede:'tiktok'})],['instagram','Instagram',()=>vai('social',{rede:'instagram'})],['email','E-mail',()=>vai('sair',{q:'email'})],
 ['bancada','Bancada',jogo('bancada')],['navegador','Navegador',()=>vai('nav')],['jogos','Jogos',()=>vai('jogos')],['foto','Tirar foto',()=>P.foto_?.()],['cenarios','Cenários',()=>aba(2)],
 ['maos','Mãos',()=>aba(1)],['teste','Testar',()=>vai('teste')],['vento','Vento agora',site('https://embed.windy.com/embed2.html?lat=-26.7&lon=-48.7&zoom=6','Vento agora',{l:1100})],['ajustes','Ajustes',()=>vai('ajustes')]].map(([id,n,fn])=>({id,n,fn,ca:IC[id]}));
const lista2=()=>[...APPS.filter(a=>a.id!=='bancada').map(a=>({id:'j_'+a.id,n:a.nome,fn:()=>a.abre(),ca:[g=>{const c=capa(a.id);g.drawImage(c,-1.56,-1,3.12,2)},null,null],vivo:1})),
 ...[['zumbis','Zumbis no Quarto',()=>vai('sair',{q:'zumbis'})],['penalti','Pênalti',()=>vai('sair',{q:'penalti'})],['quartovr','Quarto VR',()=>vai('sair',{q:'quartovr'})],['noticias','Notícias',site('https://agenciabrasil.ebc.com.br/','Notícias',{l:820,alt:5200})],['enciclopedia','Enciclopédia',()=>vai('nav',{foco:1})],['desenho','Quadro branco',site('https://excalidraw.com/','Quadro branco',{l:1100})]].map(([id,n,fn])=>({id,n,fn,ca:IC[id]}))];
export const FORA={email:{n:'E-mail',u:'https://mail.google.com/',t:['Abre no navegador do celular, na conta que já está nele.','O Google não deixa o e-mail aparecer dentro de outro aplicativo.']},zumbis:{n:'Zumbis no Quarto',u:MINHA,t:['É o seu jogo de zumbis.','Ele usa a câmera e abre em outra página.']},penalti:{n:'Pênalti',u:MINHA+'penalti/',t:['É o seu jogo de pênalti.','Ele usa a câmera e abre em outra página.']},quartovr:{n:'Quarto VR',u:MINHA+'vr/',t:['É o seu Quarto VR.','Ele usa a câmera e abre em outra página.']}};
const lMaos=()=>ORDEM.map(id=>({id:'m_'+id,n:EST[id].nome,at:()=>cfg.mao===id,fica:1,fn:()=>{cfg.mao=id;salva();som.bom();AT.a0=null;sujo()},ca:[g=>ch(g,id==='contorno'||id==='transparente'?rg(g,'#8f98ab','#4a5264'):rg(g,'#e9edf4','#8d97aa')),g=>{const f=FOTO[id];if(f)g.drawImage(f,-.88,-.82,1.76,1.76)},null]}));
const lCen=()=>CORDEM.map(id=>({id:'c_'+id,n:CEN[id].nome,at:()=>cfg.cenario===id,fica:1,fn:()=>{poe(id);som.bom();sujo();if(id==='quarto'&&!C.ligada)avisa('Ligue a câmera nos Ajustes para ver o seu quarto')},ca:[g=>{g.save();g.scale(1/100,1/100);miniCen(g,id,-143,-100,286,200,0);g.restore()},null,null]}));
const ABA=[['Apps','apps'],['Mãos','mao'],['Cenários','monte']];
const S={aba:0,pg:0,t0:0,des:0,abre:null,hov:{},quer:0};
const paginas=()=>S.aba===1?[lMaos()]:S.aba===2?[lCen()]:[lista1(),lista2()];
/* fileiras de colmeia: a de cima com 4, a do meio com 5 */
const FIL={13:[4,5,4],12:[4,5,3],11:[4,5,2],10:[3,4,3],9:[4,5],8:[4,4],7:[3,4],6:[3,3],5:[2,3]};
const CX=664,R0=62;
function lugar(L){const F=FIL[L.length]||[4,5,4],g=S.aba===2?1.62:S.aba===1?1.22:1,dx=S.aba===2?300:S.aba===1?236:226,dy=S.aba===2?300:S.aba===1?212:200,h=(F.length-1)*dy,o=[];let k=0;F.forEach((n,r)=>{for(let i=0;i<n&&k<L.length;i++,k++)o.push({x:CX+(i-(n-1)/2)*dx,y:382-h/2+r*dy,r:R0*g})});return o}
/* ---- as camadas moram num atlas; tudo sai em um desenho só ---- */
const CE=192,CO_=8,LI=5,AT={};
function atlas(k,L){if(AT[k]&&AT[k].n===L.length&&!AT[k].suja)return AT[k].t;let a=AT[k];if(!a){const c=document.createElement('canvas');c.width=CE*CO_;c.height=CE*LI;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;a=AT[k]={c,t}}const g=a.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,a.c.width,a.c.height);
 L.forEach((q,i)=>q.ca.forEach((f,j)=>{if(!f)return;const n=i*3+j,x=(n%CO_+.5)*CE,y=((n/CO_|0)+.5)*CE;g.save();g.translate(x,y);g.scale(CE/2-7,CE/2-7);g.beginPath();g.arc(0,0,1,0,TAU);g.clip();if(j){g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=9;g.shadowOffsetY=4}try{f(g)}catch{}g.restore()}));a.n=L.length;a.suja=false;a.t.needsUpdate=true;return a.t}
export const refaz=()=>{for(const k in AT)if(AT[k])AT[k].suja=true};
addEventListener('capas',refaz);
const MAX=26*5,geo=new T.PlaneGeometry(1,1),ce=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4),fo=new T.InstancedBufferAttribute(new Float32Array(MAX*3),3);geo.setAttribute('ce',ce);geo.setAttribute('fo',fo);
const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:null}},vertexShader:'attribute vec4 ce;attribute vec3 fo;varying vec2 u,q;varying vec4 k;varying vec3 f;void main(){u=uv;q=uv*2.-1.;k=ce;f=fo;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D a;varying vec2 u,q;varying vec4 k;varying vec3 f;void main(){float r=length(q),w=fwidth(r);vec4 c;
 if(k.z<.5){/* sombra */c=vec4(0.,0.,0.,(1.-smoothstep(.30,1.,r))*.55*f.x);}
 else if(k.z<1.5){/* camada */vec2 p=(k.xy+vec2(u.x,u.y))/vec2(${CO_}.,${LI}.);c=texture2D(a,p);c.a*=f.x;c.rgb*=1.+.10*f.y;}
 else if(k.z<2.5){/* vidro por cima: borda acesa e um brilho que segue a mão */float b=1.-smoothstep(1.-w*1.5,1.,r),al=smoothstep(.90,.985,r)*b;float d=dot(normalize(q+1e-4),normalize(vec2(-.45,.9)));float l=al*(.28+.60*smoothstep(.1,1.,d)+.26*smoothstep(.35,1.,-d));vec2 h=q-vec2(k.w,f.z);l+=f.y*.34*exp(-dot(h,h)*2.6)*b;l+=.10*b*smoothstep(0.,1.,q.y);c=vec4(1.,1.,1.,l*f.x);}
 else{/* anel do que está em uso */c=vec4(.84,1.,.25,(1.-smoothstep(.985,1.,r))*smoothstep(.925,.94,r)*f.x);}
 if(c.a<.004)discard;gl_FragColor=c;
 #include <colorspace_fragment>
 }`});
const ma=new T.InstancedMesh(geo,mat,MAX);ma.frustumCulled=false;ma.renderOrder=2;ma.count=0;TV.g.add(ma);const m4=new T.Matrix4();
const PX=TV.w/LG;let n_=0;
const quad=(x,y,z,s,tipo,a,b=0,c0=0,c1=0,hx=0,hy=0)=>{if(n_>=MAX)return;m4.makeScale(s,s,1).setPosition(x,y,z);ma.setMatrixAt(n_,m4);ce.setXYZW(n_,c0,c1,tipo,hx);fo.setXYZ(n_,a,b,hy);n_++};
function pinta(t,dt){const Pg=paginas(),L=Pg[S.pg]||Pg[0],k=S.aba+'_'+S.pg;mat.uniforms.a.value=atlas(k,L);const G=lugar(L);n_=0;const id=new Set(ui.hov()),ab=S.abre;
 L.forEach((q,i)=>{const g=G[i],h=S.hov[q.id]=ap(S.hov[q.id]||0,id.has('i:'+q.id)&&!ab?1:0,13,dt);const at=Math.hypot(g.x-CX,g.y-382)/700,e=lim((t-S.t0-at*190)/420,0,1),s=1-(1-e)**3;let al=s,x=(g.x+S.des-LG/2)*PX,y=(AL/2-g.y)*PX,z=mix(-.42,.012,s),es=mix(.72,1,s);x*=mix(1.28,1,s);y*=mix(1.28,1,s);al*=1-lim((Math.abs(g.x+S.des-CX)-470)/130,0,1);
  if(ab){const u=lim((t-ab.t)/240,0,1),v=u*u;if(ab.id===q.id){es*=1+.5*v;z+=.22*v;al*=1-v}else{es*=1-.12*v;z-=.2*v;al*=1-v}}
  if(al<.01)return;const D=g.r*2*PX*1.045*es*(1+.11*h);z+=.03*h;let hx=0,hy=0;if(h>.02)for(const p of pon)if(p.area?.id==='i:'+q.id){hx=lim((p.x-g.x)/g.r,-1,1);hy=lim((g.y-p.y)/g.r,-1,1)}
  quad(x,y-.012-.02*h,z-.012,D*(1.34+.1*h),0,al*(.62+.2*h));for(let j=0;j<3;j++){if(!q.ca[j])continue;const n=i*3+j;quad(x-hx*.0065*j*h,y-hy*.0065*j*h,z+.0012*j+.017*j*h,D*(1+.025*j*h),1,al,h,n%CO_,LI-1-(n/CO_|0))}quad(x,y,z+.004+.036*h,D*.965,2,al,h,0,0,hx,hy);if(q.at?.())quad(x,y,z+.005+.036*h,D*1.1,3,al)});
 ma.count=n_;ma.instanceMatrix.needsUpdate=ce.needsUpdate=fo.needsUpdate=true}
/* ---- página ---- */
const somb=(g,f)=>{g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=14;g.shadowOffsetY=2;f();g.shadowBlur=5;f();g.restore()};
const entra=()=>{S.t0=performance.now();S.des=0;S.abre=null;S.hov={}};
export function aba(i){if(TV.pag!=='inicio')vai('inicio');S.aba=i;S.pg=0;entra();som.passa();sujo()}
function vira(d){const n=paginas().length,p=lim(S.pg+d,0,n-1);if(p===S.pg){S.des*=.5;return}S.pg=p;S.t0=performance.now()-9e3;S.des=d*760;S.hov={};som.passa();vibra(12);sujo()}
P.inicio={limpo:true,abre(d){entra();if(d?.aba!=null)S.aba=d.aba},sai(){ma.count=0;ma.visible=false;TV.arraste=false},
 fundo(g){g.clearRect(0,0,LG,AL)},
 desenha(g){const Pg=paginas(),L=Pg[S.pg]||Pg[0],G=lugar(L);TV.arraste=Pg.length>1;
  L.forEach((q,i)=>{const p=G[i];if(!S.abre)ui.area('i:'+q.id,p.x-p.r,p.y-p.r,p.r*2,p.r*2+34,()=>{if(q.fica){q.fn();return}som.bom();vibra(20);S.abre={id:q.id,t:performance.now(),fn:q.fn};sujo()});somb(g,()=>txt(g,q.n,p.x+S.des,p.y+p.r+(S.aba===2?30:25),S.aba===2?28:25,q.at?.()?COR.des:'#fff',600,'center',S.aba===2?270:214))});
  /* abas na esquerda, em um vidro que abre quando a mão aponta */
  const ho=ui.hov().some(x=>/^b:/.test(x||'')),w=ho?226:76,y0=248;const q=g.createLinearGradient(0,y0,0,y0+268);q.addColorStop(0,'rgba(120,124,136,.66)');q.addColorStop(1,'rgba(70,73,84,.66)');rr(g,26,y0,w,268,38,q,'rgba(255,255,255,.34)',2.5);ABA.forEach(([n,ic],i)=>{const y=y0+10+i*84,e=ui.area('b:'+i,26,y,w,80,()=>{if(S.aba!==i)aba(i)});if(S.aba===i||e.sobre)rr(g,34,y+4,w-16,72,34,S.aba===i?'rgba(255,255,255,.30)':'rgba(255,255,255,.16)');icone(g,ic,64,y+40,17,'#fff',4);if(ho)txt(g,n,98,y+41,25,'#fff',600)});
  if(Pg.length>1){Pg.forEach((_,i)=>{const x=CX+(i-(Pg.length-1)/2)*34;ui.area('p:'+i,x-17,716,34,60,()=>vira(i-S.pg));g.beginPath();g.arc(x,744,i===S.pg?8:6.5,0,TAU);g.fillStyle=i===S.pg?'#fff':'rgba(255,255,255,.45)';g.fill()});
   const d=S.pg?-1:1,x=d>0?1226:158,yy=d>0?382:744,e=ui.area('s:'+d,x-34,yy-34,68,68,()=>vira(d));g.beginPath();g.arc(x,yy,28,0,TAU);g.fillStyle=e.sobre?'rgba(255,255,255,.42)':'rgba(120,124,136,.55)';g.fill();g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=2.5;g.stroke();icone(g,'toca',x+(d>0?2:-2),yy,0);g.save();g.translate(x,yy);g.scale(d,1);icone(g,'toca',1,0,11,'#fff',4);g.restore()}},
 passo(dt,t){ma.visible=true;/* arrastar para o lado troca a página */let ar=0;for(const p of pon)if(p.on&&p.baixo&&p.no==='painel'&&TV.arraste&&!TV.pego){const d=p.x-p.x0;if(Math.abs(d)>50){ar=1;p.mov=999;S.des=lim(d*.8,-420,420);S.quer=d;sujo()}}if(!ar){if(S.quer){const q=S.quer;S.quer=0;if(Math.abs(q)>150)vira(q<0?1:-1)}if(Math.abs(S.des)>.5){S.des=ap(S.des,0,12,dt);sujo()}else if(S.des){S.des=0;sujo()}}
  if(APPS.length!==S.na){S.na=APPS.length;refaz();sujo()}
  if(S.abre&&t-S.abre.t>240){const f=S.abre.fn;S.abre=null;ma.count=0;f();if(TV.pag==='inicio')entra();return}pinta(t,dt)}};
export const teste={S,paginas,lugar,aba,vira,IC};
sujo();if(TV.pag==='inicio')entra();
void rr;void guarda;
