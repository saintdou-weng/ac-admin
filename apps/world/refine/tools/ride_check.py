"""Ride the real train across the two crossings of island 4 in the collection, with a stepped clock so headless Chrome can keep up.
usage (from apps/world): python3 refine/tools/ride_check.py seasons_express.html <out_dir>
Every animation frame is executed (dt 1/20 s, the page's own cap); only the drawing in between is skipped. Reports the ride,
the largest jump between frames for track position, heading, height and camera, and saves pictures on the way."""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
INIT = r"""(()=>{const R=window.requestAnimationFrame.bind(window),P=performance.now.bind(performance);window.__landscapeLock72=1;const q=[];let step=false,t=0;
window.requestAnimationFrame=f=>{if(step){q.push(f);return q.length;}return R(n=>{if(step)q.push(f);else f(n)});};performance.now=()=>step?t:P();
window.__clock={hold(){t=P();step=true;},run(n,dt,each){for(let i=0;i<n;i++){t+=dt;const l=q.splice(0);for(const f of l)f(t);if(each&&each()===false)return i+1;}return n;}};})()"""
RIDE = r"""([goal,cap])=>{const A=RailwayApp,r=window.__r,draw=r.render;r.render=()=>{};const L=window.__log??(window.__log=[]);let d0=null,left=0;
 const n=__clock.run(cap,50,()=>{const g=A.getState(),c=A.routeContext(g.tripD);if(d0!==null&&g.tripD<d0-5000)left=1;d0=g.tripD;L.push([+g.tripD.toFixed(2),c.kind,c.p.x,c.p.y,c.p.z,c.v.x,c.v.y,c.v.z,...g.cameraPosition]);return !(left?g.tripD+1e5>=goal:g.tripD>=goal);});
 r.render=draw;return [n,L.at(-1)[0],L.at(-1)[1],A.getState().view];}"""
async def main(f, out):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1100, 'height': 690}); err = []
        pg.on('pageerror', lambda e: err.append(str(e)[:200]))
        await pg.add_init_script(INIT)
        await pg.goto('file://' + os.path.abspath(f), wait_until='load', timeout=300000)
        await pg.wait_for_function('window.RailwayApp&&window.RailwayApp.world', timeout=300000)
        await pg.evaluate("()=>{const s=RailwayApp.world.scene,o=s.onBeforeRender;s.onBeforeRender=function(r,...a){window.__r=r;o.call(this,r,...a)}}")
        await pg.add_style_tag(content='body *{visibility:hidden!important}canvas{visibility:visible!important}')
        for name, start, goals in [('L34', 'A.seekThird(.944)', [('leaving_island3', 8640), ('mid_bridge34', 9350), ('arriving_junction', 10110), ('on_island4', 10260)]),
                                   ('L41', 'A.seekFourth(.985)', [('leaving_junction', 15165), ('mid_bridge41', 15900), ('arriving_island1', 16640), ('on_island1', 100120)])]:
            await pg.evaluate('()=>{const A=RailwayApp;' + start + ';A.setRoute("globe");A.setView("follow");if(!A.getState().playing)document.getElementById("play")?.click();window.__log=[];}')
            await pg.wait_for_timeout(9000); await pg.evaluate('__clock.hold()')
            for label, goal in goals:
                r = await pg.evaluate(RIDE, [goal, 30000])
                await pg.evaluate('__clock.run(1,16)'); await pg.screenshot(path=f'{out}/{name}_{label}.jpg', type='jpeg', quality=84, timeout=180000)
                print(name, label, r, flush=True)
            s = await pg.evaluate("""()=>{const L=__log,o={frames:L.length,from:L[0][0],to:L.at(-1)[0],kinds:[...new Set(L.map(l=>l[1]))],step:0,climb:0,turn:0,camera:0};
              for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],d=Math.hypot(b[2]-a[2],b[3]-a[3],b[4]-a[4]);if(d>o.step){o.step=d;o.stepAt=b[0]}const h=Math.hypot(b[2]-a[2],b[4]-a[4]);if(h>.05&&Math.abs(b[3]-a[3])/h>o.climb){o.climb=Math.abs(b[3]-a[3])/h;o.climbAt=b[0]}
               const t=Math.acos(Math.min(1,a[5]*b[5]+a[6]*b[6]+a[7]*b[7]))*57.3;if(t>o.turn){o.turn=t;o.turnAt=b[0]}const c=Math.hypot(b[8]-a[8],b[9]-a[9],b[10]-a[10]);if(c>o.camera){o.camera=c;o.cameraAt=b[0]}}
              for(const k of ['step','climb','turn','camera'])o[k]=+o[k].toFixed(3);return o}""")
            print(name, json.dumps(s), flush=True)
            await pg.reload(wait_until='load', timeout=300000); await pg.wait_for_function('window.RailwayApp&&window.RailwayApp.world', timeout=300000)
            await pg.evaluate("()=>{const s=RailwayApp.world.scene,o=s.onBeforeRender;s.onBeforeRender=function(r,...a){window.__r=r;o.call(this,r,...a)}}"); await pg.add_style_tag(content='body *{visibility:hidden!important}canvas{visibility:visible!important}')
        print('errors', err); await b.close()
asyncio.run(main(sys.argv[1], sys.argv[2]))
