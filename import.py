"""Run python import.py <user-provided archive>. No scripts are extracted."""
from pathlib import Path
import json, zipfile, sys
root=Path(__file__).resolve().parent/'web'
media=root/'media'
media.mkdir(exist_ok=True)
with zipfile.ZipFile(sys.argv[1]) as z:
    paths={p[p.lower().index('public/'):].lower():p for p in z.namelist() if 'public/' in p.lower()}
    def read(path):
        i=z.getinfo(paths[path.lower()])
        if i.file_size>8000000: raise ValueError('Oversized asset')
        return z.read(i)
    heroes=json.loads(read('public/database/herolist.json'))
    if [h['name'] for h in heroes]!=json.loads((root/'names.json').read_text()): raise ValueError('Expected original V5.1 catalog')
    for i,h in enumerate(heroes):
        for key,ext,magic in [('img','png',b'\x89PNG'),('voice','ogg',b'OggS')]:
            b=read('public'+h[key])
            if not b.startswith(magic): print('Check',i,key);continue
            (media/f'{i}.{ext}').write_bytes(b)
