import json,sys,os,subprocess
from concurrent.futures import ThreadPoolExecutor as T
d=sys.argv[1]; mode=sys.argv[2]
def curl(u,o=None):
    c=['curl','-sS','-m','100','-A','asset-fetch',u]
    if o: os.makedirs(os.path.dirname(o),exist_ok=True); subprocess.run(c+['-o',o],check=True)
    else: return subprocess.run(c,capture_output=True,check=True).stdout
def files(a): return json.loads(curl(f'https://api.polyhaven.com/files/{a}'))
jobs=[]
MODELS=['tree_small_02','island_tree_01','island_tree_02','island_tree_03','jacaranda_tree','searsia_lucida','grass_medium_01','grass_bermuda_01','weed_plant_02','shrub_02','modular_electricity_poles']
if mode=='sizes':
    def g(a):
        f=files(a)['gltf']; r='1k' if '1k' in f else list(f)[0]; x=f[r]['gltf']; return a,r,round((x['size']+sum(i['size'] for i in x['include'].values()))/1e6,1)
    print(list(T(6).map(g,MODELS)))
else:
    want=sys.argv[3:]
    for a in want:
        k,a=a.split(':'); f=files(a)
        if k=='hdri': x=f['hdri']['4k']['hdr']; jobs.append((x['url'],f'{d}/hdri/{a}.hdr'))
        if k=='tex':
            for m in ('Diffuse','nor_gl','Rough','Displacement','arm'):
                if m in f and '2k' in f[m]: e=f[m]['2k'].get('jpg') or f[m]['2k'].get('png'); jobs.append((e['url'],f'{d}/tex/{a}_{m}.jpg'))
        if k=='model':
            x=f['gltf']['1k']['gltf']; jobs.append((x['url'],f'{d}/model/{a}/{a}.gltf'))
            for p,i in x['include'].items():
                assert '..' not in p and not p.startswith('/'); jobs.append((i['url'],f'{d}/model/{a}/{p}'))
    list(T(8).map(lambda j:curl(*j),jobs)); print(len(jobs),'files')
