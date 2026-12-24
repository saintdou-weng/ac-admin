"""Insert or refresh the shared block world-landscape-v72 in every island page and the collection, just before the
controller script, then refresh world-manifest.json.  Source: refine/tools/src/landscape72.js
usage (from apps/world): python3 refine/tools/landscape_sync.py [outdir]   (outdir = write copies there, touch nothing)"""
import re, sys, os, json, hashlib, datetime, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
out = sys.argv[1] if len(sys.argv) > 1 else None
src = open('refine/tools/src/landscape72.js', encoding='utf-8').read().strip()
r = subprocess.run(['node', '-e', 'new Function(require("fs").readFileSync(0,"utf8"))'], input=src, text=True, capture_output=True)
if r.returncode: raise SystemExit(r.stderr[-600:])
assert '</script' not in src
block = '<script id="world-landscape-v72">' + src + '\n</script>\n'
files = ['island1.html', 'island2.html', 'island3.html', 'island4.html', 'seasons_express.html']
for f in files:
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'<script id="world-landscape-v72">.*?</script>\n', '', s, flags=re.S)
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
