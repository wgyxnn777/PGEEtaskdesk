"""Relocatable resource catalog. Stable IDs are relative to the materials directory."""
import json, os, re, time, unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
LAYOUT=json.loads((ROOT/'config/layout.json').read_text())
MATERIALS=Path(os.environ.get('TASKDESK_MATERIALS',str(ROOT/LAYOUT['materialsDirectory']))).expanduser().resolve()
SOURCE=Path(os.environ['TASKDESK_SOURCE_ROOT']).expanduser().resolve() if os.environ.get('TASKDESK_SOURCE_ROOT') else None
_cache=None;_cache_at=0

def canonical(path):
    path=str(path)
    if path.startswith('v:'): return 'v:'+canonical(path[2:])
    if path.startswith('/library/'):return path
    legacy=LAYOUT.get('legacyRoot','').rstrip('/')
    if legacy and path.startswith(legacy+'/'):
        legacy+='/'
        tail=path[len(legacy):]
        for old,new in LAYOUT['moves'].items():
            if tail==old or tail.startswith(old+'/'):
                return '/library/'+new+tail[len(old):]
        if '/' not in tail and tail.endswith('.md'):return '/library/学习计划与笔记/'+tail
    return path

def resolve(relative):
    """Only descendants of the material root; optionally map staged assets read-only."""
    if not isinstance(relative,str) or '\x00' in relative: raise ValueError('Invalid resource')
    candidate=(MATERIALS/relative).resolve()
    if not candidate.is_relative_to(MATERIALS):raise ValueError('Outside library')
    if candidate.exists() or SOURCE is None:return candidate
    for old,new in LAYOUT['moves'].items():
        if relative==new or relative.startswith(new+'/'):
            candidate=(SOURCE/old/relative[len(new):].lstrip('/')).resolve() if relative!=new else (SOURCE/old).resolve()
            if not candidate.is_relative_to(SOURCE):raise ValueError('Outside staged library')
            return candidate
    if relative.startswith('学习计划与笔记/'):
        candidate=(SOURCE/relative.split('/',1)[1]).resolve()
        if candidate.is_relative_to(SOURCE):return candidate
    return candidate

def natural(value):return [int(x) if x.isdigit() else x.lower() for x in re.split(r'(\d+)',str(value))]

def download_identity(relative):
    # Downloader sequence numbers and folder spacing may change between batches.
    def label(value):
        value=unicodedata.normalize('NFKC',value)
        value=re.sub(r'^(?:\[\d+\]\s*[-_—–]*|\d+[.、_-])\s*','',value)
        return re.sub(r'\s+','',value).replace('—','-').replace('–','-')
    path=Path(relative)
    return tuple(label(part) for part in path.parent.parts)+(label(path.stem),)

def catalog(refresh=False):
    global _cache,_cache_at
    if _cache and not refresh and time.monotonic()-_cache_at<60:return _cache
    courses=[]
    for spec in LAYOUT['courses']:
        folder=resolve(spec['dir']); groups={};pending=[]
        if folder.exists():
            for path in sorted(folder.rglob('*'),key=natural):
                if not path.is_file():continue
                rel=path.relative_to(folder).as_posix()
                if path.name.endswith('.downloading'):
                    expected=rel.split('.mp4.',1)[0]+'.mp4'
                    pending.append({'path':rel,'expected':expected,'available':(folder/expected).is_file()})
                elif path.suffix.lower() in ('.mp4','.m4v','.mov','.webm') and path.stat().st_size>0:
                    chapter=path.parent.relative_to(folder).as_posix()
                    groups.setdefault(chapter,[]).append({'name':path.name,'path':'/library/'+spec['dir']+'/'+rel,'bytes':path.stat().st_size})
        completed={download_identity(str(Path(ch)/video['name'])):video['path'] for ch,videos in groups.items() for video in videos}
        for item in pending:
            match=completed.get(download_identity(item['expected']))
            item['available']=bool(match)
            if match:item['matchedPath']=match
        chapters=[{'name':Path(ch).name,'folder':ch,'kind':'练习' if any(w in ch for w in ['习题','专项','模拟']) else '补充' if any(w in ch for w in ['1v1','26版','（26）','自命题']) else '主课','videos':vs} for ch,vs in groups.items()]
        courses.append({**spec,'chapters':chapters,'count':sum(len(x['videos']) for x in chapters),'pending':pending,'missing':sum(not x['available'] for x in pending)})
    _cache={'courses':courses,'generatedAt':int(time.time())};_cache_at=time.monotonic();return _cache

def migrate_paths(data):
    progress={}
    for key,value in data.get('vprog',{}).items():
        key=canonical(key)
        if key not in progress or value.get('pct',0)>progress[key].get('pct',0):progress[key]=value
    data['vprog']=progress
    return data
