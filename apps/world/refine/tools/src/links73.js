/* v7.3 link roads: every bridge approach leaves and joins the island roads at grade.
   A ramp first runs on the road surface itself, eases over to its own strip and only starts to climb once it is clear;
   where it passes over a road, a railway or a lay-by the deck keeps full headroom. Vehicles share one look-ahead. */
(function(){
'use strict';
const T=window.THREE,V=(x,y,z)=>new T.Vector3(x,y,z),wrap=(d,l)=>(d%l+l)%l,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const tracks=new WeakMap();
/* centre line of a road as a plain array, one row a metre: x,y,z,d,rx,rz */
function track(road){
 let a=tracks.get(road);if(a&&a.len===road.length)return a;const n=Math.ceil(road.length),R=[];
 for(let i=0;i<n;i++){const d=i*road.length/n,f=road.sample(d,0);R.push([f.p.x,f.p.y,f.p.z,d,f.r.x,f.r.z]);}
 a={len:road.length,R};tracks.set(road,a);return a;
}
function nearest(tr,x,z){let b=1e9,k=0;const R=tr.R;for(let i=0;i<R.length;i+=6){const h=(R[i][0]-x)**2+(R[i][2]-z)**2;if(h<b){b=h;k=i;}}
 for(let i=k-6;i<=k+6;i++){const q=R[wrap(i,R.length)],h=(q[0]-x)**2+(q[2]-z)**2;if(h<b){b=h;k=wrap(i,R.length);}}
 const q=R[k];return {h:Math.sqrt(b),y:q[1],d:q[3],lat:(x-q[0])*q[4]+(z-q[2])*q[5]};}
/* measured polyline with travel frames */
function measured(points){
 const at=[0];for(let i=1;i<points.length;i++)at.push(at[i-1]+points[i].distanceTo(points[i-1]));const length=at[at.length-1];
 const T3=points.map((p,i)=>points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize());
 return {points,length,at,sample(d,lane=0){d=cl(d,0,length);let lo=0,hi=points.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(at[m]<=d)lo=m;else hi=m;}
  const k=(d-at[lo])/Math.max(1e-4,at[hi]-at[lo]),v=T3[lo].clone().lerp(T3[hi],k).normalize(),r=V(v.z,0,-v.x).normalize();return {p:points[lo].clone().lerp(points[hi],k).addScaledVector(r,lane),v,r};}};
}
/* Right-hand turn off a lane, as [along,lateral] control points of radius R. */
const hook=(R,lane=1.6)=>[25,56,87,118,149,180].map(t=>[R*Math.sin(t*Math.PI/180),lane-R+R*Math.cos(t*Math.PI/180)]);
const loop=(o,l,R,a0,a1,st)=>{const a=[];for(let t=a0;t<=a1+1;t+=st)a.push([o+R*Math.cos(t*Math.PI/180),l+R*Math.sin(t*Math.PI/180)]);return a;};
/* The sixteen junctions. at = distance on the island road; via = [metres along, metres to the outer side] or {x,z};
   pads keep headroom over a lay-by or another ramp, pin fixes the level where one ramp has to pass below another. */
const PLAN={
 '1-2 leave':{at:2148,lane:1.38,via:[[12,2.3],[24,4.6],[36,7.3],[56,9.6],[86,11],[116,13.2],[142,16.4]],pads:[{d:2224,l:10.8,r:8.5,up:4.2}]},
 '2-1 arrive':{at:2362,lane:1.38,via:[[14,.4],[30,-4.6],[46,-8.6],[66,-14],[86,-22],...loop(108,-14,13.5,-105,75,30),[92,4.5],[70,10.5]]},
 '1-2 arrive':{at:165,via:[[14,.2],[30,-5],[45,-9.6],[62,-16],[82,-22.3]]},
 '2-1 leave':{at:172,via:[...hook(11),[-14,-20.8],[-34,-20.8],[-55,-20.9],[-73,-23],[-92,-27]]},
 '2-3 leave':{at:1163,via:[[14,2.5],[28,5.6],[44,11.5],[64,20],[90,27],[125,30.5],{x:1901,z:75},{x:1889,z:138},{x:1872,z:196},{x:1861,z:236},{x:1857.6,z:261}],pads:[{x:1888,z:133,r:10,y:34.6}],flare:8.5},
 '2-3 arrive':{at:58,via:[[14,2.5],[28,5.8],[44,9.8],[70,13],[100,14.5],[130,15.5],{x:2358,z:163},{x:2367.5,z:192},{x:2373.6,z:216},{x:2374.6,z:237}],flare:8.5},
 '3-2 leave':{at:3412,via:[[14,2.5],[28,5.6],[44,10],[62,13.6],[82,13.4],[102,8.6],[122,.6],[142,-9],[166,-20.5],[196,-32],[230,-41],[262,-46.5]],pads:[{x:2423,z:234,r:7,y:20.9}],flare:8.5},
 '3-2 arrive':{at:1736,via:[[14,2.6],[28,6],[45,12],[66,18.5],[94,24.5],[130,26.5],[170,22]],pin:{x:1887,z:137,y:28.5},flare:8.5},
 '3-4 leave':{at:3488,via:[[14,2.5],[28,5.6],[42,11],[54,18.5],{x:2388,z:214},{x:2355,z:206},{x:2318,z:200},{x:2284,z:197},{x:2256,z:199.5}]},
 '4-3 arrive':{at:3636,via:[[10,2.2],[20,4.9],[29,9.6],[36,17],{x:2353,z:181},{x:2322,z:182},{x:2290,z:184.5},{x:2260,z:190}]},
 '3-4 arrive':{at:-44.4,via:[[14,.2],[30,-5],[46,-9.6],[66,-15],[90,-22],[112,-31],[132,-44]]},
 '4-3 leave':{at:-33.4,via:[...hook(11),[-14,-20.8],[-36,-22.5],[-60,-27.5],[-84,-34.5],[-106,-43]]},
 '1-4 arrive':{at:32.6,via:[...hook(11),[-14,-20.8],[-38,-22.5],[-64,-28],[-92,-38],[-122,-52],[-155,-70]]},
 '4-1 leave':{at:36.6,via:[[14,.2],[30,-5],[46,-9.6],[70,-14],[96,-23],[124,-37],[152,-53]]},
 '1-4 leave':{at:138,cut:3.5,lane:1.38,railUp:6,via:[{x:370.7,z:127.8},{x:368.4,z:133.6},{x:369.6,z:139.7},{x:373.8,z:144.2},{x:380,z:146.4},{x:392,z:147},{x:408,z:147}]},
 '4-1 arrive':{at:200,cut:3.5,lane:1.38,railUp:6,via:[[11,1.9],[21,4],{x:353.6,z:149.6},{x:363,z:148.9},{x:376,z:150.2},{x:392,z:150.9},{x:408,z:150.6}]}
};
/* houses, kiosks and paths under a deck: no pier within the radius */
const NO_PIER=[[325,-241,5],[2343,133,10]];
/* Where the bridge decks start and stop, in metres along each railway link. */
const DECK={L34:[300,200],L41:[300,335],bridge23:[150,192],bridge32:[150,150]};
/* The road to the first island leaves the railway inside the mountain, passes over it and comes out above the river. */
const OVERLAND=[[580,224,20.8],[553,203,23],[526,182,24.7],[502,164.5,25.3],[474,154.5,25.5],[448,150.6,25.5],[425,148.6,25.5]];
/* One approach. Drawn outwards from the road whatever the direction of travel.
   o.at: distance on the road where a vehicle leaves or joins; o.leave; o.via: [along,lateral] on the road or {x,z};
   o.link:{p,v} with v pointing away from the road. */
function approach(name,o){
 const plan=PLAN[name];o={...plan,...o,leave:/leave/.test(name)};
 o.at=wrap(o.at,o.road.length);const road=o.road,s=o.leave?1:-1,half=o.half??4,w=o.width??3.8,tr=track(road),lane=o.lane??1.6,off=(a,l)=>road.sample(wrap(o.at+s*a,road.length),l).p;
 const cps=[off(-14,lane),off(0,lane),...o.via.map(q=>Array.isArray(q)?off(q[0],q[1]):V(q.x,0,q.z)),o.link.p.clone().addScaledVector(o.link.v,-9),o.link.p.clone(),o.link.p.clone().addScaledVector(o.link.v,14)].map(p=>p.setY(0));
 const curve=new T.CatmullRomCurve3(cps,false,'centripetal'),n=cps.length-1,raw=[];for(let i=1;i<n-1;i++)for(let k=0;k<24;k++)raw.push(curve.getPoint((i+k/24)/n));raw.push(curve.getPoint((n-1)/n));
 // even 1.5 m spacing
 const line=measured(raw),m=Math.max(8,Math.round(line.length/1.5)),P=[];for(let i=0;i<=m;i++)P.push(line.sample(line.length*i/m).p);
 const pads=(o.pads??[]).map(q=>{if(q.d==null)return q;const f=road.sample(q.d,q.l);return {x:f.p.x,z:f.p.z,r:q.r,y:f.p.y+q.up};});
 const S=P.map((_,i)=>line.length*i/m),near=P.map(p=>nearest(tr,p.x,p.z)),clear=half+w/2+.15;
 let zone=0,freed=false;while(zone<P.length-1&&(near[zone].h<clear||S[zone]<6))zone++;
 const zoneY=i=>near[i].y,LB=P.map(()=>-1e9),low=(i,y)=>{if(y>LB[i])LB[i]=y;};
 for(let i=zone;i<P.length;i++){const p=P[i];
  if(near[i].h>clear+3)freed=true;if(freed&&near[i].h<clear+.4)low(i,near[i].y+5.15);
  for(const q of o.others??[]){const h=nearest(track(q.road),p.x,p.z);if(h.h<(q.half??4)+w/2+.4)low(i,h.y+5.15);}
  for(const q of pads)if(Math.hypot(q.x-p.x,q.z-p.z)<q.r+w/2)low(i,q.y);
  if(o.ground){const f=line.sample(S[i]);const g=Math.max(...[-w/2,0,w/2].map(l=>o.ground(p.x+f.r.x*l,p.z+f.r.z*l)));const mean=mix(near[zone].y,o.link.p.y,(S[i]-S[zone])/Math.max(1,S[S.length-1]-S[zone]));if(g<mean+9&&!(o.cut&&g<mean+o.cut))low(i,g+.28);}
 }
 const over=[];let bx=[1e9,-1e9,1e9,-1e9];for(const p of P)bx=[Math.min(bx[0],p.x-9),Math.max(bx[1],p.x+9),Math.min(bx[2],p.z-9),Math.max(bx[3],p.z+9)];
 for(const q of o.rails??[])if(q.x>bx[0]&&q.x<bx[1]&&q.z>bx[2]&&q.z<bx[3])for(let i=zone;i<P.length;i++){const dx=q.x-P[i].x,dz=q.z-P[i].z;if(dx*dx+dz*dz<(w/2+3)**2){if(q.y<mix(near[zone].y,o.link.p.y,(S[i]-S[zone])/Math.max(1,S[S.length-1]-S[zone]))+6)low(i,q.y+(o.railUp??6.75));else over.push([i,q.y]);}}
 // tight string over the obstacles, then rounded crests and sags
 const yEnd=o.link.p.y,z0=Math.max(0,zone-1),pts=[[S[z0],zoneY(z0)]];for(let i=zone;i<P.length-1;i++)if(LB[i]>-1e8)pts.push([S[i],Math.min(LB[i]+.12,o.cap??1e9)]);pts.push([S[S.length-1],yEnd]);
 let pinS=-1;if(o.pin){let b=1e9;P.forEach((p,i)=>{const h=(p.x-o.pin.x)**2+(p.z-o.pin.z)**2;if(h<b){b=h;pinS=S[i];}});}
 const string=list=>{const hull=[];for(const q of list){while(hull.length>1){const a=hull[hull.length-2],b=hull[hull.length-1];if((b[1]-a[1])*(q[0]-a[0])<=(q[1]-a[1])*(b[0]-a[0]))hull.pop();else break;}hull.push(q);}return hull;};
 const knot=[pinS,o.pin?.y],hull=pinS<0?string(pts):[...string([...pts.filter(q=>q[0]<pinS),knot]),...string([knot,...pts.filter(q=>q[0]>pinS)]).slice(1)];
 let Y=P.map((_,i)=>{if(i<=z0)return zoneY(i);let k=1;while(k<hull.length-1&&hull[k][0]<S[i])k++;const a=hull[k-1],b=hull[k];return mix(a[1],b[1],cl((S[i]-a[0])/Math.max(.01,b[0]-a[0]),0,1));});
 for(let pass=0;pass<60;pass++){const Z=Y.slice();for(let i=z0+1;i<P.length-1;i++)Z[i]=Math.max((Y[i-1]+2*Y[i]+Y[i+1])/4,LB[i]);Y=Z;}
 P.forEach((p,i)=>p.y=Y[i]);
 let grade=0,gradeAt=0;for(let i=z0+1;i<P.length;i++){const g=Math.abs(Y[i]-Y[i-1])/(S[i]-S[i-1]);if(g>grade){grade=g;gradeAt=S[i];}}
 // where a ramp cuts across the opposite lane the ring traffic has to wait
 const cut=[];for(let i=0;i<=zone;i++)if(near[i].lat<.75&&near[i].lat>-3.7)cut.push([S[i],near[i].d]);
 const head=Math.min(99,...over.map(([i,y])=>y-Y[i]));let radius=1e9;for(let i=3;i<P.length-3;i++){const a=P[i-3],b=P[i],c=P[i+3],u=Math.atan2(b.x-a.x,b.z-a.z),v=Math.atan2(c.x-b.x,c.z-b.z);let t=Math.abs(v-u);if(t>Math.PI)t=2*Math.PI-t;if(t>1e-4)radius=Math.min(radius,4.5/t);}
 const W=P.map((_,i)=>o.flare?mix(o.flare,w,cl((S[S.length-1]-S[i])/34,0,1)**1.5):w);
 return {name,sunk:!!o.cut,lane,W,P,S,near,zone,clear,half,w,road,leave:o.leave,at:o.at,cut,grade,gradeAt,radius,head};
}
const travel=a=>a.leave?a.P:a.P.slice().reverse();
/* Deck: asphalt, edge lines, slab, kerb parapets with a rail, tapered piers. */
/* drop stations that lie on the straight between their neighbours */
function thin(rows,tol=.035){const out=[rows[0]];let a=0;for(let i=2;i<rows.length;i++){let ok=i-a<9;for(let j=a+1;j<i&&ok;j++)for(const k of [0,rows[j].length-1]){const p=rows[a][k],q=rows[i][k],m=rows[j][k],t=(j-a)/(i-a),dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,l=Math.max(1e-6,dx*dx+dy*dy+dz*dz),u=((m.x-p.x)*dx+(m.y-p.y)*dy+(m.z-p.z)*dz)/l;if((p.x+dx*u-m.x)**2+(p.y+dy*u-m.y)**2+(p.z+dz*u-m.z)**2>tol*tol){ok=false;break;}}if(!ok){out.push(rows[i-1]);a=i-1;}}out.push(rows[rows.length-1]);return out;}
function deck(parent,ways,o){
 const mats=o.mats,strip=(rows,mat,name,shadow)=>{const pos=[],uv=[],idx=[];let base=0;for(const raw of rows){const r=thin(raw),m=r[0].length;r.forEach((row,i)=>{for(const q of row){pos.push(q.x,q.y,q.z);uv.push(0,i*.2);}if(i)for(let k=1;k<m;k++){const a=base+(i-1)*m+k-1,b=a+1,c=a+m,d=c+1;idx.push(a,c,b,b,c,d);}});base+=r.length*m;}
  if(!idx.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=!!shadow;parent.add(mesh);return mesh;};
 const masonry=rows=>{const pos=[],uv=[],idx=[];for(const row of rows)for(let i=1;i<row.length;i++)for(let k=1;k<4;k++){const A=row[i-1],B=row[i],n=pos.length/3;for(const [r,m] of [[A,k-1],[A,k],[B,k-1],[B,k]]){const q=r.q[m];pos.push(q.x,q.y,q.z);uv.push(r.u*.25,k===2?m*.1:q.y*.25);}idx.push(n,n+2,n+1,n+1,n+2,n+3);}
  if(!idx.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,mats.stone??mats.slab);m.name='Link road retaining wall';m.castShadow=m.receiveShadow=true;parent.add(m);};
 const top=[],lines=[],slab=[],wall=[],rail=[],pier=[],retain=[];
 ways.forEach((a,self)=>{
  const W=a.W,frames=a.P.map((p,i)=>{const v=a.P[Math.min(a.P.length-1,i+1)].clone().sub(a.P[Math.max(0,i-1)]).setY(0).normalize();return {p,r:V(v.z,0,-v.x),v};}),at=(f,l,y)=>f.p.clone().addScaledVector(f.r,l).setY(f.p.y+y);
  const T0=[],E=[[],[]],B=[],flush=i=>i<a.zone;
  // is another deck or the road itself right beside this edge?
  const open=(i,s)=>{const q=at(frames[i],s*(W[i]/2+.18),0),h=nearest(track(a.road),q.x,q.z);if(h.h<a.half+.28&&Math.abs(h.y-q.y)<2.4)return true;
   for(const [k,b] of ways.entries())if(k!==self)for(let j=0;j<b.P.length;j+=2){const e=b.P[j];if((e.x-q.x)**2+(e.z-q.z)**2<(b.W[j]/2+.45)**2&&Math.abs(e.y-q.y)<2.4)return true;}
   for(const b of o.beside??[]){const h=b(q);if(h)return true;}return false;};
  frames.forEach((f,i)=>{const dy=flush(i)?-.022:0;const w=W[i];T0.push([at(f,-w/2,dy),at(f,0,dy),at(f,w/2,dy)]);});
  let start=0;while(start<a.zone&&a.near[start].h+a.w/2<a.half-.1)start++;top.push(T0.slice(Math.max(0,start-1)));
  for(const s of [-1,1]){let run=[],Wl=[],R=[];const push=()=>{if(run.length>1)lines.push(run);run=[];},pushW=()=>{if(Wl.length>1){wall.push(Wl);rail.push(R);}Wl=[];R=[];};
   frames.forEach((f,i)=>{const w=W[i],q=at(f,s*(w/2-.2),0),h=nearest(track(a.road),q.x,q.z);if(h.h>a.half-.05||i>=a.zone)run.push([at(f,s*(w/2-.2)-.06,.012),at(f,s*(w/2-.2)+.06,.012)]);else push();
    if(i>=start&&!open(i,s)&&!(o.gap?.(f.p))){const x=s*(w/2+.02),y=s*(w/2+.26);Wl.push([at(f,x,-.02),at(f,x+s*.03,.52),at(f,x+s*.06,.62),at(f,y-s*.04,.62),at(f,y,.5),at(f,y,-.42)]);R.push([at(f,x+s*.09,.90),at(f,x+s*.09,1.0),at(f,x+s*.17,1.0),at(f,x+s*.17,.90),at(f,x+s*.09,.90)]);}else pushW();});push();pushW();}
  const Q=[];frames.forEach((f,i)=>{const w=W[i];if(i>=a.zone-1)Q.push([at(f,-w/2-.24,-.40),at(f,-w/2+.45,-.72),at(f,w/2-.45,-.72),at(f,w/2+.24,-.40)]);});if(Q.length>1)slab.push(Q);
  // hillside cutting: a coursed stone wall whose coping runs smoothly above the ground behind it
  if(a.sunk)for(const s of [-1,1]){const G=frames.map((f,i)=>{const q=at(f,s*(W[i]/2+1.2),0);return o.ground(q.x,q.z)-f.p.y;}),top=G.map((_,i)=>{let m=-9;for(let k=-5;k<=5;k++)m=Math.max(m,G[cl(i+k,0,G.length-1)]);return m;}),H=top.map((_,i)=>{let t=0;for(let k=-7;k<=7;k++)t+=top[cl(i+k,0,G.length-1)];return Math.max(t/15,G[i])+.2;});
   let row=[],run=0;const end=()=>{if(row.length>1)retain.push(row);row=[];};frames.forEach((f,i)=>{if(i)run+=f.p.distanceTo(frames[i-1].p);const l=s*(W[i]/2+.72),b=s*(W[i]/2+1.14);if(H[i]>.3&&a.near[i].h>a.half+.9)row.push({u:run,q:[at(f,l,-.6),at(f,l,H[i]),at(f,b,H[i]),at(f,b,Math.min(H[i],G[i])-.5)]});else end();});end();}
  // rail posts are part of the parapet drawing; piers stand clear of roads, tracks and lay-bys
  for(let i=a.zone+6;i<a.P.length-4;i+=4){const f=frames[i];if(pier.length&&pier.some(q=>q.way===self&&f.p.distanceTo(q.p)<21))continue;const g=o.ground(f.p.x,f.p.z),b=Math.max(g,o.sea-6);if(f.p.y-g<1.9||g>f.p.y)continue;
   if((o.rails??[]).some(q=>(q.x-f.p.x)**2+(q.z-f.p.z)**2<20))continue;if((o.roads??[]).some(q=>nearest(track(q.road),f.p.x,f.p.z).h<(q.half??4)+1.5))continue;if(ways.some((e,k)=>k!==self&&e.P.some(q=>(q.x-f.p.x)**2+(q.z-f.p.z)**2<9&&q.y<f.p.y-2)))continue;if(NO_PIER.some(q=>Math.hypot(q[0]-f.p.x,q[1]-f.p.z)<q[2]))continue;if((o.pads??[]).some(q=>Math.hypot(q.x-f.p.x,q.z-f.p.z)<q.r+1.4))continue;
   pier.push({way:self,p:f.p,f,b:b-.6,y:f.p.y-.72});}
 });
 strip(top,mats.asphalt,'Link road surface 7.3');strip(lines,mats.line,'Link road edge lines');strip(slab,mats.slab,'Link road deck',true);strip(wall,mats.slab,'Link road parapet',true);masonry(retain);strip(rail,mats.rail,'Link road handrail');
 if(pier.length){const N=12,col=[],idx=[];for(const q of pier){const st=col.length/3,L=[[q.b,.78],[q.y-1.7,.62],[q.y-.9,.80],[q.y-.02,1.42]];for(const [y,r] of L)for(let j=0;j<=N;j++){const t=j/N*Math.PI*2,c=Math.cos(t)*r,s=Math.sin(t)*r*(r>1?.62:.9);col.push(q.p.x+q.f.r.x*c+q.f.v.x*s,y,q.p.z+q.f.r.z*c+q.f.v.z*s);}
   for(let k=1;k<L.length;k++)for(let j=0;j<N;j++){const a=st+(k-1)*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(col.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,mats.slab);mesh.name='Link road piers';mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);}
 (window.LinkRoads73.piers??=[]).push(...pier.map(q=>[q.p.x,q.b,q.y,q.p.z,ways[q.way].name]));return {piers:pier.length};
}
/* A whole crossing: approach, bridge deck, approach. The lane offset is kept on the deck and narrows on the slips. */
function route(a,deckPts,b,o={}){
 const A=travel(a),B=travel(b),pts=[...A,...deckPts.filter(p=>p.distanceTo(A[A.length-1])>1.2&&p.distanceTo(B[0])>1.2),...B],path=measured(pts),L1=a.S[a.S.length-1],L2=path.length-b.S[b.S.length-1];
 const api={path,length:path.length,entry:a.at,exit:b.at,L1,L2,sample(d,lane=1.6){d=cl(d,0,path.length);const u=Math.min(d/18,(path.length-d)/18,1),on=cl(Math.min((d-L1)/20,(L2-d)/20),0,1),f=path.sample(d,(lane-1.6)*u*mix(.25,.72,on));return {...f,way73:api,wayD:d,onDeck:d>=L1&&d<=L2};},
  // centre of the lane x metres along, carried on over the island road after the ramp has joined it
  at(x){return x<=path.length?path.sample(x).p:b.road.sample(b.at+x-path.length,b.lane).p;}};
 // windows in which this path occupies the opposite lane of an island road
 api.cuts=[a,b].filter(q=>q.cut.length).map(q=>{const s=q.cut.map(c=>q.leave?c[0]:path.length-c[0]),d=q.cut.map(c=>c[1]);return {road:q.road,s0:Math.min(...s),s1:Math.max(...s),d0:d[0],d1:d[d.length-1]};});
 return api;
}
/* Take out fence posts, rails, lamps and shrubs that stood where a slip road now runs. */
function sweep(roots,ways,skip=/Link (road|tunnel)|landscape|track|rail|sleeper|ballast|tie/i,high=4.2){
 const cells=new Map(),key=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);for(const a of ways)a.P.forEach((p,i)=>{for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){const k=key(p.x+x*8,p.z+z*8);let c=cells.get(k);if(!c)cells.set(k,c=[]);c.push([p.x,p.y,p.z,a.W[i]/2+.34]);}});
 const M=new T.Matrix4(),lo=V(),hi=V(),q=V(),zero=new T.Matrix4().makeScale(0,0,0);let n=0;
 for(const root of roots)root?.traverse(o=>{
  // single boulders and props
  if(o.isMesh&&!o.isInstancedMesh&&!skip.test(o.name)&&o.visible){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const R=o.geometry.boundingSphere;if(R.radius<30){q.copy(R.center);o.updateWorldMatrix(true,false);q.applyMatrix4(o.matrixWorld);const rad=R.radius*o.matrixWorld.getMaxScaleOnAxis();if(rad<3.6)for(const c of cells.get(key(q.x,q.z))??[])if(Math.hypot(c[0]-q.x,c[2]-q.z)<c[3]+rad*.55&&q.y+rad*.7>c[1]+.1&&q.y-rad*.7<c[1]+high){o.visible=false;n++;break;}}}
  if(!o.isInstancedMesh||skip.test(o.name))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;let dirty=false;o.updateWorldMatrix(true,false);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);const e=M.elements;if(!cells.has(key(e[12],e[14])))continue;const L=[Math.hypot(e[0],e[1],e[2])*(b.max.x-b.min.x),Math.hypot(e[4],e[5],e[6])*(b.max.y-b.min.y),Math.hypot(e[8],e[9],e[10])*(b.max.z-b.min.z)];if(Math.max(...L)>14)continue;let hit=false;
   // sample the box along every axis worth sampling: beams may lie along any of the three
   const N=L.map(l=>l>1?4:l>.3?1:0);for(let a=0;a<=N[0]&&!hit;a++)for(let u=0;u<=N[1]&&!hit;u++)for(let w=0;w<=N[2];w++){lo.set(mix(b.min.x,b.max.x,N[0]?a/N[0]:.5),mix(b.min.y,b.max.y,N[1]?u/N[1]:.5),mix(b.min.z,b.max.z,N[2]?w/N[2]:.5)).applyMatrix4(M);
    for(const c of cells.get(key(lo.x,lo.z))??[])if((c[0]-lo.x)**2+(c[2]-lo.z)**2<c[3]*c[3]&&lo.y>c[1]+.12&&lo.y<c[1]+high){hit=true;break;}if(hit)break;}
   if(hit){o.setMatrixAt(i,zero);dirty=true;n++;}}
  if(dirty)o.instanceMatrix.needsUpdate=true;});
 return n;
}
/* ---- tunnels: where a line meets a mountain it gets a bored, lined and lit tube with stone portals ---- */
/* stretches of a path covered by rock; top(x,z) is the level of the rock surface */
function covered(path,top,from,to,rise=3){const out=[];let a=-1,last=-1;for(let d=from;d<=to;d+=1.5){const p=path.sample(d).p,c=top(p.x,p.z)-p.y>rise;if(c){if(a<0)a=d;last=d;}else if(a>=0&&d-last>16){out.push([a,last]);a=-1;}}if(a>=0)out.push([a,last]);return out.filter(([x,y])=>y-x>10);}
function tube(path,d0,d1,R,base=-.36,box=0){const C=[],cells=new Map();for(let d=d0;d<=d1;d+=1){const f=path.sample(d),i=C.length;C.push([f.p.x,f.p.y+base,f.p.z,f.r.x,f.r.z,f.v.x,f.v.z,d]);const k=Math.floor(f.p.x/12)+','+Math.floor(f.p.z/12);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i);}
 const near=(x,z)=>{let b=1e9,n=null;const X=Math.floor(x/12),Z=Math.floor(z/12);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const c of cells.get((X+i)+','+(Z+j))??[]){const h=(C[c][0]-x)**2+(C[c][2]-z)**2;if(h<b){b=h;n=C[c];}}return n;};
 return {path,d0,d1,R,base,box,near,inside(x,y,z,grow=0){const c=near(x,z);if(!c)return false;const dx=x-c[0],dz=z-c[2];if(Math.abs(dx*c[5]+dz*c[6])>1.1)return false;const lat=dx*c[3]+dz*c[4],up=y-c[1];return up>(box?-.13:-.3-grow)&&(box?up<box+grow&&Math.abs(lat)<R+grow:Math.hypot(lat,Math.max(0,up))<R+grow);}};}
