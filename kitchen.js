// The kitchen and the workshop. Every picture was rendered beforehand in Blender (src/blend); this file finds the right ones.
// First screen: the shut kitchen, and on top of it every door and drawer in 7 to 10 positions (live/<d|w>.bin, made by src/blend/live.py). In between the front itself is moved exactly, only its light is blended.
// Then a film of 201 pictures, moved by the scroll (film/<d|m>.bin, src/blend/pack.py). Without WebGL or a video decoder the page shows its stills instead (class no3d, style.css).
(()=>{
const E=document.documentElement;if(E.classList.contains('no3d'))return;
const $=s=>document.querySelector(s),{sin,cos,exp,min,max,abs,floor,round,hypot,sign,sqrt,PI}=Math,cl=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=x=>(x=cl(x))*x*(3-2*x);
const sec=$('.story'),show=$('.show'),cv=$('.show canvas'),first=$('.show>.still img'),li=[...document.querySelectorAll('.caps>li')],intro=$('.intro'),all=$('#all');
const gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true}),out=()=>{E.classList.remove('live');E.classList.add('no3d')};
if(!gl)return out();
const VER='?v=66',COARSE=matchMedia('(pointer:coarse)').matches,LAST=200,STOP=40;
// the pictures in page points: the film's own frame; the first screen of a phone is wider, one can walk along it
const FRAME={d:[1440,900],m:[390,844]},WIDE={d:[0,0,1440,900],m:[-60,0,1020,844]};let kind='d';

