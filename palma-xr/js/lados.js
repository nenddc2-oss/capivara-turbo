/* os painéis dos lados: o menu com a lista e o painel rápido (hora, bateria, foto, gravar, lanterna, volume e brilho) */
import{TV,ui,novoLado,vai,avisa,rr,txt,icone,COR,info,sujo}from'./tela.js';
import{cfg,salva,som,V,lim,vibra,tela}from'./nucleo.js';import{M}from'./maos.js';import{C,lanterna}from'./camera.js';import{est,poe}from'./cenarios.js';import{retratos}from'./pele.js';
const $=i=>document.getElementById(i);
/* ---- menu ---- */
const L=[['inicio','casa','Início'],['jogos','jogo','Jogos'],['youtube','video','YouTube'],['maos','mao','Mãos'],['teste','mira','Testar as mãos'],['cenarios','monte','Cenário'],['ajustes','ajuste','Ajustes']];
novoLado('menu',-1,480,800,.6,g=>{rr(g,40,40,84,84,24,COR.des);icone(g,'mao',82,82,25,COR.tinta,6);txt(g,'Palma XR',146,72,38,COR.txt,700);txt(g,'use as suas mãos',146,108,21,COR.fraco,400);
 const h=82,y0=162;L.forEach(([p,ic,s],i)=>{const y=y0+i*h,pg=TV.pag,at=pg===p||TV.paginas[pg]?.pai===p&&!L.some(q=>q[0]===pg),e=ui.area('l:'+p,28,y,424,h-8,()=>vai(p));if(at||e.sobre)rr(g,28,y,424,h-8,24,at?COR.des:'#3b404d',e.sobre?'#fff':'',4);icone(g,ic,76,y+37,20,at?COR.tinta:COR.txt,4.6);txt(g,s,122,y+38,29,at?COR.tinta:COR.txt,at?700:500)});
},(dt,t,L)=>{if(L.pg!==TV.pag){L.pg=TV.pag;L.suja=true}});
/* ---- painel rápido ---- */
const vol=x=>{som.volume(lim((x-52)/376,0,1));sujo()},bri=x=>{cfg.brilho=+lim((x-52)/376,.15,1).toFixed(2);brilho();salva();sujo()};
export const brilho=()=>{const d=$('bri');if(d)d.style.opacity=(1-(cfg.brilho??1))*.9};
const barra=(id,ic,nome,y,v,fn)=>{const g=ui.g;const e=ui.area(id,28,y,424,104,p=>{fn(p.x);som.passa()},{puxa:fn});icone(g,ic,62,y+24,16,COR.txt,4);txt(g,nome,96,y+25,24,COR.txt,600);txt(g,Math.round(v*100)+'%',428,y+25,23,COR.fraco,600,'right');rr(g,52,y+56,376,26,13,'#3b404d',e.sobre?'#fff':'',3);if(v>.03)rr(g,52,y+56,Math.max(26,376*v),26,13,COR.des);g.beginPath();g.arc(52+376*lim(v,.035,.965),y+69,e.sobre?23:19,0,7);g.fillStyle='#fff';g.fill()};
const tecla=(id,ic,nome,x,y,at,fn,cor)=>{const g=ui.g,e=ui.area(id,x,y,206,112,fn);rr(g,x,y,206,112,26,at?cor||COR.des:e.sobre?'#474d5b':COR.cart2,e.sobre?'#fff':'',4);const c=at&&!cor?COR.tinta:COR.txt;icone(g,ic,x+103,y+40,21,c,4.6);txt(g,nome,x+103,y+87,22,c,600,'center',190)};
novoLado('rapido',1,480,800,.6,g=>{const n=new Date(),h=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');txt(g,h,36,78,76,COR.txt,700);const d=n.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});txt(g,d[0].toUpperCase()+d.slice(1),40,138,23,COR.fraco,400,'left',400);
 if(info.bat!=null){const b=info.bat;rr(g,352,48,74,38,10,'','#cfd3db',3.5);rr(g,429,60,6,14,3,'#cfd3db');rr(g,358,54,Math.max(8,62*b/100),26,6,b<20?COR.per:COR.des);txt(g,b+'%',390,110,22,COR.txt,600,'center')}
 tecla('r:foto','foto','Tirar foto',28,172,false,foto);tecla('r:grava','grava',gr?tempo():'Gravar',246,172,!!gr,grava,'#c9362c');
 tecla('r:luz','luz','Lanterna',28,296,!!C.torch,async()=>{if(!C.ligada)return avisa('A lanterna usa a câmera. Ligue a câmera nos Ajustes');if(!await lanterna(!C.torch))avisa('Este celular não deixa ligar a lanterna por aqui');sujo()});
 tecla('r:quarto','olho',est.atual==='quarto'?'Ver a sala':'Ver o quarto',246,296,est.atual==='quarto',()=>{if(est.atual==='quarto')poe(ant==='quarto'?'sala':ant);else if(!C.ligada)avisa('Ligue a câmera nos Ajustes para ver o seu quarto');else{ant=est.atual;poe('quarto')}som.bom();sujo()});
 barra('r:vol','som','Volume',424,cfg.vol,vol);barra('r:bri','sol','Brilho',536,cfg.brilho??1,bri);
 const m=M.filter(m=>m.vis).length;rr(g,28,664,424,104,26,COR.cart);icone(g,'mao',82,716,24,m?COR.des:'#7a808d',5);txt(g,m?m+(m>1?' mãos na câmera':' mão na câmera'):'Nenhuma mão na câmera',126,700,24,COR.txt,600,'left',310);txt(g,m?longe():'levante a mão na frente do celular',126,734,20,COR.fraco,400,'left',310)
},(dt,t,L)=>{if(t-(L.u||0)>700){L.u=t;const k=[new Date().getMinutes(),info.bat,M[0].vis+M[1].vis,longe(),gr?tempo():'',est.atual,C.torch].join();if(k!==L.kk){L.kk=k;L.suja=true}}});
let ant=est.atual&&est.atual!=='quarto'?est.atual:'sala';
export const longe=()=>{const m=M.find(m=>m.vis);return!m?'':m.z<.24?'muito perto, afaste um pouco':m.z>.75?'longe, chegue mais perto':'boa distância'};
/* ---- foto e vídeo do que aparece ---- */
const nome=e=>{const n=new Date(),d=x=>String(x).padStart(2,'0');return`palma-xr-${n.getFullYear()}${d(n.getMonth()+1)}${d(n.getDate())}-${d(n.getHours())}${d(n.getMinutes())}${d(n.getSeconds())}.${e}`};
const baixa=(b,e)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome(e);document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
function foto(){avisa('Olhe para o que quer guardar: foto em 3 segundos',2600);let n=3;const c=()=>{if(n--){som.nota(700,{d:.08,v:.1});return setTimeout(c,900)}V.foto=k=>{som.chiado({d:.12,f:3200,v:.2});const o=document.createElement('canvas');o.width=k.width;o.height=k.height;const g=o.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,o.width,o.height);g.drawImage(k,0,0);o.toBlob(b=>{if(b){baixa(b,'jpg');avisa('Foto salva nos Downloads')}else avisa('A foto não saiu')},'image/jpeg',.92)}};c()}
let gr=null;const tempo=()=>{const s=(performance.now()-gr.t0)/1000|0;return(s/60|0)+':'+String(s%60).padStart(2,'0')};
function grava(){if(gr){gr.r.stop();return}const MR=globalThis.MediaRecorder;if(!MR||!tela.captureStream)return avisa('Este navegador não grava vídeo');try{const s=tela.captureStream(30);if(som.ac&&som.bus){const d=som.ac.createMediaStreamDestination();som.bus.connect(d);for(const t of d.stream.getAudioTracks())s.addTrack(t);s.fim=()=>som.bus.disconnect(d)}
 const ti=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm'].find(t=>MR.isTypeSupported(t)),r=new MR(s,{mimeType:ti,videoBitsPerSecond:6e6}),P=[];r.ondataavailable=e=>{if(e.data?.size)P.push(e.data)};r.onstop=()=>{gr=null;s.fim?.();for(const t of s.getTracks())t.stop();if(P.length){baixa(new Blob(P,{type:ti.split(';')[0]}),/mp4/.test(ti)?'mp4':'webm');avisa('Vídeo salvo nos Downloads')}else avisa('O vídeo não saiu');sujo()};r.start(1000);gr={r,t0:performance.now()};vibra(30);avisa('Gravando. Toque de novo para parar');sujo()}catch(e){gr=null;avisa('Não consegui gravar neste celular')}}

/* ---- testar as mãos: quatro passos, cada um só passa quando a câmera entende ---- */
const PS=[['Mostre a mão aberta','na frente do celular, com os dedos separados',{dobra:[0,0,0,0,0]}],['Junte o dedão e o indicador','3 vezes: é assim que se aperta um botão',{pinca:1,dobra:[.3,.2,.1,.15,.2]}],['Feche a mão','é assim que se agarra nos jogos',{dobra:[1,1,1,1,1]}],['Acerte as 3 bolinhas','aponte para elas e junte os dedos',null]];
const LG_=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]],nomeD=['Dedão','Indicador','Médio','Anelar','Mínimo'];
const TE=TV.paginas.teste={pai:'maos',i:0,n:0,t:0,FT:null,bo:[],
 abre(){this.i=0;this.n=0;this.t=0;this.novas();if(!this.FT)try{this.FT=retratos(PS.slice(0,3).map((p,i)=>({id:i,estilo:'esqueleto',...p[2]})),190)}catch{this.FT={}}},
 novas(){this.bo=[[150,300],[420,470],[250,600]].map(([x,y],i)=>({x:660+x,y:y-40,ok:false,i}))},
 desenha(g){ui.titulo('Testar as mãos',this.i>3?'':`Passo ${this.i+1} de 4`);
  /* o que a câmera está entendendo */
  rr(g,60,150,540,420,30,'#0c0d12');const m=M.find(m=>m.vis);if(!m){icone(g,'mao',330,320,62,'#4b5160',9);txt(g,C.ligada?'Procurando a sua mão…':'Mexa a mão de teste',330,440,28,COR.fraco,500,'center')}
  for(const m of M){if(!m.vis)continue;const X=p=>90+p[0]*480,Y=p=>170+p[1]*380,c=m.pinca?COR.des:'#fff';g.save();g.beginPath();g.roundRect(60,150,540,420,30);g.clip();g.lineCap=g.lineJoin='round';g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=20;const T_=()=>{for(const D of LG_){g.beginPath();g.moveTo(X(m.im[0]),Y(m.im[0]));for(const k of D)g.lineTo(X(m.im[k]),Y(m.im[k]));g.stroke()}g.beginPath();[5,9,13,17].forEach((k,i)=>g[i?'lineTo':'moveTo'](X(m.im[k]),Y(m.im[k])));g.stroke()};T_();g.strokeStyle=c;g.lineWidth=5;T_();g.fillStyle=COR.des;for(const p of m.im){g.beginPath();g.arc(X(p),Y(p),7,0,7);g.fill()}g.restore()}
  if(m){nomeD.forEach((n,i)=>{const x=60+i*110,v=lim(m.dobra[i],0,1);txt(g,n,x+50,604,19,COR.fraco,500,'center');rr(g,x+4,624,92,14,7,'#30343f');rr(g,x+4,624,Math.max(14,92*v),14,7,v>.5?COR.des:'#8e96a6')});txt(g,longe(),60,682,25,COR.txt,600);txt(g,m.pinca?'dedos juntos':m.punho?'mão fechada':'mão aberta',600,682,25,COR.des,600,'right')}
  /* o passo de agora */
  if(this.i>3){txt(g,'Pronto, senhor!',940,300,56,COR.txt,800,'center');txt(g,'A câmera entendeu a sua mão.',940,364,28,COR.fraco,500,'center');ui.bot('tj','Ir para os jogos',740,430,400,96,()=>vai('jogos'),{cor:COR.des,t:32});ui.bot('td','Testar de novo',740,546,400,80,()=>{this.abre();sujo()},{t:28});return}
  const[a,b]=PS[this.i];txt(g,a,660,184,38,COR.txt,700,'left',560);txt(g,b,660,228,24,COR.fraco,400,'left',560);
  if(this.i<3){const F=this.FT?.[this.i];rr(g,660,270,560,330,30,COR.cart);if(F)g.drawImage(F,790,282,300,300);if(this.i===1)for(let k=0;k<3;k++){g.beginPath();g.arc(884+k*56,628,15,0,7);g.fillStyle=k<this.n?COR.des:'#3b404d';g.fill()}}
  else{rr(g,660,250,560,380,30,COR.cart);for(const o of this.bo){if(o.ok){icone(g,'mais',o.x,o.y,14,'#59606c',4);continue}const e=ui.area('b'+o.i,o.x-48,o.y-48,96,96,()=>{o.ok=true;som.nota(520+o.i*180,{d:.2,v:.12});vibra(24);if(this.bo.every(q=>q.ok))this.passa();sujo()});g.beginPath();g.arc(o.x,o.y,e.sobre?46:38,0,7);g.fillStyle=COR.des;g.fill();if(e.sobre){g.strokeStyle='#fff';g.lineWidth=6;g.stroke()}}}
  rr(g,660,664,560,12,6,'#30343f');rr(g,660,664,Math.max(12,560*(this.i+Math.min(1,this.t/.6)*(this.i===3?0:1))/4),12,6,COR.des);ui.bot('tp','Pular',1060,694,160,60,()=>this.passa(),{t:25})},
 passa(){this.i++;this.n=0;this.t=0;this.era=false;if(this.i===3)this.novas();som.bom();sujo()},
 passo(dt,t){if(this.i<3){const m=M.find(m=>m.vis),d=m?.dobra;if(this.i===1){const p=!!m?.pinca;if(p&&!this.era&&++this.n){som.nota(500+this.n*120,{d:.14,v:.1});vibra(18);if(this.n>=3){setTimeout(()=>TV.pag==='teste'&&this.i===1&&this.passa(),350)}}this.era=p}else{const ok=m&&(this.i===0?d[1]<.35&&d[2]<.35&&d[3]<.4&&!m.pinca:m.punho);this.t=ok?this.t+dt:Math.max(0,this.t-dt*2);if(this.t>.6)this.passa()}}
  if(t-(this.u||0)>70){this.u=t;TV.suja=true}}};
brilho();
