/* acha a mão fora da tela principal, para o app não engasgar */
let H=null,ok=false,modo='';
self.onmessage=async e=>{const m=e.data;
 if(m.t==='abre'){try{const v=await import(m.base+'lib/mp/vision_bundle.mjs');const fs=await v.FilesetResolver.forVisionTasks(m.base+'lib/mp');
   const buf=new Uint8Array(m.modelo);
   const faz=d=>v.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:buf.slice(),delegate:d},canvas:d==='GPU'?new OffscreenCanvas(1,1):undefined,runningMode:'VIDEO',numHands:m.n,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5});
   if(m.gpu!==false)try{H=await faz('GPU');modo='GPU'}catch{}
   if(!H){H=await faz('CPU');modo='CPU'}
   ok=true;postMessage({t:'pronto',modo})}catch(x){postMessage({t:'erro',m:String(x)})}}
 else if(m.t==='n'){try{await H?.setOptions({numHands:m.n})}catch{}}
 else if(m.t==='q'){if(!ok){m.img.close?.();return}const t0=performance.now();let r=null;try{r=H.detectForVideo(m.img,m.ts)}catch(x){postMessage({t:'falha',m:String(x)})}m.img.close?.();
   const hs=r?r.landmarks.map((L,i)=>{const a=new Float32Array(126);L.forEach((p,k)=>{a[k*6]=p.x;a[k*6+1]=p.y;a[k*6+2]=p.z;const w=r.worldLandmarks[i][k];a[k*6+3]=w.x;a[k*6+4]=w.y;a[k*6+5]=w.z});const h=(r.handednesses||r.handedness)[i][0];return{a,lado:h.categoryName,nota:h.score}}):[];
   postMessage({t:'r',id:m.id,hs,ms:performance.now()-t0})}
};