// ── drawing ──
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
// a,b: two neighbours of the film, f: how far every part of a moves until b (w: how much a full byte is, 0 = not known): both are pushed towards each other before one is laid over the other, or a slow scroll shows everything twice.
// s: the sharp picture of a stop; h: what open fronts throw on the shut kitchen (z: the canvas, 0 = none)
const FS=`precision highp float;uniform sampler2D a,b,s,h,f;uniform vec4 P,R;uniform vec3 k;uniform vec2 z;uniform float w;
vec2 way(vec2 u){vec4 q=texture2D(f,u);return((q.rb*256.+q.ga)*(2./257.)-1.)*w;}
vec2 edge(vec2 p){return 1.-smoothstep(.42,.5,abs(p-.5));}
vec3 film(vec2 u,float t){float j=smoothstep(.14,.86,t),i=1.-j;vec2 p=u,q=u;if(w>0.){vec2 m=way(u);m=way(u+m*(.5-t));p=u-m*t;q=u+m*(1.-t);vec2 e=edge(p),g=edge(q);float x=e.x*e.y*i,y=g.x*g.y*j;if(x+y>1e-4){i=x;j=y;}}return(texture2D(a,p).rgb*i+texture2D(b,q).rgb*j)/(i+j);}
void main(){vec2 u=clamp(((vec2(gl_FragCoord.x,P.w-gl_FragCoord.y)-P.xy)/P.z-R.xy)/R.zw,.0008,.9992);vec3 x=film(u,k.x);if(k.y>0.)x=mix(x,texture2D(s,u).rgb,k.y);if(z.x>0.)x*=texture2D(h,gl_FragCoord.xy/z).rgb*1.99218;gl_FragColor=vec4(x,k.z);}`;
// One door or drawer. A,B: the two rendered positions left and right of where it stands (n.x here, n.y and n.z there, t the share of B). The front is a box: the ray of each point of the screen is followed to it,
// and the colour comes from where that point of the wood lies in the rendered positions. Behind it: the opening. Before that (sh) comes what every front throws on the shut kitchen around it: all of them multiplied into one picture, half = no change.
// A front that begins to move still wears the shade of the others (g; its own is taken out again), then its own pictures count alone. up: how far the drawer above stands out, it takes the light
const LS=`precision highp float;uniform sampler2D A,B,M;uniform vec4 P,C,S,r;uniform vec3 eye,at,lo,hi,lz,hz,V,n,m;uniform vec2 ts,Z;uniform float zu,kind,sg,t,sh,off,g,up;
vec3 back(vec3 p,float a){if(kind<.5)return p-vec3(0.,0.,a);p-=V;float c=cos(a*sg),s=sin(a*sg);return(kind<1.5?vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x):vec3(p.x,c*p.y+s*p.z,c*p.z-s*p.y))+V;}
vec3 there(vec3 p,float a){if(kind<.5)return p+vec3(0.,0.,a);p-=V;float c=cos(a*sg),s=sin(a*sg);return(kind<1.5?vec3(c*p.x-s*p.z,p.y,c*p.z+s*p.x):vec3(p.x,c*p.y-s*p.z,c*p.z+s*p.y))+V;}
vec2 page(vec3 p){float k=at.z*eye.z/(eye.z-p.z);return vec2(at.x+(p.x-eye.x)*k,at.y-(p.y-eye.y)*k);}
vec3 ray(vec2 q){return vec3((q.x-at.x)/at.z,(at.y-q.y)/at.z,-eye.z);}
float slab(vec3 o,vec3 d,vec3 a,vec3 b,float e,float i,out vec3 l,out vec3 f,out float u){vec3 p=(a-e-o)/d,q=(b+e-o)/d,x=min(p,q),y=max(p,q);u=max(x.x,max(x.y,x.z));l=clamp(o+d*u,a+i,b-i);f=step(vec3(u),x)*-sign(d);return step(u,min(y.x,min(y.y,y.z)));}
float leaf(vec3 D,float a,float e,out vec3 l,out vec3 f){vec3 o=back(eye,a),d=back(eye+D,a)-o,k,g;d+=(1.-step(vec3(1e-7),abs(d)))*1e-6;float u,v,h=slab(o,d,lo,hi,e,.0015,l,f,u);if(hz.x>lz.x&&slab(o,d,lz,hz,e,0.,k,g,v)>.5&&(h<.5||v<u)){l=k;f=g;h=1.;}return h;}   // lz, hz: the towel over the edge of a door
float miss(vec3 o,vec3 d,vec3 a,vec3 b){vec3 p=(a-o)/d,q=(b-o)/d,x=min(p,q),y=max(p,q);float u=max(x.x,max(x.y,x.z)),w=min(y.x,min(y.y,y.z));vec3 h=step(y,vec3(w))*abs(d);return max(0.,u-w)*max(h.x,max(h.y,h.z));}
float free(vec2 q,float a){vec3 o=back(eye,a),d=back(eye+ray(q),a)-o;d+=(1.-step(vec3(1e-7),abs(d)))*1e-6;float m=miss(o,d,lo,hi);if(hz.x>lz.x)m=min(m,miss(o,d,lz,hz));return smoothstep(.007,.12,m);}   // 0 where the front stands before the opening in that picture, 1 from a hand's width beside it: the light inside changes without an edge
vec3 take(sampler2D s,vec2 q){vec2 u=clamp((q-C.xy)/C.zw,.001,.999);return texture2D(s,vec2(u.x,u.y*m.x)).rgb;}
float lit(vec3 l,vec3 f,float a){vec3 w=there(l,a);return step(0.,dot(there(l+f,a)-w,eye-w));}
vec3 thrown(vec2 q){vec2 u=(q-S.xy)/(S.zw-S.xy);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(1.);u=vec2(u.x*ts.x,m.y+u.y*ts.y);vec3 v=(mix(texture2D(A,u).rgb,texture2D(B,u).rgb,t)*2.-1.)*3.6895;return 1.+.025*(exp(v)-exp(-v));}   // light and shadow on everything around it
vec3 both(vec2 a,vec2 b,float x,float y){if(x+y<1e-3){x=1.-t;y=t;}return(take(A,a)*x+take(B,b)*y)/(x+y);}
void main(){vec2 q=(vec2(gl_FragCoord.x,P.w-gl_FragCoord.y)-P.xy)/P.z,w=vec2(.125,.375)/P.z;q.x+=off;if(sh>.5){gl_FragColor=vec4(.5*thrown(q),1.);return;}vec3 D=ray(q),l=vec3(0.),f=l,l_,f_;float c=0.;
for(int i=0;i<4;i++){float h=leaf(ray(q+(i==0?-w:i==1?w:i==2?vec2(w.y,-w.x):vec2(-w.y,w.x))),n.x,0.,l_,f_);if(h>.5){l=l_;f=f_;}c+=h*.25;}   // four times in every pixel: smooth edges
vec3 o=eye+D*((eye.z-zu)/eye.z);bool in_=o.x>r.x&&o.x<r.y&&o.y>r.z&&o.y<r.w;
if(c<=0.&&!in_)discard;vec3 L=vec3(0.),O=L;float k=1.;
if(c>0.){L=both(page(there(l,n.y)),page(there(l,n.z)),(1.-t)*lit(l,f,n.y),t*lit(l,f,n.z));}
if(c<1.&&in_){vec2 a=q,b=q;if(kind<.5&&D.y<-.02){vec3 p=eye+D*((r.z+.075-eye.y)/D.y);float z=p.z-zu-n.x;if(z>-.53&&z<.02){a=page(p+vec3(0.,0.,n.y-n.x));b=page(p+vec3(0.,0.,n.z-n.x));}k=1.-.62*smoothstep(.0,.12,up)*smoothstep(-.04,.03,up+zu-p.z);}
 float u=free(a,n.y),v=free(b,n.z);O=both(a,b,(1.-t)*u,t*v)*k;}
vec3 s=g>0.?mix(vec3(1.),texture2D(M,gl_FragCoord.xy/Z).rgb*1.99218/max(thrown(q),.05),g):vec3(1.);gl_FragColor=in_?vec4(mix(O,L,c)*s,1.):vec4(L*s,c);}`;
let main,layer,blank,shade=null;   // shade: the picture the fronts' light and shadow is gathered in, as large as the canvas
const program=(fs,names)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={p};names.split(' ').forEach(n=>u[n]=gl.getUniformLocation(p,n));return u};
const texture=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);if(src)put(src);return t};
const put=x=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,x);
let shelf=null;const frameInto=(t,f,w,h)=>{gl.bindTexture(gl.TEXTURE_2D,t);try{put(f)}catch{const c=shelf||=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(f,0,0,w,h);put(c)}};   // older browsers decode, but take no video frame as a texture
const setup=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  main=program(FS,'a b s h f P R k z w');layer=program(LS,'A B M P C S r eye at lo hi lz hz V n m ts Z zu kind sg t sh off g up');shade=null;gl.getExtension('EXT_color_buffer_half_float');blank=texture();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([228,227,220,255]))};
const bind=(p,T)=>{gl.useProgram(p.p);T.forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t||blank);gl.uniform1i(p[n],i)})};

// how far the parts of the pictures move (film/<d|m>-flow.bin, _shared/3d/flow.py): for every pair a plane and what is left over it on a coarse grid -> one small picture, two bytes for x and two for y
const flow=async url=>{const r=await fetch(url,{priority:'low'});if(!r.ok)throw r.status;const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[X,Y,N]=new Uint16Array(b,0,3),P=new Float32Array(b,8,N*7),D=new Int8Array(b,8+N*28),v=new Float32Array(X*Y*2),o=new Uint8Array(X*Y*4);
  return i=>{const p=P.subarray(i*7,i*7+7);if(!p[0])return 0;let m=1e-6,j=i*2*X*Y;for(let k=0;k<2;k++)for(let y=0,c=0;y<Y;y++)for(let x=0,s=c;x<X;x++){s=(s+D[j++])<<24>>24;if(!x)c=s;m=max(m,abs(v[(y*X+x)*2+k]=s/127*p[0]+p[1+3*k]+p[2+3*k]*((x+.5)/X-.5)+p[3+3*k]*((y+.5)/Y-.5)))}
    for(let n=0;n<v.length;n++){const q=round((v[n]/m+1)*32767.5);o[n*2]=q>>8;o[n*2+1]=q&255}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,X,Y,0,gl.RGBA,gl.UNSIGNED_BYTE,o);return m}};

