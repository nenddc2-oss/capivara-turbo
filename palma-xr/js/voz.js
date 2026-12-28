/* ouvir e falar, com o que o próprio celular tem */
import{som}from'./nucleo.js';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
export const voz={tem:!!SR,ouvindo:false,texto:'',erro:''};let r=null;
/* ouve uma frase; parcial(s) enquanto fala, fim(s) no final ('' se nada) */
export function ouve(parcial,fim){if(!SR){fim?.('','sem');return false}para();voz.erro='';const x=r=new SR();x.lang='pt-BR';x.interimResults=true;x.maxAlternatives=1;x.continuous=false;let t='',ok=false;const acaba=e=>{if(ok)return;ok=true;voz.ouvindo=false;if(r===x)r=null;fim?.(t.trim(),e||'')};
 x.onresult=e=>{t='';for(const q of e.results)t+=q[0].transcript;voz.texto=t;parcial?.(t)};x.onerror=e=>{voz.erro=e.error;acaba(e.error)};x.onend=()=>acaba('');try{x.start();voz.ouvindo=true;voz.texto='';som.nota(700,{d:.09,v:.08,f2:980})}catch(e){acaba('erro');return false}return true}
export function para(){try{r?.abort()}catch{}r=null;voz.ouvindo=false}
let vs=[];const cata=()=>{try{vs=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang))}catch{}};cata();try{speechSynthesis.addEventListener('voiceschanged',cata)}catch{}
export const falando=()=>{try{return speechSynthesis.speaking}catch{return false}};
/* f: feminina; n: qual voz da lista; tom e ritmo mudam por pessoa */
export function fala(s,{f=false,n=0,tom=1,ritmo=1.03,fim,vai}={}){try{cata();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='pt-BR';const br=vs.filter(v=>/BR/i.test(v.lang)),L=br.length?br:vs,fe=/fem|maria|luciana|francisca|fernanda|vit[oó]ria|let[ií]cia|-afs|-pte|-ptd|joana|female/i,ma=/masc|daniel|ricardo|felipe|antonio|-ptc|male/i;const g=L.filter(v=>f?fe.test(v.name)&&!/masc/.test(v.name):ma.test(v.name)&&!/female/i.test(v.name));const l=g.length?g:L;if(l.length)u.voice=l[n%l.length];u.pitch=tom;u.rate=ritmo;let ok=0;const e=()=>{if(!ok++)fim?.()};u.onstart=()=>vai?.();u.onend=u.onerror=e;setTimeout(e,1500+s.length*110);speechSynthesis.speak(u);return true}catch{setTimeout(()=>fim?.(),s.length*60);return false}}
export const cala=()=>{try{speechSynthesis.cancel()}catch{}};
