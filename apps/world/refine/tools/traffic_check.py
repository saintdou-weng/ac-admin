"""Run the road traffic of the whole archipelago with a stepped clock and look for anything that goes through anything else.
usage (from apps/world): python3 refine/tools/traffic_check.py seasons_express.html [simulated seconds, default 150] [--only=Tokyo]
Checks every 0.25 s: vehicle against vehicle (oriented footprints), vehicle against the deck of any slip road or bridge approach,
wheels against the road surface, vehicles standing still for more than 45 s.  Trees standing in a lane or through a deck are
counted from the planted matrices.  ride_check.py drives the camper's own route across every bridge."""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
INIT = r"""(()=>{const R=window.requestAnimationFrame.bind(window),P=performance.now.bind(performance);window.__landscapeLock72=1;const q=[];let step=false,t=0;
window.requestAnimationFrame=f=>{if(step){q.push(f);return q.length;}return R(n=>{if(step)q.push(f);else f(n)});};performance.now=()=>step?t:P();
window.__clock={hold(){t=P();step=true;},free(){step=false;for(const f of q.splice(0))R(f);},run(n,dt,each){for(let i=0;i<n;i++){t+=dt;const l=q.splice(0);for(const f of l)f(t);if(each&&each(i)===false)return i+1;}return n;}};})()"""
CHECK = r"""(secs)=>{const X=Traffic73,LR=LinkRoads73,r=window.__r,draw=r.render;r.render=()=>{};const W=window.__rz?.carKinds,deck=new Map();
 for(const l of Object.values(LR.ways))for(const a of l)a.P.forEach((p,i)=>{const k=Math.floor(p.x/8)+','+Math.floor(p.z/8);(deck.get(k)??deck.set(k,[]).get(k)).push([p.x,p.y,p.z,a.W[i]/2,a.name,i<a.zone]);});
 const out={frames:0,samples:0,vehicles:{},hits:{},deck:{},stuck:{},gap:99},still=new Map(),seen=new Set(),run=new Set();
 const corners=(b,w)=>{const L=b.len/2,q=[];for(const [u,v] of [[1,1],[1,-1],[-1,-1],[-1,1]])q.push([b.x+b.hx*L*u+b.hz*w*v,b.z+b.hz*L*u-b.hx*w*v]);return q;};
 const over=(a,b)=>{if(Math.abs(a.y-b.y)>2.4||Math.hypot(a.x-b.x,a.z-b.z)>(a.len+b.len)/2+1)return false;const A=corners(a,.88),B=corners(b,.88);for(const [hx,hz] of [[a.hx,a.hz],[a.hz,-a.hx],[b.hx,b.hz],[b.hz,-b.hx]]){const f=q=>q.map(c=>c[0]*hx+c[1]*hz),p=f(A),s=f(B);if(Math.max(...p)<Math.min(...s)+.02||Math.max(...s)<Math.min(...p)+.02)return false;}return true;};
 const all=()=>{const l=[];for(const [g,q] of X.groups)for(const b of q.list)if(!b.off)l.push([g+'#'+b.id,b]);return l;};
 out.frames=__clock.run(secs*20,50,i=>{if(i%5)return;out.samples++;const l=all();if(i===200)for(const [n,b] of l){const s=still.get(n);if(s&&s[2]>0)run.add(n.split('#')[0]);}for(const [n,b] of l){const g=n.split('#')[0];out.vehicles[g]=Math.max(out.vehicles[g]??0,+n.split('#')[1]+1);
   const s=still.get(n);if(!s||Math.hypot(s[0]-b.x,s[1]-b.z)>.4)still.set(n,[b.x,b.z,i]);else if(i-s[2]>900&&!seen.has(n)&&run.has(g)&&g!=='tokyo crossing'){seen.add(n);out.stuck[n]=[Math.round(b.x),Math.round(b.z)];}
   for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(const d of deck.get((Math.floor(b.x/8)+a)+','+(Math.floor(b.z/8)+c))??[]){if(d[5]&&d[1]-b.y<.7)continue;if(b.way&&Math.abs(d[1]-b.y)<.7)continue;const u=(d[0]-b.x)*b.hx+(d[2]-b.z)*b.hz,v=(d[0]-b.x)*b.hz-(d[2]-b.z)*b.hx;if(Math.abs(u)<b.len/2&&Math.abs(v)<d[3]+.8&&d[1]-b.y>.35&&d[1]-.72-b.y<3.1)out.deck[n+' '+d[4]]??=[+(d[1]-b.y).toFixed(1),Math.round(b.x),Math.round(b.z),!!d[5]];}}
  for(let a=0;a<l.length;a++)for(let c=a+1;c<l.length;c++)if(over(l[a][1],l[c][1])){const k=l[a][0]+' × '+l[c][0];(out.hits[k]??=[0,Math.round(l[a][1].x),Math.round(l[a][1].z),i])[0]++;}});
 r.render=draw;return out;}"""