// ── the film: length, list, then the pictures in the order they are needed (the stops, every eighth, the rest) ──
class Reel{
  constructor(n){Object.assign(this,{n,at:new Map,size:new Map,cache:new Map,pool:[],busy:new Set,last:-9,pushed:0,dead:0,dir:1,pos:0})}
  async load(){if(this.asked)return;this.asked=true;const k=kind;try{
    const r=await fetch(`film/${k}.bin${VER}`);if(!r.ok)throw r.status;const rd=r.body.getReader();let b=new Uint8Array(1<<16),n=0,h,j=0,o=0;
    for(;;){const{done,value}=await rd.read();if(k!=kind)return rd.cancel();if(done)break;if(n+value.length>b.length){const c=new Uint8Array(max(n+value.length,b.length*2));c.set(b.subarray(0,n));b=c}b.set(value,n);n+=value.length;
      if(!h&&n>4){const m=new DataView(b.buffer).getUint32(0,true);if(n>=4+m){h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+m)));o=4+m;const c=new Uint8Array(max(n,o+h.size.reduce((x,y)=>x+y,0)));c.set(b.subarray(0,n));b=c;this.keys=h.key;this.h=h;this.max=2*h.gap+(COARSE?1:3);flow(`film/${k}-flow.bin${VER}`).then(f=>{if(k==kind){this.flow=f;kick()}},e=>console.warn('flow',e))}}
      if(h){this.buf=b;while(j<h.ids.length&&o+h.size[j]<=n){this.at.set(h.ids[j],o);this.size.set(h.ids[j],h.size[j]);o+=h.size[j++]}kick()}}
    this.done=true}catch(e){console.warn('film',e);this.asked=!!this.h}}
  open(){this.dec=new VideoDecoder({output:f=>{const n=round(f.timestamp/1e3);this.busy.delete(n);if(!this.cache.has(n))this.keep(n,f);f.close();kick()},error:e=>{   // Quota: the browser took the decoder back while the tab was in the background
      console.warn('film',e);this.dec=null;this.busy.clear();if(e.name!='QuotaExceededError'&&++this.dead>4)this.broken=true;kick()}});
    this.dec.configure({codec:this.h.codec,codedWidth:this.h.w,codedHeight:this.h.h,optimizeForLatency:true});this.last=-9;this.busy.clear()}
  // a new picture takes the place of the one that is farthest from where we are
  keep(n,f){let t;if(this.cache.size<this.max)t=this.pool.pop()||texture();else{let w=-1,far=-1;for(const k of this.cache.keys()){if(this.shown?.includes(k))continue;const d=abs(k-this.pos)+((k-this.pos)*this.dir<0?2:0);if(d>far){far=d;w=k}}if(far<=abs(n-this.pos))return;t=this.cache.get(w);this.cache.delete(w)}
    frameInto(t,f,this.h.w,this.h.h);this.cache.set(n,t)}
  need(n){if(!this.h||this.broken||n<0||n>=this.n||this.cache.has(n)||this.busy.has(n))return;let k=n;while(!this.keys.includes(k))k--;
    for(let j=k;j<=n;j++)if(!this.at.has(j)){k=n=this.keys.reduce((a,x)=>this.at.has(x)&&(a<0||abs(x-n)<abs(a-n))?x:a,-1);if(n<0||this.cache.has(n)||this.busy.has(n))return;break}   // not here yet: the nearest one that stands on its own
    if(!this.dec)this.open();if(this.dec.decodeQueueSize>14||this.pushing)return;
    for(let j=this.last>=k&&this.last<n?this.last+1:k;j<=n;j++){const o=this.at.get(j);this.dec.decode(new EncodedVideoChunk({type:this.keys.includes(j)?'key':'delta',timestamp:j*1e3,data:this.buf.subarray(o,o+this.size.get(j))}));this.busy.add(j);this.last=j}this.pushed=performance.now()}
  // the two pictures for a place between them, or the nearest there is
  pair(p){this.pos=p;const A=min(this.n-1,floor(p+1e-4)),B=min(this.n-1,A+1),fr=p-A,m=this.cache;this.need(A);if(fr>.004)this.need(B);
    if(this.h&&(this.dec?.decodeQueueSize||0)<6){if(this.dir>0)for(let i=1;i<6;i++)this.need(min(this.n-1,B+i-1));else{let k=A;while(k>0&&!this.keys.includes(k))k--;this.need(k-1);this.need(B)}}
    if(this.busy.size&&this.dec&&!this.dec.decodeQueueSize&&!this.pushing&&performance.now()-this.pushed>180){this.last=-9;this.pushing=this.dec.flush().catch(()=>{}).then(()=>{this.pushing=null;this.busy.clear();kick()})}   // some decoders hold the last picture back until more comes
    const a=m.get(A),b=m.get(B);if(a&&(b||fr<.004)){this.shown=[A,b?B:A];return[a,b||a,b&&b!=a?fr:0,b&&b!=a?this.way(A):0]}
    let n=a?A:b?B:-1;if(n<0)for(const k of m.keys())if(n<0||abs(k-p)<abs(n-p))n=k;this.shown=[n,n];return n<0?null:[m.get(n),m.get(n),0,0]}
  way(A){if(!this.flow)return 0;this.ways||=texture();if(this.at_!==A){this.at_=A;gl.bindTexture(gl.TEXTURE_2D,this.ways);this.w=this.flow(A)}return this.w}
  drop(gone){if(!gone)for(const t of[...this.cache.values(),...this.pool,this.ways])gl.deleteTexture(t);this.ways=this.at_=null;this.cache.clear();this.pool=[];this.shown=null;this.busy.clear();this.last=-9;try{this.dec?.close()}catch{}this.dec=null}
}

