window.earReady=(async()=>{
let b;
if(window.scanBytes)b=Uint8Array.from(atob(window.scanBytes),c=>c.charCodeAt(0)).buffer;
else {const r=await fetch('./scan.glb');if(!r.ok)throw Error('模型下載失敗');b=await r.arrayBuffer()}
if(crypto.subtle&&Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')!=='b06aabe02bea6020ce32c9033eda68cb0c732dc3a244330a8565f16be85a5d2f')throw Error('模型校驗失敗');
const view=new DataView(b),l=view.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,l)));
if(view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==b.byteLength)throw Error('GLB 錯誤');
const array=(i,T)=>new T(b,28+l+g.bufferViews[i].byteOffset,g.bufferViews[i].byteLength/T.BYTES_PER_ELEMENT);
window.earMesh={positions:array(0,Float32Array),groups:array(1,Float32Array),indices:array(2,Uint16Array),credit:'Viking HRTF v2 · Spagnol、Miccini、Unnthórsson（2020）｜Q 左耳複製品掃描，本站裁切、平滑、旋轉與著色',url:'https://doi.org/10.5281/zenodo.4160401',license:'CC BY 4.0'}
})().catch(e=>console.error(e))