TOWN = r"""(secs)=>{const D=window.Island4Life?.districts??[],r=window.__r,draw=r.render;r.render=()=>{};const res={};__clock.run(secs*20,50,i=>{if(i%5)return;for(const d of D){if(!d.g.visible)continue;const C=d.cars.filter(c=>!c.off);for(let a=0;a<C.length;a++)for(let b=a+1;b<C.length;b++){const p=C[a],q=C[b],u=(q.x-p.x)*p.hx+(q.z-p.z)*p.hz,v=(q.x-p.x)*p.hz-(q.z-p.z)*p.hx;if(Math.abs(u)<(p.len+q.len)/2*.96&&Math.abs(v)<1.75&&Math.abs(p.y-q.y)<2)(res[d.id+' '+a+'×'+b]??=[0,+u.toFixed(1),+v.toFixed(1),i])[0]++;}}});r.render=draw;return res;}"""
TREES = r"""()=>{const T=THREE,m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),w=RailwayApp.world,net=w.island2?.camperNetwork,out={cleared:window.Landscape72?.cleared??null,planted:window.Landscape72?.planted,lane:0,deck:0,first:[]};
 const cells=new Map(),put=(x,y,z,r,k)=>{const c=Math.floor(x/8)+','+Math.floor(z/8);(cells.get(c)??cells.set(c,[]).get(c)).push([x,y,z,r,k]);};
 const rz=w.__rzRoad;for(let d=0;d<rz.P;d+=2){rz.sample(d,0,p);put(p.x,p.y,p.z,2.9,'road1');}for(const k of [2,3,4]){const r=net?.roads?.[k];if(r)for(let d=0;d<r.length;d+=2){const f=r.sample(d,0).p;put(f.x,f.y,f.z,3.9,'road'+k);}}
 for(const l of Object.values(LinkRoads73.ways))for(const a of l)a.P.forEach((q,i)=>put(q.x,q.y,q.z,a.W[i]/2,a.name));
 for(const f of window.Landscape72.forests?.values?.()??[])for(const b of f.blocks)for(const [k,x,y,z,h] of b.list)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const c of cells.get((Math.floor(x/8)+i)+','+(Math.floor(z/8)+j))??[])if(Math.hypot(c[0]-x,c[2]-z)<c[3]&&y<c[1]+3&&y+h>c[1]+.2){out[c[4].startsWith('road')?'lane':'deck']++;if(out.first.length<8)out.first.push([c[4],k,Math.round(x),Math.round(z),+h.toFixed(1)]);i=j=9;break;}
 return out;}"""
async def main():
    only = next((a[7:] for a in sys.argv if a.startswith('--only=')), '')
    f = sys.argv[1]; secs = int(next((a for a in sys.argv[2:] if a.isdigit()), 150))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 480, 'height': 300}); err = []
        pg.on('pageerror', lambda e: err.append(str(e)[:200]))
        await pg.add_init_script(INIT); await pg.goto('file://' + os.path.abspath(f), wait_until='load', timeout=300000)
        await pg.wait_for_function('window.RailwayApp&&window.RailwayApp.world', timeout=300000)
        await pg.evaluate("()=>{const s=RailwayApp.world.scene,o=s.onBeforeRender;s.onBeforeRender=function(r,...a){window.__r=r;o.call(this,r,...a)}}")
        for c in ['seekIsland(.02)', 'seekThird(.02)', 'seekFourth(.02)']:
            await pg.evaluate('c=>{try{RailwayApp[c[0]]?.(c[1])}catch(e){}}', [c.split('(')[0], float(c.split('(')[1][:-1])]); await pg.wait_for_timeout(5000)
        print('trees', json.dumps(await pg.evaluate(TREES)), flush=True)
        for name, call in [('island 1 + bridge', ['seek', .1]), ('Tokyo', ['seek', .56]), ('island 2', ['seekIsland', .03]), ('island 3', ['seekThird', .97]), ('island 4', ['seekFourth', .985])]:
            if only and only not in name: continue
            await pg.evaluate('c=>RailwayApp[c[0]]?.(c[1])', call); await pg.wait_for_timeout(4000); await pg.evaluate('__clock.hold()')
            print(name, json.dumps(await pg.evaluate(CHECK, secs), ensure_ascii=False), flush=True)
            if name == 'island 4': print('towns', json.dumps(await pg.evaluate(TOWN, 40)), flush=True)
            await pg.evaluate('__clock.free()')
        print('errors', err); await b.close()
asyncio.run(main())