// ── doors and drawers ──
const rad=PI/180;
class Fronts{
  constructor(){this.P=[];this.by={};this.queue=[];this.bytes=0}
  async load(){const k=kind;try{
    const r=await fetch(`live/${k=='m'?'w':k}.bin${VER}`);if(!r.ok)throw r.status;const rd=r.body.getReader();let b=new Uint8Array(1<<20),n=0,o=0,H,L=[];
    for(;;){const{done,value}=await rd.read();if(k!=kind)return rd.cancel();if(done)break;if(n+value.length>b.length){const c=new Uint8Array(max(n+value.length,b.length*2));c.set(b.subarray(0,n));b=c}b.set(value,n);n+=value.length;
      if(!H&&n>4){const m=new DataView(b.buffer).getUint32(0,true);if(n>=4+m){H=JSON.parse(new TextDecoder().decode(b.subarray(4,4+m)));o=4+m;this.head(H);L=Object.keys(H.fronts)}}
      while(H&&L.length){const p=this.by[L[0]],z=p.size.reduce((x,y)=>x+y,0);if(n<o+p.at+z)break;p.data=b.slice(o+p.at,o+p.at+z);L.shift();this.want(p);kick()}}
  }catch(e){console.warn('fronts',e)}}
  head(H){this.H=H;for(const[n,q]of Object.entries(H.fronts)){const[x0,x1,y0,y1,z]=q.r,ov=n=='oven',turn=q.k?rad:1;
      this.by[n]={...q,n,tex:[],u:0,v:0,goal:null,held:false,most:q.v.at(-1),pose:q.v.map(v=>v*turn),sg:q.k==1?q.d:q.k==2?-1:1,lo:[x0+.0015,y0+.0015,z-(ov?.030:.022)],hi:[x1-.0015,y1-.0015,z+(ov?.049:0)],z:q.z||[0,0,0,0,0,0],c:q.c,mem:q.px[0]*q.px[2]*4*q.v.length}}
    this.P=H.draw.map(n=>this.by[n]);for(const p of this.P)if(!p.k)p.over=this.P.find(o=>abs(o.r[0]-p.r[0])<.01&&o.r[2]>p.r[2]&&abs(o.r[2]-p.r[3])<.02)}
  // all positions of one front are unpacked together, a few hundredths of a second
  want(p,soon){if(!p.data||p.tex.length||p.wait)return;p.wait=true;soon?this.queue.unshift(p):this.queue.push(p);this.work()}
  async work(){if(this.on)return;this.on=true;let p;while((p=this.queue.shift())){
      if(this.bytes+p.mem>(COARSE?9e7:2.6e8)&&!p.u&&p.goal==null&&!p.held&&!p.soon){p.wait=false;continue}   // little memory: it is unpacked when somebody takes it
      const T=[];try{const d=new VideoDecoder({output:f=>{const t=texture();frameInto(t,f,p.px[0],p.px[2]);T[round(f.timestamp/1e3)]=t;f.close()},error:e=>console.warn(p.n,e)});d.configure({codec:p.codec,codedWidth:p.px[0],codedHeight:p.px[2],optimizeForLatency:true});let o=0;
        p.size.forEach((z,i)=>{d.decode(new EncodedVideoChunk({type:i?'delta':'key',timestamp:i*1e3,data:p.data.subarray(o,o+z)}));o+=z});await d.flush();d.close();if(T.filter(Boolean).length==p.pose.length&&this.by[p.n]==p){p.tex=T;this.bytes+=p.mem;p.used=performance.now()}else T.forEach(t=>gl.deleteTexture(t))}catch(e){console.warn(p.n,e);p.bad=true}
      p.wait=p.soon=false;this.trim();kick()}this.on=false}
  trim(){const L=this.P.filter(p=>p.tex.length&&!p.u&&!p.held&&p.goal==null).sort((a,b)=>a.used-b.used);while(this.bytes>(COARSE?1.2e8:3e8)&&L.length){const p=L.shift();p.tex.forEach(t=>gl.deleteTexture(t));p.tex=[];this.bytes-=p.mem}}
  drop(gone){if(!gone)for(const p of this.P)p.tex.forEach(t=>gl.deleteTexture(t));for(const p of this.P){p.tex=[];p.wait=false}this.queue=[];this.bytes=0}
  get ready(){return!!this.H&&Object.keys(this.H.first).every(n=>this.by[n].tex.length)}
  get open(){return this.P.some(p=>p.u>0)}
  // the hand moves it with weight; let go, it rolls on, and the last quarter is drawn in softly
  step(dt){let busy=false;for(const p of this.P){if(!p.held&&p.goal==null&&!p.v)continue;if(!p.tex.length){if(p.bad){p.u=0;p.v=0;p.goal=null;continue}p.soon=true;this.want(p,true);busy=busy||!!p.data;continue}busy=true;p.used=performance.now();
      const n=max(1,round(dt*300)),h=dt/n;for(let i=0;i<n;i++){let a;
        if(p.held)a=(p.to-p.u)*520-p.v*40;
        else if(p.goal!=null){const k=p.hurry?170:p.goal?17:22;a=(p.goal-p.u)*k-p.v*2*sqrt(k)}
        else{a=-p.v*(p.k==1?2.2:3);if(p.u<.26&&p.v<.5)p.goal=0;else if(abs(p.v)<.004)p.v=0}
        p.v+=a*h;if(p.goal===0&&!p.held&&!p.hurry&&p.u<.26)p.v=max(p.v,-(p.u*3.1+.035));
        p.u+=p.v*h;if(p.u>1){p.u=1;p.v*=p.v>.4?-.10:0}if(p.u<0){p.u=0;p.v=0}}
      if(!p.held&&p.goal!=null&&abs(p.goal-p.u)<.0015&&abs(p.v)<.03){p.u=p.goal;p.v=0;p.goal=null;p.hurry=false}}
    return busy}
  // first what they throw on the shut kitchen (into the picture `shade`), then that kitchen itself, then the fronts, from far to near
  draw(q,base){const g=layer,L=this.P.filter(p=>p.u>0&&p.tex.length);if(!L.length)return base(null);const{eye,at}=this.H,half=dpr>1.5?.5:1,w=round(cv.width*half),h=round(cv.height*half),on=(k,h)=>{gl.useProgram(g.p);gl.uniform4f(g.P,q[1]*k,q[2]*k,q[0]*k,h);gl.uniform3f(g.eye,...eye);gl.uniform3f(g.at,...at);gl.uniform1f(g.off,kind=='m'?60:0);gl.uniform2f(g.Z,cv.width,cv.height);gl.enable(gl.BLEND)};
    if(!shade||shade.w!=w||shade.h!=h){if(shade){gl.deleteTexture(shade.t);gl.deleteFramebuffer(shade.f)}shade={w,h,f:gl.createFramebuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,shade.f);
      for(const type of[gl.getExtension('OES_texture_half_float_linear')&&gl.getExtension('OES_texture_half_float')?.HALF_FLOAT_OES,gl.UNSIGNED_BYTE])if(type){shade.t=texture();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,type,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shade.t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE)break;gl.deleteTexture(shade.t)}}
    gl.bindFramebuffer(gl.FRAMEBUFFER,shade.f);gl.viewport(0,0,w,h);gl.clearColor(128/255,128/255,128/255,1);gl.clear(gl.COLOR_BUFFER_BIT);on(dpr*half,h);gl.uniform1f(g.sh,1);gl.blendFunc(gl.DST_COLOR,gl.SRC_COLOR);for(const p of L)this.one(p,q,1,dpr*half,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);base(shade);on(dpr,cv.height);gl.uniform1f(g.sh,0);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(const p of L)this.one(p,q,0,dpr,cv.height);gl.disable(gl.BLEND)}
  one(p,q,sh,s,H){const g=layer,N=p.pose.length-1,x=p.u*N,i=min(N-1,floor(x)),t=x-i,[X,Y,w,h]=p.c,S=p.s,o=kind=='m'?-60:0,[a,b,c,d]=sh?S:[X,Y,X+w,Y+h],x0=((a+o)*q[0]+q[1])*s,y0=(b*q[0]+q[2])*s,z=p.over;bind(g,[['A',p.tex[i]],['B',p.tex[i+1]],['M',sh?null:shade.t]]);
    gl.uniform4f(g.C,X,Y,w,h);gl.uniform4f(g.S,...S);gl.uniform4f(g.r,p.r[0]-.0014,p.r[1]+.0014,p.r[2]-.0014,p.r[3]+(p.a||.0014));gl.uniform3f(g.lo,...p.lo);gl.uniform3f(g.hi,...p.hi);gl.uniform3f(g.lz,p.z[0],p.z[2],p.z[4]);gl.uniform3f(g.hz,p.z[1],p.z[3],p.z[5]);gl.uniform3f(g.V,...p.p);gl.uniform3f(g.n,lerp(p.pose[i],p.pose[i+1],t),p.pose[i],p.pose[i+1]);
    gl.uniform3f(g.m,p.px[1]/p.px[2],p.y/p.px[2],0);gl.uniform2f(g.ts,p.t[0]/p.px[0],p.t[1]/p.px[2]);gl.uniform1f(g.zu,p.r[4]);gl.uniform1f(g.kind,p.k);gl.uniform1f(g.sg,p.sg);gl.uniform1f(g.t,t);gl.uniform1f(g.g,1-sm(p.u/.35));gl.uniform1f(g.up,z?z.k?.5*sin(z.u*z.pose.at(-1)):z.u*z.most:0);
    gl.enable(gl.SCISSOR_TEST);gl.scissor(floor(x0),floor(H-y0-(d-b)*q[0]*s),Math.ceil((c-a)*q[0]*s)+1,Math.ceil((d-b)*q[0]*s)+1);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)}
  // ---- the hand: the same few lines as in the shader. X,Y in points of this kitchen's picture
  turn(p,[x,y,z],a){if(!p.k)return[x,y,z+a];const c=cos(a*p.sg),s=sin(a*p.sg),[vx,vy,vz]=p.p;x-=vx;y-=vy;z-=vz;return p.k==1?[c*x-s*z+vx,y+vy,c*z+s*x+vz]:[x+vx,c*y-s*z+vy,c*z+s*y+vz]}
  page([x,y,z]){const{eye:e,at:a}=this.H,k=a[2]*e[2]/(e[2]-z);return[a[0]+(x-e[0])*k,a[1]-(y-e[1])*k]}
  hit(X,Y){const{eye:e,at:a}=this.H,D=[(X-a[0])/a[2],(a[1]-Y)/a[2],-e[2]],m=.004;
    for(const p of[...this.P].reverse()){const A=p.u*p.most*(p.k?rad:1),o=this.turn(p,e,-A),q=this.turn(p,e.map((v,i)=>v+D[i]),-A);let t0=-1e9,t1=1e9;for(let i=0;i<3;i++){const d=q[i]-o[i]||1e-9,s=(p.lo[i]-m-o[i])/d,t=(p.hi[i]+m-o[i])/d;t0=max(t0,min(s,t));t1=min(t1,max(s,t))}
      if(t1>t0)return{p,w:o.map((v,i)=>min(p.hi[i],max(p.lo[i],v+(q[i]-v)*t0)))};
      const k=(e[2]-p.r[4])/e[2],x=e[0]+D[0]*k,y=e[1]+D[1]*k;if(p.u&&x>p.r[0]&&x<p.r[1]&&y>p.r[2]&&y<p.r[3])return{p,w:[x,y,p.r[4]]}}return null}
}
let film,fronts;

