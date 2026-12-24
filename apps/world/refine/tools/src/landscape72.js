/* World landscape v72 · one sea, ground cover, regional woodland and near grass for all four islands.
   Generated offline. Height and occupancy are measured from the finished scene, so planting never
   touches rails, roads, buildings or water, and no existing block has to change. */
(()=>{'use strict';
const T=window.THREE,TAU=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,
 ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const phone=()=>Math.min(innerWidth,innerHeight)<=700||matchMedia('(pointer:coarse)').matches;
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s+31,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
const vnoise=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y);let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hash(X,Y,s),hash(X+1,Y,s),a),mix(hash(X,Y+1,s),hash(X+1,Y+1,s),a),b);};
const fbm=(x,y,s)=>.55*vnoise(x,y,s)+.3*vnoise(x*2.13+7,y*2.13-3,s+1)+.15*vnoise(x*4.7-11,y*4.7+5,s+2);
const SEA=-.55;
let atmosphere=null,world=null,renderer=null;

/* ---------- textures ---------- */
function waveTexture(){
 // Tileable sum of many short waves. Nothing longer than a fifth of the tile, so the repeat never shows. xy slope, z height.
 const S=256,h=new Float32Array(S*S),data=new Uint8Array(S*S*4),waves=[];
 for(let i=0;i<58;i++){const a=.62+(hash(i,1)-.5)*2.7,k=5+Math.pow(hash(i,2),1.35)*31,kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k);waves.push([kx,ky,hash(i,3)*TAU,1/Math.pow(Math.hypot(kx,ky),1.25)]);}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=0;for(const w of waves){const p=Math.sin((x*w[0]+y*w[1])/S*TAU+w[2]);v+=w[3]*(p+.28*p*p);}h[y*S+x]=v;}
 const at=(a,b)=>h[((b+S)%S)*S+(a+S)%S];let mean=0,ms=0,mh=0;for(const v of h)mean+=v;mean/=h.length;for(let y=0;y<S;y+=2)for(let x=0;x<S;x+=2){const q=at(x+1,y)-at(x-1,y);ms+=q*q;mh+=(at(x,y)-mean)**2;}const ks=44/Math.sqrt(ms/(S*S/4)),kh=36/Math.sqrt(mh/(S*S/4));
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4;data[o]=cl(128+(at(x+1,y)-at(x-1,y))*ks,0,255);data[o+1]=cl(128+(at(x,y+1)-at(x,y-1))*ks,0,255);data[o+2]=cl(118+(at(x,y)-mean)*kh,0,255);data[o+3]=255;}
 const t=new T.DataTexture(data,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
}
function groundTexture(){
 // r grass blades, g sand and grit, b stone, a broad mottling. Drawn wrapped so it tiles.
 const S=512,out=new Uint8Array(S*S*4);
 const layer=draw=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});draw(g);return g.getImageData(0,0,S,S).data;};
 const wrap=(g,x,y,r,fn)=>{for(const a of [-S,0,S])for(const b of [-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)fn(x+a,y+b);};
 const blades=layer(g=>{g.fillStyle='#4a4a4a';g.fillRect(0,0,S,S);for(let i=0;i<9500;i++){const x=hash(i,11)*S,y=hash(i,12)*S,a=hash(i,13)*TAU,l=5+hash(i,14)*12,v=50+i/9500*150+hash(i,15)*50|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=1+hash(i,16)*1.5;wrap(g,x,y,20,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*l*.5,Y+Math.sin(a)*l*.5,X+Math.cos(a+.5)*l,Y+Math.sin(a+.5)*l);g.stroke();});}});
 const grit=layer(g=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let i=0;i<15000;i++){const v=70+hash(i,21)*150|0,r=.5+Math.pow(hash(i,22),5)*4;g.fillStyle=`rgba(${v},${v},${v},.65)`;wrap(g,hash(i,23)*S,hash(i,24)*S,5,(X,Y)=>{g.beginPath();g.arc(X,Y,r,0,TAU);g.fill();});}});
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4,w=(f,s)=>{const X=x/S*f,Y=y/S*f,i=Math.floor(X),j=Math.floor(Y);let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const h=(p,q)=>hash((p%f+f)%f,(q%f+f)%f,s);return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b);};
  const r1=w(6,41),r2=w(17,42),r3=w(47,43),r4=w(120,44),ridge=1-Math.abs(2*(.5*r1+.32*r2+.18*r3)-1);
  out[o]=blades[o];out[o+1]=grit[o];out[o+2]=255*cl(.18+.62*Math.pow(ridge,2.4)*.6+.28*r3+.2*r4);out[o+3]=255*(.5*w(4,51)+.3*w(11,52)+.2*w(29,53));}
 const t=new T.DataTexture(out,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
}
/* Foliage atlas: 4 x 2 cells of 256. 0 broad leaves, 1 needles, 2 palm frond, 3 grass, 4 bark, 5 fine leaves, 6 blossom, 7 scrub */
function foliageTexture(){
 const W=1024,H=512,C=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
 const cell=(i,fn)=>{g.save();g.translate((i%4)*C,Math.floor(i/4)*C);g.beginPath();g.rect(3,3,C-6,C-6);g.clip();fn();g.restore();};
 const tone=(v,h=0)=>`rgb(${v*(.80+h)|0},${v|0},${v*(.52-h*.3)|0})`;
 const leaf=(x,y,a,l,w,fill)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=fill;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.restore();};
 const cluster=(i,n,L,Wd,hue)=>cell(i,()=>{for(let k=0;k<n;k++){const a=hash(k,i,61)*TAU,r=Math.sqrt(hash(k,i,62))*(98+20*Math.sin(a*5+i)),v=92+k/n*108+hash(k,i,63)*34;leaf(128+Math.cos(a)*r,128+Math.sin(a)*r,hash(k,i,64)*TAU,L*(.7+.6*hash(k,i,65)),Wd,tone(v,hue*(hash(k,i,66)-.3)));}});
 cluster(0,430,25,7.5,.22);cluster(5,820,15,3.4,.16);
 cell(1,()=>{for(let b=0;b<13;b++){const y=226-b*15,len=(1-b/14)*112+12;for(const s of [-1,1])for(let k=0;k<46;k++){const u=k/46,x=128+s*u*len,yy=y+u*u*20+hash(k,b,71)*5;g.strokeStyle=tone(80+hash(k,b,72)*95+b*3,-.12);g.lineWidth=2;for(const d of [-1,1]){g.beginPath();g.moveTo(x,yy);g.lineTo(x+s*7,yy+d*(8+6*(1-u)));g.stroke();}}}});
 cell(2,()=>{g.strokeStyle=tone(150,.1);g.lineWidth=5;g.beginPath();g.moveTo(6,128);g.lineTo(250,128);g.stroke();for(let k=0;k<58;k++){const u=k/58,l=(34+80*Math.sin(Math.PI*Math.min(1,u*.86+.12)));for(const s of [-1,1]){g.strokeStyle=tone(108+hash(k,s+2,75)*85);g.lineWidth=4.4*(1-u*.45);g.beginPath();g.moveTo(8+u*238,128);g.quadraticCurveTo(22+u*238,128+s*l*.5,34+u*224,128+s*l);g.stroke();}}});
 cell(3,()=>{for(let k=0;k<95;k++){const x=128+(hash(k,81)-.5)*110,l=95+hash(k,82)*150,b=(x-128)*.95+(hash(k,83)-.5)*70,w=2.4+hash(k,84)*3;g.fillStyle=tone(86+hash(k,85)*120,.12*hash(k,86));g.beginPath();g.moveTo(x-w,253);g.quadraticCurveTo(x+b*.25-w*.5,253-l*.6,x+b,253-l);g.quadraticCurveTo(x+b*.25+w,253-l*.55,x+w,253);g.fill();}});
 cell(4,()=>{g.fillStyle='#8d7a66';g.fillRect(0,0,C,C);for(let k=0;k<900;k++){const v=70+hash(k,91)*95;g.fillStyle=`rgba(${v|0},${v*.86|0},${v*.72|0},.6)`;g.fillRect(hash(k,92)*C,hash(k,93)*C,2+hash(k,94)*4,12+hash(k,95)*40);}});
 cell(6,()=>{for(let k=0;k<560;k++){const a=hash(k,6,61)*TAU,r=Math.sqrt(hash(k,6,62))*108,v=205+hash(k,6,63)*50;g.fillStyle=`rgb(${v|0},${v*.80|0},${v*.86|0})`;g.beginPath();g.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,4+hash(k,6,64)*5,0,TAU);g.fill();}});
 cell(7,()=>{for(let k=0;k<520;k++){const a=-Math.PI*hash(k,7,61),r=Math.pow(hash(k,7,62),.6)*118,v=84+k/520*96+hash(k,7,63)*40;leaf(128+Math.cos(a)*r,246+Math.sin(a)*r*1.55,-Math.PI/2+(hash(k,7,64)-.5)*2.4,15+hash(k,7,65)*12,4.2,tone(v,.12*hash(k,7,66)));}});
 const im=g.getImageData(0,0,W,H),d=im.data;
 // Bleed each cell's mean colour under its transparent pixels, otherwise mipmaps grow dark halos.
 for(let i=0;i<8;i++){let r=0,q=0,b=0,n=0;const X=(i%4)*C,Y=Math.floor(i/4)*C;for(let y=0;y<C;y+=2)for(let x=0;x<C;x+=2){const o=((Y+y)*W+X+x)*4;if(d[o+3]>200){r+=d[o];q+=d[o+1];b+=d[o+2];n++;}}r/=n;q/=n;b/=n;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const o=((Y+y)*W+X+x)*4,a=d[o+3]/255;if(a<.99){d[o]=mix(r,d[o],a*a);d[o+1]=mix(q,d[o+1],a*a);d[o+2]=mix(b,d[o+2],a*a);}}}
 const flip=new Uint8Array(d.length);for(let y=0;y<H;y++)flip.set(d.subarray(y*W*4,(y+1)*W*4),(H-1-y)*W*4);
 const t=new T.DataTexture(flip,W,H);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
}
const lazy=fn=>{let v;return ()=>v??(v=fn());},waves=lazy(waveTexture),soil=lazy(groundTexture),leaves=lazy(foliageTexture);
const black=lazy(()=>{const t=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);t.needsUpdate=true;return t;});

