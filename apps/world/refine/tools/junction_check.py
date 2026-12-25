"""Measure every road crossing between the islands: joints with the ring roads, grade, bends, clearance over rails and roads.
usage (from apps/world): python3 refine/tools/junction_check.py seasons_express.html"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
JS = r"""()=>{const w=RailwayApp.world,N=w.openIsland2().camperNetwork,LR=LinkRoads73,T=THREE,out={};
 const rails=[],F=[SeasonsRail,SeasonsIsland2,SeasonsIsland3,SeasonsIsland4];for(const f of F)for(let i=0;i<4000;i++){const p=f.frame(i/4000).p;rails.push([p.x,p.y,p.z]);}
 for(const l of [w.island2.links.bridge,SeasonsIsland3.links.bridge23,SeasonsIsland3.links.bridge32,SeasonsIsland4.L34,SeasonsIsland4.L41])for(let d=0;d<l.length;d+=1){const p=l.sample(d).p;rails.push([p.x,p.y,p.z]);}
 for(const [a,b] of [[1,2],[2,1],[2,3],[3,2],[3,4],[4,3],[4,1],[1,4]]){const dir=(a<b&&!(a===1&&b===4)||a===4&&b===1)?1:-1,lane=i=>i===1?1.38:1.6,L=N.crossLengthFor(dir,a,b),S=d=>N.sampleCross(d,dir,1.6,a,b),A=N.roads[a].sample(N.entry(a,b),lane(a)),B=N.roads[b].sample(N.exit(b,a),lane(b)),s=S(0),e=S(L);
  let grade=0,at=0,bend=0,bat=0,jump=0,low=99,lat=0,prev=null;for(let d=0;d<=L;d+=1){const f=S(d);if(prev){const h=Math.hypot(f.p.x-prev.p.x,f.p.z-prev.p.z),g=Math.abs(f.p.y-prev.p.y)/Math.max(.2,h);if(g>grade){grade=g;at=d;}jump=Math.max(jump,f.p.distanceTo(prev.p));let t=Math.abs(Math.atan2(f.v.x,f.v.z)-Math.atan2(prev.v.x,prev.v.z));if(t>Math.PI)t=2*Math.PI-t;if(t>bend){bend=t;bat=d;}}prev=f;
   if(d>30&&d<L-30)for(const q of rails){const h=(q[0]-f.p.x)**2+(q[2]-f.p.z)**2;if(h<9){const y=f.p.y-q[1];if(y>-1&&y<low){low=y;lat=d;}}}}
  out[a+'→'+b]={length:Math.round(L),joinStart:+s.p.distanceTo(A.p).toFixed(2),joinEnd:+e.p.distanceTo(B.p).toFixed(2),headStart:+(Math.acos(Math.min(1,s.v.dot(A.v)))*57.3).toFixed(1),headEnd:+(Math.acos(Math.min(1,e.v.dot(B.v)))*57.3).toFixed(1),grade:+(grade*100).toFixed(1)+'% @'+at,degPerMetre:+(bend*57.3).toFixed(1)+' @'+bat,longestStep:+jump.toFixed(2),aboveRail:+low.toFixed(1)+' @'+lat};}
 return out;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 300, 'height': 200}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200]))
        await pg.goto('file://' + os.path.abspath(sys.argv[1]), wait_until='load', timeout=300000)
        await pg.wait_for_function('window.RailwayApp&&window.RailwayApp.world', timeout=300000)
        for c in ('seekIsland', 'seekThird', 'seekFourth'): await pg.evaluate('c=>RailwayApp[c](.1)', c); await pg.wait_for_timeout(5000)
        for k, v in (await pg.evaluate(JS)).items(): print(k, json.dumps(v, ensure_ascii=False))
        print('errors', err); await b.close()
asyncio.run(main())