// ── sharp pictures: s0 the first one (as in the page), shut: the same kitchen with everything shut, s1 to s5 the stops ──
const pics=new Map,file=n=>`img/${n}${kind=='m'?'-m':''}.webp${VER}`;
const pic=n=>{if(pics.has(n)){const p=pics.get(n);pics.delete(n);pics.set(n,p);return p.t&&p}const p={at:n[1]*STOP},k=kind;pics.set(n,p);
  (async()=>{const b=await createImageBitmap(await(await fetch(file(n))).blob());if(k!=kind||pics.get(n)!=p)return;p.t=texture(b);b.close();
    for(const[o,q]of pics)if(pics.size>(COARSE?4:8)&&q.t&&o!='shut'&&q!=sharp&&q!=p){gl.deleteTexture(q.t);pics.delete(o)}kick()})().catch(e=>{console.warn(n,e);p.bad=true})};

// ── where we are ──
let W=0,H=0,dpr=1,F=[1,0,0],live=false,on=true,raf=0,last=0,seg=0,share=0,fp=0,rest=1,off=0,from=0,fresh=true,sharp=null,ks=0,k0=1,pan=0,panV=0,panTo=null,away=false;   // fp: the film's picture on the screen; off: what is missing to a whole picture, it glides there when the scroll rests; k0: how much of the first picture still lies over the live kitchen
const kick=()=>{if(!raf&&on&&live)raf=requestAnimationFrame(frame)};
let heads=[];const sky=(n,[a,b,c,d])=>{let l=0;const[w,h]=FRAME[kind];for(let i=0;i<24;i++){const x=(lerp(a,c,(i%8+.5)/8)-F[1])/F[0]/w,y=(lerp(b,d,(floor(i/8)+.5)/3)-F[2])/F[0]/h;l+=(parseInt(film.h.sky[n*120+min(9,floor(y*50))*12+floor(x*12)],36)/35)**2}return l/24};   // how much light picture n of the film has behind this box of the page
const span=()=>[-60,960-W/F[0]];   // how far one can walk along the kitchen on a phone
function frame(now){raf=0;const dt=min(.05,max(.001,(now-last)/1e3));last=now;let busy=false;
  const r=sec.getBoundingClientRect(),f=(share=cl(-r.top/max(1,r.height-H)))*5.42,i=min(5,floor(f)),t=i>4?0:cl((f-i-.36)/.6),to=(i+t)*STOP,at=t<.05?i:t>.95?i+1:-1;
  if(fresh){fresh=false;fp=to;off=from=round(fp)-fp;if(fp)k0=0}   // the page was opened further down
  const story=to>0||fp>0,B=pic('shut');
  if(!story&&away&&fronts.ready){away=false;for(const n in fronts.H.first){const p=fronts.by[n];p.goal=1;p.hurry=false}label()}   // back at the top: the two stand open again
  if(story&&!fp){for(const p of fronts.P)if(p.u||p.held||p.goal){p.held=false;p.goal=0;p.hurry=true}if(grab)grab=null;panTo=0}   // somebody scrolls on: everything shuts first, then the camera goes
  if(fronts.step(dt))busy=true;
  if(kind=='m'){const[a,b]=span();if(panTo!=null){const d=panTo-pan;pan+=d*(1-exp(-dt*(story?16:9)));if(abs(d)<.3){pan=panTo;panTo=null}busy=true}else if(!walk&&abs(panV)>1){pan+=panV*dt;panV*=exp(-dt*3.4);busy=true}if(!walk&&(pan<a||pan>b)&&panTo==null){pan=lerp(pan,min(b,max(a,pan)),1-exp(-dt*14));panV*=.8;if(abs(pan-min(b,max(a,pan)))<.3)pan=min(b,max(a,pan));busy=true}}else pan=0;
  const still=!fronts.open&&!pan;
  if(story&&(fp>0||still||!fronts.H)){away=true;const gap=to-fp;if(abs(gap)>1e-3)film.dir=gap>0?1:-1;const s=dt*(150+4*abs(gap));fp=abs(gap)<=s?to:fp+sign(gap)*s;if(abs(gap)>.004){rest=0;from=off*=exp(-dt*10)}else{rest=min(1,rest+dt/.5);off=lerp(from,round(fp)-fp,sm(rest))}if(rest<1)busy=true}
  gl.viewport(0,0,cv.width,cv.height);const q=F,quad=(T,R,k,w=0)=>{bind(main,T);gl.uniform1f(main.w,w);gl.uniform4f(main.P,q[1]*dpr,q[2]*dpr,q[0]*dpr,cv.height);gl.uniform4f(main.R,...R);gl.uniform3f(main.k,...k);if(k[2]<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)},own=[0,0,...FRAME[kind]];let seen=0;   // the picture that is really on the screen, -1: none of the film yet
  if(fp>0){ // the film; at rest the sharp picture of the stop comes up over it
    const T=film.pair(max(0,fp+off)),v=fp/STOP,s=round(v),stop=abs(v-s)<1e-3&&rest>.2?s:-1;let g=stop>0?pic('s'+s)||null:null;for(const n of[s,s+(to>fp?1:-1)])if(n>0&&n<6&&abs(v-n)<.8)pic('s'+n);if(!T&&!g)g=sharp||pic('s'+max(1,s))||null;
    if(g&&g==sharp){ks=min(1,ks+dt/.24);if(ks<1)busy=true}else{ks=max(0,ks-dt/.12);if(!ks||!T&&g){sharp=g;if(!T)ks=g?1:0}if(ks||g)busy=true}
    if(T||sharp){quad([['a',T?T[0]:sharp.t],['b',T?T[1]:sharp.t],['s',sharp?.t],['f',film.ways]],own,[T?T[2]:0,ks,1],T?T[3]:0);if(k0>0){k0=max(0,k0-dt/.25);busy=true}}else quad([['a',B?B.t:blank]],B?WIDE[kind]:own,[0,0,1]);seen=ks>.5&&sharp?sharp.at:T?film.shown[1]>film.shown[0]?fp:film.shown[0]:-1;film.load()}
  else{sharp=null;ks=0;film.pair(0);
    if(B){const q1=[q[0],q[1]-pan*q[0],q[2]];fronts.draw(q1,h=>quadAt(q1,B,h))}
    if(k0>0&&B&&(fronts.ready&&firstOpen()||pan)){k0=max(0,k0-dt/.22);busy=true}}
  if(k0>0&&zero)quad([['a',zero]],own,[0,0,B||fp?k0:1]);
  // the words of a stop and the colour of the header go by that picture, not by the scroll: after a quick scroll the film is still on its way through the dark wood
  const v=(seen<0?fp:seen)/STOP,s=round(v),here=abs(v-s)<.05&&s==at?s:-1;if(here!=seg){seg=here;li.forEach((e,j)=>e.classList.toggle('on',j==here));intro.classList.toggle('gone',here!=0)}
  for(const[e,r]of heads)e.classList.toggle('dk',seen>0&&!!film.h?.sky&&sky(round(seen),r)<.195);
  if(busy||film.busy.size)kick()}