/* the same path seen from inside a placed group */
const localPath=(path,root)=>{const q=new T.Quaternion();root.getWorldQuaternion(q).invert();return {sample:(d,l=0)=>{const f=path.sample(d,l);return {p:root.worldToLocal(f.p.clone()),v:f.v.clone().applyQuaternion(q),r:f.r.clone().applyQuaternion(q)};}};};
/* cut the bores out of a surface; triangles on the rim are split until the edge is clean */
function bore(mesh,tubes,rim=.55,grow=.12){
 const g=mesh.geometry,src=g.index?g.index.array:null,n=src?src.length:g.attributes.position.count,names=Object.keys(g.attributes),A=names.map(k=>g.attributes[k]),pos=g.attributes.position,extra=A.map(()=>[]),keep=[];let count=pos.count,cutAny=0;
 const read=i=>{const v=[];for(const a of A)for(let k=0;k<a.itemSize;k++)v.push(a.array[i*a.itemSize+k]);return v;},p0=names.slice(0,names.indexOf('position')).reduce((t,k,i)=>t+A[i].itemSize,0),mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),IN=v=>tubes.some(t=>t.inside(v[p0],v[p0+1],v[p0+2],grow));
 const emit=v=>{let o=0;A.forEach((a,i)=>{for(let k=0;k<a.itemSize;k++)extra[i].push(v[o++]);});return count++;},len=(a,b)=>Math.hypot(a[p0]-b[p0],a[p0+1]-b[p0+1],a[p0+2]-b[p0+2]);
 const split=(a,b,c,depth)=>{const ab=len(a,b),bc=len(b,c),ca=len(c,a),m=Math.max(ab,bc,ca),ia=IN(a),ib=IN(b),ic=IN(c);if(ia&&ib&&ic&&m<4){cutAny++;return;}if(!ia&&!ib&&!ic&&m<2.4||depth>22){if(!ia||!ib||!ic)keep.push(emit(a),emit(b),emit(c));return;}if(m<rim){if(IN(a.map((v,i)=>(v+b[i]+c[i])/3))){cutAny++;return;}keep.push(emit(a),emit(b),emit(c));return;}
  if(m===ab){const q=mid(a,b);split(a,q,c,depth+1);split(q,b,c,depth+1);}else if(m===bc){const q=mid(b,c);split(a,b,q,depth+1);split(a,q,c,depth+1);}else{const q=mid(c,a);split(a,b,q,depth+1);split(q,b,c,depth+1);}};
 const X=pos.array,way=tubes.map(t=>{const l=[];for(let d=t.d0;d<=t.d1;d+=3){const p=t.path.sample(d).p;l.push([p.x,p.y,p.z]);}return l;}),box=tubes.map((t,i)=>{let b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const q of way[i]){const p={x:q[0],y:q[1],z:q[2]};b=[Math.min(b[0],p.x),Math.max(b[1],p.x),Math.min(b[2],p.y),Math.max(b[3],p.y),Math.min(b[4],p.z),Math.max(b[5],p.z)];}const e=t.R+1;return [b[0]-e,b[1]+e,b[2]-e,b[3]+e,b[4]-e,b[5]+e];});
 for(let i=0;i<n;i+=3){const a=src?src[i]:i,b=src?src[i+1]:i+1,c=src?src[i+2]:i+2,x0=Math.min(X[a*3],X[b*3],X[c*3]),x1=Math.max(X[a*3],X[b*3],X[c*3]),y0=Math.min(X[a*3+1],X[b*3+1],X[c*3+1]),y1=Math.max(X[a*3+1],X[b*3+1],X[c*3+1]),z0=Math.min(X[a*3+2],X[b*3+2],X[c*3+2]),z1=Math.max(X[a*3+2],X[b*3+2],X[c*3+2]);
  let hit=false;for(const [k,q] of box.entries()){if(x1<q[0]||x0>q[1]||y1<q[2]||y0>q[3]||z1<q[4]||z0>q[5])continue;const e=tubes[k].R+1,rise=(tubes[k].box||tubes[k].R)+tubes[k].base+.35,sink=tubes[k].box?-.12:1.2;for(const p of way[k])if(p[0]>x0-e&&p[0]<x1+e&&p[2]>z0-e&&p[2]<z1+e&&p[1]<y1+sink&&p[1]>y0-rise){hit=true;break;}if(hit)break;}
  if(!hit){keep.push(a,b,c);continue;}split(read(a),read(b),read(c),0);}
 if(!cutAny)return 0;A.forEach((a,i)=>{const T0=a.array.constructor,arr=new T0(a.array.length+extra[i].length);arr.set(a.array);arr.set(extra[i],a.array.length);g.setAttribute(names[i],new T.BufferAttribute(arr,a.itemSize,a.normalized));});g.setIndex(count>65535?new T.Uint32BufferAttribute(keep,1):new T.Uint16BufferAttribute(keep,1));g.computeBoundingSphere();return cutAny;
}
/* lining, floor, lamps and the two portals */
function lining(parent,t,mats,o={}){
 const {path,d0,d1,R,base}=t,N=20,pos=[],idx=[],uv=[];let k=0;for(let d=d0;;d=Math.min(d1,d+3)){const f=path.sample(d);for(let j=0;j<=N+2;j++){const a=(j-1)/N*Math.PI,edge=j===0||j===N+2,c=edge?(j?-1:1):Math.cos(a),y=edge?-.9:Math.sin(a)*R;pos.push(f.p.x+f.r.x*c*R,f.p.y+base+y,f.p.z+f.r.z*c*R);uv.push(j/4,d/5);}
  if(k)for(let j=0;j<N+2;j++){const a=(k-1)*(N+3)+j,b=a+1,c=a+N+3,e=c+1;idx.push(a,b,c,b,e,c);}k++;if(d>=d1)break;}
 const make=(p,i,u,mat,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;parent.add(m);return m;};
 const shell=make(pos,idx,uv,mats.lining,'Link tunnel lining');
 const fp=[],fi=[],fu=[],lp=[],li=[],lu=[];let q=0;for(let d=d0;;d=Math.min(d1,d+4)){const f=path.sample(d);for(const s of [-1,1]){fp.push(f.p.x+f.r.x*s*R,f.p.y-.86,f.p.z+f.r.z*s*R);fu.push(s,d/4);}if(q)fi.push(q*2-2,q*2,q*2-1,q*2-1,q*2,q*2+1);q++;if(d>=d1)break;}make(fp,fi,fu,mats.floor,'Link tunnel floor');
 // the bore reaches a little past the portals: a gravel apron closes the ground there and dips under the turf where the land lies lower
 if(o.ground)for(const [d,s] of [[d0,-1],[d1,1]]){if(s<0?o.start===false:o.end===false)continue;const ap=[],ai=[],au=[];for(let e=0;e<=6;e++){const f=path.sample(d+s*e*1.75);for(let k=0;k<=8;k++){const l=(k/4-1)*(R+.75),x=f.p.x+f.r.x*l,z=f.p.z+f.r.z*l;ap.push(x,Math.min(o.ground(x,z)-.05,f.p.y-(e?.62:.8)),z);au.push(k/2,e/2);if(e&&k){const n=e*9+k;ai.push(n-10,n-1,n-9,n-9,n-1,n);}}}make(ap,ai,au,mats.floor,'Link tunnel apron');}
 for(let d=d0+4;d<d1-3;d+=9)for(const s of [-1,1]){const n=lp.length/3;for(const e of [0,1.9]){const f=path.sample(d+e);for(const a of [.62,.70]){const c=Math.cos(a)*(R-.07)*s,y=Math.sin(a)*(R-.07);lp.push(f.p.x+f.r.x*c,f.p.y+base+y,f.p.z+f.r.z*c);lu.push(0,0);}}li.push(n,n+1,n+2,n+1,n+3,n+2);}if(li.length)make(lp,li,lu,mats.lamp,'Link tunnel lamps');
 for(const [d,s] of [[d0,1],[d1,-1]]){if(s>0?o.start===false:o.end===false)continue;const f=path.sample(d),W=R+1.25,w=new T.Shape(),e=-1.5;w.moveTo(-W,e);w.lineTo(-W,R*.52);w.quadraticCurveTo(-W*.92,R+2.1,0,R+2.5);w.quadraticCurveTo(W*.92,R+2.1,W,R*.52);w.lineTo(W,e);w.lineTo(R-.1,e);w.lineTo(R-.1,0);w.absarc(0,0,R-.1,0,Math.PI,false);w.lineTo(-R+.1,e);w.closePath();
  const g=new T.ExtrudeGeometry(w,{depth:o.depth??9,bevelEnabled:true,bevelSize:.10,bevelThickness:.10,bevelSegments:1,curveSegments:20}),m=new T.Mesh(g,mats.portal);m.name='Link tunnel portal';m.position.set(f.p.x-f.v.x*s*5,f.p.y+base,f.p.z-f.v.z*s*5);m.rotation.y=Math.atan2(f.v.x*s,f.v.z*s);m.castShadow=m.receiveShadow=true;parent.add(m);
  // ring of dressed voussoirs
  const V0=[],ry=m.rotation.y,cs=Math.cos(ry),sn=Math.sin(ry),B=new T.BoxGeometry(1,1,1),inst=new T.InstancedMesh(B,mats.dress,17),ob=new T.Object3D(),face=5.16;for(let j=0;j<17;j++){const a=(j+.5)*Math.PI/17,rr=R+.32,x=Math.cos(a)*rr,y=Math.sin(a)*rr;ob.position.set(f.p.x+cs*x-f.v.x*s*face,f.p.y+base+y,f.p.z-sn*x-f.v.z*s*face);ob.rotation.set(0,ry,a-Math.PI/2,'YXZ');ob.scale.set(rr*Math.PI/17-.06,j===8?1.05:.78,.24);ob.updateMatrix();inst.setMatrixAt(j,ob.matrix);}inst.name='Link tunnel voussoirs';inst.castShadow=true;parent.add(inst);}
 return shell;
}
/* camera place inside a bore: beside the train, or behind a road vehicle */
function chase(p,v,road=false){
 for(const t of window.LinkRoads73.tunnels){if(!!t.road!==road)continue;const c=t.near(p.x,p.z);let d=null;if(c&&Math.hypot(c[0]-p.x,c[2]-p.z)<4&&Math.abs(c[1]-p.y)<4)d=c[7];
  else for(const g of [t.lead,t.trail]){if(g==null)continue;const [a,b]=g===t.lead?[t.d0-g,t.d0]:[t.d1,t.d1+g];for(let e=a;e<b;e+=1.5){const q=t.path.sample(e).p;if(Math.hypot(q.x-p.x,q.z-p.z)<2.2&&Math.abs(q.y-p.y)<4){d=e;break;}}}
  if(d==null)continue;const s=v&&v.x*t.path.sample(d).v.x+v.z*t.path.sample(d).v.z<0?-1:1,A=t.path.sample(d-s*(road?12:15)),B=t.path.sample(d+s*9),lat=road?0:3.45;
  return {p:A.p.clone().addScaledVector(A.r,lat).setY(A.p.y+(road?3.3:2.35)),t:B.p.clone().setY(B.p.y+(road?1.3:1.9))};}
 return null;
}
window.LinkRoads73={localPath,chase,covered,tube,bore,lining,tunnels:[],approach,travel,deck,route,sweep,measured,track,nearest,PLAN,DECK,OVERLAND,ways:{},all:[]};

