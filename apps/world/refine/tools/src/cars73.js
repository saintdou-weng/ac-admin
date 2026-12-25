/* v7.3 road vehicles. One continuous lofted skin per body (sills, wheel arches, shoulders, glasshouse, roof);
   glazing, door shuts, lamps, grille, plates and alloy rims are drawn per pixel in the body's own coordinates,
   so edges stay crisp at any distance and no vehicle is assembled from boxes.
   aC = body coordinate (x,y,z metres) + section parameter (0 sill, 1 beltline, 2 roof rail, 3 roof centre); aK = kind, part. */
const pchip=pts=>{const n=pts.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((pts[i+1][1]-pts[i][1])/(pts[i+1][0]-pts[i][0]));
  for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return z=>{if(z<=pts[0][0])return pts[0][1];if(z>=pts[n-1][0])return pts[n-1][1];let i=0;while(z>pts[i+1][0])i++;
    const h=pts[i+1][0]-pts[i][0],t=(z-pts[i][0])/h,a=t*t,b=a*t;return (2*b-3*a+1)*pts[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*pts[i+1][1]+(b-a)*h*m[i+1];};};
const KINDS={
  sedan:{L:4.62,W:1.84,r:.335,wb:2.74,clear:.19,bow:.17,
    top:[[-2.31,.62],[-2.27,.80],[-2.14,.93],[-1.78,.965],[-1.46,1.03],[-.78,1.37],[-.38,1.435],[.1,1.445],[.46,1.40],[1.24,.985],[1.44,.94],[1.95,.835],[2.17,.74],[2.28,.62],[2.31,.52]],
    belt:[[-2.31,.60],[-2.2,.82],[-1.7,.93],[0,.905],[1.2,.875],[1.8,.765],[2.15,.655],[2.31,.48]],
    roof:[[-2.31,.84],[-1.5,.80],[-.78,.70],[.42,.70],[1.25,.83],[2.31,.80]],
    glass:[1.24,.44,-.74,-1.50],side:[1.02,-1.36],posts:[-.17,-9],shuts:[.98,-.19,-1.03],lamp:[.60,.735],tail:[.70,.86],grille:[.44,.60],trim:.1},
  hatch:{L:4.05,W:1.77,r:.325,wb:2.56,clear:.19,bow:.16,
    top:[[-2.02,.60],[-2.0,.84],[-1.92,1.02],[-1.60,1.36],[-1.3,1.455],[-.4,1.505],[.1,1.50],[.42,1.455],[1.16,1.0],[1.34,.955],[1.75,.84],[1.93,.72],[2.0,.60],[2.02,.50]],
    belt:[[-2.02,.58],[-1.95,.86],[-1.5,.96],[0,.925],[1.1,.885],[1.6,.77],[1.9,.64],[2.02,.47]],
    roof:[[-2.02,.88],[-1.6,.74],[.4,.72],[1.15,.84],[2.02,.80]],
    glass:[1.16,.40,-1.52,-1.93],side:[.95,-1.44],posts:[-.17,-9],shuts:[.93,-.19,-1.0],lamp:[.59,.74],tail:[.74,.98],grille:[.40,.56],trim:.1},
  suv:{L:4.52,W:1.88,r:.375,wb:2.68,clear:.25,bow:.15,
    top:[[-2.26,.66],[-2.24,.92],[-2.16,1.13],[-1.90,1.52],[-1.6,1.635],[-.6,1.69],[.1,1.685],[.42,1.63],[1.12,1.155],[1.32,1.115],[1.9,1.02],[2.13,.90],[2.23,.74],[2.26,.60]],
    belt:[[-2.26,.62],[-2.18,.96],[-1.7,1.09],[0,1.05],[1.1,1.02],[1.8,.93],[2.12,.80],[2.26,.55]],
    roof:[[-2.26,.90],[-1.9,.77],[.4,.75],[1.12,.86],[2.26,.84]],
    glass:[1.12,.40,-1.80,-2.16],side:[.92,-1.80],posts:[-.17,-1.10],shuts:[.90,-.19,-1.02],lamp:[.74,.87],tail:[.86,1.08],grille:[.52,.74],trim:.24},
  kei:{L:3.40,W:1.48,r:.285,wb:2.46,clear:.17,bow:.08,
    top:[[-1.70,.60],[-1.69,.92],[-1.64,1.20],[-1.50,1.56],[-1.2,1.625],[-.2,1.655],[.36,1.62],[.62,1.55],[1.18,1.02],[1.30,.975],[1.56,.86],[1.66,.72],[1.70,.55]],
    belt:[[-1.70,.56],[-1.64,.88],[-1.2,.94],[0,.92],[1.1,.90],[1.5,.78],[1.70,.50]],
    roof:[[-1.70,.92],[-1.5,.82],[.5,.80],[1.2,.88],[1.70,.86]],
    glass:[1.18,.60,-1.46,-1.655],side:[1.0,-1.38],posts:[-.08,-9],shuts:[.88,-.10,-.92],lamp:[.62,.80],tail:[.72,1.0],grille:[.42,.54],trim:.08},
  van:{L:4.72,W:1.86,r:.335,wb:2.95,clear:.19,bow:.12,
    top:[[-2.36,.66],[-2.35,1.0],[-2.31,1.30],[-2.18,1.76],[-1.9,1.86],[-.8,1.905],[.3,1.89],[.72,1.82],[1.56,1.13],[1.72,1.07],[2.08,.94],[2.27,.80],[2.34,.64],[2.36,.52]],
    belt:[[-2.36,.62],[-2.28,1.0],[-1.8,1.06],[0,1.035],[1.4,1.0],[1.95,.86],[2.25,.70],[2.36,.48]],
    roof:[[-2.36,.93],[-2.1,.83],[.6,.80],[1.5,.87],[2.36,.84]],
    glass:[1.56,.68,-2.12,-2.315],side:[1.34,-2.02],posts:[.26,-1.02],shuts:[1.14,.24,-1.0],lamp:[.66,.83],tail:[.80,1.16],grille:[.42,.60],trim:.08},
  bus:{L:9.60,W:2.45,r:.47,wb:5.3,clear:.29,bow:.13,
    top:[[-4.80,.80],[-4.79,1.6],[-4.76,2.5],[-4.66,2.93],[-4.4,3.04],[0,3.06],[4.1,3.04],[4.38,2.93],[4.54,2.62],[4.70,1.62],[4.76,1.16],[4.79,.90],[4.80,.62]],
    belt:[[-4.80,.76],[-4.74,1.24],[-4.4,1.30],[4.3,1.30],[4.68,1.14],[4.80,.58]],
    roof:[[-4.80,.95],[-4.5,.91],[4.3,.91],[4.70,.93],[4.80,.92]],
    glass:[4.735,4.44,-4.63,-4.745],side:[4.28,-4.36],posts:[-9,-9],shuts:[3.95,-9,-9],lamp:[.66,.84],tail:[.86,1.30],grille:[.40,.54],trim:.05},
  cab:{L:2.56,W:2.45,r:.50,wb:0,clear:.40,bow:.12,
    top:[[-1.28,.95],[-1.27,2.50],[-1.20,2.76],[-.8,2.90],[.25,2.92],[.70,2.84],[.94,2.58],[1.13,1.72],[1.21,1.34],[1.265,.95],[1.28,.70]],
    belt:[[-1.28,.90],[-1.2,1.58],[1.0,1.55],[1.18,1.25],[1.28,.66]],
    roof:[[-1.28,.95],[-1.1,.91],[.7,.90],[1.15,.93],[1.28,.92]],
    glass:[1.15,.90,-9,-9.5],side:[.94,-.22],posts:[-9,-9],shuts:[.92,-.36,-9],lamp:[.70,.88],tail:[-3,-2.8],grille:[.92,1.24],trim:.08}
};
const KIND_ID=Object.keys(KINDS);
const SECT=[[0,.915,0],[.12,.972,.13],[.35,1,.38],[.62,1,.64],[.85,.985,.87],[1,.952,1],[1.45,0,0],[1.88,0,0],[2.1,0,0],[2.4,0,0],[2.72,0,0],[3,0,0]];
const SECT_LO=[SECT[0],SECT[2],SECT[4],SECT[5],SECT[7],SECT[8],SECT[10],SECT[11]];
function carGeo(kind,lo){
  const K=KINDS[kind],axles=K.wb?[K.wb/2,-K.wb/2]:[0],id=KIND_ID.indexOf(kind),{L,W,r,wb,clear,bow}=K,hw=W/2,e=L/2,top=pchip(K.top),belt=pchip(K.belt),rail=pchip(K.roof),ra=r+.07,sect=lo?SECT_LO:SECT;
  const P=[],C=[],A=[],I=[];const put=(x,y,z,c,part)=>{P.push(x,y,z);C.push(...c);A.push(id,part);return P.length/3-1;};
  // stations: profile knots, wheel arches, then an even fill
  let zs=[...K.top.map(k=>k[0])];
  for(const z0 of axles)for(const d of lo?[-1,-.7,0,.7,1]:[-1.02,-.9,-.66,-.34,0,.34,.66,.9,1.02])zs.push(z0+d*ra);
  zs.sort((a,b)=>a-b);zs=zs.filter((z,i)=>!i||z-zs[i-1]>(lo?.05:.022)||Math.abs(z)>e-.001);
  const gap=lo?.95:.42;for(let i=1;i<zs.length;i++)if(zs[i]-zs[i-1]>gap){zs.splice(i,0,(zs[i]+zs[i-1])/2);i=Math.max(0,i-2);}
  const rows=zs.map(z=>{
    const q=clamp((Math.abs(z)-(e-.42))/.42,0,1),w=hw*(1-(kind==='bus'?.05:.13)*q*q*q),yT=top(z),yB=Math.min(belt(z),yT-.012);let yb=clear+.06*q*q,flare=0;
    for(const z0 of axles){const dz=Math.abs(z-z0);if(dz<ra){yb=Math.max(yb,r+Math.sqrt(ra*ra-dz*dz)*1.0);flare=.012*(1-dz/ra);}}
    yb=Math.min(yb,yB-.05);const rw=rail(z)*w,wb0=w*.952,crown=.035+.02*(rw/hw);
    const half=sect.map(([k,fx,fy])=>{
      let x,y;if(k<=1){x=fx*w+flare*(1-k);y=mix(yb,yB,fy);}
      else if(k<=1.9){const t=k-1,s=t/1;x=mix(wb0,rw,s)+.03*Math.sin(Math.PI*s)*Math.min(1,(yT-yB)*2.4);y=mix(yB,yT-crown,s/.9*.93);}
      else{const t=(k-2.1)/.9;x=k<2.2?rw*.965:rw*(.965-.965*t);y=k<2.2?yT-crown*.52:yT-crown*.52*(1-t)*(1-t);}
      return [x,y,k];});
    // plan curvature: corners sit back from the centreline at both ends
    const bend=x=>-Math.sign(z)*bow*q*Math.pow(Math.abs(x)/hw,2.2)*(z<0?.6:1);
    return {z,half,bend,yb,w};
  });
  const n=sect.length,ringN=2*n-1,base=P.length/3;
  for(const R of rows){for(let j=0;j<ringN;j++){const h=j<n?R.half[j]:R.half[ringN-1-j],s=j<n?-1:1,x=s*h[0],z=R.z+R.bend(x);put(x,h[1],z,[x,h[1],R.z,h[2]],0);}}
  for(let i=1;i<rows.length;i++)for(let j=1;j<ringN;j++){const a=base+(i-1)*ringN+j-1,b=a+1,c=a+ringN,d=c+1;I.push(a,c,b,b,c,d);}
  // nose and tail panels
  for(const end of [0,rows.length-1]){const R=rows[end],s=end?1:-1,yc=(R.half[0][1]+R.half[n-1][1])/2,m=put(0,yc,R.z+s*.012,[0,yc,R.z,.5],0),o=base+end*ringN;
    for(let j=1;j<ringN;j++)end?I.push(o+j-1,m,o+j):I.push(o+j,m,o+j-1);end?I.push(o+ringN-1,m,o):I.push(o,m,o+ringN-1);}
  // floor and wheel housings
  const floor=P.length/3;for(const R of rows)for(const s of [-1,1]){const x=s*R.half[0][0]*.995;put(x,R.yb+.002,R.z+R.bend(x),[x,R.yb,R.z,0],1);}
  for(let i=1;i<rows.length;i++){const a=floor+(i-1)*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}
  // wheels: tread, rounded shoulder, painted face
  const N=lo?12:18;
  for(const s of [-1,1])for(const z0 of axles){
    const X=s*(hw-.018),prof=lo?[[X-s*.23,r,3],[X-s*.012,r,3]]:[[X-s*.23,r,3],[X-s*.035,r,3],[X-s*.006,r*.94,3]],st=P.length/3;
    for(const [x,q,part] of prof)for(let j=0;j<=N;j++){const t=j/N*TAU;put(x,r+Math.cos(t)*q,z0+Math.sin(t)*q,[Math.cos(t)*q/r,Math.sin(t)*q/r,z0,0],part);}
    for(let k=1;k<prof.length;k++)for(let j=0;j<N;j++){const a=st+(k-1)*(N+1)+j,b=a+N+1;s>0?I.push(a,b,a+1,a+1,b,b+1):I.push(a,a+1,b,a+1,b+1,b);}
    const q=lo?r:r*.94,h=put(X-s*.05,r,z0,[0,0,z0,0],2),f=P.length/3;for(let j=0;j<=N;j++){const t=j/N*TAU;put(X-s*.006,r+Math.cos(t)*q,z0+Math.sin(t)*q,[Math.cos(t)*q/r,Math.sin(t)*q/r,z0,0],2);}
    for(let j=0;j<N;j++)s>0?I.push(h,f+j,f+j+1):I.push(h,f+j+1,f+j);
  }
  // door mirrors: small rounded shells on the front pillars
  {const zc=K.side[0]-.02,ym=belt(zc)+(kind==='bus'?.95:.09),mx=hw*.95+(kind==='bus'?.05:.10),M=lo?5:7,rx=kind==='bus'?.055:.105,ry=kind==='bus'?.19:.075,rz=kind==='bus'?.05:.06,zz=kind==='bus'?e-.02:zc;
   for(const s of [-1,1]){const st=P.length/3,rows2=lo?3:4;for(let i=0;i<=rows2;i++){const ph=i/rows2*Math.PI;for(let j=0;j<=M;j++){const t=j/M*TAU,x=s*mx+Math.sin(ph)*Math.cos(t)*rx,y=ym+Math.cos(ph)*ry,z=zz+Math.sin(ph)*Math.sin(t)*rz*(Math.sin(t)>0?1.3:.55);put(x,y,z,[x,y,z,0],Math.sin(t)<-.3?5:4);}}
    for(let i=0;i<rows2;i++)for(let j=0;j<M;j++){const a=st+i*(M+1)+j,b=a+M+1;I.push(a,a+1,b,a+1,b+1,b);}}}
  if(kind==='suv'&&!lo)for(const s of [-1,1]){const st=P.length/3;for(let i=0;i<=8;i++){const z=mix(-1.55,.15,i/8),x=s*rail(z)*hw*.86,y=top(z)-.02+.055*Math.sin(Math.min(1,Math.min(i,8-i)*.9)*Math.PI/2);for(let j=0;j<=4;j++){const t=j/4*TAU;put(x+Math.cos(t)*.018,y+Math.sin(t)*.018,z,[x,y,z,0],5);}}
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){const a=st+i*5+j,b=a+5;I.push(a,a+1,b,a+1,b+1,b);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aC',new T.Float32BufferAttribute(C,4));g.setAttribute('aK',new T.Float32BufferAttribute(A,2));g.setIndex(I);g.computeVertexNormals();
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.userData.size={L,W,r,H:Math.max(...K.top.map(k=>k[1]))};g.name='Road vehicle 7.3 '+kind;return g;
}
const cache={};
Z.car=(kind,lo=false)=>{const k=KINDS[kind]?kind:'sedan',key=k+(lo?'-lo':'');return cache[key]||(cache[key]=carGeo(k,lo));};
Z.carKinds=KINDS;
/* the same car squeezed into a unit cube, for meshes that place cars as scaled boxes (centre height cy) */
Z.carUnit=(kind,sx,sy,sz,cy)=>{const g=Z.car(kind).clone(),S=g.userData.size;g.scale(sx/S.W,1,sz/S.L);g.translate(0,-cy,0);g.scale(1/sx,1/sy,1/sz);return g;};
const spec=(f)=>KIND_ID.map(k=>'vec4('+f(KINDS[k]).map(v=>Number(v).toFixed(4)).join(',')+')').join(',');
const NK=KIND_ID.length,CONST=['A',K=>[K.L/2,K.W/2,K.glass[0],K.glass[1]],'B',K=>[K.glass[2],K.glass[3],K.side[0],K.side[1]],'C',K=>[...K.posts,K.shuts[0],K.shuts[1]],'D',K=>[...K.lamp,...K.tail],'E',K=>[...K.grille,K.trim,K.wb/2],'F',K=>[K.r,K.shuts[2],K.clear,0]]
  .reduce((s,f,i,a)=>i%2?s+`const vec4 c73${a[i-1]}[${NK}]=vec4[${NK}](${spec(f)});\n`:s,'');
Z.fleetPaint=hex=>{const m=Z.vehiclePaint(Z.u73);m.color.setHex(hex);return m;};
Z.vehiclePaint=u=>{Z.u73??=u;
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:.4});m.envMapIntensity=1.5;m.userData.rzFixed=1;m.name='Road vehicle paint 7.3';
  return Z.hook(m,'car73',u,{
    vpars:'attribute vec4 aC;attribute vec2 aK;varying vec4 vC;varying vec2 vK;\n',vbegin:'vC=aC;vK=aK;',
    fpars:'varying vec4 vC;varying vec2 vK;\n'+CONST+`
float c73in(float v,float a,float b){float w=fwidth(v)*.75+1e-5;return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}
float c73line(float v,float a,float h){float w=fwidth(v)+1e-5;return clamp(h*2.2/w,0.,1.)*(1.-smoothstep(h,h+w,abs(v-a)));}
`,
    color:`
      int kd=int(vK.x+.5);float part=vK.y;vec3 q3=vC.xyz;float k3=vC.w,ax=abs(q3.x);
      vec4 sA=c73A[kd],sB=c73B[kd],sC=c73C[kd],sD=c73D[kd],sE=c73E[kd],sF=c73F[kd];
      float body=1.-step(.5,part),bus=step(4.5,vK.x)*(1.-step(5.5,vK.x));
      float glassM=0.,darkM=0.,lampM=0.,tailM=0.,chromeM=0.,plateM=0.,signM=0.;vec3 skin=diffuseColor.rgb;
      if(part<.5){
        float zf=sA.x-q3.z,zr=q3.z+sA.x,nx=ax/sA.y;
        // glasshouse
        float slope=(k3-1.)*.34*(1.-bus);
        float gs=c73in(k3,1.07,1.86)*c73in(q3.z,sB.w+slope,sB.z);
        float seal=c73in(k3,1.015,1.92)*c73in(q3.z,sB.w-.045+slope,sB.z+.045);
        if(bus>.5){float cell=fract((q3.z-sB.w)/1.44),cw=fwidth(q3.z)/1.44;gs*=smoothstep(.02-cw,.02+cw,cell)*(1.-smoothstep(.98-cw,.98+cw,cell));}
        else gs*=(1.-c73in(q3.z,sC.x-.052,sC.x+.052))*(1.-c73in(q3.z,sC.y-.045,sC.y+.045));
        float gw=c73in(k3,2.03,4.)*c73in(q3.z,sA.w,sA.z),gwS=c73in(k3,1.97,4.)*c73in(q3.z,sA.w-.02,sA.z+.03);
        float gr=c73in(k3,2.08,4.)*c73in(q3.z,sB.y,sB.x),grS=c73in(k3,2.03,4.)*c73in(q3.z,sB.y-.02,sB.x+.02);
        glassM=max(gs,max(gw,gr));darkM=max(seal,max(gwS,grS))*(1.-glassM);
        // doors, bonnet and tailgate shut lines; handles
        float low=c73in(k3,.13,1.01),shut=max(c73line(q3.z,sC.z-(1.-k3)*.05,.0045),max(c73line(q3.z,sC.w,.0045),c73line(q3.z,sF.y,.0045)))*low;
        shut=max(shut,c73line(k3,.13,.006)*c73in(q3.z,-sE.w+sF.x+.1,sE.w-sF.x-.1));
        shut=max(shut,c73line(k3,1.42,.008)*c73in(q3.z,sA.z+.1,sA.x-.34)*(1.-bus));
        if(bus>.5){float bay=c73in(k3,.20,.78)*c73in(q3.z,-1.9,1.9);shut=max(shut,bay*c73line(abs(fract(q3.z/1.27)-.5),.5,.004));shut=max(shut,c73line(k3,.78,.004)*c73in(q3.z,-1.9,1.9));
          float door=c73in(q3.z,3.02,3.95)*step(0.,q3.x)*c73in(k3,.10,1.86);float leaf=c73line(q3.z,3.485,.022)+c73line(q3.z,3.03,.018)+c73line(q3.z,3.94,.018)+c73line(k3,.11,.02);glassM=max(glassM,door*(1.-min(1.,leaf)));darkM=max(darkM,door*min(1.,leaf))*(1.-glassM);
        }
        darkM=max(darkM,shut*.85);
        float hy=c73in(k3,.862,.905)*(c73in(q3.z,sC.w+.06,sC.w+.23)+c73in(q3.z,sF.y+.06,sF.y+.23))*(1.-bus);
        chromeM=max(chromeM,hy*.8);
        // sill cladding and arch lips
        vec2 wv=vec2(abs(q3.z)-sE.w,q3.y-sF.x);float wd=length(wv);
        darkM=max(darkM,1.-smoothstep(sE.z-.01,sE.z+.012,k3)*1.);
        darkM=max(darkM,(1.-smoothstep(sF.x+.092,sF.x+.10,wd))*step(.2,sE.z));
        // waist crease catches a thin highlight, lower door falls into shade
        skin*=1.+.16*c73in(k3,.80,.86)-.13*c73in(k3,.60,.80);
        if(bus>.5){vec3 cream=vec3(.86,.86,.83);float sweep=smoothstep(-.02,.02,k3-(.46+.22*sin(q3.z*.33+.6)));skin=mix(skin,cream,sweep*(1.-step(1.9,k3)*0.));}
        // front
        if(zf<.62){
          float side=nx-.02;
          float lampS=c73in(q3.y,sD.x+(1.-nx)*-.02+max(0.,nx-.62)*.10,sD.y+max(0.,nx-.62)*.08)*c73in(nx,.52,1.1)*(1.-smoothstep(.36,.44,zf))*(1.-glassM);
          float gy=c73in(q3.y,sE.x,sE.y)*c73in(nx,-1.,.47)*(1.-smoothstep(.13,.16,zf-nx*nx*.05));
          float slat=.5+.5*cos(q3.y*150.);slat=mix(.5,slat,clamp(1.-fwidth(q3.y)*60.,0.,1.));
          float low2=c73in(q3.y,sF.z+.03,sE.x-.05)*c73in(nx,-1.,.70)*(1.-smoothstep(.16,.20,zf));
          darkM=max(darkM,max(gy*(.72+.28*slat),low2*.95));lampM=lampS;darkM*=1.-lampM;
          chromeM=max(chromeM,gy*c73line(q3.y,sE.y-.012,.008));
          chromeM=max(chromeM,(1.-smoothstep(.034,.042,length(vec2(q3.x,q3.y-mix(sE.x,sE.y,.62)))))*step(zf,.2)*(1.-bus));
          plateM=c73in(ax,-1.,.19)*c73in(q3.y,sE.x-.10,sE.x+.0)*step(zf,.2);
          signM=bus*c73in(q3.z,4.36,4.43)*c73in(nx,-1.,.62)*step(2.1,k3);
        }
        // rear
        if(zr<.55){
          float tl=c73in(q3.y,sD.z,sD.w)*c73in(nx,mix(.60,.80,step(.5,bus)),1.1)*(1.-smoothstep(.17,.23,zr))*(1.-glassM);
          tailM=tl;darkM*=1.-tl;
          plateM=max(plateM,c73in(ax,-1.,.19)*c73in(q3.y,sD.z-.14,sD.z-.03)*step(zr,.2));
          darkM=max(darkM,c73in(q3.y,-1.,sF.z+.12)*step(zr,.3));
          darkM=max(darkM,.8*c73line(q3.y,sD.z-.19,.005)*step(zr,.25)*step(nx,.9));
          darkM=max(darkM,.75*c73line(nx,.80,.005)*c73in(q3.y,sD.z-.19,sD.w+.4)*step(zr,.3)*(1.-bus)*(1.-tl));darkM=max(darkM,bus*c73in(q3.y,1.05,1.5)*c73in(nx,-1.,.7)*step(zr,.2)*(.6+.4*cos(q3.y*120.)));
        }
        darkM*=1.-plateM;chromeM*=1.-plateM;
      }
      vec3 cc=skin;
      cc=mix(cc,vec3(.022,.024,.027),clamp(darkM,0.,1.));
      vec3 gl=vec3(.028,.038,.044)+mix(rzHorizon,rzZenith,.6)*.07;
      cc=mix(cc,gl,glassM);
      cc=mix(cc,vec3(.62,.64,.67),clamp(chromeM,0.,1.));
      float bulb=0.;
      if(lampM>.001){float nx=ax/sA.y;float ly=(q3.y-mix(sD.x,sD.y,.5))/(sD.y-sD.x);bulb=1.-smoothstep(.10,.16,length(vec2((nx-.72)*1.5,ly*.42)));bulb=max(bulb,1.-smoothstep(.06,.12,abs(ly+.36)));cc=mix(cc,mix(vec3(.10,.115,.13),vec3(.93,.95,.98),bulb),lampM);}
      if(tailM>.001){float ty=(q3.y-sD.z)/(sD.w-sD.z),nx=ax/sA.y;vec3 red=mix(vec3(.10,.003,.004),vec3(.34,.010,.008),smoothstep(.10,.30,abs(ty-.5)));red=mix(red,vec3(.40,.38,.36),c73in(ty,.40,.56)*c73in(nx,.70,.90)*(1.-bus)*.7);cc=mix(cc,red,tailM);}
      cc=mix(cc,mix(vec3(.86,.87,.84),vec3(.10,.13,.17),step(.35,fract(q3.x*19.+.2))*c73in(abs(fract(q3.x*2.6+.5)-.5),-1.,.42)*.55),plateM);
      cc=mix(cc,vec3(.03),signM);
      float tyre=0.,alloy=0.;
      if(part>.5&&part<1.5)cc=vec3(.012,.013,.014);
      if(part>2.5&&part<3.5){cc=vec3(.022,.023,.025);tyre=1.;}
      if(part>1.5&&part<2.5){
        float rr=length(vC.xy),an=atan(vC.y,vC.x),sp=abs(fract(an*5./6.2831853)-.5)*2.;float w=fwidth(rr)+.004;
        float rim=1.-smoothstep(.70-w,.70+w,rr),lip=c73in(rr,.655,.70),hub=1.-smoothstep(.13-w,.13+w,rr);
        float sw=fwidth(sp)+.02,thick=mix(.62,.40,smoothstep(.1,.66,rr)),spoke=1.-smoothstep(thick-sw,thick+sw,sp);if(fwidth(an)>2.)spoke=.6;
        alloy=rim*max(max(lip,hub),spoke);tyre=1.-rim;
        cc=mix(vec3(.022,.023,.025)*(1.+.5*c73in(rr,.80,.83)),mix(vec3(.018,.019,.021),vec3(.50,.52,.55),alloy),rim);
      }
      if(part>4.5)cc=vec3(.025,.027,.03);
      float paintM=(body*(1.-clamp(darkM+glassM+lampM+tailM+plateM+chromeM+signM,0.,1.))+step(3.5,part)*step(part,4.5));
      float grime=texture2D(rzNoise,vRzW.xz*1.3+vC.zy*.21).r;
      cc*=1.-.20*smoothstep(.62,.22,vC.y)*grime*paintM;
      vec3 rzNw=normalize(vRzN);
      diffuseColor.rgb=cc;`,
    rough:`roughnessFactor=mix(.62,.20,paintM);roughnessFactor=mix(roughnessFactor,.05,glassM*body);roughnessFactor=mix(roughnessFactor,.92,tyre);roughnessFactor=mix(roughnessFactor,.24,max(alloy,clamp(chromeM,0.,1.)));roughnessFactor=mix(roughnessFactor,.16,max(lampM,tailM));roughnessFactor*=mix(1.,.6,rzWet*(1.-tyre));`,
    metal:`metalnessFactor=mix(.05,.38,paintM);metalnessFactor=mix(metalnessFactor,.85,max(glassM*body,max(alloy,clamp(chromeM,0.,1.))));metalnessFactor*=1.-max(tyre,max(lampM,plateM));`,
    emissive:`totalEmissiveRadiance+=lampM*bulb*vec3(1.9,1.8,1.55)*mix(.16,1.35,rzNight)+tailM*vec3(1.25,.05,.03)*mix(.035,.95,rzNight)+signM*vec3(1.4,.62,.10)*step(.42,texture2D(rzNoise,vec2(floor(q3.x*26.)*.137,floor(q3.z*160.)*.071)).r)+glassM*body*bus*rzNight*vec3(.55,.45,.30)*step(k3,1.9);`,
    lights:`
      vec3 rzV=normalize(cameraPosition-vRzW);float rzFr=pow(1.-clamp(dot(rzNw,rzV),0.,1.),5.);float cCoat=max(paintM,max(glassM*body,max(lampM,tailM)));
      reflectedLight.indirectSpecular+=(mix(rzHorizon,rzZenith,.5)*(.05+rzFr*.75)+rzGlow.rgb*rzFr*1.2)*cCoat;
      vec3 rzHv=normalize(rzV+normalize(rzSunDir));reflectedLight.directSpecular+=rzSunCol*pow(max(dot(rzNw,rzHv),0.),220.)*1.4*cCoat*(1.-rzNight);`
  });
};