const quadAt=(q,B,h)=>{bind(main,[['a',B.t],['h',h&&h.t]]);gl.uniform1f(main.w,0);gl.uniform2f(main.z,h?cv.width:0,cv.height);gl.uniform4f(main.P,q[1]*dpr,q[2]*dpr,q[0]*dpr,cv.height);gl.uniform4f(main.R,...WIDE[kind]);gl.uniform3f(main.k,0,0,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.uniform2f(main.z,0,0)};
// the live kitchen starts exactly as the first picture shows it
let begunOpen=false;const firstOpen=()=>{if(!begunOpen){begunOpen=true;for(const n in fronts.H.first){const p=fronts.by[n];if(!p.touched){p.u=fronts.H.first[n]/p.most;p.v=0;p.goal=null}}label()}return true};

// ── size and start ──
let zero=null,begun=false;
// the same rule as object-fit:cover in style.css, read from there, so that picture and canvas always lie on top of each other
const place=()=>{const[w,h]=FRAME[kind],s=max(W/w,H/h),[x,y]=getComputedStyle(first).objectPosition.split(' ').map(v=>parseFloat(v)/100);return[s,(W-w*s)*x,(H-h*s)*y]};
const size=()=>{W=show.clientWidth;H=show.clientHeight;if(!W||!H)return;const k=matchMedia('(max-aspect-ratio:95/100)').matches?'m':'d';
  if(k!=kind||!film){const was=film;kind=k;if(was&&share>0&&share<1)scrollTo({top:sec.offsetTop+share*(sec.offsetHeight-H),behavior:'instant'});   // a phone that is turned keeps its stop
    for(const p of pics.values())p.t&&gl.deleteTexture(p.t);pics.clear();sharp=null;ks=0;pan=panV=0;panTo=null;grab=walk=null;was?.drop();fronts?.drop();film=new Reel(LAST+1);fronts=new Fronts;begunOpen=false;if(was){if(zero)gl.deleteTexture(zero);zero=null;k0=0}begin()}
  F=place();heads=[...document.querySelectorAll('.brand,.nav nav')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[e,[r.left,r.top,r.right,r.bottom]]});dpr=min(devicePixelRatio||1,k=='m'?2.7:2);const w=round(W*dpr),h=round(H*dpr);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
  if(live){cancelAnimationFrame(raf);frame(performance.now())}};   // at once: a canvas is empty after a change of size
