# Makes a folder with only what the game needs to run, for putting it online (prompt 20: Cloudflare Pages takes at most 1,000 files by drag
# and drop, and the game's own folder has about 1,700, nearly all of them git's history and test pictures). It reads index.html, copies every
# file the page loads (its scripts and style sheet), and makes a zip of the same, ready to drag into Cloudflare Pages' "Upload and deploy".
# Run it from anywhere:
#   python3 tools/make-upload.py                  -> ../delivery-artist-upload/ and ../delivery-artist-upload.zip, next to the game's folder
#   python3 tools/make-upload.py <folder>         -> that folder, and <folder>.zip
import os, re, shutil, sys, zipfile

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.dirname(GAME), 'delivery-artist-upload')

page = open(os.path.join(GAME, 'index.html'), encoding='utf-8').read()
# every local file the page asks for: src="..." and href="...", without the ?v= that makes browsers fetch a new copy
wanted = sorted({m.split('?')[0] for m in re.findall(r'(?:src|href)="([^"]+)"', page) if not re.match(r'^(https?:)?//|^data:|^#', m)})
wanted = ['index.html'] + wanted
# and the recorded music (prompt 61), which the page asks for as it plays, not in its own lines
music_dir = os.path.join(GAME, 'assets', 'music')
if os.path.isdir(music_dir):
    wanted += sorted('assets/music/' + f for f in os.listdir(music_dir) if f.endswith('.mp3'))
# and the postmark book's and the backpack's pictures (prompt 83), which the page and its style sheet ask for when they're opened
marks_dir = os.path.join(GAME, 'assets', 'postmarks')
if os.path.isdir(marks_dir):
    wanted += sorted('assets/postmarks/' + f for f in os.listdir(marks_dir) if f.endswith('.webp'))

# and the faces (0.278v), which a bubble asks for when somebody speaks
faces_dir = os.path.join(GAME, 'assets', 'portraits')
if os.path.isdir(faces_dir):
    wanted += sorted('assets/portraits/' + f for f in os.listdir(faces_dir) if f.endswith('.webp'))

if os.path.exists(OUT):
    shutil.rmtree(OUT)
missing = []
for path in wanted:
    src = os.path.join(GAME, path)
    if not os.path.isfile(src):
        missing.append(path)
        continue
    dst = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(src, dst)
if missing:
    sys.exit('Missing, so nothing would work: ' + ', '.join(missing))

zip_path = OUT + '.zip'
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
    for path in wanted:
        z.write(os.path.join(OUT, path), path)

size = sum(os.path.getsize(os.path.join(OUT, p)) for p in wanted)
print(f'{len(wanted)} files, {size / 1e6:.1f} MB, in {OUT}')
print(f'and zipped: {zip_path} ({os.path.getsize(zip_path) / 1e6:.1f} MB)')
