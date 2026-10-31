import sys, json, base64, pathlib
root, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
case = json.loads((root/'docs/drafts/cases/fibroadenoma.json').read_text(encoding='utf-8'))
for o in case['options']:
    if o['id'] == 'od_mammo': o['tag'] = 'acceptable'   # owner ruling 2026-10-31
t = (out/'template-artifact.html').read_text(encoding='utf-8')
t = t.replace('__CASE__', json.dumps(case, ensure_ascii=False))
for key, f in [('ROOM','room'),('PATIENT','patient'),('MALE','hands_male'),('FEMALE','hands_female')]:
    t = t.replace(f'__GLB_{key}__', base64.b64encode((root/f'public/models/{f}.glb').read_bytes()).decode())
assert '__' not in t.split('<script type="module">')[1].split('const T =')[0].replace('__CASE__','')
(out/'fibroadenoma-playtest-artifact.html').write_text(t, encoding='utf-8')
print('ok', len(t)//1024, 'KB')
