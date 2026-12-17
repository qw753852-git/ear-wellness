(() => {
'use strict';
async function mount(){await window.earReady;
const c=document.getElementById('ear'),m=window.earMesh;
if(!c||!m)return;
const gl=c.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
if(!gl){c.hidden=true;c.insertAdjacentText('afterend','目前瀏覽器未啟用 WebGL 2，仍可查閱下方研究組合。');return}
const p=new Float32Array(m.positions),idx=new Uint32Array(m.indices),n=new Float32Array(p.length);
for(let t=0;t<idx.length;t+=3){
 const i=idx[t]*3,j=idx[t+1]*3,k=idx[t+2]*3;
 const a=p[j]-p[i],b=p[j+1]-p[i+1],d=p[j+2]-p[i+2],e=p[k]-p[i],f=p[k+1]-p[i+1],g=p[k+2]-p[i+2];
 for(const q of [i,j,k]){n[q]+=b*g-d*f;n[q+1]+=d*e-a*g;n[q+2]+=a*f-b*e}
}
const program=gl.createProgram();
function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
 gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`
in vec3 pos,normal;
in float area;out float zone;
out vec3 N;out float depth;
uniform vec4 rot;uniform vec2 scale;
vec3 turn(vec3 v){
 float x=v.x*rot.x+v.z*rot.y,z=v.z*rot.x-v.x*rot.y;
 return vec3(x,v.y*rot.z-z*rot.w,z*rot.z+v.y*rot.w);
}
void main(){
 zone=area;vec3 v=turn(pos);N=turn(normalize(normal));depth=v.z;
 gl_Position=vec4(v.xy*scale,-v.z*.45,1.);
}`);
shader(gl.FRAGMENT_SHADER,`
precision highp float;
in vec3 N;in float depth;in float zone;uniform float selected;out vec4 color;
void main(){

 vec3 n=N*inversesqrt(max(dot(N,N),1e-12));
 if(n.z<0.)n=-n;
 vec3 L=normalize(vec3(-.82,.74,.55));
 float key=smoothstep(-.33,1.,dot(n,L));
 float fill=max(dot(n,normalize(vec3(.7,-.2,.5))),0.);
 float spec=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),32.);
 float rim=pow(clamp(1.-n.z,0.,1.),3.);
 float light=.15+.72*key+.13*fill;
 vec3 skin=mix(vec3(.51,.25,.20),vec3(1.,.85,.73),light);
 color=vec4((skin*(1.-.46*zone)+.085*spec+vec3(.06,.05,.04)*rim)*clamp(1.+.12*depth,.88,1.06),1.);
}`);
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
for(const [name,data] of [['pos',p],['normal',n],['area',new Float32Array(m.groups)]]){
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 let i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,name==="area"?1:3,gl.FLOAT,false,0,0)
}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
const r=gl.getUniformLocation(program,'rot'),s=gl.getUniformLocation(program,'scale');
let selected=-1;let yaw=0,pitch=0,size=1,frame=0;
function draw(){
 frame=0;let w=c.width,h=c.height;if(!w||!h)return;
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(gl.getUniformLocation(program,"selected"),selected);gl.uniform4f(r,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
 let fit=.89*size*Math.min(h,1.48*w);
 gl.uniform2f(s,fit/w,fit/h);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_INT,0);if(!c.parentElement.classList.contains("ready")){const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);if(px.some((x,i)=>i%4===3&&x)){c.parentElement.classList.add("ready");document.querySelector(".tag").textContent="左耳  /  3D"}}
}
function update(){if(!frame)frame=requestAnimationFrame(draw)}
new ResizeObserver(()=>{let d=Math.min(2,devicePixelRatio);c.width=Math.round(c.clientWidth*d);c.height=Math.round(c.clientHeight*d);update()}).observe(c);
const api=window.earView={highlight(i){selected=i;update()},rotate(a){yaw+=a*Math.PI/180;update()},zoom(k){size=Math.min(3,Math.max(.65,size*k));update()},reset(){yaw=pitch=0;size=1;update()}};
c.tabIndex=0;c.style.touchAction='none';c.style.cursor='grab';
c.setAttribute('aria-label','耳廓模型。方向鍵旋轉，加減鍵縮放，Home 復位。');
const pts=new Map(),distance=()=>{const [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);c.style.cursor='grabbing'};
c.onpointermove=e=>{
 const prev=pts.get(e.pointerId);if(!prev)return;
 let dist=pts.size===2?distance():0;pts.set(e.pointerId,e);
 if(dist>0)api.zoom(distance()/dist);
 else if(pts.size===1){yaw+=(e.x-prev.x)*.012;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.y-prev.y)*.01));update()}
};
c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>{pts.delete(e.pointerId);if(!pts.size)c.style.cursor='grab'};
c.onkeydown=e=>{
 const action={ArrowLeft:()=>api.rotate(-12),ArrowRight:()=>api.rotate(12),ArrowUp:()=>{pitch-=.15;update()},ArrowDown:()=>{pitch+=.15;update()},Home:api.reset,'+':()=>api.zoom(1.15),'=':()=>api.zoom(1.15),'-':()=>api.zoom(.87)}[e.key];
 if(action){e.preventDefault();action()}
};
c.onwebglcontextlost=e=>e.preventDefault();c.onwebglcontextrestored=()=>location.reload();update()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount()
})();