/* ---------- the sea ---------- */
const seaRect={value:new T.Vector4(-2300,-1800,6500,6100)},seaFloor={value:null},seaShelf={value:null};
const SKY=`
uniform vec3 zenith,skyMiddle,horizon,airColor,sunColor,cloudShadow,cloudRim,sunDir;
uniform float cloudCover,sunAmount,nightAmount,clock,rainAmount,fogNear,fogFar;uniform sampler2D airNoise;
vec3 sky72(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(horizon,skyMiddle,smoothstep(-.02,.22,h));return mix(c,zenith,smoothstep(.12,.52,h));}`;
function ocean(side=T.FrontSide,river=false){
 const u=atmosphere.u;
 const m=new T.ShaderMaterial({side,defines:{...(river?{RIVER72:1}:{}),...(phone()?{LITE72:1}:{})},uniforms:{...u,wave72:{value:waves()},floor72:seaFloor,shelf72:seaShelf,rect72:seaRect},
 vertexShader:`varying vec3 vWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 vWorld;uniform sampler2D wave72,floor72,shelf72;uniform vec4 rect72;${SKY}
 vec3 wave(vec2 p,float s,vec2 drift){return texture2D(wave72,p*s+drift*clock).xyz-vec3(.502,.502,.46);}
 void main(){
  vec2 p=vWorld.xz;vec3 eye=cameraPosition-vWorld;float metres=length(eye);eye/=max(.01,metres);
  vec2 q=(p-rect72.xy)/rect72.zw;float inside=step(0.,q.x)*step(0.,q.y)*step(q.x,1.)*step(q.y,1.);
  vec2 chart=texture2D(floor72,vec2(q.x,1.-q.y)).rg*inside;
  float bed=chart.r*16.-12.,deep=max(0.,-.55-bed),beach=smoothstep(.08,.36,chart.g);
  if(deep>1.6){float wide=max(0.,11.45-textureLod(shelf72,vec2(q.x,1.-q.y),0.).r*inside*16.);deep=mix(deep,max(1.6,wide),smoothstep(1.6,3.4,deep));}
  // One slow noise read gives gusts and bends the wave fields, so no repeat shows.
  vec3 slow=texture2D(airNoise,p*.00061+vec2(clock*.0007,-clock*.0004)).rgb;float gust=slow.r;vec2 o=p+(slow.gb-.5)*24.;
  #ifdef RIVER72
  deep=2.1+1.1*gust;beach=0.;
  #endif
  // Crossing wave fields, each on its own heading, scale and speed. The finest is only computed close by.
  mat2 r1=mat2(.829,.559,-.559,.829),r2=mat2(.391,-.920,.920,.391),r3=mat2(-.643,.766,-.766,-.643);
  float nearFade=1.-smoothstep(60.,420.,metres),midFade=1.-smoothstep(260.,1500.,metres),calm=.35+.65*smoothstep(.1,5.,deep);
  vec3 b=wave(r1*o,.0193,vec2(-.0052,.0041)),c=wave(r2*o,.0613,vec2(.011,.0083)),a=vec3(0.),d=vec3(0.);
  #ifndef LITE72
  a=wave(o,.0071,vec2(.0031,.0012));
  #endif
  if(nearFade>.01)d=textureLod(wave72,r3*o*.193+vec2(-.021,.017)*clock,max(0.,log2(metres*.193*.32))).xyz-vec3(.502,.502,.46);
  vec2 w=(a.xy*.30*mix(.35,1.,midFade)+b.xy*.34*mix(.30,1.,midFade)+c.xy*.40*midFade+d.xy*.38*nearFade)*calm*(1.+.5*rainAmount);
  w*=.62+.76*gust;
  vec3 n=normalize(vec3(-w.x,1.,-w.y));
  float facing=clamp(dot(eye,n),0.,1.),fres=.02+.98*pow(1.-facing,5.);fres*=mix(.78,.46,smoothstep(150.,1400.,metres));
  vec3 mirror=reflect(-eye,n);mirror.y=abs(mirror.y)+.035;mirror=normalize(mirror);
  vec3 reflected=sky72(mirror);
  #ifndef LITE72
  float az=atan(mirror.z,mirror.x)/6.2831853+.5,cloud=texture2D(airNoise,vec2(az*3.-clock*.00134,mirror.y*3.65+.14)).r;
  reflected=mix(reflected,mix(cloudShadow,cloudRim,.45),smoothstep(.62-.3*cloudCover,.82,cloud)*.42);
  #endif
  // Colour of the water column: sand shows through the shallows, then turquoise, then ocean blue.
  float day=(1.-nightAmount*.86)*(.52+.48*sunAmount)*(1.-.28*rainAmount);
  vec3 light=mix(vec3(1.),sunColor*1.12,.55);
  vec3 sand=vec3(.50,.455,.335),shoal=vec3(.075,.290,.285),mid=vec3(.014,.112,.165),abyss=vec3(.006,.044,.088);
  vec3 body=mix(sand,shoal,1.-exp(-deep*1.35));body=mix(body,mid,1.-exp(-deep*.42));body=mix(body,abyss,1.-exp(-max(0.,deep-1.5)*.16));
  #ifdef RIVER72
  body=mix(body,vec3(.030,.080,.072),.50)*(.78+.5*slow.b)*(1.+1.1*(c.z+d.z*nearFade));
  #endif
  body*=.80+.42*gust;
  body+=vec3(.006,.036,.036)*max(0.,a.z*.9+b.z*.7)*midFade;
  body*=day*light;
  vec3 col=mix(body,reflected,fres);
  // Sun path. Unresolved distant facets widen it instead of sparkling.
  vec3 hv=normalize(sunDir+eye);float s=max(0.,dot(n,hv));
  float glit=pow(s,mix(520.,95.,smoothstep(40.,900.,metres)))*mix(2.6,.85,smoothstep(40.,900.,metres));
  col+=sunColor*glit*sunAmount*(1.-.85*rainAmount);
  // Breakers follow the measured shoreline, two sets rolling in and one thin wash at the edge.
  float foam=0.;
  if(deep<4.&&inside>.5&&beach>0.&&metres<1500.){float lod=max(0.,log2(metres*.21*.32));
   float lace=textureLod(airNoise,p*.21+vec2(clock*.013,-clock*.009),lod).g*.62+textureLod(airNoise,p*.067-clock*.004,max(0.,lod-1.6)).r*.38;
   float roll=deep*1.55+clock*.62+(textureLod(airNoise,p*.012,0.).r-.5)*7.;
   float breaker=pow(.5+.5*sin(roll),7.)*(1.-smoothstep(1.2,3.9,deep))*smoothstep(.12,.45,deep)*smoothstep(.40,.60,lace);
   float wash=(1.-smoothstep(.05,.42+.22*sin(clock*.8+gust*20.),deep))*smoothstep(.30,.52,lace+.14);
   foam=(breaker*.85+wash*.9)*beach*(1.-smoothstep(500.,1500.,metres));}
  float caps=smoothstep(.56,.72,gust)*smoothstep(.20,.30,c.z*.75+d.z*.42)*smoothstep(5.,10.,deep)*(1.-smoothstep(120.,620.,metres))*.38;
  foam=clamp(foam+caps,0.,1.);
  col=mix(col,vec3(.86,.90,.89)*(.24+.76*day)*light,foam);
  if(rainAmount>.03&&metres<120.){vec2 z=p*1.1,t=floor(z);float sd=fract(sin(dot(t,vec2(12.98,78.23)))*43758.5);float age=fract(clock*1.2+sd*4.);float ring=1.-smoothstep(.01,.04,abs(length(fract(z)-.3-.4*sd)-age*.35));col+=airColor*ring*(1.-age)*rainAmount*.10*(1.-smoothstep(30.,120.,metres));}
  // Same haze as the land, ending in the colour of the sky right behind the horizon.
  float haze=smoothstep(fogNear,fogFar*1.18,metres);vec3 rimSky=mix(airColor,sky72(normalize(vec3(-eye.x,.012,-eye.z))),smoothstep(fogFar*.8,fogFar*2.6,metres));
  gl_FragColor=vec4(mix(col,rimSky,haze),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 m.name='v72 open sea';m.userData.sea72=true;return m;
}
let skirt=null;
function horizonSea(){
 // Fills everything between the island seas and the sky, so no square water edge is ever visible.
 const g=new T.CircleGeometry(5600,72);g.rotateX(-Math.PI/2);skirt=new T.Mesh(g,ocean());skirt.name='v72 horizon sea';skirt.position.y=SEA-.42;skirt.frustumCulled=false;skirt.renderOrder=-2;world.scene.add(skirt);
}
const isSea=o=>o.isMesh&&!o.material?.userData?.sea72&&(/^(Monsoon coast|Open strait and second island sea|Third island open sea)$/.test(o.name)||(o.geometry?.type==='PlaneGeometry'&&o.geometry.parameters.width>5000&&o.geometry.parameters.height>4000));
const seas=new Map(),brook=lazy(()=>ocean(T.DoubleSide,true));
function dressRivers(){for(const n of [4])world['island'+n]?.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&/· water$/.test(o.name)&&!o.material.userData.sea72){o.material=brook();o.receiveShadow=false;}});}
function dressSea(){
 world.root.traverse(o=>{if(!isSea(o))return;const old=o.material,side=old.side===T.DoubleSide?T.DoubleSide:T.FrontSide;if(!seas.has(side))seas.set(side,ocean(side));o.material=seas.get(side);o.renderOrder=0;o.receiveShadow=false;});
}

/* ---------- the land ---------- */
const landUniforms=new Map();
function landU(k){if(!landUniforms.has(k))landUniforms.set(k,{soil72:{value:soil()},veg72:{value:black()},vegRect72:{value:new T.Vector4(0,0,1,1)},snow72:{value:0},air72:atmosphere.u.airNoise,parcel72:{value:k===4?new T.Vector3(1530,2120,640):k===3?new T.Vector3(2990,-60,330):new T.Vector3()},canopy72:{value:new T.Vector2(420,760)}});return landUniforms.get(k);}
function landCoat(m,k){
 if(!m||m.userData.land72)return m;m.userData.land72=k;
 const U=landU(k),old=m.onBeforeCompile,oldKey=m.customProgramCacheKey?.bind(m);
 m.onBeforeCompile=sh=>{
  old?.call(m,sh);Object.assign(sh.uniforms,U);
  sh.vertexShader='varying vec3 vL72;varying vec3 vN72;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vL72=(modelMatrix*vec4(position,1.)).xyz;vN72=mat3(modelMatrix)*normal;');
  sh.fragmentShader=(phone()?'#define LITE72\n':'')+`varying vec3 vL72;varying vec3 vN72;uniform sampler2D soil72,veg72,air72;uniform vec4 vegRect72;uniform float snow72;uniform vec3 parcel72;uniform vec2 canopy72;float relief72;float sheen72;float mpp72;vec4 rd72(sampler2D t,vec2 u,float k){return textureLod(t,u,max(0.,log2(mpp72*k)));}\n`+sh.fragmentShader
  .replace('#include <roughnessmap_fragment>',`{
   vec2 p=vL72.xz;vec3 N=normalize(vN72);float away=length(vViewPosition),fine=1.-smoothstep(45.,230.,away),mid=1.-smoothstep(180.,900.,away);
   float up=abs(N.y),slope=1.-up,high=vL72.y+.55;
   mpp72=max(1.e-4,sqrt(max(dot(dFdx(p),dFdx(p)),dot(dFdy(p),dFdy(p))))*.62);
   vec2 A=rd72(air72,p*.00173+.13,.44).rg,B=rd72(air72,p*.0091+.47,2.33).rg,C=mid>0.?rd72(air72,p*.047+.71,12.).rg:vec2(.5);
   vec4 near=fine>0.?rd72(soil72,p*.27,138.):vec4(.5),far=mid>0.?rd72(soil72,p*.061+.37,31.):vec4(.5);
   vec3 base=diffuseColor.rgb;float lum=dot(base,vec3(.3,.59,.11));
   float green=smoothstep(-.012,.045,base.g-max(base.r*.985,base.b*1.12)),white=smoothstep(.50,.66,min(base.r,min(base.g,base.b)));
   // Meadow: long and short grass, dry crowns, clover. Three scales keep it from reading as paint.
   float lush=clamp(.44*A.r+.32*B.r+.24*C.r,0.,1.);
   vec3 turf=base*mix(vec3(.66,.80,.56),vec3(1.24,1.12,.80),smoothstep(.36,.64,lush));
   turf*=mix(1.,.66+.68*near.r,fine)*mix(1.,.80+.40*far.r,mid)*(.86+.28*C.g);
   turf=mix(turf,vec3(.40,.33,.19)*(.7+.6*near.g),smoothstep(.70,.80,B.g*.6+C.r*.4)*.42);
   // Farm parcels only where asked for. Hedge-width gaps separate crops.
   float farm72=parcel72.z>1.?1.-smoothstep(parcel72.z*.72,parcel72.z,length((p-parcel72.xy)*vec2(1.,.92))+(A.r-.5)*parcel72.z*.45):0.;
   if(farm72>.01){vec2 z=mat2(.94,.34,-.34,.94)*p/vec2(74.,48.)+(A-.5)*.5;vec2 id=floor(z),f=fract(z);float seed=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453);
    vec3 crop=seed<.28?vec3(.46,.40,.17):seed<.5?vec3(.20,.31,.09):seed<.68?vec3(.33,.37,.13):seed<.82?vec3(.36,.27,.16):vec3(.15,.25,.075);
    float row=.88+.18*sin((seed<.5?f.x*74.:f.y*48.)*2.1),edge=smoothstep(0.,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    turf=mix(turf,mix(turf*.62,crop*mix(1.,row,fine)*(.85+.3*C.r),edge),farm72*green);}
   // Bare ground: grit up close, drifted ripples at middle distance.
   float ripple=.5+.5*sin(dot(p,vec2(.52,.21))+B.r*17.+C.r*5.);
   vec3 bare=base*mix(vec3(.86,.84,.80),vec3(1.10,1.06,1.0),smoothstep(.34,.66,lush))*mix(1.,.80+.42*near.g,fine)*mix(1.,.93+.13*ripple,mid);
   vec3 col=mix(bare,turf,green*(1.-white));
   // Rock breaks through where the slope is too steep for soil, with bedding and dark joints.
   float strata=0.,joint=0.,gully=0.,crag=0.;
   if(slope>.10){float m0=mpp72;mpp72=max(mpp72,length(vec2(dFdx(vL72.y),dFdy(vL72.y)))*.7);strata=rd72(soil72,vec2(vL72.y*.055+B.r*.35,(p.x+p.y)*.0065),28.).b;gully=rd72(soil72,vec2((p.x-p.y)*.0125+B.g*.2,vL72.y*.0045+.3),6.4).b;
    #ifndef LITE72
    joint=rd72(soil72,vec2((p.x-p.y)*.034,vL72.y*.031),17.).b;
    #else
    joint=gully;
    #endif
    mpp72=m0;
    vec3 stone=mix(vec3(.150,.128,.100),vec3(.430,.372,.292),clamp(strata*.62+joint*.42+gully*.55-.34,0.,1.));float hue72=(max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)))/max(.04,max(base.r,max(base.g,base.b)));stone=mix(stone,stone*base/max(.05,lum),mix(.10,.92,smoothstep(.45,.75,hue72)*(1.-green)));
    crag=smoothstep(.27,.47,slope+(C.r-.5)*.22+(strata-.5)*.14+(gully-.5)*.24)*(1.-white*.75);
    col=mix(col,stone,crag);}
   // Shore: vegetated bluff, dry sand, then a dark wet strip.
   float beach=1.-smoothstep(1.3,3.7,high+(B.r-.5)*3.4),bluff=(1.-smoothstep(4.,12.5,high+(C.r-.5)*7.))*(1.-beach);
   vec3 dune=vec3(.50,.395,.255)*(.88+.22*near.g)*mix(1.,.94+.10*ripple,mid);
   col=mix(col,mix(col,vec3(.27,.225,.125)*(.75+.5*C.g),.50),bluff*green*smoothstep(.02,.07,slope));
   col=mix(col,dune*mix(1.,.74+.50*far.g,mid),beach*(1.-crag*.8)*(1.-white));
   float skerry=smoothstep(.47,.60,far.b+(C.g-.5)*.35)*smoothstep(.1,.9,high)*(1.-smoothstep(3.,7.5,high+(B.g-.5)*4.))*smoothstep(.3,.7,green);col=mix(col,vec3(.115,.105,.090)*(.6+.9*far.b),skerry*.85*(1.-white));
   float wet=(1.-smoothstep(.25,1.05,high+(C.r-.5)*.5))*(1.-white);col*=1.-.46*wet;
   // Leaf litter and shade below planted trees.
   vec2 v=(p-vegRect72.xy)/vegRect72.zw;float shade=all(greaterThan(v,vec2(0.)))&&all(lessThan(v,vec2(1.)))?textureLod(veg72,v,0.).r:0.;
   col*=mix(vec3(1.),vec3(.46,.52,.38),shade*.86);
   col=mix(col,vec3(.060,.092,.032)*(.55+.95*C.r)*(.7+.6*far.r),smoothstep(.22,.5,shade)*smoothstep(canopy72.x,canopy72.y,away)*(1.-snow72));
   float snow=snow72*smoothstep(.62,.86,up+(C.r-.5)*.2)*(1.-beach*.7);col=mix(col,vec3(.80,.85,.91)*(.90+.14*B.r),snow);
   diffuseColor.rgb=col;sheen72=wet;
   relief72=mix((near.r*green+near.g*(1.-green))*fine,(strata*2.+joint*1.6+gully*3.)*mix(1.,2.2,mid),crag)*(1.-snow*.7);
  }
  #include <roughnessmap_fragment>
  roughnessFactor=mix(max(roughnessFactor,.88),.30,sheen72);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1),h=relief72*.075;vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize((abs(dt)+1.e-8)*normal-g);}`);
 };
 m.customProgramCacheKey=()=>'land72-'+(oldKey?oldKey():'');m.needsUpdate=true;return m;
}

function wallCoat(m){
 if(m.userData.wall72)return m;m.userData.wall72=1;const old=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m);
 m.onBeforeCompile=sh=>{old?.call(m,sh);sh.uniforms.wall72={value:soil()};sh.vertexShader='varying vec3 vB72,vBn72;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec4 q=vec4(position,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;vBn72=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
  #else
  vBn72=mat3(modelMatrix)*normal;
  #endif
  vB72=(modelMatrix*q).xyz;}`);
  sh.fragmentShader='varying vec3 vB72,vBn72;uniform sampler2D wall72;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`{vec3 n=normalize(vBn72);if(abs(n.y)<.6){vec2 t=normalize(vec2(-n.z,n.x)+1.e-4);vec2 p=vec2(dot(vB72.xz,t),vB72.y);float row=floor(p.y/1.25);vec2 f=vec2(fract(p.x/2.7+.5*mod(row,2.)),fract(p.y/1.25));float px=max(fwidth(p.x)/2.7,.004),py=max(fwidth(p.y)/1.25,.008);float joint=max(1.-smoothstep(.006,.006+px*1.5,min(f.x,1.-f.x)),1.-smoothstep(.012,.012+py*1.5,min(f.y,1.-f.y)));float id=fract(sin(dot(vec2(floor(p.x/2.7+.5*mod(row,2.)),row),vec2(12.9898,78.233)))*43758.5);vec4 g=texture2D(wall72,p*.11),big=texture2D(wall72,p*.021);
   vec3 base=mix(diffuseColor.rgb,vec3(.40,.335,.255),.72);base*=.78+.26*id*.8+.30*(g.b-.4);base*=1.-.42*joint;base*=.74+.42*big.a;base=mix(base,base*vec3(.62,.66,.55),smoothstep(.45,.75,big.b)*.5);diffuseColor.rgb=base;}}
   #include <roughnessmap_fragment>`);};
 m.customProgramCacheKey=()=>'wall72-'+(key?key():'');m.needsUpdate=true;return m;
}
function dressPeaks(I){if(I.n<3)return;I.root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.peak72||!/^(rio|cape|istanbul) · rock$|Kinabalu granite massif/.test(o.name))return;o.userData.peak72=1;const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:o.material.side});m.name='v72 peaks '+I.n;o.material=landCoat(m,I.n+'p');o.castShadow=false;});}
function dressWalls(root){
 // Station platforms that stand tall above falling ground.
 const s=new T.Vector3();root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/站/.test(o.name+(o.parent?.name??''))||Array.isArray(o.material)||!o.material.isMeshStandardMaterial||o.material.transparent||o.material.userData.wall72)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getSize(s).multiply(o.getWorldScale(PV));if(s.y>7&&Math.hypot(s.x,s.z)>30){o.material=wallCoat(o.material.clone());}});
}

