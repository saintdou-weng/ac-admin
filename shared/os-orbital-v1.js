/* VRT OS • Orbital navigation. Local geometry, no external runtime or data access. */
(()=>{
'use strict';
const PI=Math.PI,T=2*PI,{sin,cos,hypot}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const add=(a,b,f=1)=>a.map((v,i)=>v+f*b[i]),mul=(a,f)=>a.map(x=>x*f),unit=a=>mul(a,1/(hypot(...a)||1)),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const Y=[0,1,0],O=[0,0,0],polar=(a,r=1,h=0)=>[cos(a)*r,h,sin(a)*r],turn=([x,y,z],a)=>[x*cos(a)-z*sin(a),y,z*cos(a)+x*sin(a)];
const rgb=n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255];
const accents=[0x56deff,0xffb65e,0x6af0c2,0xbca3ff,0xff839b,0xf3dd72];
const silver=0xc0cad4,white=0xf6f3e6,iron=0x5d6c81,dark=0x263447,black=0x101b2b,gold=0xdf9548,blue=0x183777,ice=0xa5fbff;
function models(){
 // Indexed flat surfaces. Material 1 = luminous, 2 = solar glass, 3 = perforated windows.
 let v=[],ix=[],origin=O,angle=0;
 const point=p=>add(origin,turn(p,angle)),take=()=>{let out=[new Float32Array(v),new Uint16Array(ix)];if(v.length/12>=65535)throw Error('Geometry budget');v=[];ix=[];return out};
 function face(a,b,c,d,n,col,mat=0,shade=1){
  let i=v.length/12,k=rgb(col),m=turn(n,angle);
  for(let j=0;j<4;j++)v.push(...point([a,b,c,d][j]),...m,...k,j===1||j===2?1:0,j>1?1:0,mat+shade*.1);
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(p,w,h,l,col,mat=0,axes=[polar(0),Y,polar(PI/2)]){
  let r=[w/2,h/2,l/2];
  for(let j=0;j<3;j++)for(let sign of [-1,1]){
   let n=mul(axes[j],sign),q=add(p,n,r[j]),u=(j+1)%3,b=(j+2)%3;
   const corner=(s,t)=>add(add(q,axes[u],s*r[u]),axes[b],t*r[b]);
   face(corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1),n,col,mat,j===1&&sign<0?.6:1);
  }
 }
 function beam(a,b,w,col,h=w,mat=0){
  let axis=unit(add(b,a,-1)),z=unit(cross(axis,Math.abs(axis[1])>.97?[0,0,1]:Y));
  box(mul(add(a,b),.5),hypot(...add(b,a,-1)),h,w,col,mat,[axis,cross(z,axis),z])
 }
 function drum(y,r,h,col,N=24,mat=0,rt=r,inner=0){
  for(let i=0;i<N;i++){
   let a=i*T/N,b=(i+1)*T/N,m=(a+b)*.5;
   const at=(t,R,sign)=>polar(t,R,y+sign*h/2);
   let A=at(a,r,-1),B=at(b,r,-1),C=at(b,rt,1),D=at(a,rt,1);
   face(A,B,C,D,unit(polar(m,h,r-rt)),col,mat,1-(i%4===0?.13:0));
   if(mat)continue;
   let e=at(a,inner,-1),f=at(b,inner,-1),g=at(b,inner,1),j=at(a,inner,1);
   face(D,C,g,j,Y,col);face(A,B,f,e,mul(Y,-1),col,0,.54);
   if(inner)face(e,f,g,j,polar(m,-1),iron)
  }
 }
 function radial(a,r,y,w,h,l,c,k=0){
  box(polar(a,r,y),w,h,l,c,k,[polar(a),Y,polar(a+PI/2)])
 }
 const pieces=[];
 // Central spindle and the layered docking collars
 drum(-.25,1.06,7.1,dark,32);
 for(let sign of [-1,1]){
  const stack=[[.1,2.07,.2,iron],[.29,2.02,.2,silver],[.45,1.93,.12,black],[.55,1.85,.1,gold],[.79,1.65,.37,iron],[1.08,1.43,.23,white],[1.36,1.25,.27,dark],[1.53,1.35,.09,silver],[2.25,1.09,1.36,iron],[2.97,1.25,.16,silver],[3.17,1.14,.23,dark],[3.39,1.28,.17,white],[3.58,1.06,.18,gold],[3.76,.84,.25,iron],[3.98,.71,.22,silver],[4.23,.51,.28,dark],[4.45,.48,.12,white],[4.73,.27,.48,iron],[5.05,.15,.2,gold],[5.42,.056,.74,silver]];
  for(let [y,r,h,c] of stack)drum(y*sign,r,h,c,r>1?32:16);
  for(let [y,r] of [[.45,1.95],[1.36,1.26],[3.17,1.16],[4.22,.53]])drum(y*sign,r,.14,ice,32,3);
  for(let i=0;i<24;i++){
   let a=T*i/24;
   radial(a,1.13,2.23*sign,.17,i%3?1.23:1.49,.225,i%3?silver:white);
   radial(a,1.24,2.49*sign,.08,.48,.13,i%4?iron:gold);
   radial(a,1.6,.77*sign,.35,.31,.318,i%3?white:iron);
   radial(a,1.91,.22*sign,.38,.22,.44,i%4?silver:gold);
   if(i%3===0){
    beam(polar(a,1.42,1.31*sign),polar(a,1.42,2.99*sign),.07,silver);
    beam(polar(a,1.38,3.03*sign),polar(a,1.02,3.4*sign),.08,white);
    radial(a,.82,4.36*sign,.07,i%2?1.2:1.8,.08,silver)
   }
  }
 }
 pieces.push(take());
 // Two open orbital tracks. Alternating cassettes give the rim depth at low angles.
 for(let [r,y,w] of [[7.08,-.12,.27],[7.54,-.11,.16]]){
  drum(y,r,.33,iron,96,0,r,r-w);drum(y+.19,r+.03,.08,white,96,0,r+.03,r-w);
  drum(y-.19,r+.03,.08,silver,96,0,r+.03,r-w);
  drum(y,r+.012,.085,ice,96,3)
 }
 for(let i=0;i<96;i++){
  const a=i*T/96;
  radial(a,7.23,-.05,.87,.27,.094,silver);
  radial(a,6.97,.175,.39,.13,.39,i%4?white:gold);
  if(i%4===2)radial(a,7.55,-.09,.33,.52,.37,dark)
 }
 pieces.push(take());
 for(let j=0;j<6;j++){
  const color=accents[j];angle=j*PI/3;
  for(let s of [-1,1]){
   for(let l of [-1,1])beam([1.72,l*.27,s*.35],[7.28,l*.27,s*.35],.087,silver);
   for(let i=0;i<9;i++){
    let x=1.86+i*.573,y=(i%2?1:-1)*.27;
    beam([x,y,.35*s],[x+.573,-y,.35*s],.068,white);
    beam([x,.27*s,.35],[x+.573,.27*s,-.35],.05,silver);
    if(i%3===1)box([x,0,.345*s],.14,.62,.13,gold)
   }
   beam([1.25,-1.71,.28*s],[5.7,-.29,.28*s],.039,iron);
   beam([1.25,1.68,.28*s],[3.64,.28,.28*s],.036,silver);
   box([4.51,0,.18*s],5.24,.218,.22,dark);
   box([4.55,.13,.16*s],5.18,.038,.057,color,1)
  }
  for(let x of [2.43,4.18,5.9]){
   box([x,0,0],.24,.75,.93,iron);box([x,.4,0],.18,.08,.69,silver);
   box([x,0,0],.06,.77,.95,color,1)
  }
  origin=polar(angle,7.28);
  drum(-.06,.79,1.53,dark,16);
  for(let s of [-1,1]){
   drum(s*.33,1,.28,silver,16);
   drum(s*.11,1.01,.133,color,16,3);
   drum(s*.525,.875,.12,gold,16);
   drum(s*.64,.91,.14,white,16);
   for(let n=0;n<8;n++)radial(n*PI/4,.82,.02,.27,.97,.18,n%2?iron:silver);
   box([.04,-.1,1.31*s],.25,.22,1.35,silver);
   // Transverse pairs of segmented photovoltaic wings
   const tilt=.46*(j%2?1:-1);
   const axes=[[cos(tilt),sin(tilt),0],[-sin(tilt),cos(tilt),0],[0,0,1]];
   for(let i=0;i<3;i++){
    let z=s*(1.34+i*.61),p=[0,-.06,z];
    box(p,1.81,.087,.6,iron,0,axes);
    for(let side of [-1,1])box(add(p,axes[1],side*.049),1.71,.023,.54,blue,2,axes);
    box([0,0,z],.08,.15,.63,gold);
   }
   box([0,-.06,s*2.2],.105,.105,2.54,silver);
   box([0,-.06,s*3.46],.13,.14,.12,color,1)
  }
  drum(.77,.71,.2,dark,16);drum(.91,.67,.09,color,16,1);
  drum(-.95,.61,.61,iron,16,0,.81);drum(-1.34,.5,.15,silver,12);
  let ht=[1.36,1.77,1.25,1.47,1.66,1.36][j];
  drum((.93+ht)/2,.64,ht-.93,white,j%2?12:8,0,j%2?.42:.65);
  drum(ht,.56,.13,dark,16);drum(ht+.08,.45,.06,color,16,1);
  if(j%3===0){
   drum(ht+.28,.21,.39,silver,12);drum(ht+.5,.115,.51,iron,12);
   drum(ht+.85,.17,.33,white,16,0,.665);
   drum(ht+1.03,.64,.06,dark,16);drum(ht+1.17,.042,.29,silver,8);
  }else if(j%3===1){
   for(let n=0;n<6;n++){let a=n*PI/3;radial(a,.56,ht+.18,.113,.62,.115,white);radial(a,.56,ht+.53,.09,.09,.09,color,1)}
   drum(ht+.22,.37,.3,silver,8);drum(ht+.62,.065,.59,white,8)
  }else{
   drum(ht+.2,.51,.3,silver,16,0,.33);drum(ht+.39,.32,.1,iron,12);
   for(let s of [-1,1]){box([.03,.05,s*.98],1.34,.54,.46,silver);box([0,.29,s*.98],.78,.13,.36,iron)}
  }
  for(let s of [-1,1]){
   box([.95,.08,.45*s],.61,.66,.58,iron);box([1.29,.08,.45*s],.1,.56,.54,white);
   box([1.37,.08,.45*s],.06,.34,.31,color,1)
  }
  pieces.push(take());origin=O;
 }
 angle=0;
 drum(0,2.87,.31,dark,64,0,2.87,2.56);
 for(let s of [-1,1])drum(s*.18,2.91,.083,white,64,0,2.91,2.53);
 drum(0,2.88,.14,ice,64,3);
 for(let i=0;i<32;i++){
  let a=i*T/32;
  radial(a,2.72,.24,.34,.15,.43,i%4?iron:gold);
  if(i%4===0)radial(a,2,0,1.21,.185,.18,silver);
 }
 let rotor=take();
 // Shuttle fuselage, twin engine housings, swept wings and tinted canopy. Nose along +X.
 box([0,0,0],1.08,.3,.36,white);box([.57,.01,0],.21,.19,.25,silver);
 box([.24,.15,0],.42,.16,.27,0x174165);box([-.23,.16,0],.24,.06,.35,gold);
 for(let s of [-1,1]){
  beam([.23,0,.13*s],[-.41,0,.64*s],.27,white,.083);
  beam([.03,.04,.18*s],[-.42,.04,.55*s],.072,gold,.06);
  box([-.37,0,.315*s],.63,.225,.19,silver);box([-.68,0,.315*s],.19,.2,.19,iron);
  box([-.78,0,.315*s],.035,.15,.15,ice,1);
  beam([-.36,.04,.29*s],[-.59,.34,.39*s],.117,white,.135)
 }
 return {pieces,rotor,ship:take()}
}
function renderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
 if(!gl)return null;
 const shader=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,normal,albedo,tex;
 uniform vec3 center;
 uniform mat3 local,cam;
 uniform vec2 scale;
 varying vec3 n,c,v,t,world;
 void main(){
   world=center+local*pos;v=cam*world;
   n=cam*local*normal;c=albedo;t=tex;
   gl_Position=vec4(v.xy*scale,-v.z*.026,1.0-v.z*.018);
 }`));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 n,c,v,t,world;
 void main(){
  vec3 sun=normalize(vec3(-.62,.75,.52)),eye=normalize(vec3(-v.xy*.018,1.-v.z*.018));
  float l=max(dot(n,sun),0.),sp=max(dot(n,normalize(sun+eye)),0.);
  vec3 light=vec3(.18,.22,.29)+vec3(.95,.90,.82)*l+vec3(.09,.18,.31)*max(0.,dot(n,vec3(.7,-.72,-.23)));
  vec3 rgb=c*light+vec3(.42)*pow(sp,29.)+vec3(.09,.12,.16)*pow(sp,8.);
  if(t.z>2.9){
    float f=step(.29,fract(t.x*3.))*step(.17,t.y)*step(t.y,.88);
    rgb=mix(vec3(.02,.055,.09),c*1.2,f);
  }else if(t.z>1.9){
    vec2 f=fract(t.xy*vec2(4.,12.));
    float g=max(step(.855,f.x),step(.93,f.y));
    rgb=mix(vec3(.013,.053,.103)+c*(.31+l*.63)+vec3(.025,.06,.115)*sin(t.y*3.14),vec3(.42,.57,.74),g*.66)+.28*pow(sp,18.);
  }else if(t.z>.9)rgb=c*1.18;
  else {
    vec2 edge=min(t.xy,1.-t.xy);
    float bevel=smoothstep(.0,.032,min(edge.x,edge.y));
    float radius=length(world.xz);
    float shade=1.-.32*smoothstep(0.,.65,1.95-radius)*(1.-smoothstep(2.4,3.2,abs(world.y)));
    float occlusion=1.-.22*(1.-smoothstep(.0,.35,abs(abs(world.y)-1.15)))*(1.-smoothstep(1.5,2.,radius));
    rgb=rgb*clamp(fract(t.z)*10.,.35,1.0)*shade*occlusion*(.78+.22*bevel)+(.10+.13*l)*(1.-bevel);
  }
  gl_FragColor=vec4(rgb,1.);
 }`));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const attr=['pos','normal','albedo','tex'].map(k=>gl.getAttribLocation(prog,k));
 const [cam,scale,center,local]=['cam','scale','center','local'].map(k=>gl.getUniformLocation(prog,k));
 const data=models(),buffers=[];
 function bind([a,b]){
  const vert=gl.createBuffer(),index=gl.createBuffer();buffers.push(vert,index);
  gl.bindBuffer(gl.ARRAY_BUFFER,vert);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b,gl.STATIC_DRAW);
  return (p=O,r=0,size=1)=>{
   gl.uniform3fv(center,p);gl.uniformMatrix3fv(local,false,[cos(r)*size,0,sin(r)*size,0,size,0,-sin(r)*size,0,cos(r)*size]);
   gl.bindBuffer(gl.ARRAY_BUFFER,vert);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
   attr.forEach((x,i)=>{gl.enableVertexAttribArray(x);gl.vertexAttribPointer(x,3,gl.FLOAT,false,48,12*i)});
   gl.drawElements(gl.TRIANGLES,b.length,gl.UNSIGNED_SHORT,0)
  }
 }
 const base=data.pieces.map(bind),ring=bind(data.rotor),ship=bind(data.ship);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 return {
  draw({yaw,pitch,w,h,k,spin,flights}){
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   let a=cos(yaw),b=sin(yaw),f=sin(pitch),g=cos(pitch);
   gl.uniform2f(scale,2*k/w,2*k/h);
   gl.uniformMatrix3fv(cam,false,[a,-b*f,b*g,0,g,f,-b,-a*f,a*g]);
   base.forEach(draw=>draw());ring([0,1.65,0],spin);ring([0,-1.65,0],-spin);
   flights.forEach(o=>ship(o.p,o.a,o.size))
  },
  end(){buffers.forEach(b=>gl.deleteBuffer(b));gl.getAttachedShaders(prog).forEach(s=>gl.deleteShader(s));gl.deleteProgram(prog);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 }
}
// Seeded dust lanes and a shallow blue atmospheric limb, cached between resizes.
function backdrop(canvas,theme,w,h,dpi){
 let seed=137;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const W=canvas.width=Math.floor(w*dpi),H=canvas.height=Math.floor(h*dpi);
 let ctx=canvas.getContext('2d'),cf=document.createElement('canvas'),cx=cf.getContext('2d');
 let a=cf.width=Math.min(690,Math.ceil(w)),b=cf.height=Math.min(690,Math.ceil(h));
 let im=cx.createImageData(a,b),buf=im.data,grid=Float32Array.from({length:65536},rnd);
 function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  let q=((j*256+i)&65535);return (1-v)*(grid[q]*(1-u)+grid[(q+1)&65535]*u)+v*(grid[(q+256)&65535]*(1-u)+grid[(q+257)&65535]*u)
 }
 function dust(x,y){
  let f=0,p=.53;
  for(let i=0;i<6;i++){f+=noise(x,y)*p;x=x*2.09+7;y=y*2.09+33;p*=.55}
  return f
 }
 const dawn=theme==='dawn';
 for(let y=0;y<b;y++)for(let x=0;x<a;x++){
  let u=x/a,v=y/b,i=(y*a+x)*4,f=dust(u*5,v*4),z=Math.max(0,.94-Math.abs(v+.66*u-.68+f*.35-.17)*3.6),m=f*f*z*1.12;
  let r=3+24*m,g=7+48*m,bl=16+90*m;
  let e=(v-.834-.15*(u-.36)**2-.075*u)*b/a;
  if(theme!=='deep'){
   const s=Math.exp(-Math.abs(e)*21),q=Math.exp(-Math.abs(e)*172),light=.35+.65*(1-u),shine=Math.exp(-((u-.23)**2+e*e)*83);
   if(e>0){
    let c=dust(u*11,Math.sqrt(e)*17+.92*u),cloud=Math.max(0,(c-.4)*3.4),d=light*Math.exp(-e*10);
    r=5+d*(22+cloud*112);g=12+d*(66+cloud*122);bl=27+d*(132+cloud*116)
   }
   r+=light*(s*(dawn?105:6)+q*135)+shine*(dawn?150:30);g+=light*(s*(dawn?60:65)+q*179)+shine*(dawn?64:58);bl+=light*(s*(dawn?52:142)+q*186)+shine*51;
  }
  buf[i]=r;buf[i+1]=g;buf[i+2]=bl;buf[i+3]=255
 }
 cx.putImageData(im,0,0);ctx.drawImage(cf,0,0,W,H);
 ctx.scale(dpi,dpi);
 for(let i=0;i<w*h*.006;i++){
  let u=rnd(),v=rnd();if(theme!=='deep'&&v>.82+.15*(u-.36)**2+.075*u)continue;
  const x=w*u,y=h*v,z=rnd()**6;
  ctx.fillStyle='rgba(211,230,255,'+(.2+z*.8)+')';ctx.fillRect(x,y,.53+z*.8,.53+z*.8);
  if(z>.96){let r=3+rnd()*5;glow(ctx,x,y,r,'#90c9ff');ctx.fillStyle='#ebfcff';ctx.fillRect(x-r*.6,y,r*1.2,.6);ctx.fillRect(x,y-r*.6,.6,r*1.2)}
 }
}
function glow(g,x,y,r,c){
 let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(.25,c+'88');f.addColorStop(1,c+'00');
 g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
}
function routes(time,count){
 let out=[];
 for(let i=0;i<count;i++){
  let phase=time/11+i*1.04,leg=Math.floor(phase),s=clamp((phase-leg-.07)/.86,0,1);
  const at=(k)=>{
   if(k%3===0)return polar(i*T/3,1.55,4.53);
   let j=(i*2+Math.floor(k/3)+k%3-1)%6;return polar(j*PI/3,7.28,3.19)
  };
  let a=at(leg),b=at(leg+1),d=add(b,a,-1),l=hypot(d[0],d[2]),side=[-d[2]/l,.86,d[0]/l],arc=1.93+i*.53;
  const path=t=>add(add(a,d,t),side,arc*sin(t*PI));
  let t=s*s*(3-2*s),dir=add(d,side,arc*PI*cos(t*PI)),heading=Math.atan2(dir[2],dir[0]);
  // Align the bow at each berth before departure instead of snapping to a new heading.
  if(phase-leg<.07){
   const from=add(a,at(leg+17),-1),length=hypot(from[0],from[2]);
   const prev=Math.atan2(from[2]-arc*PI*from[0]/length,from[0]+arc*PI*from[2]/length);
   const diff=heading-prev,u=(phase-leg)/.07;heading=prev+Math.atan2(sin(diff),cos(diff))*u*u*(3-2*u)
  }
  out.push({p:path(t),a:heading,size:i===0?1.16:1.02,trail:path,progress:t,power:sin(PI*s)})
 }
 return out
}
// Canvas navigation stays usable even if the browser has no GPU context.
function alternate(g,project,k,spin,flights){
 const line=(a,b,c,w)=>{g.beginPath();g.moveTo(...project(a));g.lineTo(...project(b));g.strokeStyle=c;g.lineWidth=w*k;g.stroke()};
 for(let r of [2,2.65,7,7.5])for(let j=0;j<72;j++)line(polar(T*j/72,r),polar(T*(j+1)/72,r),j%3?'#98b1ca':'#e4d8c5',.16);
 for(let j=0;j<6;j++){
  let a=j*T/6,st=polar(a,7.28);
  line(O,st,'#a1b6c9',.41);line(O,st,'#304158',.2);
  for(let side of [-1,1]){
   let p=add(st,polar(a+PI/2,side)),v=add(st,polar(a+PI/2,side*3.35));line(p,v,'#577fb4',1.41);line(p,v,'#173e77',1.2);line(p,v,'#ccc5a5',.09)
  }
  line(add(st,Y,-1.35),add(st,Y,1.45),'#acc2da',1.32);line(add(st,Y,-.4),add(st,Y,.4),'#'+accents[j].toString(16),1.56)
 }
 line([0,-5,0],[0,5,0],'#acbed3',1.4);
 for(let j=-13;j<=13;j++)line([0,j*.3,0],[0,j*.3+.27,0],['#425a79','#d5e6ed','#977552'][Math.abs(j)%3],2.19+1.38*cos(j*.65)**4);
 line(polar(spin,2.65,1),polar(spin+PI,2.65,1),'#c5e3f4',.2);
 flights.forEach(o=>{line(add(o.p,polar(o.a,-.65)),add(o.p,polar(o.a,.7)),'#fff',.37);line(add(o.p,polar(o.a+PI/2,-.66)),add(o.p,polar(o.a+PI/2,.66)),'#abcef7',.21)})
}
const icons={
 orbit:'M21 9a9 9 0 1 1-3-4 M18 1v5h-5 M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
 reset:'M4 11a8 8 0 1 1 2 7 M4 4v7h7',
 full:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
 contract:'M4 9h5V4 M15 4v5h5 M20 15h-5v5 M9 20v-5H4',
 pause:'M8 5v14M16 5v14',play:'M7 4v16l12-8z',close:'M5 5l14 14M19 5L5 19',
 settings:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z',
 find:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 erp:'M3 20V5h4l1 8 6-4v4l7-4v11zM8 17h1m4 0h1m3 0h1',
 hr:'M15 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M3 21a8 7 0 0 1 16 0M18 4q5 4 0 7M20 15q2 1 2 5',
 ga:'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6zM8 12l3 3 5-6',
 audit:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6',
 admin:'M2 9l10-6 10 6zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
 quick:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const css=`
:host{display:block;position:relative;isolation:isolate;font:500 14px/1.4 system-ui,"Noto Sans Khmer",sans-serif;color:#eef8ff;background:#050d1b;border-radius:16px;overflow:hidden;box-shadow:0 5px 19px #091a3538;color-scheme:dark;--edge:#31465d;--glow:#92ecff}
:host([hidden]),[hidden]{display:none!important}
:host([data-full]){position:fixed!important;inset:0!important;z-index:1001!important;border-radius:0;height:100dvh!important;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);box-sizing:border-box}
*{box-sizing:border-box}
button,select,input{background:#122237;color:inherit;border:1px solid var(--edge);font:inherit;min-width:0;border-radius:10px;padding:0 9px;min-height:38px}
button{display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:650;cursor:pointer;touch-action:manipulation;line-height:1.3}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--glow);outline-offset:-3px}
@media(hover:hover){button:hover{border-color:var(--glow);color:var(--glow);background:#1a344e}}
button:active{background:#255072}button[aria-pressed=true]{background:#153f53;color:var(--glow);border-color:#357286}
svg{display:block;flex:none;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.wrap{height:100%;display:flex;flex-direction:column;position:relative;container-type:inline-size}
header,.tools,.zoom,.row,.head,.dock,.search{display:flex;align-items:center}
header{flex:none;justify-content:space-between;padding:8px 11px;background:linear-gradient(110deg,#152a41,#0a1425);border-bottom:1px solid #263d55}
header b{font-size:16px;letter-spacing:.04em}
small{display:block;color:var(--glow);font:600 10px/1.5 ui-monospace,monospace;letter-spacing:.16em}
.tools{gap:5px}.tools button,.head button,.zoom button{padding:0;width:39px}
.view{position:relative;isolation:isolate;overflow:hidden;flex:1;min-height:0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.view:active{cursor:grabbing}
canvas,.pins{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pin{position:absolute;top:0;left:0;display:flex;align-items:center;justify-content:center;background:#071525df;color:var(--c);white-space:nowrap;border:1px solid var(--c);border-radius:12px;padding:3px 6px;box-shadow:0 2px 6px #0008;font:bold 11px/1.3 system-ui}
.pin::before{content:"";width:5px;height:5px;margin-right:4px;border-radius:50%;background:currentColor;box-shadow:0 0 7px currentColor}
.row{position:absolute;bottom:10px;left:10px;right:10px;justify-content:space-between;gap:4px;pointer-events:none}
.row>*{pointer-events:auto;background:#071424db;border:1px solid #597087;border-radius:11px;box-shadow:0 3px 10px #0003}
.zoom button{border:none;background:transparent}.zoom output{font:600 12px ui-monospace,monospace;min-width:42px;text-align:center}
.dock{flex:none;background:linear-gradient(#0d1b2d,#101e32);border-top:1px solid var(--edge);display:grid;gap:7px;padding:9px;grid-template-columns:repeat(6,minmax(0,1fr))}
.dock button{border-radius:11px;flex-direction:column;background:linear-gradient(145deg,#192e47,#102036);padding:9px 3px;min-height:66px;gap:5px;overflow-wrap:anywhere}
.dock button:hover{border-color:var(--c)}.dock button span{display:flex;align-items:center;gap:6px;color:var(--c);font:700 11px/1 ui-monospace,monospace;letter-spacing:.04em}
.wrap[data-place=top] .dock{order:-1}.wrap[data-place=top] header{order:-2}
.sheet{position:absolute;z-index:5;inset:0;background:#0207108c;display:flex;justify-content:flex-end;align-items:stretch}
.panel{width:min(100%,470px);background:#0a1626f7;border-left:1px solid #35526c;display:flex;flex-direction:column;padding:12px;box-shadow:-12px 0 40px #0006}
.head{justify-content:space-between;gap:8px;font-size:17px;margin-bottom:10px}.head button{flex:none}
.search{gap:8px}.search input{flex:1;width:100%;font-size:16px}
.results,.opts{min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 0 12px;scrollbar-width:thin}
h4{color:#94d7f4;font-weight:600;margin:15px 2px 6px}
.results button{display:flex;text-align:left;width:100%;padding:9px 12px;justify-content:space-between;min-height:43px;margin:5px 0}
.results button:after{content:"›";font-size:18px;color:var(--glow)}
label{display:flex;align-items:center;gap:12px;justify-content:space-between;border-bottom:1px solid #263c52;padding:10px 1px}
select{width:51%;font-size:14px;min-height:42px}
p{color:#b5cde3;font-size:13px;line-height:1.65}
@container(max-width:760px){.dock{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:7px}.dock button{min-height:49px;font-size:13px;padding:6px 2px;gap:3px}.dock svg{width:15px;height:15px}}
@container(max-width:390px){header{padding:7px 8px}.tools{gap:3px}.tools button{width:35px;min-height:36px}header b{font-size:14px}small{font-size:9px;letter-spacing:.09em}.dock button{font-size:12px}.row{bottom:7px;left:7px;right:7px}.pin{padding:2px 5px;font-size:10px}}
@media(max-height:530px){header{padding:3px 7px}.dock{padding:5px;gap:4px}.dock button{min-height:35px;padding:4px 2px;font-size:12px}.dock span{display:none!important}.row{bottom:5px}.tools button{min-height:33px}}
`;
window.VRTOrbital=function(host,{t,lang,directory,open}){
 const key='vrt_os_orbital_options_1',shadow=host.shadowRoot||host.attachShadow({mode:'open'});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const defs={rotate:'1',speed:'1',ships:'2',layout:'bottom',markers:'codes',sky:'earth',pause:reduced.matches};
 const opts={
  rotate:[t('自轉速度','Rotation','ល្បឿនបង្វិល'),['0',t('固定視角','Manual','ដោយដៃ')],['.5','0.5×'],['1','1×'],['2','2×'],['-1',t('反向','Reverse','បញ្ច្រាស')]],
  speed:[t('船速','Ship speed','ល្បឿនយាន'),...['0.25','0.5','1','1.5','2'].map(v=>[v,v+'×'])],
  ships:[t('太空船','Shuttles','យានអវកាស'),...['0','1','2','3'].map(v=>[v,v])],
  layout:[t('選單位置','Menu position','ទីតាំងម៉ឺនុយ'),['bottom',t('下方','Below','ខាងក្រោម')],['top',t('上方','Above','ខាងលើ')]],
  markers:[t('站點標示','Station labels','ស្លាកស្ថានីយ'),['codes',t('代號','Codes','លេខកូដ')],['names',t('名稱','Names','ឈ្មោះ')],['off',t('隱藏','Hidden','លាក់')]],
  sky:[t('背景','Background','ផ្ទៃខាងក្រោយ'),['earth',t('地球軌道','Earth orbit','គន្លងផែនដី')],['dawn',t('日出','Sunrise','ថ្ងៃរះ')],['deep',t('深空','Deep space','អវកាស')]]
 };
 let cfg={...defs};try{let p=JSON.parse(localStorage.getItem(key));if(p){for(let k in opts)if(opts[k].slice(1).some(x=>x[0]===p[k]))cfg[k]=p[k];if(typeof p.pause==='boolean')cfg.pause=p.pause}}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(cfg))}catch{}}
 const q=s=>shadow.querySelector(s),btn=k=>q('[data-op="'+k+'"]'),make=(tag,txt,holder)=>{let e=document.createElement(tag);e.textContent=txt;holder.append(e);return e};
 const stations=directory(),codes=['ERP','HR','GA','AUD','ADM','FAV'],colors=accents.map(n=>'#'+n.toString(16)),hub=t('主站','Hub','ស្ថានីយមេ');
 const names=stations.map((s,i)=>lang==='en'?['Production','HR & Pay','GA & Security','Compliance','Admin','Shortcuts'][i]:s.name);
 const labels={orbit:t('切換自轉','Auto rotation','បង្វិល'),pause:t('暫停','Pause','ផ្អាក'),settings:t('太空站設定','Station settings','ការកំណត់'),full:t('全螢幕','Full screen','ពេញអេក្រង់'),minus:t('縮小','Zoom out','បង្រួម'),plus:t('放大','Zoom in','ពង្រីក'),reset:t('重設視角','Reset view','កំណត់ទិដ្ឋភាពឡើងវិញ'),close:t('關閉','Close','បិទ')};
 const button=k=>'<button type="button" data-op="'+k+'" title="'+labels[k]+'" aria-label="'+labels[k]+'">'+icon(k)+'</button>';
 shadow.innerHTML=`<style>${css}</style>
 <div class="wrap"><header><div><small>VRT / ORBIT</small><b>${t('太空站','Space station','ស្ថានីយ')}</b></div><div class="tools">${['orbit','pause','settings','full'].map(button).join('')}</div></header>
 <div class="view" data-noswipe="1"><canvas class="sky"></canvas><canvas class="model"></canvas><canvas class="fx"></canvas><div class="pins" aria-hidden="true"></div>
 <div class="row"><button data-op="hub">${icon('find')} ${hub}</button><div class="zoom">${button('minus')}<output>100%</output>${button('plus')}${button('reset')}</div></div></div>
 <nav class="dock" aria-label="${t('分站','Stations','ស្ថានីយរង')}"></nav>
 <div class="sheet" hidden><section class="panel" role="dialog" aria-labelledby="orb-title"><div class="head"><b id="orb-title"></b>${button('close')}</div>
 <div class="opts" hidden></div><div class="search"><input type="search" placeholder="${t('搜尋功能','Find a page','ស្វែងរក')}" aria-label="${t('搜尋功能','Find a page','ស្វែងរក')}"><button>${t('進入','Open','បើក')} ↗</button></div><div class="results"></div></section></div></div>`;
 const wrap=q('.wrap'),view=q('.view'),sheet=q('.sheet'),results=q('.results'),input=q('input'),options=q('.opts'),search=q('.search');
 const ac=new AbortController(),on=(node,event,fn,params={})=>node.addEventListener(event,fn,{...params,signal:ac.signal});
 const pins=stations.map((s,i)=>{
  let b=make('button','',q('.dock'));b.style.setProperty('--c',colors[i]);b.dataset.station=s.id;
  let mark=make('span','',b);mark.innerHTML=icon(s.id)+codes[i];b.append(names[i]);b.onclick=()=>show(i);
  let pin=make('span','',q('.pins'));pin.style.setProperty('--c',colors[i]);pin.className='pin';return pin
 });
 let active=null,returnTo=null;
 function list(){
  results.replaceChildren();let systems=directory(),chosen=active===6?systems.slice(0,5):[systems[active]],last='',term=input.value.trim().toLowerCase().split(/\s+/);
  for(let s of chosen)for(let p of s.pages){
   let sys=systems.find(o=>o.id===p.id),title=[sys.name,p.group].filter(Boolean).join(' · ');
   if(!term.every(word=>(title+' '+p.name+' '+p.terms).toLowerCase().includes(word)))continue;
   if(last!==title){make('h4',title,results);last=title}
   let b=make('button',p.name,results);b.onclick=()=>open(p.id,p.k)
  }
  if(!results.firstChild)make('p',t('找不到相關功能','No matching pages','រកមិនឃើញ'),results);
  results.scrollTop=0
 }
 function show(i){
  returnTo=shadow.activeElement;active=i;sheet.hidden=false;
  options.hidden=i!==-1;results.hidden=search.hidden=i===-1;
  q('#orb-title').textContent=i===-1?labels.settings:i===6?hub+' · '+t('全部功能','All pages','ទាំងអស់'):stations[i].name;
  if(i>=0){input.value='';let b=q('.search button');b.hidden=i>=4;b.onclick=()=>open(stations[i].id,'');list()}
  btn('close').focus({preventScroll:true});refresh()
 }
 function close(){sheet.hidden=true;active=null;returnTo?.focus?.({preventScroll:true});refresh()}
 btn('close').onclick=close;sheet.onclick=e=>{if(e.target===sheet)close()};
 input.oninput=list;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.querySelector('button')?.click()};
 btn('hub').onclick=()=>show(6);btn('settings').onclick=()=>show(-1);
 for(let [k,[name,...values]] of Object.entries(opts)){
  let label=make('label',name,options),select=make('select','',label);select.name=k;
  values.forEach(([v,txt])=>select.add(new Option(txt,v)));
  select.onchange=()=>{cfg[k]=select.value;apply();save()}
 }
 make('p',t('拖曳旋轉，雙指縮放。點主塔搜尋全部功能，點分站或選單開啟分頁。暫停會停止所有動態。','Drag to orbit, pinch to zoom. Tap the tower for all pages or choose a dock. Pause freezes all motion.','អូសដើម្បីបង្វិល និងប្រើម្រាមដៃពីរដើម្បីពង្រីក។ ចុចស្ថានីយដើម្បីបើកម៉ឺនុយ។'),options);
 make('button',t('還原預設','Restore defaults','ស្ដារលំនាំដើម'),options).onclick=()=>{cfg={...defs};reset();apply();save()};
 const sky=q('.sky'),canvas=q('.model'),overlay=q('.fx'),g=overlay.getContext('2d');
 let gpu=null,dead=false,visible=true,raf=0,last=0,dirty=true,skyKey='',w=0,h=0,dpi=1,full=false,spin=0,flightTime=4.55,zoom=1,yaw=-.36,pitch=.59,hold=0;
 let hits=[],markers=[],pinSizes=[],pointers=new Map(),gesture=null;
 function initGL(){try{gpu=renderer(canvas)}catch(e){console.warn('Orbital',e);gpu=null}}
 initGL();
 on(canvas,'webglcontextlost',e=>{e.preventDefault();gpu=null;refresh()});
 on(canvas,'webglcontextrestored',()=>{initGL();refresh()});
 function updateButton(k,ico,name){let b=btn(k);b.innerHTML=icon(ico);b.title=name;b.setAttribute('aria-label',name)}
 function apply(){
  wrap.dataset.place=cfg.layout;btn('orbit').setAttribute('aria-pressed',String(+cfg.rotate!==0));
  updateButton('pause',cfg.pause?'play':'pause',cfg.pause?t('繼續','Resume','បន្ត'):labels.pause);
  options.querySelectorAll('select').forEach(el=>el.value=cfg[el.name]);
  pins.forEach((el,i)=>el.textContent=cfg.markers==='names'?names[i]:codes[i]);
  resize()
 }
 function resize(){
  if(dead||!host.isConnected||host.hidden)return;
  if(!full){
   const top=host.getBoundingClientRect().top+document.getElementById('home').scrollTop;
   const height=Math.max(218,Math.floor(innerHeight-top-9));
   if(host.style.height!==height+'px')host.style.height=height+'px'
  }
  w=view.clientWidth;h=view.clientHeight;if(!w||!h)return;
  dpi=Math.min(devicePixelRatio||1,2,Math.sqrt(2050000/(w*h)));
  for(let c of [canvas,overlay]){
   let x=Math.round(w*dpi),y=Math.round(h*dpi);
   if(c.width!==x||c.height!==y){c.width=x;c.height=y}
  }
  let id=[cfg.sky,w,h,dpi].join(':');
  if(skyKey!==id){skyKey=id;backdrop(sky,cfg.sky,w,h,dpi)}
  pinSizes=pins.map(p=>[p.offsetWidth,p.offsetHeight]);refresh()
 }
 function expand(){
  full=!full;host.toggleAttribute('data-full',full);
  updateButton('full',full?'contract':'full',full?t('退出全螢幕','Exit full screen','ចាកចេញ'):labels.full);
  resize()
 }
 btn('full').onclick=expand;
 btn('pause').onclick=()=>{cfg.pause=!cfg.pause;apply();save()};
 let prev=cfg.rotate==='0'?'1':cfg.rotate;
 btn('orbit').onclick=()=>{if(+cfg.rotate){prev=cfg.rotate;cfg.rotate='0'}else{cfg.rotate=prev;cfg.pause=false}apply();save()};
 function reset(){yaw=-.36;pitch=.59;hold=performance.now()+2400;magnify(1)}
 function magnify(v){zoom=clamp(v,.62,3.5);q('output').textContent=Math.round(zoom*100)+'%';refresh()}
 btn('reset').onclick=reset;btn('plus').onclick=()=>magnify(zoom*1.16);btn('minus').onclick=()=>magnify(zoom/1.16);
 on(window,'keydown',e=>{if(e.key==='Escape'){if(!sheet.hidden)close();else if(full)expand()}});
 on(view,'wheel',e=>{e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.0013))},{passive:false});
 function pinch(){let [a,b]=pointers.values();return Math.max(1,hypot(a[0]-b[0],a[1]-b[1]))}
 let tap=-1;
 on(view,'click',e=>{if(tap>=0&&!e.target.closest('.row'))show(tap);tap=-1});
 on(view,'pointerdown',e=>{
  tap=-1;
  if(e.button!==0||e.target.closest('.row'))return;
  pointers.set(e.pointerId,[e.clientX,e.clientY]);view.setPointerCapture(e.pointerId);
  gesture={x:e.clientX,y:e.clientY,yaw,pitch,zoom,dist:pointers.size>1?pinch():0,moved:pointers.size>1}
 });
 on(view,'pointermove',e=>{
  if(!pointers.has(e.pointerId)||!gesture)return;
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  let dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(pointers.size>1){magnify(gesture.zoom*pinch()/gesture.dist);return}
  if(hypot(dx,dy)<5&&!gesture.moved)return;
  gesture.moved=true;yaw=gesture.yaw-dx*.009;pitch=clamp(gesture.pitch+dy*.006,-1.37,1.37);refresh()
 });
 function endGesture(e){
  if(!pointers.delete(e.pointerId))return;
  hold=performance.now()+2500;
  if(gesture&&!gesture.moved&&e.type==='pointerup'){
   let rect=view.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   let idx=markers.findIndex(m=>m&&x>=m.x-5&&x<=m.x+m.w+5&&y>=m.y-6&&y<=m.y+m.h+6);
   if(idx<0){
    let best=Infinity;hits.forEach(([u,v,r],i)=>{let d=hypot(x-u,y-v);if(d<=r&&d<best){best=d;idx=Math.min(i,6)}})
   }
   tap=idx
  }
  if(pointers.size){let [[x,y]]=pointers.values();gesture={x,y,yaw,pitch,zoom,dist:pointers.size>1?pinch():0,moved:true}}
  else gesture=null
 }
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])on(view,ev,endGesture);
 function render(){
  let a=cos(yaw),b=sin(yaw),f=sin(pitch),z=cos(pitch);
  const k=Math.min(w/19.7,h/(Math.max(13.6,17.6*Math.abs(f)+4*z)+1.6))*zoom;
  const project=([x,y,l])=>{let x1=a*x-b*l,q=b*x+a*l,d=q*z+y*f,s=k/(1-d*.018);return [w/2+s*x1,h/2+s*(q*f-y*z),d]};
  let flights=routes(flightTime,+cfg.ships);
  if(pinSizes.length!==6)return;
  g.setTransform(dpi,0,0,dpi,0,0);g.clearRect(0,0,w,h);
  if(gpu)gpu.draw({yaw,pitch,k,w,h,spin,flights});else alternate(g,project,k,spin,flights);
  hits=[];markers=[];g.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){
   let r=i*PI/3,[x,y,d]=project(polar(r,7.28)),[u,v]=project(polar(r,7.28,1.03));
   hits.push([x,y,Math.max(21,k*1.67)]);
   let pin=pins[i],[pw,ph]=pinSizes[i];
   let left=clamp(x-pw/2,4,w-pw-4),top=y>h/2?y+k*1.47:y-k*2.34-ph;
   top=clamp(top,4,Math.max(4,h-ph-52));
   if(Math.abs(x-w/2)<k*2.4&&Math.abs(top-h/2)<k*4.9)left=clamp(w/2+(x>w/2?2.25*k:-2.25*k-pw),4,w-pw-4);
   let hide=cfg.markers==='off'||x<-8||x>w+8||y<-8||y>h+8||markers.some(m=>m&&left<m.x+m.w+2&&left+pw>m.x-2&&top<m.y+m.h+3&&top+ph>m.y-3);
   pin.style.visibility=hide?'hidden':'visible';
   if(!hide){
    pin.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';markers[i]={x:left,y:top,w:pw,h:ph};
    g.strokeStyle=colors[i]+'84';g.lineWidth=.9;g.beginPath();g.moveTo(u,v);g.lineTo(left+pw/2,top+ph/2);g.stroke()
   }
   glow(g,u,v,Math.min(15,k*.52),colors[i]);
   for(let s of [-1,1]){
    let [x1,y1]=project(add(polar(r,7.28),polar(r+PI/2,3.46*s)));
    glow(g,x1,y1,3+2*sin(spin*11+i),s<0?'#ff6954':'#8ce2ff')
   }
  }
  for(let i=-4;i<=4;i++){let [x,y]=project([0,i,0]);hits.push([x,y,Math.max(18,k*(Math.abs(i)<2?1.93:1.15))])}
  for(let s of [-1,1]){
   const [x,y]=project([0,5.79*s,0]);glow(g,x,y,4.8+2*sin(spin*13),'#ff7056');
   for(let i=0;i<8;i++){
    let [a,b,c]=project(polar(s*spin+i*PI/4,2.84,s*1.66));if(c>0)glow(g,a,b,Math.min(k*.41,11),'#65dcff')
   }
  }
  flights.forEach(o=>{
   let [sx,sy,sd]=project(o.p);if(sd<0&&Math.abs(sx-w/2)<1.65*k&&Math.abs(sy-h/2)<4.6*k)return;
   for(let i=0;i<12;i++){
    let j=i/12,t=Math.max(0,o.progress-j*.18),p=add(o.trail(t),polar(o.a,-o.size*.81)),[x,y]=project(p);
    g.globalAlpha=(1-j)*(.14+.61*o.power);glow(g,x,y,k*(.34-.2*j),'#38afff')
   }
   g.globalAlpha=1;
   for(let sign of [-1,1]){
    let [x,y]=project(add(add(o.p,polar(o.a,-o.size*.78)),polar(o.a+PI/2,o.size*sign*.315)));
    glow(g,x,y,k*.24,'#4edaff')
   }
  });
  g.globalCompositeOperation='source-over'
 }
 function frame(now){
  raf=0;if(dead||document.hidden||!visible||!w||!h)return;
  const animate=!cfg.pause&&sheet.hidden&&(Number(cfg.rotate)||Number(cfg.ships)||gpu);
  if(dirty||now-last>=32){
   let dt=last?Math.min((now-last)/1000,.09):0;last=now;dirty=false;
   if(animate){
    if(now>hold&&!pointers.size)yaw+=dt*.064*Number(cfg.rotate);
    spin+=dt*.23;flightTime+=dt*Number(cfg.speed)
   }
   render()
  }
  if(animate)wake()
 }
 function wake(){if(!dead&&!raf&&!document.hidden&&visible)raf=requestAnimationFrame(frame)}
 function refresh(){dirty=true;wake()}
 const ro=new ResizeObserver(resize);pins.forEach(el=>ro.observe(el));ro.observe(view);ro.observe(document.getElementById('osModeBar'));
 const io=new IntersectionObserver(a=>{visible=a[0].isIntersecting;if(visible){last=0;refresh()}});io.observe(host);
 on(window,'resize',resize);on(document,'visibilitychange',()=>{last=0;refresh()});
 apply();
 return {destroy(){
  dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();ac.abort();gpu?.end();
  host.removeAttribute('data-full');shadow.replaceChildren()
 }}
}
})();