/* ---- one look-ahead for every vehicle, whichever system drives it ---- */
const groups=new Map(),gates=[],EMPTY=[],p0=V();
const Traffic={
 groups,gates,hooks:[],
 /* bodies: {x,y,z,hx,hz,len,id}; replaced every frame by the owner */
 set(name,list,rank=1){let g=groups.get(name);if(!g)groups.set(name,g={});g.list=list;g.rank=rank;},
 pose(list,i,p,v,len,id=i){const b=list[i]||(list[i]={});const h=Math.hypot(v.x,v.z)||1;b.x=p.x;b.y=p.y;b.z=p.z;b.hx=v.x/h;b.hz=v.z/h;b.len=len;b.id=id;b.off=false;return b;},
 /* free metres in front of the bumper along at(a)→{x,y,z}, a measured from the vehicle's own centre */
 room(self,group,at,reach=30,only){
  const mine=groups.get(group)?.rank??1,half=self.len/2;let near=EMPTY,first=true;
  for(let a=half-1.2;a<=half+reach;a+=2.2){const p=at(a);if(!p)break;
   if(first){first=false;near=[];for(const [n,g] of groups){if(only&&!only(n))continue;for(const b of g.list){if(b===self||b.off)continue;const dx=b.x-self.x,dz=b.z-self.z;if(dx*dx+dz*dz<(reach+half+12)**2&&Math.abs(b.y-self.y)<14)near.push([b,g.rank]);}}if(!near.length)return Infinity;}
   for(const [b,rank] of near){const dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(p.y-b.y)>2.7)continue;const u=dx*b.hx+dz*b.hz,w=dx*b.hz-dz*b.hx;if(Math.abs(u)>b.len/2+.9||Math.abs(w)>1.85)continue;
    // level with each other at a merge: the higher rank, then the lower number, goes first
    if((b.x-self.x)*self.hx+(b.z-self.z)*self.hz<half-.4&&(mine>rank||mine===rank&&self.id<b.id))continue;
    return Math.max(0,a-half-1.7);}}
  return Infinity;
 },
 gate(cut,island){const g={cut,island,open:true,busy:false,claim:0};gates.push(g);return g;},
 /* ring traffic against the ramps: metres to a stop line that is closed just now */
 stop(island,d,dir,L,half){let r=Infinity;for(const g of gates){if(g.island!==island||g.dir!==dir)continue;const w0=g.dir>0?g.lo:g.hi,gap=wrap((w0-d)*dir,L)-half-1.6;if(gap>L*.5)continue;if(!g.open&&gap>-.5&&gap<40)r=Math.min(r,Math.max(0,gap));}return r;},
 tick(t){if(t===this.now)return;this.now=t;for(const f of this.hooks)f(t);this.plan();},
 plan(){
  for(const g of gates){
   if(g.rail){g.open=!g.rail();continue;}
   const {cut,way}=g;let claim=false,busy=false;
   for(const [,q] of groups)for(const b of q.list){if(b.off)continue;if(b.way===way){const front=b.d+b.len/2;if(front>cut.s0-34&&b.d-b.len/2<cut.s1+1.5)claim=true;}
    else if(b.island===g.island&&b.dir===-1){const c=wrap(b.d-g.lo+20,g.L)-20;if(c+b.len/2>-.8&&c-b.len/2<g.hi-g.lo+.8)busy=true;}}
   g.open=!claim;g.busy=busy;
  }
 },
 /* a ramp user waits before the opposite lane until it has emptied */
 hold(way,d,half){let r=Infinity;for(const g of gates)if(g.way===way&&g.busy){const gap=g.cut.s0-d-half-.8;if(gap>-1.5&&gap<40)r=Math.min(r,Math.max(0,gap));}return r;},
 addWay(way,islands){for(const c of way.cuts){const isl=islands.find(i=>i.road===c.road);if(!isl)continue;const L=c.road.length,a=c.d0,b=a+(wrap(c.d1-a+L/2,L)-L/2),lo=Math.min(a,b)-5,hi=Math.max(a,b)+5;gates.push({cut:c,way,island:isl.id,dir:-1,lo:wrap(lo,L),hi:wrap(lo,L)+(hi-lo),L,open:true,busy:false});}}
};
window.Traffic73=Traffic;
})();
