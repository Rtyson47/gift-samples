/* Drumroll wrapping engine, shared by the sales page and every gift page.
   PAPERS   seven wrapping papers, drawn in code (no image files)
   Rip      a sheet of paper on a canvas that tears where the finger goes (WebGL, falls back to a fade)
   Snd      every sound, synthesised (no samples, so nothing to licence)
   Scraps   bits of the paper you just tore, falling
   Bow      ribbon and bow that comes undone when you pull it
   Plain script, no build step, works from file:// */
(function(){
'use strict';
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- papers ---------- */
const T=1024;
const C={red:'#e5331d',pink:'#ffc2d4',blush:'#ffe4ea',cream:'#fff6e9',plum:'#3d0a1e',butter:'#ffd35c',green:'#0c5a43',mint:'#a9dcc0',blue:'#2f4fd0',sky:'#bcd0ff',kraft:'#c99b68'};
// draw at x,y and again at each wrapped edge, so the tile repeats without a seam
function wrapd(c,x,y,r,fn){for(const dx of[-T,0,T])for(const dy of[-T,0,T]){if(x+dx<-r||x+dx>T+r||y+dy<-r||y+dy>T+r)continue;c.save();c.translate(x+dx,y+dy);fn(c);c.restore()}}
function drum(c,s,a,shell,skin,line){c.rotate(a);c.scale(s,s);
  c.fillStyle=shell;c.beginPath();c.moveTo(-70,-26);c.lineTo(-70,44);c.ellipse(0,44,70,24,0,Math.PI,0,true);c.lineTo(70,-26);c.fill();
  c.strokeStyle=skin;c.lineWidth=7;c.lineJoin='round';c.beginPath();for(let i=0;i<=6;i++){const x=-70+i*140/6,q=Math.sqrt(1-(x/70)**2)*24;c[i?'lineTo':'moveTo'](x,i%2?44+q-6:-26+q+4)}c.stroke();
  c.fillStyle=skin;c.beginPath();c.ellipse(0,-26,76,28,0,0,TAU);c.fill();c.strokeStyle=line;c.lineWidth=5;c.beginPath();c.ellipse(0,-26,60,19,0,0,TAU);c.stroke()}
function stick(c,s,a,col){c.rotate(a);c.scale(s,s);c.fillStyle=col;c.beginPath();c.moveTo(-6,70);c.lineTo(6,70);c.lineTo(3,-52);c.lineTo(-3,-52);c.fill();c.beginPath();c.ellipse(0,-58,8,12,0,0,TAU);c.fill()}
function star(c,r,n,k){c.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r*k:r,a=i*Math.PI/n-Math.PI/2;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()}
const PAPERS={
  drums:{name:'Drums',bg:C.red,ribbon:C.pink,bits:[C.red,C.pink,C.cream],draw(c){
    const g=T/4;for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*g+(y%2?g/2:0)+g/4,Y=y*g+g/2;
      if((x+y)%2)wrapd(c,X,Y,120,c=>drum(c,.92,-.16+((x*3+y)%3)*.16,C.pink,C.cream,C.red));
      else{wrapd(c,X,Y,120,c=>stick(c,1.05,.62,C.cream));wrapd(c,X,Y,120,c=>stick(c,1.05,-.62,C.pink))}
      wrapd(c,X+g/2,Y+g*.04,30,c=>{c.fillStyle=(x+y)%3?C.cream:C.pink;c.beginPath();c.arc(0,0,11,0,TAU);c.fill()})}}},
  stripe:{name:'Candy stripe',bg:C.pink,ribbon:C.blue,bits:[C.pink,C.red,C.cream],draw(c){
    const w=T/4;for(let i=-5;i<10;i++){const band=(o,ww,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(i*w+o,0);c.lineTo(i*w+o+ww,0);c.lineTo(i*w+o+ww-T,T);c.lineTo(i*w+o-T,T);c.fill()};
      band(0,w*.42,C.red);band(w*.56,w*.07,C.cream);band(w*.79,w*.07,C.cream)}}},
  sprig:{name:'Sprig',bg:C.green,ribbon:C.red,bits:[C.green,C.mint,C.red],draw(c){
    const g=T/4;for(let y=0;y<4;y++)for(let x=0;x<4;x++){const a=((x*5+y*3)%8)/8*TAU;
      wrapd(c,x*g+(y%2?g/2:0)+g/4,y*g+g/2,130,c=>{c.rotate(a);c.strokeStyle=C.mint;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,84);c.quadraticCurveTo(12,0,0,-84);c.stroke();
        for(let i=0;i<6;i++)for(const s of[-1,1]){c.save();c.translate(6-Math.abs(i-2.5)*2,62-i*26);c.rotate(s*(.95-i*.05));c.fillStyle=i%2?C.mint:'#6fbf9a';c.beginPath();c.ellipse(0,-27+i*1.5,9,27-i*1.6,0,0,TAU);c.fill();c.restore()}
        c.fillStyle=C.red;for(const[p,q]of[[-20,72],[4,92],[24,70]]){c.beginPath();c.arc(p,q,13,0,TAU);c.fill()}c.fillStyle=C.pink;for(const[p,q]of[[-24,67],[0,87],[20,65]]){c.beginPath();c.arc(p,q,3.5,0,TAU);c.fill()}})}}},
  gingham:{name:'Gingham',bg:C.cream,ribbon:C.blue,bits:[C.butter,C.cream,'#ffe39b'],draw(c){
    const n=12,w=T/n;c.fillStyle='rgba(255,196,40,.55)';for(let i=0;i<n;i+=2)c.fillRect(i*w,0,w,T);for(let i=0;i<n;i+=2)c.fillRect(0,i*w,T,w);
    c.fillStyle=C.red;for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2)if(((x+y)/2)%3==0){c.save();c.translate((x+1.5)*w,(y+1.5)*w);star(c,17,5,.45);c.restore()}}},
  cutouts:{name:'Cut-outs',bg:C.blush,ribbon:C.green,bits:[C.blue,C.red,C.butter,C.green],draw(c){
    const r=rng(11),g=T/6,cols=[C.red,C.blue,C.butter,C.green,'#ff8fb0',C.plum];
    for(let y=0;y<6;y++)for(let x=0;x<6;x++){const k=Math.floor(r()*5),a=r()*TAU,col=cols[(x*2+y*3+Math.floor(r()*2))%6];
      wrapd(c,x*g+g/2+(r()-.5)*44,y*g+g/2+(r()-.5)*44,90,c=>{c.rotate(a);c.fillStyle=col;
        if(k==0){c.beginPath();c.arc(0,0,46,0,Math.PI);c.fill()}else if(k==1)star(c,52,5,.5);else if(k==2){c.beginPath();c.moveTo(-50,30);c.quadraticCurveTo(0,-70,50,30);c.quadraticCurveTo(0,-8,-50,30);c.fill()}
        else if(k==3){c.beginPath();c.arc(0,0,34,0,TAU);c.fill()}else{c.beginPath();c.roundRect?c.roundRect(-14,-54,28,108,14):c.rect(-14,-54,28,108);c.fill()}})}}},
  scallop:{name:'Scallop',bg:C.blue,ribbon:C.butter,bits:[C.blue,C.sky,C.cream],draw(c){
    const n=8,w=T/n;for(let y=-1;y<=n*2+1;y++)for(let x=-1;x<=n;x++){const X=x*w+(y%2?w/2:0)+w/2,Y=y*w/2;c.fillStyle=y%2?C.blue:'#2743b4';c.beginPath();c.arc(X,Y,w/2,0,TAU);c.fill();
      for(const[r,col,l]of[[.44,C.sky,5],[.3,C.sky,4]]){c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(X,Y,w*r,0,TAU);c.stroke()}c.fillStyle=(y%4)?C.cream:C.pink;c.beginPath();c.arc(X,Y,w*.1,0,TAU);c.fill()}}},
  kraft:{name:'Brown paper',bg:C.kraft,ribbon:C.red,bits:[C.kraft,'#b98753',C.red],draw(c){
    const r=rng(4);c.globalAlpha=.18;for(let i=0;i<2600;i++){c.strokeStyle=r()>.5?'#8a5c2e':'#f1d3a6';c.lineWidth=1+r()*1.4;const x=r()*T,y=r()*T,l=8+r()*26,a=(r()-.5)*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}c.globalAlpha=1;
    const g=T/4;for(let y=0;y<4;y++)for(let x=0;x<4;x++)wrapd(c,x*g+(y%2?g/2:0)+g/4,y*g+g/2,70,c=>{c.rotate(-.12);c.fillStyle=(x+y)%2?C.red:C.cream;star(c,34,6,.42)})}}
};
const tiles={},urls={};
function tile(n){if(tiles[n])return tiles[n];const p=PAPERS[n]||PAPERS.drums,k=document.createElement('canvas');k.width=k.height=T;const c=k.getContext('2d');c.fillStyle=p.bg;c.fillRect(0,0,T,T);p.draw(c);return tiles[n]=k}
function tileURL(n){return urls[n]||(urls[n]='url('+tile(n).toDataURL('image/jpeg',.86)+')')}

