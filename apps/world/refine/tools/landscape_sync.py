"""Insert or refresh the shared blocks in every island page and the collection, then refresh world-manifest.json.
  world-landscape-v72   refine/tools/src/landscape72.js   (just before the controller script)
  world-link-roads-v73  refine/tools/src/links73.js       (junctions, tunnels, traffic look-ahead)
  cars73:begin … end    refine/tools/src/cars73.js        (vehicle bodies and paint, inside the pbr part-5 script)
usage (from apps/world): python3 refine/tools/landscape_sync.py [outdir]   (outdir = write copies there, touch nothing)"""
import re, sys, os, json, hashlib, datetime, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
out = sys.argv[1] if len(sys.argv) > 1 else None
src = open('refine/tools/src/landscape72.js', encoding='utf-8').read().strip()
links = open('refine/tools/src/links73.js', encoding='utf-8').read().rstrip('\n')
cars = open('refine/tools/src/cars73.js', encoding='utf-8').read().rstrip('\n')
for text in (src, links, cars):
    r = subprocess.run(['node', '-e', 'new Function(require("fs").readFileSync(0,"utf8"))'], input=text, text=True, capture_output=True)
    if r.returncode: raise SystemExit(r.stderr[-600:])
    assert '</script' not in text
block = '<script id="world-landscape-v72">' + src + '\n</script>\n'
files = ['island1.html', 'island2.html', 'island3.html', 'island4.html', 'seasons_express.html']
for f in files:
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'<script id="world-landscape-v72">.*?</script>\n', '', s, flags=re.S)
    at = s.rfind('<script', 0, s.rindex('window.RailwayApp={'))
    s, n = re.subn(r'(<script id="world-link-roads-v73">).*?(\n</script>)', lambda m: m.group(1) + links + m.group(2), s, flags=re.S)
    s, k = re.subn(r'(/\* cars73:begin \*/\n).*?(\n/\* cars73:end \*/)', lambda m: m.group(1) + cars + m.group(2), s, flags=re.S)
    assert n == 1 and k == 1, (f, n, k)
    at = s.rfind('<script', 0, s.rindex('window.RailwayApp={'))
    s = s[:at] + block + s[at:]
    open(os.path.join(out, f) if out else f, 'w', encoding='utf-8').write(s)
    print(f, len(s.encode()))
if not out:
    m = json.load(open('world-manifest.json', encoding='utf-8'))
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    for f in files:
        b = open(f, 'rb').read(); m['files'][f] = {'sha': hashlib.sha256(b).hexdigest()[:32], 'bytes': len(b), 'updatedAt': now}
    m['updatedAt'] = now[:10]
    open('world-manifest.json', 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