// the first picture is on the page already; the canvas takes it over at the same place, then the live kitchen comes in behind it
const begin=async()=>{const k=kind;if(!begun){begun=true;try{await first.decode()}catch{}if(k!=kind)return;if(first.naturalWidth)zero=texture(first)}
  live=true;cv.dataset.ready=1;kick();requestAnimationFrame(()=>requestAnimationFrame(()=>E.classList.add('live')));if(scrollY>40)film.load();await fronts.load();film.load()};
const boot=async()=>{if(!(await VideoDecoder.isConfigSupported({codec:'avc1.640032',codedWidth:1600,codedHeight:1008}).catch(()=>({}))).supported)return out();
  try{setup()}catch(e){console.warn(e);return out()}if(scrollY>40)E.classList.add('cut');
  size();new ResizeObserver(size).observe(show);addEventListener('scroll',()=>{film?.load();kick()},{passive:true});new IntersectionObserver(([e])=>{on=e.isIntersecting;kick()}).observe(show)};
// graphics lost: the still of this stop until they are back, and the page without 3D if they do not come back
let gone=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;E.classList.remove('live');const n=min(5,round(fp/STOP));document.querySelector('.show>.still source').srcset=first.src=file('s'+n);gone=setTimeout(out,4000)});
cv.addEventListener('webglcontextrestored',()=>{clearTimeout(gone);film.pool=[];film.drop(true);film.dead=0;fronts.drop(true);for(const p of fronts.P)fronts.want(p);pics.clear();sharp=zero=null;ks=k0=0;setup();live=true;E.classList.add('live');kick()});

