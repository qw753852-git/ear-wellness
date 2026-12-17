const meta={credit:'Z-Anatomy · Gauthier Kervyn、Lluís Vinent Juanico 等 / BodyParts3D © DBCLS / OrganUI 改編・本站擷取右外耳並調整方向及配色',license:'CC BY-SA 4.0',url:'./ATTRIBUTION.md'};
function decode(buffer){
 const view=new DataView(buffer),len=view.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)));
 if(view.getUint32(0,true)!==0x46546c67||buffer.byteLength!==1010340)throw Error('GLB 版本不符');
 const positions=[],indices=[],groups=[];
 function read(id,d){
 const a=json.accessors[id],v=json.bufferViews[a.bufferView],base=28+len+(v.byteOffset||0)+(a.byteOffset||0);
 const [width,fn]=({5126:[4,'getFloat32'],5125:[4,'getUint32'],5123:[2,'getUint16'],5121:[1,'getUint8']})[a.componentType];
 return Array.from({length:a.count*d},(_,k)=>view[fn](base+Math.floor(k/d)*(v.byteStride||width*d)+k%d*width,true))}
 json.meshes.slice(0,7).forEach((mesh,i)=>{
 const pr=mesh.primitives[0],p=read(pr.attributes.POSITION,3),offset=positions.length/3;
 for(let j=0;j<p.length;j+=3){
 let x=p[j]+1.29,y=p[j+1],z=p[j+2]+.18;
 positions.push((.48*x+.87727*z)/1.394566,y/1.394566,(-.87727*x+.48*z)/1.394566);groups.push(i)}
 indices.push(...read(pr.indices,1).map(n=>offset+n))});
 window.earMesh={...meta,positions,indices,groups};
}
window.earReady=(async()=>{
 if(location.protocol==='file:'){decode(Uint8Array.from(atob(window.earOffline),c=>c.charCodeAt(0)).buffer)}
 else {let res=await fetch('./ear.glb');if(!res.ok)throw Error('耳廓檔案無法下載');let b=await res.arrayBuffer();
 if(crypto.subtle){let digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!=='39437aeadce1c82d44efc7df1dbaedb872b2f7dd62d66537fc4d4178df0cede1')throw Error('模型驗證未通過')}
 decode(b)}
})().catch(e=>{console.error(e);window.earMesh=null});