/* ---------- regions ---------- */
// cover = share of open ground that is woodland; loose = single trees outside it; floor = shrubs. Colours are linear-ish sRGB hex.
const B={
 alps:{ground:null,trees:{fir:.86,broad:.14},cover:.34,loose:.012,floor:.05,h:[7,15]},
 savanna:{ground:null,trees:{acacia:1},cover:0,loose:.011,floor:.06,h:[5,8.5],leaf:0x7a7a3e,grass:0xa58f50},
 kyoto:{ground:null,trees:{maple:.62,fir:.38},cover:.30,loose:.02,floor:.05,h:[5,10]},
 tokyo:{ground:null,trees:{broad:.55,fir:.45},cover:.12,loose:.012,floor:.03,h:[5,9]},
 nordic:{ground:null,trees:{fir:1},cover:.30,loose:.014,floor:.025,h:[7,15]},
 coast:{ground:null,trees:{palm:.62,jungle:.38},cover:.22,loose:.024,floor:.06,h:[6,11]},
 rain:{ground:null,trees:{jungle:.78,palm:.22},cover:.42,loose:.04,floor:.14,h:[8,15]},
 egypt:{ground:null,trees:{palm:1},cover:0,loose:.0035,floor:.012,h:[6,9],leaf:0x7b8248,grass:0x9d905c},
 med:{ground:null,trees:{olive:.5,cypress:.3,umbrella:.2},cover:.17,loose:.022,floor:.09,h:[4.5,9],leaf:0x737f55,grass:0x928f54},
 west:{ground:null,trees:{olive:.6,fir:.4},cover:0,loose:.006,floor:.05,h:[3,6],leaf:0x73754c,grass:0x9a8350},
 polar:{ground:null,trees:{fir:1},cover:.20,loose:.008,floor:.0,h:[5,11],cold:1},
 taipei:{ground:[0x7f8d50,0x647a40],trees:{jungle:.7,palm:.15,broad:.15},cover:.52,loose:.022,floor:.09,h:[6,12]},
 kk:{ground:[0x7c8f4c,0x5f7a3b],trees:{jungle:.56,palm:.44},cover:.56,loose:.03,floor:.10,h:[7,14]},
 angkor:{ground:[0x8b9753,0x6a8040],trees:{jungle:.80,palm:.20},cover:.50,loose:.025,floor:.09,h:[8,16]},
 dubai:{ground:[0xdcb988,0xc9a06c],trees:{palm:1},cover:0,loose:.0045,floor:.016,h:[6,9],leaf:0x76824a,grass:0x968e58},
 dunhuang:{ground:[0xd9b27c,0xc3965f],trees:{poplar:1},cover:.03,loose:.004,floor:.02,h:[7,12],leaf:0xb8942f,grass:0xa0884c},
 rio:{ground:[0x869455,0x667d42],trees:{jungle:.66,palm:.34},cover:.44,loose:.028,floor:.09,h:[6,13]},
 cape:{ground:[0x969a60,0x7f8650],trees:{umbrella:.62,olive:.38},cover:.17,loose:.014,floor:.17,h:[5,10],leaf:0x6c7a4a,grass:0x959052},
 paris:{ground:[0x929f59,0x788c49],trees:{broad:.72,poplar:.28},cover:.20,loose:.016,floor:.05,h:[7,13],parcel:1},
 resort:{ground:[0x8b9d56,0x708a47],trees:{broad:.6,blossom:.10,fir:.30},cover:.36,loose:.024,floor:.07,h:[6,12]},
 istanbul:{ground:[0xa09f63,0x898b52],trees:{cypress:.34,umbrella:.34,olive:.32},cover:.20,loose:.020,floor:.10,h:[5,11],leaf:0x6c7a4f,grass:0x989256}
};
const leafTone={fir:0x567049,broad:0x6c8446,jungle:0x567a3e,palm:0x74903f,olive:0x7b8761,cypress:0x465e3c,umbrella:0x5a7242,maple:0x71863f,poplar:0x7f9147,blossom:0x8f7d80,acacia:0x7c8040,scrub:0x6f7e48,tuft:0x84934c};
const seasonal={spring:{broad:0x88a24c,maple:0x8fa552,poplar:0x96aa50},autumn:{broad:0xa8762f,maple:0x9a4629,poplar:0xbb9130,scrub:0x8d7440},winter:{broad:0x8f877a,maple:0x8c8176,poplar:0x928a79}};
function islandOf(n){
 const w=world;
 if(n===1){const R=window.SeasonsRail,names=['alps','savanna','kyoto','tokyo','nordic','coast'];return {n,root:w.root,frame:t=>R.frame(t),at:(x,z)=>{return R.bearing(x,z);},zones:names,hard:6,season:j=>w.appliedSeasons?.[j]??['spring','summer','autumn','winter','winter','summer'][j],rect:[-1580,-1600,3180,3180],land:o=>/^Continuous landscape/.test(o.name),skip:o=>/^ISLAND [234]|第四島/.test(o.name)};}
 if(n===2){const I=window.SeasonsIsland2,A=w.island2,names=['rain','egypt','med','west','polar'];return {n,root:A.root,frame:I.frame,at:(x,z)=>I.bearing(x,z),zones:names,hard:5,season:j=>A.studio?.climate?.(j)?.season??'summer',order:()=>A.studio?.order?.join?.('')??'',map:j=>A.studio?.order?.[j]??j,rect:[860,-600,1190,1190],land:o=>/^New World terrain|^v66 (solid|continuous)|大峽谷/.test(o.name),skip:o=>/Two sea crossings/.test(o.name)};}
 if(n===3){const I=window.SeasonsIsland3,A=w.island3;return {n,root:A.root,frame:I.frame,at:(x,z)=>((Math.atan2(z-I.CZ,x-I.CX)/TAU-.5)+2)%1,zones:['taipei','kk','angkor','dubai','dunhuang'],hard:5,season:j=>A.climate?.(j)?.season??'summer',rect:[2150,-760,1570,1570],land:o=>o.name==='Third island graded continuous terrain',skip:o=>/Two continuous rail and road crossings/.test(o.name)};}
 const I=window.SeasonsIsland4,A=w.island4;return {n,root:A.root,frame:I.frame,at:I.bearing,zones:['rio','cape','paris','resort','istanbul'],hard:5,season:j=>A.climate(j).season,rect:[330,960,2120,1880],land:o=>o===A.root.children[0],skip:()=>false};
}