/* ---------- the tear ---------- */
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 uR;uniform float uD,uS,uL,uA,uCap,uSeed,uFold;uniform vec2 uC,uV,uM;uniform sampler2D uT;
float h(float n){return fract(sin(n*127.1+uSeed*3.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float jag(float s){return (n1(s*.045)-.5)*22.+(n1(s*.16)-.5)*10.+(n1(s*.6)-.5)*4.;}
vec3 paper(vec2 p){
  vec3 c=texture2D(uT,p/uS).rgb;
  // light: one soft source top left, plus the creases a real folded sheet keeps
  vec2 u=p/uR;float l=1.04-.13*u.x*u.y-.05*u.y;
  if(uFold>0.){
    float a=p.x-uR.x*.5+(p.y-uR.y*.5)*.02,b=p.y-uR.y*.5+(p.x-uR.x*.5)*.015;
    l+=uFold*(.045*exp(-abs(a)/2.)*sign(a)+.03*exp(-abs(b)/2.)*sign(b)+.03*smoothstep(60.,0.,abs(a))*sign(a)+.025*smoothstep(60.,0.,abs(b))*sign(b));}
  l+=.09*exp(-dot(p-uM,p-uM)/(.10*uR.x*uR.x+9000.));
  l+=(h2(floor(p*uD))-.5)*.035;
  return c*l;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;
  vec3 col=paper(p);float al=1.;
  if(uA>0.){
    vec2 q=p-uC;float s=dot(q,uV),t=dot(q,vec2(-uV.y,uV.x));
    float u=s/uL,e=max(0.,1.-u*u);e=pow(e,.62);
    float mid=(n1(s*.011+9.)-.5)*70.*min(1.,uA/40.)*e;
    float sd=t-mid,k=sd>0.?1.:-1.;
    float w=uA*e*(.78+.44*n1(s*.008+k*31.));
    float d=abs(sd)-w;
    float open=min(1.,w/16.);
    float F=min(w*1.05,uCap)*(.62+.6*n1(s*.013+k*77.))+jag(s+k*500.)*open;
    F=max(F,0.);
    if(w>.4){
      // hole, with the flap's shadow falling into it
      float hole=smoothstep(.8,-.8,d);
      float sh=.5*exp(d/(10.+w*.10))*open;
      // underside of the paper, folded back over itself
      float fl=smoothstep(-.8,.8,F-d)*step(d,F+1.)*(1.-hole);
      float x=clamp(d/max(F,1.),0.,1.);
      vec2 mp=p-vec2(-uV.y,uV.x)*k*2.*max(d,0.);
      vec3 back=mix(vec3(.985,.965,.94),paper(mp),.07);
      float cyl=mix(.70,1.02,smoothstep(0.,.30,x))-.10*smoothstep(.45,1.,x);
      float fib=smoothstep(7.,0.,F-d)*(.5+.5*h2(floor(p*uD*.5)));
      back=back*cyl+fib*.10;
      // shadow the flap drops on the paper it lies on
      float o=max(d-F,0.);
      col*=1.-.42*exp(-o/(5.+F*.12))*open*step(F,d);
      col=mix(col,back,fl);
      al=1.-hole*(1.-sh);
      col=mix(col,vec3(.12,.01,.04),hole);
    }
  }
  gl_FragColor=vec4(col*al,al);
}`;
class Rip{
  /* host: positioned element. on.start / move(speed) / open  */
  constructor(host,o={}){
    this.host=host;this.o=o;this.cv=document.createElement('canvas');this.cv.className='rip';this.cv.setAttribute('aria-hidden','true');host.appendChild(this.cv);
    this.dist=0;this.state='idle';this.enabled=false;this.dir=null;this.seed=3;this.m=[-999,-999];this.fold=o.fold??1;this.tilePx=o.tile||380;
    const gl=this.gl=this.cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
    if(gl){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
      try{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
        this.u={};for(const n of['uR','uD','uS','uL','uA','uCap','uSeed','uFold','uC','uV','uM','uT'])this.u[n]=gl.getUniformLocation(p,n);
        this.tex={}}catch(e){console.warn('paper shader',e);this.gl=null}
      this.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});
      this.cv.addEventListener('webglcontextrestored',()=>location.reload())}
    if(!this.gl){if(gl){const n=this.cv.cloneNode();this.cv.replaceWith(n);this.cv=n}this.c2=this.cv.getContext('2d')}
    this.bind();new ResizeObserver(()=>this.size()).observe(host);this.size()}
  size(){const r=this.host.getBoundingClientRect(),w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.w=w;this.h=h;this.d=Math.min(2,devicePixelRatio||1);this.cv.width=Math.round(w*this.d);this.cv.height=Math.round(h*this.d);this.draw()}
  texture(n){const gl=this.gl;if(this.tex[n])return this.tex[n];const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile(n));gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return this.tex[n]=t}
  /* put a fresh, whole sheet on top */
  sheet(n,enabled=true){cancelAnimationFrame(this.raf);this.paper=n;this.dist=0;this.dir=null;this.state='idle';this.seed=1+(this.seed*7.3+2.1)%17;this.enabled=enabled;this.cv.style.visibility='visible';this.cv.style.opacity=1;this.draw()}
  clear(){this.state='open';this.enabled=false;this.cv.style.visibility='hidden'}
  /* copy the sheet, untorn, on to a plain canvas (the layer underneath) */
  static still(rip,cv,n){const p=rip.paper,d=rip.dist;rip.paper=n;rip.dist=0;cv.width=rip.cv.width;cv.height=rip.cv.height;rip.draw();cv.getContext('2d').drawImage(rip.cv,0,0);rip.paper=p;rip.dist=d;rip.draw()}
  span(){return Math.hypot(this.w,this.h)}
  draw(){if(!this.w||!this.paper||this.lost)return;const f=this.boost||0;
    if(this.c2){const c=this.c2;c.setTransform(this.d,0,0,this.d,0,0);const s=this.tilePx/T;c.save();c.scale(s,s);c.fillStyle=c.createPattern(tile(this.paper),'repeat');c.fillRect(0,0,this.w/s,this.h/s);c.restore();this.cv.style.opacity=1-clamp(this.dist/(this.span()*.6),0,1);return}
    const gl=this.gl,u=this.u,m=Math.min(this.w,this.h);gl.viewport(0,0,this.cv.width,this.cv.height);gl.bindTexture(gl.TEXTURE_2D,this.texture(this.paper));
    const v=this.dir||[1,0],D=this.dist,p=this.p0||[0,0];
    gl.uniform2f(u.uR,this.w,this.h);gl.uniform1f(u.uD,this.d);gl.uniform1f(u.uS,this.tilePx);gl.uniform2f(u.uM,this.m[0],this.m[1]);gl.uniform1f(u.uFold,this.fold);
    gl.uniform2f(u.uC,p[0]+v[0]*D/2*(1-f),p[1]+v[1]*D/2*(1-f));gl.uniform2f(u.uV,v[0],v[1]);gl.uniform1f(u.uSeed,this.seed);
    gl.uniform1f(u.uL,D/2+14+f*this.span()*2.2);gl.uniform1f(u.uA,D>0?Math.min(D*.17,m*.24)*(1-f)+f*this.span()*1.25:0);gl.uniform1f(u.uCap,m*.13+f*m*.22);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}
  bind(){const el=this.host;let id=null,last,moved;
    const pos=e=>{const r=this.cv.getBoundingClientRect();return[(e.clientX-r.left)*this.w/r.width,(e.clientY-r.top)*this.h/r.height]};
    el.addEventListener('pointermove',e=>{this.m=pos(e);if(id===null&&this.state==='idle'&&this.enabled&&e.pointerType==='mouse')this.queue()});
    el.addEventListener('pointerdown',e=>{if(!this.enabled||this.state==='opening'||this.state==='open'||id!==null||e.button>0||e.target.closest('button,a,input,[data-noRip]'))return;id=e.pointerId;last=pos(e);moved=0;if(!this.dir)this.p0=last;Snd.wake()});
    addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const q=pos(e),dx=q[0]-last[0],dy=q[1]-last[1];
      if(!this.dir){const X=q[0]-this.p0[0],Y=q[1]-this.p0[1],l=Math.hypot(X,Y);if(l<9)return;this.dir=[X/l,Y/l];this.state='torn';this.o.start&&this.o.start()}
      const f=Math.max(0,dx*this.dir[0]+dy*this.dir[1]),g=this.dist?Math.max(f,Math.hypot(dx,dy)*.55):Math.hypot(dx,dy);last=q;moved+=g;this.dist+=g;this.m=q;Snd.tear(g);this.queue();
      if(this.dist>Math.min(this.w*.72,this.span()*.6)){id=null;this.finish()}});
    const up=e=>{if(e.pointerId!==id)return;id=null;Snd.tear(0);
      if(e.type==='pointercancel'){if(this.dist>70)this.finish();else if(this.dir&&this.o.pause)this.o.pause();return}
      if(!this.dir){this.tap(this.p0);return}
      if(this.dist>60||moved<9)this.finish();else this.o.pause&&this.o.pause()};
    addEventListener('pointerup',up);addEventListener('pointercancel',up)}
  queue(){if(this.q)return;this.q=requestAnimationFrame(()=>{this.q=0;this.draw()})}
  /* tear it for them: a tap, the button or a key */
  tap(at){if(!this.enabled||this.state==='opening'||this.state==='open')return;Snd.wake();
    if(!this.dir){const y=at?at[1]:this.h*.5;this.p0=[at?Math.min(at[0],this.w*.3):this.w*.12,y];const a=(y>this.h/2?-1:1)*.22;this.dir=[Math.cos(a),Math.sin(a)];this.o.start&&this.o.start()}
    this.state='opening';if(calm)return this.finish();
    const from=this.dist,to=this.w*.7,t0=performance.now(),D=430;let pd=from;const go=t=>{const k=clamp((t-t0)/D,0,1);this.dist=lerp(from,to,k*k*(3-2*k));Snd.tear((this.dist-pd)*1.2);pd=this.dist;this.draw();if(k<1)this.raf=requestAnimationFrame(go);else this.finish()};this.raf=requestAnimationFrame(go)}
  finish(){this.state='opening';this.enabled=false;Snd.tear(0);Snd.ripOff();if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}
    this.o.open&&this.o.open(this);const t0=performance.now(),D=calm?260:640;
    const go=t=>{const k=clamp((t-t0)/D,0,1);if(calm||this.c2){this.cv.style.opacity=1-k}else{this.boost=k*k*(.4+.6*k);this.draw()}
      if(k<1)this.raf=requestAnimationFrame(go);else{this.boost=0;this.clear();this.o.gone&&this.o.gone(this)}};this.raf=requestAnimationFrame(go)}
}

/* ---------- sound ---------- */
let ac,out,noise,tearG,tearF,mute=false;
const Snd={
  get muted(){return mute},set muted(v){mute=v;if(out)out.gain.setTargetAtTime(v?0:.9,ac.currentTime,.02)},
  wake(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=mute?0:.9;const cp=ac.createDynamicsCompressor();out.connect(cp);cp.connect(ac.destination);
      const n=ac.sampleRate*2;noise=ac.createBuffer(1,n,ac.sampleRate);const d=noise.getChannelData(0);let e=0;for(let i=0;i<n;i++){if(Math.random()<.004)e=.4+Math.random()*.6;e*=.9992;d[i]=(Math.random()*2-1)*(.35+e)}
      const s=ac.createBufferSource();s.buffer=noise;s.loop=true;tearF=ac.createBiquadFilter();tearF.type='bandpass';tearF.frequency.value=2600;tearF.Q.value=.6;tearG=ac.createGain();tearG.gain.value=0;s.connect(tearF);tearF.connect(tearG);tearG.connect(out);s.start()}
      if(ac.state!=='running')ac.resume()}catch(e){ac=null}},
  tear(v){if(!ac)return;const t=ac.currentTime;tearG.gain.cancelScheduledValues(t);tearG.gain.setTargetAtTime(clamp(v/26,0,.75),t,.012);tearG.gain.setTargetAtTime(0,t+.07,.04);tearF.frequency.setTargetAtTime(1900+clamp(v,0,50)*55,t,.03)},
  burst(t,dur,f,q,g,type='bandpass'){const s=ac.createBufferSource();s.buffer=noise;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const a=ac.createGain();a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b);b.connect(a);a.connect(out);s.start(t,Math.random()*1.4);s.stop(t+dur+.02);return b},
  tone(t,f,dur,g,type='sine',f2){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.6);const a=ac.createGain();a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0006,t+dur);o.connect(a);a.connect(out);o.start(t);o.stop(t+dur+.02)},
  ripOff(){if(!ac)return;const t=ac.currentTime;const b=this.burst(t,.42,2200,.5,.7);b.frequency.exponentialRampToValueAtTime(5200,t+.3);this.burst(t+.12,.3,900,.7,.22)},
  rattle(){if(!ac)return;const t=ac.currentTime;for(let i=0;i<5;i++){this.burst(t+i*.07+Math.random()*.02,.07,500+Math.random()*500,1.4,.5);this.tone(t+i*.07,150+Math.random()*60,.06,.22,'triangle')}},
  land(){if(!ac)return;const t=ac.currentTime;this.tone(t,130,.16,.35,'sine',70);this.burst(t,.05,1800,.8,.15)},
  ribbon(){if(!ac)return;const t=ac.currentTime;const b=this.burst(t,.5,3000,1.2,.25);b.frequency.exponentialRampToValueAtTime(900,t+.45)},
  hit(g=.6,when){if(!ac)return;const t=when||ac.currentTime;this.burst(t,.13,3400,.5,.62*g);this.burst(t,.09,5200,.4,.3*g,'highpass');this.tone(t,205,.11,.5*g,'triangle',150)},
  nope(){if(!ac)return;const t=ac.currentTime;this.tone(t,196,.16,.2,'triangle');this.tone(t+.13,147,.26,.2,'triangle')},
  yes(){if(!ac)return;const t=ac.currentTime;[523,659,784].forEach((f,i)=>this.tone(t+i*.08,f,.4,.16,'triangle'))},
  crash(){if(!ac)return;const t=ac.currentTime;this.burst(t,2.6,5200,.3,.85,'highpass');this.burst(t,1.2,2600,.5,.4);this.tone(t,82,.7,.9,'sine',44);
    [[0,261.6],[0,392],[.07,523.3],[.14,659.3],[.21,784],[.3,1046.5],[.42,1318.5]].forEach(([d,f])=>{this.tone(t+.05+d,f,2.2,.13,'triangle');this.tone(t+.05+d,f*2.01,1.2,.035,'sine')})}
};

/* ---------- scraps ---------- */
class Scraps{
  constructor(host){this.cv=document.createElement('canvas');this.cv.className='scraps';this.cv.setAttribute('aria-hidden','true');host.appendChild(this.cv);this.host=host;this.a=[]}
  /* n bits of the named papers thrown from x,y; big = the finale */
  throw(names,x,y,n,big){if(calm)return;const w=this.host.clientWidth,h=this.host.clientHeight,d=this.d=Math.min(2,devicePixelRatio||1);if(this.cv.width!==Math.round(w*d)||this.cv.height!==Math.round(h*d)){this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d)}
    for(let i=0;i<n;i++){const a=big?-Math.PI/2+(Math.random()-.5)*2.6:Math.random()*TAU,v=(big?9+Math.random()*17:3+Math.random()*7),s=(big?9:7)+Math.random()*(big?20:15),pts=[];const k=4+Math.floor(Math.random()*3);for(let j=0;j<k;j++){const q=j/k*TAU+Math.random()*.5,r=s*(.55+Math.random()*.5);pts.push([Math.cos(q)*r,Math.sin(q)*r*(.6+Math.random()*.4)])}
      this.a.push({x:x+(Math.random()-.5)*(big?40:w*.5),y:y+(Math.random()-.5)*30,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:Math.random()*TAU,vr:(Math.random()-.5)*.26,f:Math.random()*TAU,vf:.07+Math.random()*.13,pts,n:names[i%names.length],o:[Math.random()*900,Math.random()*900],z:0,life:big?260:120})}
    if(!this.raf){this.t=performance.now();this.raf=requestAnimationFrame(t=>this.step(t))}}
  step(t){const c=this.cv.getContext('2d'),d=this.d,h=this.cv.height/d,k=clamp((t-this.t)/16.7,.3,3);this.t=t;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);
    this.a=this.a.filter(p=>p.y<h+60&&p.z<p.life);
    for(const p of this.a){p.z+=k;p.vy+=.34*k;p.vx*=.975**k;p.vy*=.965**k;p.x+=(p.vx+Math.sin(p.f)*.9)*k;p.y+=p.vy*k;p.r+=p.vr*k;p.f+=p.vf*k;const q=Math.cos(p.f);
      c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,Math.max(.12,Math.abs(q)));c.globalAlpha=clamp((p.life-p.z)/30,0,1);c.beginPath();p.pts.forEach((v,i)=>c[i?'lineTo':'moveTo'](v[0],v[1]));c.closePath();
      if(q<0){c.fillStyle='#fbf4ec';c.fill()}else{c.clip();c.scale(.34,.34);c.drawImage(tile(p.n),p.o[0]*.8,p.o[1]*.8,124,124,-62,-62,124,124)}c.restore()}
    if(this.a.length)this.raf=requestAnimationFrame(t=>this.step(t));else{this.raf=0;c.clearRect(0,0,this.cv.width,this.cv.height)}}
}

/* ---------- ribbon and bow ---------- */
let bows=0;
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
class Bow{
  /* pull any part of the bow and it comes undone; tap does it too */
  constructor(host,col,done,at=.5){this.host=host;this.done=done;const id='b'+(++bows),el=this.el=document.createElement('div');el.className='ribbon';el.style.setProperty('--at',at*100+'%');
    el.innerHTML=`<i class="rv"></i><i class="rh"></i><button type="button" class="bow" aria-label="Pull the ribbon to undo it"><svg viewBox="-170 -120 340 300" aria-hidden="true"><defs>
      <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="s1"/><stop offset=".45" class="s0"/><stop offset="1" class="s2"/></linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s3"/><stop offset="1" class="s2"/></linearGradient></defs>
      <g class="tl"><path d="M-10 6C-30 50-58 92-104 150l34-6 12 31C-18 122 8 62 12 10Z" fill="url(#${id}a)"/><path d="M-4 14C-24 66-50 108-84 146" class="ln"/></g>
      <g class="tr"><path d="M10 6C30 50 58 92 104 150l-34-6-12 31C18 122-8 62-12 10Z" fill="url(#${id}a)"/><path d="M4 14C24 66 50 108 84 146" class="ln"/></g>
      <g class="ll"><path d="M0 4C-30-70-128-122-154-78-172-40-104 26 0 4Z" fill="url(#${id}a)"/><path d="M-6 0C-46-42-112-78-128-58-136-34-82 8-6 0Z" fill="url(#${id}b)"/><path d="M-14-6C-52-28-92-46-116-48" class="ln"/></g>
      <g class="lr"><path d="M0 4C30-70 128-122 154-78 172-40 104 26 0 4Z" fill="url(#${id}a)"/><path d="M6 0C46-42 112-78 128-58 136-34 82 8 6 0Z" fill="url(#${id}b)"/><path d="M14-6C52-28 92-46 116-48" class="ln"/></g>
      <g class="kn"><path d="M-25-22C-10-30 12-29 26-21 32-6 31 12 25 26 10 33-12 32-26 25-32 10-31-8-25-22Z" fill="url(#${id}a)"/><path d="M-10-22C-14-6-13 10-9 25M9-23C13-8 12 12 8 26" class="ln"/></g></svg></button>`;
    host.appendChild(el);this.colour(col);this.p=0;const b=this.b=el.querySelector('.bow');let id2=null,s;
    b.addEventListener('pointerdown',e=>{if(this.off)return;id2=e.pointerId;s=[e.clientX,e.clientY];Snd.wake();el.classList.add('held')});
    addEventListener('pointermove',e=>{if(e.pointerId!==id2||this.off)return;const x=e.clientX-s[0],y=e.clientY-s[1];this.pull(Math.hypot(x,y)/150,x,y);if(this.p>=1){id2=null;this.undo()}});
    const up=e=>{if(e.pointerId!==id2)return;id2=null;el.classList.remove('held');if(this.p>.22)this.undo();else this.pull(0,0,0)};addEventListener('pointerup',up);addEventListener('pointercancel',up);
    b.addEventListener('click',()=>this.undo())}
  colour(c){const s=this.el.style;s.setProperty('--r0',c);s.setProperty('--r1',shade(c,.35));s.setProperty('--r2',shade(c,-.2));s.setProperty('--r3',shade(c,-.42))}
  pull(p,x=0,y=0){this.p=clamp(p,0,1);const q=s=>this.el.querySelector(s).style,k=1-this.p,r=x>=0?'tr':'tl',o=x>=0?'tl':'tr',v=170/(this.b.clientWidth/2||1);
    q('.lr').transform=`scale(${k*(r==='tr'?1:.6)+(r==='tr'?0:.4)*(k>0?1:0)*k}) rotate(${this.p*14}deg)`;q('.ll').transform=`scale(${k}) rotate(${-this.p*14}deg)`;q('.kn').transform=`scale(${1-this.p*.35}) rotate(${this.p*25}deg)`;
    q('.'+r).transform=`translate(${x*v*.6}px,${y*v*.6}px) scale(${1+this.p*.35})`;q('.'+o).transform=`scale(${1-this.p*.4})`}
  undo(){if(this.off)return;this.off=true;Snd.wake();Snd.ribbon();if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}
    this.el.classList.add('go');this.pull(1,60,90);setTimeout(()=>{this.el.classList.add('gone');this.done&&this.done()},calm?80:420);setTimeout(()=>{this.el.style.display='none'},1300)}
  tie(){this.off=false;this.el.style.display='';this.el.classList.remove('go','gone','held');this.pull(0)}
}
window.Drumroll={PAPERS,tile,tileURL,Rip,Snd,Scraps,Bow,clamp,lerp,calm,C};
})();