// ── what a hand can do ──
let grab=null,walk=null,down=null,over=null,T_=[];
const at_=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left-F[1])/F[0]+pan+(kind=='m'?60:0),(e.clientY-b.top-F[2])/F[0]]},stopWave=()=>{T_.forEach(clearTimeout);T_=[]};
const label=()=>{const o=fronts.P.every(p=>p.goal!=null?p.goal>.2:p.u>.2);all.textContent=o?'Close all':'Open all';all.setAttribute('aria-pressed',o)};
const free=()=>!fp&&share*5.42<.36&&fronts?.H&&!!pic('shut');
// how a drag on this point turns into opening: along the way the point really takes on the screen; where that way is too short for a finger (drawers seen from the front), a drag of a hand's width
const take=(p,w,e)=>{const L=[];for(let i=0;i<=40;i++)L.push(fronts.page(fronts.turn(p,w,p.pose.at(-1)*i/40)));const x=max(...L.map(l=>l[0]))-min(...L.map(l=>l[0])),y=max(...L.map(l=>l[1]))-min(...L.map(l=>l[1])),[X,Y]=at_(e),i=min(40,round(p.u*40)),touch=e.pointerType!='mouse',near=p.k==1&&x>46||!touch&&p.k>1&&y>46;
  grab={p,L,near,touch,X,Y,dx:L[i][0]-X,dy:L[i][1]-Y,u0:p.u,dir:0};p.held=true;p.to=p.u;p.goal=null;p.hurry=false;p.touched=true;p.soon=true;fronts.want(p,true);cv.classList.add('grab')};
const pull=e=>{const g=grab,[X,Y]=at_(e),p=g.p;if(g.near){const x=X+g.dx,y=Y+g.dy;let b=1e9,k=0;g.L.forEach((l,i)=>{const d=p.k==1?abs(l[0]-x):hypot((l[0]-x)*.3,l[1]-y);if(d<b){b=d;k=i}});const v=j=>p.k==1?g.L[j][0]:g.L[j][1],z=p.k==1?x:y,j=k<40&&(v(k+1)-v(k))*(z-v(k))>0?k+1:max(0,k-1),s=v(j)-v(k);p.to=cl((k+(s?(j-k)*cl((z-v(k))/s):0))/40)}
  else{const dx=X-g.X,dy=Y-g.Y;let m;if(g.touch)m=abs(dx)*(g.u0>.5?-1:1);else{const o=sign(p.r[0]+p.r[1]-2*fronts.H.eye[0]);m=p.k==2?-dy:dy+dx*o*.55;}p.to=cl(g.u0+m/(g.touch?95:120))}kick()};
cv.addEventListener('pointerdown',e=>{if(e.button||!free())return;stopWave();const h=fronts.hit(...at_(e));down={id:e.pointerId,x:e.clientX,y:e.clientY,h,t:performance.now(),pan,px:e.clientX,pt:performance.now()};panV=0;panTo=null;if(h&&e.pointerType!='mouse'&&!h.p.u){h.p.goal=.05;h.p.touched=true;h.p.peek=true;kick()}
  if(e.pointerType=='mouse'){try{cv.setPointerCapture(e.pointerId)}catch{}if(h)take(h.p,h.w,e)}});
cv.addEventListener('pointermove',e=>{if(down?.id===e.pointerId){const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(!grab&&!walk&&abs(dx)>7&&abs(dx)>abs(dy)){try{cv.setPointerCapture(e.pointerId)}catch{}if(down.h)take(down.h.p,down.h.w,e);else if(kind=='m')walk=true}
    if(grab&&hypot(dx,dy)>3){down.m=true;pull(e)}
    if(walk){down.m=true;const[a,b]=span(),z=down.pan-dx/F[0],n=performance.now();pan=z<a?a+(z-a)*.35:z>b?b+(z-b)*.35:z;if(n>down.pt+8){panV=lerp(panV,-(e.clientX-down.px)/F[0]/(n-down.pt)*1e3,.6);down.px=e.clientX;down.pt=n}kick()}return}
  if(e.pointerType!='mouse')return;const h=free()?fronts.hit(...at_(e)):null,p=h?.p||null;cv.classList.toggle('none',!p);if(p!=over){if(over?.peek){over.peek=false;if(over.u<.12)over.goal=0}over=p;if(p&&!p.u&&p.goal==null){p.goal=p.k==0?.07:.06;p.peek=true}kick()}});
const end=e=>{if(down?.id!==e.pointerId)return;const p=down.h?.p,cancel=e.type=='pointercancel';
  if(p){p.held=false;if(!down.m&&!cancel){p.peek=false;p.goal=(grab?grab.u0:p.u)>.14?0:1;p.touched=true;p.soon=true;fronts.want(p,true)}else if(cancel||grab){if(p.u<.26&&p.v<.8)p.goal=0;p.peek=false}else if(p.peek){p.peek=false;p.goal=0}label()}
  else if(walk&&performance.now()-down.pt>90)panV=0;
  grab=walk=down=null;cv.classList.remove('grab');kick()};
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,end);
cv.addEventListener('pointerleave',()=>{if(down)return;if(over?.peek){over.peek=false;if(over.u<.12)over.goal=0;kick()}over=null});
// all of them, one after the other. Drawers below stand out farther than those above, so that one can look into each
const STEP={b1a:.40,b1b:.70,b4a:.40,b4b:.70,o2:.55};
all.addEventListener('click',()=>{if(!fronts?.H)return;stopWave();const o=all.getAttribute('aria-pressed')!='true',L=[...fronts.P].sort((a,b)=>a.r[0]-b.r[0]||b.r[2]-a.r[2]);if(o)for(const p of L){p.soon=true}
  L.forEach((p,i)=>T_.push(setTimeout(()=>{p.touched=true;p.peek=false;p.hurry=false;if(o||p.u)p.goal=o?STEP[p.n]||1:0;kick()},i*70)));all.textContent=o?'Close all':'Open all';all.setAttribute('aria-pressed',o);kick()});
self.paterson={get s(){return{fp,share,pan,k0,ks,kind,F,W,H,dpr,live,seg,mb:round(fronts.bytes/1e6),open:Object.fromEntries(fronts.P.filter(p=>p.u).map(p=>[p.n,+p.u.toFixed(3)])),film:[film.at.size,film.cache.size],shown:film.shown,busy:!!raf}},get fronts(){return fronts},get film(){return film},set(n,u){const p=fronts.by[n];p.touched=true;p.goal=null;p.v=0;p.u=u;kick()},walk(x){panTo=x;kick()},at:at_};
boot();
})();
