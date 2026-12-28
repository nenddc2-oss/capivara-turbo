/* a prateleira de jogos */
import{TV,ui,vai,rr,txt,COR,LG,AL}from'./tela.js';
import{APPS,capa}from'./paginas.js';
TV.paginas.jogos={desenha(g){ui.titulo('Jogos','Cada um usa a sua mão de um jeito');const w=570,h=300;const n=APPS.length;TV.rolaMax=Math.max(0,Math.ceil(n/2)*(h+18)-(AL-160));if(!n){txt(g,'Os jogos estão chegando neste mesmo endereço.',LG/2,430,32,COR.fraco,500,'center');return}
 g.save();g.beginPath();g.rect(0,142,LG,AL-150);g.clip();APPS.forEach((a,i)=>{const x=60+(i%2)*(w+20),y=156+Math.floor(i/2)*(h+18)-TV.rola;if(y>AL||y+h<150)return;const e=ui.area('g'+a.id,x,Math.max(y,142),w,Math.min(h,AL-y),()=>a.abre());g.save();g.beginPath();g.roundRect(x,y,w,h,28);g.clip();g.drawImage(capa(a.id),x,y-32,w,366);const q=g.createLinearGradient(0,y+h*.35,0,y+h);q.addColorStop(0,'rgba(10,11,15,0)');q.addColorStop(1,'rgba(10,11,15,.94)');g.fillStyle=q;g.fillRect(x,y,w,h);txt(g,a.nome,x+26,y+h-78,36,'#fff',700);txt(g,a.mao,x+26,y+h-38,23,'#c3d7ff',500,'left',w-50);g.restore();if(e.sobre)rr(g,x,y,w,h,28,'','#fff',6)});g.restore()}};

for(const j of['rabiola','bancada','toquio','massa','casa'])import(`./jogos/${j}.js`).catch(e=>console.error(j,e));