/* ---------- measuring the finished scene ---------- */
const packed=()=>new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying float h;void main(){vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 p=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying float h;uniform float shallow;void main(){if(shallow>.5){gl_FragColor=vec4(clamp((h+12.)/16.,0.,1.),clamp(length(vec2(dFdx(h),dFdy(h)))/shallow*4.,0.,1.),0.,1.);return;}float v=clamp((h+60.)/320.,0.,.99999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}`,uniforms:{shallow:{value:0}}});
const topMat=lazy(packed);
function gather(I,pick){
 const out=new T.Scene();I.root.updateWorldMatrix(true,true);
 const visit=(o,top)=>{if(!top&&(I.skip(o)||o.name.startsWith('v72 ')||o.layers.mask===0))return;
  if(!top&&!o.visible&&(o.isMesh?((o.geometry.boundingSphere??(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere)).radius>90||I.land(o)):false))return;
  if(o.isMesh&&!o.isSkinnedMesh&&pick(o)){const m=o.isInstancedMesh?new T.InstancedMesh(o.geometry,topMat(),0):new T.Mesh(o.geometry,topMat());if(o.isInstancedMesh){m.instanceMatrix=o.instanceMatrix;m.count=o.count;}m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;m.matrix.copy(o.matrixWorld);m.matrixWorld.copy(o.matrixWorld);m.frustumCulled=false;out.add(m);}
  for(const c of o.children)visit(c,false);};
 visit(I.root,true);return out;
}
function shoot(scene,rect,w,h,shallow,keep){
 const [x,z,W,D]=rect,cam=new T.OrthographicCamera(-W/2,W/2,D/2,-D/2,1,1400);cam.up.set(0,0,-1);cam.position.set(x+W/2,900,z+D/2);cam.lookAt(x+W/2,0,z+D/2);cam.updateMatrixWorld();
 const rt=new T.WebGLRenderTarget(w,h,{magFilter:keep?T.LinearFilter:T.NearestFilter,minFilter:keep?T.LinearFilter:T.NearestFilter,generateMipmaps:false,depthBuffer:true});
 topMat().uniforms.shallow.value=shallow?Math.max(.51,W/w):0;
 const r=renderer,old=r.getRenderTarget(),color=r.getClearColor(new T.Color()),alpha=r.getClearAlpha(),sh=r.shadowMap.autoUpdate,clip=r.localClippingEnabled;r.shadowMap.autoUpdate=false;r.localClippingEnabled=false;r.setRenderTarget(rt);r.setClearColor(0,0);r.clear();r.render(scene,cam);
 let px=null;if(!keep){px=new Uint8Array(w*h*4);r.readRenderTargetPixels(rt,0,0,w,h,px);}
 r.setRenderTarget(old);r.setClearColor(color,alpha);r.shadowMap.autoUpdate=sh;r.localClippingEnabled=clip;if(!keep)rt.dispose();return keep?rt:px;
}
const parkGround=o=>/^disney · (rock|ashlar|plain|paving)/.test(o.name);
function chartSea(list){
 const all=new T.Scene();for(const I of list)for(const m of gather(I,o=>I.land(o)||(I.n===4&&parkGround(o))).children.slice())all.add(m);
 const [x,z,W,D]=seaRect.value.toArray(),S=phone()?1024:2048,rt=shoot(all,[x,z,W,D],S,S,1,true);seaFloor.value?.dispose?.();seaFloor.owner?.dispose();seaFloor.owner=rt;seaFloor.value=rt.texture;
 const low=shoot(all,[x,z,W,D],96,96,1,true);seaShelf.owner?.dispose();seaShelf.owner=low;seaShelf.value=low.texture;
}
function distance(mask,N,seed){const d=new Float32Array(N*N);for(let i=0;i<d.length;i++)d[i]=mask[i]===seed?0:1e6;const q=1.4142;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let v=d[i];if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-N]+1);if(x)v=Math.min(v,d[i-N-1]+q);if(x<N-1)v=Math.min(v,d[i-N+1]+q);}d[i]=v;}
 for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;let v=d[i];if(x<N-1)v=Math.min(v,d[i+1]+1);if(y<N-1){v=Math.min(v,d[i+N]+1);if(x<N-1)v=Math.min(v,d[i+N+1]+q);if(x)v=Math.min(v,d[i+N-1]+q);}d[i]=v;}
 return d;}
function survey(I){
 const N=1024,[x0,z0,W,D]=I.rect,land=shoot(gather(I,I.land),I.rect,N,N,0,false);
 const built=shoot(gather(I,o=>!I.land(o)&&!isSea(o)&&!o.material?.userData?.sea72&&!(o.material?.isShaderMaterial&&o.material.transparent)&&!/foam|mist|cloud|rain drop|snow flakes|aurora|glow/i.test(o.name)),I.rect,N,N,0,false);
 const H=new Float32Array(N*N),mask=new Uint8Array(N*N),rail=new Uint8Array(N*N);
 // Readback starts at the bottom row, which is the far z edge of the chart.
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=((N-1-y)*N+x)*4,i=y*N+x;H[i]=land[o+3]?(land[o]+land[o+1]/255)/255*320-60:-99;mask[i]=built[o+3]&&(built[o]+built[o+1]/255)/255*320-60>H[i]-.4?1:0;}
 for(let k=0;k<6000;k++){const p=I.frame(k/6000).p,x=Math.floor((p.x-x0)/W*N),y=Math.floor((p.z-z0)/D*N);if(x>=0&&y>=0&&x<N&&y<N)rail[y*N+x]=1;}
 const cell=W/N,free=distance(mask,N,1),track=distance(rail,N,1);
 const S={I,N,x0,z0,W,D,cell,H,free,track,
  height(x,z){const u=(x-x0)/W*N-.5,v=(z-z0)/D*N-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=N-1||j>=N-1)return -99;const a=u-i,b=v-j,k=j*N+i,p=H[k],q=H[k+1],r=H[k+N],s=H[k+N+1];if(p<-90||q<-90||r<-90||s<-90)return -99;return mix(mix(p,q,a),mix(r,s,a),b);},
  dry:H.reduce((n,v)=>n+(v>0?1:0),0)<N*N*.04,
  room(x,z){const i=Math.floor((x-x0)/W*N),j=Math.floor((z-z0)/D*N);return i<0||j<0||i>=N||j>=N?0:free[j*N+i]*cell;},
  rail(x,z){const i=Math.floor((x-x0)/W*N),j=Math.floor((z-z0)/D*N);return i<0||j<0||i>=N||j>=N?0:track[j*N+i]*cell;}};
 return S;
}

/* ---------- plants ---------- */
const kinds=['fir','broad','jungle','palm','olive','cypress','umbrella','maple','poplar','blossom','acacia','scrub','tuft'];
function plant(kind,lod){
 const P=[],N=[],U=[],C=[],I=[],G=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
 const uv=(c,u,v)=>[((c%4)+.02+.96*u)/4,((1-Math.floor(c/4))+.02+.96*v)/2];
 function quad(c,center,right,up,normal,shade,taper=1){const b=P.length/3;for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const k=t<0?taper:1;P.push(center.x+right.x*s*k+up.x*t,center.y+right.y*s*k+up.y*t,center.z+right.z*s*k+up.z*t);N.push(normal.x,normal.y,normal.z);U.push(...uv(c,s*.5+.5,t*.5+.5));const v=shade*(t<0?.80:1.06);C.push(v,v,v,1);}I.push(b,b+1,b+2,b,b+2,b+3);}
 function trunk(h,r0,r1,n,bx=0,seg=1){for(let k=0;k<=seg;k++)for(let j=0;j<=n;j++){const a=j/n*TAU,y=k/seg,r=mix(r0,r1,y);P.push(Math.cos(a)*r+bx*y*y,h*y,Math.sin(a)*r);N.push(Math.cos(a),.15,Math.sin(a));U.push(...uv(4,j/n,y));C.push(1,1,1,0);}const b=P.length/3-(seg+1)*(n+1);for(let k=0;k<seg;k++)for(let j=0;j<n;j++){const i=b+k*(n+1)+j;I.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2);}}
 function crown(c,n,cx,cy,cz,rx,ry,size,seed,open=0){for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996+seed,r=Math.sqrt(1-y*y),d=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),f=.52+.26*hash(i,seed*10|0,5);
   G.set(cx+d.x*rx*f,cy+d.y*ry*f,cz+d.z*rx*f);const look=d.clone();look.y=look.y*.7+.25;look.x+=(hash(i,seed*10|0,6)-.5)*.9;look.z+=(hash(i,seed*10|0,7)-.5)*.9;look.normalize();q.setFromUnitVectors(new T.Vector3(0,0,1),look);const spin=hash(i,seed*10|0,8)*TAU,R=new T.Vector3(Math.cos(spin),Math.sin(spin),0).applyQuaternion(q).multiplyScalar(size),V=new T.Vector3(-Math.sin(spin),Math.cos(spin),0).applyQuaternion(q).multiplyScalar(size);
   const nn=d.clone();nn.y+=.45;nn.normalize();quad(c,G,R,V,nn,(.60+.44*cl(d.y*.5+.55))*(1-open*.1));}}
 const hi=lod===0;
 // Every model is one unit tall. Width follows the species.
 if(kind==='fir'){trunk(hi?.9:.5,.026,.006,hi?5:3);const tiers=hi?7:3,seg=hi?6:4;for(let k=0;k<tiers;k++){const u=k/tiers,y=.17+u*.70,r=(1-u)*.235+.035,dr=.10+.09*(1-u);for(let j=0;j<seg;j++){const a=(j+(k%2)*.5)/seg*TAU,d=new T.Vector3(Math.cos(a),0,Math.sin(a)),side=new T.Vector3(-d.z,0,d.x);const w=r*Math.tan(Math.PI/seg)*1.5;const top=new T.Vector3(0,y+dr,0),out=new T.Vector3(d.x*r,y-dr*.35,d.z*r),up=top.clone().sub(out).multiplyScalar(.5),c=top.clone().add(out).multiplyScalar(.5);quad(1,c,side.multiplyScalar(w),up,new T.Vector3(d.x*.8,.62,d.z*.8).normalize(),.62+.42*u,1);}}}
 else if(kind==='palm'){trunk(.80,.022,.013,hi?5:3,.07,hi?4:1);const n=hi?13:6;for(let i=0;i<n;i++){const a=i*2.39996,rise=i<n*.35?.30:i<n*.72?.06:-.20,d=new T.Vector3(Math.cos(a),0,Math.sin(a)),side=new T.Vector3(-d.z,0,d.x),L=.33;let p=new T.Vector3(.07,.80,0),dir=rise+.34;const S=hi?3:2;const b=P.length/3;for(let k=0;k<=S;k++){const u=k/S,wd=.082;for(const s of [-1,1]){P.push(p.x+side.x*s*wd,p.y-Math.abs(s)*.018*u,p.z+side.z*s*wd);const nn=new T.Vector3(d.x*.35+side.x*s*.25,.88,d.z*.35+side.z*s*.25).normalize();N.push(nn.x,nn.y,nn.z);U.push(...uv(2,u,s*.5+.5));const v=.68+.36*(rise+.2);C.push(v,v,v,1);}const st=L/S;p=p.clone().add(new T.Vector3(d.x*st*Math.cos(dir),st*Math.sin(dir),d.z*st*Math.cos(dir)));dir-=.52;}for(let k=0;k<S;k++){const i0=b+k*2;I.push(i0,i0+1,i0+2,i0+1,i0+3,i0+2);}}}
 else if(kind==='cypress'||kind==='poplar'){const c=kind==='cypress'?5:0,rx=kind==='cypress'?.10:.15;trunk(.22,.022,.016,hi?5:3);const n=hi?16:7;for(let i=0;i<n;i++){const u=(i+.5)/n,a=i*2.39996,r=rx*Math.sin(Math.PI*Math.min(1,u*.88+.12))*1.0,d=new T.Vector3(Math.cos(a),.12,Math.sin(a));G.set(d.x*r*.55,.12+u*.84,d.z*r*.55);const side=new T.Vector3(-d.z,0,d.x).multiplyScalar(r*1.25+.02),up=new T.Vector3(d.x*-.03,(hi?.095:.17),d.z*-.03);quad(c,G,side,up,new T.Vector3(d.x,.35,d.z).normalize(),.62+.4*u);}}
 else if(kind==='umbrella'||kind==='acacia'){const f=kind==='acacia';trunk(.74,.030,.018,hi?5:3,.03,1);crown(5,hi?17:7,.03,.83,0,f?.52:.40,f?.10:.15,hi?.185:.27,1.7);}
 else if(kind==='jungle'){trunk(.60,.034,.020,hi?5:3,.02,1);crown(0,hi?20:8,.02,.70,0,.37,.29,hi?.185:.28,2.1);}
 else if(kind==='olive'){trunk(.40,.045,.026,hi?5:3,.04,1);crown(5,hi?15:6,.03,.64,0,.42,.32,hi?.21:.31,.7);}
 else if(kind==='blob')crown(0,17,0,.05,0,1.0,.98,.62,1.3);
 else if(kind==='scrub'){const n=hi?5:3;for(let i=0;i<n;i++){const a=i/n*Math.PI+.2,s=new T.Vector3(Math.cos(a),0,Math.sin(a));quad(7,new T.Vector3((hash(i,3)-.5)*.3,.48,(hash(i,4)-.5)*.3),s.multiplyScalar(.62),new T.Vector3(0,.5,0),new T.Vector3((hash(i,5)-.5)*.6,.9,(hash(i,6)-.5)*.6).normalize(),.92);}}
 else if(kind==='tuft'){for(let i=0;i<3;i++){const a=i/3*Math.PI+.4,s=new T.Vector3(Math.cos(a),0,Math.sin(a));quad(3,new T.Vector3(0,.48,0),s.multiplyScalar(.55),new T.Vector3(0,.5,0),new T.Vector3(0,1,0),.98);}}
 else{const c=kind==='blossom'?6:0;trunk(.52,.036,.020,hi?5:3,.02,1);crown(c,hi?18:7,.02,.66,0,.36,.31,hi?.19:.29,kind.length*.77);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('shade72',new T.Float32BufferAttribute(C,4));g.setIndex(I);return g;
}
const leafMat=lazy(()=>{
 const m=new T.MeshLambertMaterial({map:leaves(),alphaTest:.42,side:T.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.clock72=atmosphere.u.clock;sh.uniforms.wind72=atmosphere.u.wind;sh.uniforms.sun72=atmosphere.u.sunDir;sh.uniforms.night72=atmosphere.u.nightAmount;sh.uniforms.air72=atmosphere.u.skyMiddle;sh.uniforms.ray72=atmosphere.u.sunColor;sh.uniforms.day72=atmosphere.u.sunAmount;
  sh.vertexShader='attribute vec4 shade72;attribute float cold72;varying vec4 vS72;varying float vCold72,vUp72;uniform float clock72;uniform vec2 wind72;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vS72=shade72;vCold72=cold72;vUp72=normal.y;{vec3 at=instanceMatrix[3].xyz;float t=clock72*1.25+at.x*.07+at.z*.05;float bend=position.y*position.y*.016*(1.+.25*length(wind72));transformed.xz+=vec2(sin(t)+.45*sin(t*2.7+position.x*9.),cos(t*.83)+.4*sin(t*3.1+position.z*9.))*bend;}`);
  sh.fragmentShader='varying vec4 vS72;varying float vCold72,vUp72;uniform float night72;uniform vec3 air72,ray72;uniform float day72;\n'+sh.fragmentShader
   .replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);vec2 lodq=fwidth(vMapUv)*vec2(1024.,512.);tx.a*=1.+.34*max(0.,log2(max(1.,max(lodq.x,lodq.y))));float lum72=dot(tx.rgb,vec3(.3,.6,.1));diffuseColor*=vec4(mix(vec3(lum72),tx.rgb,.22)*3.1,tx.a);`)
   .replace('#include <color_fragment>',`
    #if defined(USE_COLOR_ALPHA)||defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
    diffuseColor.rgb*=mix(vec3(.36,.30,.25),vColor.rgb,vS72.a);
    #endif
    diffuseColor.rgb*=vS72.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.80,.87),vCold72*smoothstep(.25,.8,vUp72)*smoothstep(.13,.34,lum72)*vS72.a*.80);`)
   // Leaves pass some light, so the far side of a crown is never black.
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(mix(vec3(dot(air72,vec3(.33))),air72,.5)*.34+mix(vec3(dot(ray72,vec3(.33))),ray72,.22)*day72*.22)*(1.-night72*.7);\n#include <opaque_fragment>');
 };
 m.customProgramCacheKey=()=>'leaf72';return m;
});
const stock=new Map();
function batch(kind,lod,max){const key=kind+lod;let b=stock.get(key);if(b&&b.max>=max)return b;if(b){b.mesh.removeFromParent();b.mesh.dispose();}
 const g=b?.mesh.geometry??plant(kind,lod),mesh=new T.InstancedMesh(g,leafMat(),max);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max*3),3);const cold=new T.InstancedBufferAttribute(new Float32Array(max),1);g.setAttribute('cold72',cold);for(const a of [mesh.instanceMatrix,mesh.instanceColor,cold])a.setUsage(T.DynamicDrawUsage);
 mesh.name='v72 '+kind+(lod?' · distant':'');mesh.frustumCulled=false;mesh.count=0;mesh.castShadow=lod===0&&kind!=='tuft';mesh.receiveShadow=lod===0&&!phone();world.scene.add(mesh);b={mesh,cold,max,n:0};stock.set(key,b);return b;}

/* ---------- earlier trees, regrown in place ---------- */
const speciesBySize=lazy(()=>{const m=new Map();for(const [k,l] of Object.entries(window.RailwayTreeAssets??{}))for(const a of l)m.set(a.v,k);return m;});
const regrow=(old,zone)=>old==='palm'?'palm':old==='pine'||old==='alpine'?(zone==='med'?'cypress':'fir'):old==='acacia'?(zone==='savanna'?'acacia':zone==='rain'||zone==='coast'?'jungle':zone==='kyoto'?'maple':'umbrella'):old==='maple'?(zone==='kyoto'?'maple':zone==='rain'?'jungle':zone==='med'?'olive':'broad'):null;
function inherited(I){
 // Same places, same heights, lighter and fuller models. The old meshes stay in the scene graph, undrawn.
 const out=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),v=new T.Vector3();for(const a of state.street[I.n]??[])out.push([...a,0,0]);
 if(I.n===1)for(const b of world.vegetation?.batches??[]){const e=b.entries[0];if(!e||e.kind==='baobab')continue;b.mesh.layers.disableAll();for(const a of b.entries)out.push([a.p.x,a.p.y,a.p.z,a.h,a.kind,a.turn,a.blossom?1:0]);}
 if(I.n===2)I.root.traverse(o=>{if(o.name!=='Island 2 native tree stand'||!o.isInstancedMesh)return;const k=speciesBySize().get(o.geometry.attributes.position.count);if(!k||!regrow(k,'polar'))return;o.layers.disableAll();o.updateWorldMatrix(true,false);const unit=o.geometry.userData.h||1;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);m.decompose(p,q,v);out.push([p.x,p.y+(o.geometry.userData.base??0)*v.y,p.z,v.y*unit,k,i*2.4,0]);}});
 return out;
}
const dome=lazy(()=>{const g=plant('blob',0);return g;});
function regrowCrowns(root){
 // Ball-shaped crowns become leafy ones: same matrices and colours, about a fifth of the triangles.
 const c=new T.Color(),m=new T.Matrix4(),v=new T.Vector3();
 root.traverse(o=>{if(!o.isInstancedMesh||o.userData.leafy72||o.name.startsWith('v72 ')||!/^(Icosahedron|Sphere|Dodecahedron)Geometry$/.test(o.geometry.type)||o.geometry.attributes.position.count<35||Array.isArray(o.material)||o.material.transparent||o.material.isShaderMaterial||!o.count)return;
  if(/coral|reef|marine|people|passenger|crowd|horse|rider|life|fish|boulder|rock|pedestrian/i.test(o.name))return;
  let R=0,G=0,Bl=0;const n=o.count;for(let i=0;i<n;i++){if(o.instanceColor)c.fromArray(o.instanceColor.array,i*3).multiply(o.material.color??c.setRGB(1,1,1));else c.copy(o.material.color);R+=c.r;G+=c.g;Bl+=c.b;}
  if(!(G>R*1.12&&G>Bl*1.18))return;let size=0;for(let i=0;i<n;i+=Math.ceil(n/12)){o.getMatrixAt(i,m);v.setFromMatrixScale(m);size=Math.max(size,Math.max(v.x,v.z)*(o.geometry.parameters?.radius??1));}if(size<.42)return;
  const src=dome(),g=new T.BufferGeometry(),rad=o.geometry.parameters?.radius??1;for(const [k,a] of Object.entries(src.attributes))g.setAttribute(k,k==='position'&&rad!==1?a.clone().applyMatrix4(new T.Matrix4().makeScale(rad,rad,rad)):a);g.setIndex(src.index);g.setAttribute('cold72',new T.InstancedBufferAttribute(new Float32Array(n),1));g.boundingSphere=new T.Sphere(new T.Vector3(),rad*1.5);
  if(!o.instanceColor){o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);for(let i=0;i<n;i++)o.material.color.toArray(o.instanceColor.array,i*3);}
  o.geometry=g;o.material=leafMat();o.userData.leafy72=1;o.boundingSphere=null;o.computeBoundingSphere();});
}

/* ---------- planting plan ---------- */
const forests=new Map();
const pickKind=(b,r)=>{for(const k in b.trees){r-=b.trees[k];if(r<=0)return k;}return Object.keys(b.trees)[0];};
function zoneAt(I,x,z){const t=((I.at(x,z)%1)+1)%1,u=t*I.hard;let j=Math.floor(u),f=u-j;
 if(I.n===4){const A=window.SeasonsIsland4.AT,ring=[0,1,2,3,4],pos=[A[0],A[1],A[2],A[4],A[3]];let best=0,bd=9,nx=0,nd=9;for(const k of ring){const d=Math.min(Math.abs(t-pos[k]),1-Math.abs(t-pos[k]));if(d<bd){nd=bd;nx=best;bd=d;best=k;}else if(d<nd){nd=d;nx=k;}}return [best,nx,.5*ss(.72,1,bd/Math.max(1e-6,nd))];}
 const k=f>.5?(j+1)%I.hard:(j+I.hard-1)%I.hard,w=.5*ss(.36,.5,Math.abs(f-.5));if(I.map){return [I.map(j%I.hard),I.map(k),w];}return [j%I.hard,k,w];}
function sow(S){
 const I=S.I,step=6.4,plants=[],nx=Math.floor(S.W/step),nz=Math.floor(S.D/step),veg=new Uint8Array(512*512);
 const shade=(x,z,r,v)=>{const u=(x-S.x0)/S.W*512,w=(z-S.z0)/S.D*512,k=r/S.W*512,R=Math.ceil(k+1);for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const X=Math.round(u)+a,Y=Math.round(w)+b;if(X<0||Y<0||X>511||Y>511)continue;const d=Math.hypot(X-u,Y-w)/Math.max(.8,k),add=v*cl(1.15-d);if(add>0){const i=Y*512+X;veg[i]=Math.min(255,veg[i]+add*255);}}};
 const spots=new Map(),near=(x,z,d)=>{const a=Math.floor(x/9),b=Math.floor(z/9);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const p of spots.get(i+','+j)??[])if(Math.hypot(p[0]-x,p[1]-z)<d)return true;return false;};
 for(const [x,y,z,h,old,turn,blossom] of inherited(I)){const zi=zoneAt(I,x,z)[0],kind=kinds.includes(old)&&old!=='palm'&&(state.street[I.n]?.length)?old:regrow(old,I.zones[zi]);if(!kind)continue;plants.push([kinds.indexOf(kind),x,y,z,h,turn,zi,hash(x*10,z*10,98)*.6,blossom]);shade(x,z,h*.38,.6);const k=Math.floor(x/9)+','+Math.floor(z/9);if(!spots.has(k))spots.set(k,[]);spots.get(k).push([x,z]);}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=S.x0+(i+.12+.76*hash(i,j,I.n*7+1))*step,z=S.z0+(j+.12+.76*hash(i,j,I.n*7+2))*step,y=S.height(x,z);if(y<1.6)continue;
  const room=S.room(x,z);if(room<2.2)continue;
  const gx=S.height(x+3,z)-S.height(x-3,z),gz=S.height(x,z+3)-S.height(x,z-3),steep=Math.hypot(gx,gz)/6;if(steep>.95)continue;
  const [a,b,w]=zoneAt(I,x,z),zi=hash(i,j,I.n*7+3)<w?b:a,zone=B[I.zones[zi]],rail=S.rail(x,z),wood=fbm(x*.0105,z*.0105,I.n*9),r=hash(i,j,I.n*7+4);
  // Tall growth starts well clear of the line, so the following camera and the windows keep their view.
  const limit=Math.max(1.1,(rail-6)*.40),grove=ss(.60-zone.cover*.42,.68-zone.cover*.42,wood)*(zone.cover>0?1:0);
  const open=ss(5,24,room),chance=Math.max(zone.loose*(y<4?.4:1),grove*.74*(1-steep*.6))*(.12+.88*open);
  if(r<chance&&limit>3.4&&room>3.4){const kind=pickKind(zone,hash(i,j,I.n*7+5)),h=Math.min(limit,mix(zone.h[0],zone.h[1],Math.pow(hash(i,j,I.n*7+6),1.25)));if(h<3.2)continue;
   const spread=kind==='acacia'?.5:kind==='palm'?.3:.36;if(room<h*.52||near(x,z,h*.42))continue;plants.push([kinds.indexOf(kind),x,y-.12-steep*.5,z,h,hash(i,j,99)*TAU,zi,hash(i,j,98)]);shade(x,z,h*spread*1.15,.62);}
  else if(hash(i,j,I.n*7+8)<zone.floor*(.5+1.4*wood)+grove*.13){const h=Math.min(limit,.7+1.5*hash(i,j,97));plants.push([11,x,y-.08,z,h,hash(i,j,99)*TAU,zi,hash(i,j,98)]);shade(x,z,h*.55,.34);}
 }
 // Sort into 90 m blocks for quick culling.
 const blocks=new Map();for(const p of plants){const k=Math.floor(p[1]/90)+','+Math.floor(p[3]/90);let c=blocks.get(k);if(!c)blocks.set(k,c={x:Math.floor(p[1]/90)*90+45,z:Math.floor(p[3]/90)*90+45,y:p[2],list:[]});c.list.push(p);}
 const tex=new T.DataTexture(veg,512,512,T.RedFormat);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.unpackAlignment=1;tex.needsUpdate=true;
 const U=landU(I.n);if(U.veg72.value!==black())U.veg72.value.dispose();U.veg72.value=tex;U.vegRect72.value.set(S.x0,S.z0,S.W,S.D);
 return {S,I,blocks:[...blocks.values()],count:plants.length};
}
const tint=new T.Color(),other=new T.Color(),grey=new T.Color();
function leafColour(kind,zone,season,r,out){
 const b=B[zone];let hex=leafTone[kind];const s=seasonal[season]?.[kind];if(s)hex=s;else if(b.leaf&&kind!=='fir')hex=kind==='palm'||kind==='poplar'||kind==='olive'||kind==='acacia'||kind==='scrub'?b.leaf:hex;
 out.setHex(hex);if(kind==='tuft'||kind==='scrub'&&b.grass)out.lerp(other.setHex(b.grass??leafTone.tuft),.55);
 out.offsetHSL((r-.5)*.045,(r*7%1-.5)*.10,(r*13%1-.5)*.085);return out;
}
const M=new T.Matrix4(),Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),PV=new T.Vector3(),SV=new T.Vector3(),dir=new T.Vector3(),lastPos=new T.Vector3(1e9,0,0),lastDir=new T.Vector3();
let lastSeason='';const eye=new T.Vector3();
function put(kind,lod,x,y,z,h,w,rot,col,cold){const max=lod?5200:kind===12?4200:900;const b=batch(kinds[kind],lod,max);if(b.n>=b.max)return;Q.setFromAxisAngle(UP,rot);M.compose(PV.set(x,y,z),Q,SV.set(w,h,w));M.toArray(b.mesh.instanceMatrix.array,b.n*16);col.toArray(b.mesh.instanceColor.array,b.n*3);b.cold.array[b.n]=cold;b.n++;}
function dress(camera,force){
 const pos=camera.getWorldPosition(PV).clone();camera.getWorldDirection(dir);const seasonKey=[...forests.values()].map(f=>f.I.zones.map((_,j)=>f.I.season(j)).join()).join('|');
 if(!force&&seasonKey===lastSeason&&pos.distanceToSquared(lastPos)<36&&dir.dot(lastDir)>.985)return;
 lastPos.copy(pos);lastDir.copy(dir);lastSeason=seasonKey;const small=phone(),spare=state.level,fogFar=world.scene.fog?.far??1100,reach=Math.min((small?600:980)*[1,.78,.55][spare],fogFar*1.02),nearTree=(small?75:150)*[1,.7,.5][spare],keep=(small?.58:1)*[1,.72,.5][spare];
 for(const b of stock.values())b.n=0;
 for(const U of landUniforms.values())U.canopy72.value.set(reach*.62,reach*1.02);const half=Math.cos(Math.min(1.45,Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(1,camera.aspect))+.30));
 for(const f of forests.values()){if(!shown(f.I))continue;const seasons=f.I.zones.map((_,j)=>f.I.season(j)),snowy=seasons.map((s,j)=>s==='winter'||B[f.I.zones[j]].cold?1:0);
  for(const c of f.blocks){const dx=c.x-pos.x,dy=c.y-pos.y,dz=c.z-pos.z,d=Math.hypot(dx,dy,dz);if(d>reach+70)continue;if(d>130&&(dx*dir.x+dy*dir.y+dz*dir.z)/d<half-75/d)continue;
   for(const p of c.list){const px=p[1]-pos.x,pz=p[3]-pos.z,py=p[2]-pos.y,dd=Math.sqrt(px*px+py*py+pz*pz);if(dd>reach||p[7]>keep+(dd<120?.4:0))continue;if(p[0]===11&&dd>(small?120:260))continue;
    // Give way when the camera itself would sit inside a crown.
    if(dd<p[4]*.8)continue;const zone=f.I.zones[p[6]];leafColour(kinds[p[0]],zone,seasons[p[6]],p[7],tint);const far=ss(reach*.86,reach,dd);put(p[8]&&seasons[p[6]]==='spring'?9:p[0],dd<nearTree?0:1,p[1],p[2]-p[4]*far,p[3],p[4],p[4]*(p[0]===11?1.25:1)*(.86+.3*(p[7]*5%1)),p[5],tint,snowy[p[6]]);}
  }
  // Grass and flowers only around the viewer.
  if(spare>1)continue;const S=f.S,R=small?26:44,step=small?1.7:1.25,ground=S.height(pos.x,pos.z);if(ground<-90||pos.y-ground>70)continue;
  const ox=pos.x+dir.x*R*.55,oz=pos.z+dir.z*R*.55,i0=Math.floor((ox-R)/step),i1=Math.ceil((ox+R)/step),j0=Math.floor((oz-R)/step),j1=Math.ceil((oz+R)/step);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+hash(i,j,201))*step,z=(j+hash(i,j,202))*step,dd=Math.hypot(x-ox,z-oz)/R;if(dd>1)continue;const [a]=zoneAt(f.I,x,z),zone=B[f.I.zones[a]];const dens=.18+zone.floor*5.5;if(hash(i,j,203)>dens*(.35+1.1*vnoise(x*.11,z*.11,204)))continue;if(S.room(x,z)<1.7||S.rail(x,z)<3.4)continue;const y=S.height(x,z);if(y<2.4)continue;if(snowy[a])continue;const r=hash(i,j,205);leafColour('tuft',f.I.zones[a],seasons[a],r,tint);const h=(.34+.55*r)*(1-ss(.72,1,dd));put(12,0,x,y-.05,z,h,h*1.25,r*40,tint,0);}
 }
 for(const b of stock.values()){b.mesh.count=b.n;b.mesh.visible=b.n>0;for(const a of [b.mesh.instanceMatrix,b.mesh.instanceColor,b.cold]){a.clearUpdateRanges();a.addUpdateRange(0,b.n*a.itemSize);a.needsUpdate=true;}}
}
const shown=I=>I.n===1||(I.root.visible!==false&&I.root.parent);

/* ---------- colour of islands 3 and 4 ---------- */
function repaint(I){
 I.root.traverse(o=>{if(!o.isMesh||!I.land(o)||o.userData.paint72)return;o.userData.paint72=1;
  if(I.n<3){landCoat(o.material,I.n);return;}
  const p=o.geometry.attributes.position,c=o.geometry.attributes.color,x=new T.Color(),y=new T.Color(),v=new T.Vector3();o.updateWorldMatrix(true,false);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const [a,b,w]=zoneAt(I,v.x,v.z),n=fbm(v.x*.006,v.z*.006,3+I.n),A=B[I.zones[a]].ground,D=B[I.zones[b]].ground;x.setHex(A[0]).lerp(y.setHex(A[1]),ss(.3,.7,n));y.setHex(D[0]).lerp(other.setHex(D[1]),ss(.3,.7,n));x.lerp(y,w);const shore=I.zones[a];if(/^(rio|cape|kk)$/.test(shore))x.lerp(y.setHex(0xe0cda2),(1-ss(9.5,13.6,v.y+(n-.5)*3))*(1-w));c.setXYZ(i,x.r,x.g,x.b);}
  c.needsUpdate=true;const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:T.DoubleSide});m.name='v72 ground '+I.n;o.material=landCoat(m,I.n);o.receiveShadow=true;
 });
}

/* ---------- upkeep ---------- */
const known=new Map(),census=new Map();
const count=I=>{let n=0;I.root.traverse(o=>{if(o.isMesh&&!o.name.startsWith('v72 '))n++;});return (I.order?.()??'')+'·'+n;};let lastCheck=-1,charted='',busy=false,ticks=0;
function present(){const out=[1];for(const n of [2,3,4])if(world['island'+n]?.root)out.push(n);return out;}
function step(){
 if(busy||!renderer)return;busy=true;
 try{
  const have=present(),key=have.join();
  if(!skirt)horizonSea();
  if(charted!==key){dressSea();const list=have.map(islandOf);for(const I of list)repaint(I);chartSea(list);charted=key;}
  // Plant one island per pass, nearest first, once its late details have settled.
  const here=list=>list.filter(I=>{if(I.n!==1&&!I.root.visible)return false;const [x,z,W,D]=I.rect,m=520;return eye.x>x-m&&eye.x<x+W+m&&eye.z>z-m&&eye.z<z+D+m;});
  if(ticks>1&&ticks%2===0){let done=false;for(const I of here(have.map(islandOf)).sort((a,b)=>b.n-a.n)){const sig=count(I),was=census.get(I.n);census.set(I.n,sig);if(done||sig!==was||known.get(I.n)===sig)continue;
   regrowCrowns(I.root);dressRivers();dressPeaks(I);dressWalls(I.root);const S=survey(I);if(S.dry)continue;known.set(I.n,sig);forests.set(I.n,sow(S));lastPos.set(1e9,0,0);done=true;}}
 }catch(e){console.warn('landscape72',e);state.fault=String(e&&e.stack||e);}finally{busy=false;}
}
// If the device cannot keep up, spend less on scenery: 0 full, 1 fewer distant trees, 2 fewest trees and no ground shadows.
let paceT=0,paceN=0,paceAt=0;
function pace(now){
 const dt=now-paceAt;paceAt=now;if(state.locked||document.hidden||dt>900||dt<=0){if(!state.locked&&dt>900)paceT=paceN=0;return;}
 paceT+=dt;paceN++;if(paceT<5000)return;const mean=paceT/paceN;paceT=paceN=0;if(ticks<14||mean<48||state.level>1)return;
 state.level++;lastPos.set(1e9,0,0);if(state.level===2)world.root.traverse(o=>{if(o.isMesh&&/^v72 ground/.test(o.material?.name??'')){o.receiveShadow=false;o.material.needsUpdate=true;}});
}
function frame(r,scene,camera){
 renderer=r;if(!camera.isPerspectiveCamera||r.getRenderTarget())return;
 if(skirt){skirt.position.x=camera.position.x;skirt.position.z=camera.position.z;skirt.visible=camera.position.y>SEA&&camera.far>2000;}
 camera.getWorldPosition(eye);const now=performance.now();pace(now);if(now-lastCheck>900){lastCheck=now;ticks++;setTimeout(step,0);
  for(const f of forests.values()){const s=f.I.zones.map((_,j)=>f.I.season(j));if(f.I.n>=3){const z=zoneAt(f.I,camera.position.x,camera.position.z)[0];landU(f.I.n).snow72.value=s[z]==='winter'&&!/dubai|dunhuang|rio|kk|angkor/.test(f.I.zones[z])?.9:0;}}}
 if(forests.size&&!busy)dress(camera,false);
}
const SKYDAY=[['zenith',0x2c6cab,.62],['skyMiddle',0x74aed3,.66],['horizon',0xb9d5e2,.72],['airColor',0xb4cbd6,.66],['cloudRim',0xffffff,.4]];
function clearSky(u,hour){const w=u.sunAmount.value*(1-u.nightAmount.value)*(1-Math.min(1,u.rainAmount.value*2.5))*(1-Math.min(1,u.snowAmount.value*1.4))*(1-u.coastLight.value)*ss(6.7,9.2,hour)*(1-ss(15.4,17.2,hour));if(w<.01)return;for(const [k,c,a] of SKYDAY)u[k].value.lerp(tint.setHex(c),a*w);world.scene.background.copy(u.horizon.value);world.scene.fog.color.copy(u.airColor.value);}
function attach(w,api){world=w;atmosphere=api;state.world=w;const prior=w.scene.onBeforeRender;w.scene.onBeforeRender=function(r,s,c,t){prior?.call(this,r,s,c,t);frame(r,s,c);};}
const state={fault:null,level:0,locked:!!window.__landscapeLock72,street:{},get planted(){return Object.fromEntries([...forests].map(([k,f])=>[k,f.count]));},get drawn(){return Object.fromEntries([...stock].filter(([,b])=>b.n).map(([k,b])=>[k,b.n]));},forests,refresh(){known.clear();charted='';}};
const RA=window.RailwayAtmosphere,make=RA.create;
window.RailwayAtmosphere={...RA,create(w){
 const api=make(w),sky=api.sky.material;
 // Bring the blue of the sky down to where the camera actually looks.
 sky.fragmentShader=sky.fragmentShader.replace('smoothstep(-.025,.32,h)','smoothstep(-.02,.22,h)').replace('smoothstep(.18,.64,h)','smoothstep(.12,.52,h)');
 sky.fragmentShader=sky.fragmentShader.replace('float opacity=mass*smoothstep(-.032,.020,d.y)','float opacity=mass*smoothstep(.004,.115,d.y)');
 const water=api.water,refresh=api.update;attach(w,api);
 api.update=function(t,elapsed,opts,hour,...rest){const out=refresh.call(this,t,elapsed,opts,hour,...rest);if(!opts?.overview&&!(opts?.rail?.ctx?.kind==='island1'&&t>.16&&t<.335))clearSky(api.u,opts?.rail?.ctx?.kind&&opts.rail.ctx.kind!=='island1'?opts.rail.hour??hour:hour);return out;};api.water=(a,b,k)=>k==='sea'?ocean(T.DoubleSide):water(a,b,k);return api;
}};
{const css=document.createElement('style');css.textContent='body::after{background:radial-gradient(ellipse at 50% 46%,transparent 66%,rgba(6,9,15,.15) 100%)!important}';document.head.append(css);}
window.Landscape72=state;
})();
