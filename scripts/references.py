"""Index the visual study files. Source links and local study images stay outside dist."""
from pathlib import Path
from urllib.parse import unquote, quote
import hashlib
import html
import re
import shutil
import subprocess
import sys
import unicodedata

root = Path(__file__).resolve().parents[1]
data = root / "data"
folder = data / "refs"
images = folder / "images"
images.mkdir(exist_ok=True)
commons = "https://commons.wikimedia.org/wiki/File:"
index = (data / "architecture/locations.md").read_text()
architecture = [(title, commons + link.split("/")[-1]) for title,link in
                re.findall(r"^- \[(.*?)\].*?Photograph\]\((.*?)\)",index,re.M)]

def links(file):
    return [(unquote(url.split("File:")[-1]).replace("_"," ")[:-4].split(" - geograph")[0],url)
            for url in (data / "furniture" / file).read_text().splitlines()]

groups = [("Architecture", "pa", architecture), ("Street details", "furref", links("references.txt")),
          ("The spring", "bathref", links("bathhouse.txt"))]
count = total = 0
cards = []
for label,key,photos in groups:
    for i,(title,link) in enumerate(photos):
        total += 1
        dest = images / f"{key}-{i+1:03}.jpg"
        cached = Path(sys.argv[1])/f"{key}{i}.jpg" if len(sys.argv)>1 else None
        if cached and cached.is_file() and not dest.exists():
            shutil.copyfile(cached, dest)
        if not dest.exists():
            name = unicodedata.normalize('NFC', unquote(link.split("File:")[-1]).replace(" ","_"))
            md = hashlib.md5(name.encode()).hexdigest()
            src = "https://upload.wikimedia.org/wikipedia/commons/"+md[0]+"/"+md[:2]+"/"+quote(name)
            subprocess.run(["curl","-sfL","--max-time","15",src,"-o",str(dest)])
        safe = html.escape(link,quote=True)
        if dest.exists() and dest.read_bytes()[:2] == b'\xff\xd8':
            count += 1
            local = dest.relative_to(folder)
            img = f'<a href="{local}"><img loading="lazy" src="{local}" alt="{html.escape(title)}"></a>'
        else:
            print('Missing',link)
            img = f'<a class="missing" href="{safe}">View on Wikimedia Commons</a>'
        cards.append(f'<article data-group="{key}">{img}<h2>{html.escape(title)}</h2>'
                     f'<a href="{safe}">{label} {i+1:02} · Credits and licence ↗</a></article>')
print(count, 'local references from', total, 'source records')
page="""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Photographic references · The Pantiles</title>
<style>
body{margin:4vw;background:#f7f4ed;color:#23392d;font:15px/1.5 system-ui}h1{font:normal clamp(32px,5vw,60px)/1 Georgia;margin:0 0 16px}
a{color:#565c48;text-underline-offset:4px}nav{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}button,input{border:1px solid #b8b7ab;padding:10px 14px;border-radius:6px;background:none;color:inherit;cursor:pointer;font:inherit}
button[aria-pressed=true]{background:#223a30;color:white}input{flex:1;cursor:text}main{display:grid;gap:24px 16px;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))}article{font-size:12px}img,.missing{border-radius:6px;width:100%;aspect-ratio:4/3;object-fit:contain;background:#e4e1d8;display:grid;place-items:center}h2{font:normal 19px/1.22 Georgia;margin:11px 0 7px}p{max-width:76ch}</style></head><body>
<h1>The Pantiles</h1><p>Photographic studies for the 3D walk. Select a picture to open it at full size. Each credit link leads to the original source, attribution and reuse terms.</p>
<nav><button data-key="" aria-pressed="true">All</button><button data-key="pa">Architecture</button><button data-key="furref">Street details</button><button data-key="bathref">The spring</button><input type="search" aria-label="Filter by title" placeholder="Filter by title"></nav><main>"""
page += "\n".join(cards)
page += """</main><script>
const search=document.querySelector('input'),buttons=document.querySelectorAll('button')
let key=''
function refresh(){for(const card of document.querySelectorAll('article'))card.hidden=(key&&card.dataset.group!==key)||!card.textContent.toLowerCase().includes(search.value.toLowerCase())}
for(const b of buttons)b.onclick=()=>{key=b.dataset.key;for(const c of buttons)c.setAttribute('aria-pressed',c===b);refresh()}
search.oninput=refresh
</script></body></html>"""
(folder / "gallery.html").write_text(page)
