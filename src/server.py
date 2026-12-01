#!/usr/bin/env python3
"""Local taskdesk: CAS storage, recoverable snapshots, restricted media service."""
import copy, datetime, fcntl, http.server, json, math, mimetypes, os, re, shutil
import socket, subprocess, sys, tempfile, threading, time, urllib.parse, uuid, zipfile
from pathlib import Path
from library import ROOT, MATERIALS, LAYOUT, canonical, resolve, catalog, migrate_paths
import planning
PORT=int(os.environ.get('TASKDESK_PORT','8899'))
DIR=Path(os.environ.get('TASKDESK_DATA_DIR',str(ROOT/'data'))).expanduser().resolve(); APP_DIR=ROOT/'app'; DATA_FILE=DIR/'taskdesk_data.json'
BACKUP_DIR=Path(os.environ.get('TASKDESK_BACKUPS',str(ROOT/'backups'))).expanduser().resolve(); ROLLING_DIR=BACKUP_DIR/'rolling'; ROLLING_MAX=60
DATA_LOCK=threading.RLock(); SERVER_VERSION='2026-12-01.1'; MAX_BODY=24*1024*1024
COMMANDS=('pause','add5','sub5','early','stop','focus_prev')
LAST_WARNING=''

def number(v):return isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)

def validate_data(data):
    if not isinstance(data,dict):raise ValueError('Data must be an object')
    if data.get('_v',3) not in (2,3):raise ValueError('Unsupported schema')
    for key in ('tasks','logs','vprog','settings'):
        if not isinstance(data.get(key),dict):raise ValueError('Invalid '+key)
    journal=data.get('journal',{})
    if not isinstance(journal,dict):raise ValueError('Invalid journal')
    for date,entry in journal.items():
        if not isinstance(date,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',date):raise ValueError('Invalid journal date')
        datetime.date.fromisoformat(date)
        if not isinstance(entry,dict):raise ValueError('Invalid journal entry')
        for field,limit in [('goal',5000),('text',10000)]:
            if not isinstance(entry.get(field,''),str) or len(entry.get(field,''))>limit:raise ValueError('Invalid journal '+field)
        if 'updatedAt' in entry and (not number(entry['updatedAt']) or entry['updatedAt']<0):raise ValueError('Invalid journal time')
    for date,task in data['tasks'].items():
        if not isinstance(task,dict) or not isinstance(task.get('done',{}),dict) or not isinstance(task.get('custom',[]),list):raise ValueError('Invalid task day')
        if any(not isinstance(v,bool) for v in task.get('done',{}).values()):raise ValueError('Invalid task check')
        for item in task.get('custom',[]):
            if not isinstance(item,dict) or not isinstance(item.get('text'),str) or 'id' not in item or not isinstance(item.get('done',False),bool):raise ValueError('Invalid custom task')
    for entries in data['logs'].values():
        if not isinstance(entries,list):raise ValueError('Invalid log day')
        for entry in entries:
            if not isinstance(entry,dict) or not number(entry.get('min')) or not 0<=entry['min']<=1440:raise ValueError('Invalid log entry')
    for entry in data['vprog'].values():
        if not isinstance(entry,dict):raise ValueError('Invalid video entry')
        for k in ('pct','t','d','pos'):
            if k in entry and (not number(entry[k]) or entry[k]<0 or (k=='pct' and entry[k]>100)):raise ValueError('Invalid video progress')
    if not isinstance(data.get('links',[]),list):raise ValueError('Invalid links')
    for link in data.get('links',[]):
        if not isinstance(link,dict) or not isinstance(link.get('name'),str) or not isinstance(link.get('url'),str) or (link['url'] and not re.match(r'^https?://',link['url'])):raise ValueError('Invalid link')
    for k in ('motivText','motivImg'):
        if not isinstance(data.get(k,''),str):raise ValueError('Invalid '+k)
    rev=data.get('_revision',0)
    if not isinstance(rev,int) or isinstance(rev,bool) or rev<0:raise ValueError('Invalid revision')
    timer=data['settings'].get('timer')
    if timer is not None:
        if not isinstance(timer,dict) or not isinstance(timer.get('cmdQueue',[]),list):raise ValueError('Invalid timer')
        if timer.get('mode','idle') not in ('idle','focus','break') or not isinstance(timer.get('running',False),bool):raise ValueError('Invalid timer mode')
        for k in ('end','remain','durationMs','elapsedMs','segmentStart','startedAt','cmdAckTs'):
            if k in timer and (not number(timer[k]) or timer[k]<0):raise ValueError('Invalid timer number')
        days=timer.get('focusDays',{})
        if not isinstance(days,dict):raise ValueError('Invalid focus ledger')
        for date,ms in days.items():
            datetime.date.fromisoformat(date)
            if not number(ms) or not 0<=ms<=90000000:raise ValueError('Invalid focus interval')
        if 'sessionId' in timer and (not isinstance(timer['sessionId'],str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,100}',timer['sessionId'])):raise ValueError('Invalid timer session')
        for c in timer.get('cmdQueue',[]):
            if not isinstance(c,dict) or c.get('cmd') not in COMMANDS or not number(c.get('ts')):raise ValueError('Invalid command')

def read_data():
    # Missing/corrupt master must never silently become a fresh empty database.
    data=json.loads(DATA_FILE.read_text(encoding='utf-8'))
    validate_data(data);return data

def _count_data(d):
    return sum(len(v) for v in d['logs'].values())+sum(sum(bool(x) for x in t.get('done',{}).values())+len(t.get('custom',[])) for t in d['tasks'].values())+len(d['vprog'])

def _is_downgrade(new,old):
    if not set(old.get("journal",{}))<=set(new.get("journal",{})):return True
    if _count_data(old)>=3 and _count_data(new)<_count_data(old)*.5:return True
    # Ordinary saves cannot drop complete historical days or video entries.
    if not set(old['logs'])<=set(new['logs']) or not set(old['tasks'])<=set(new['tasks']):return True
    if old['logs'] and sum(map(len,old['logs'].values())) and not sum(map(len,new['logs'].values())):return True
    if old['vprog'] and not new['vprog']:return True
    return False

def sync_dir(path):
    try:
        fd=os.open(path,os.O_RDONLY);os.fsync(fd);os.close(fd)
    except OSError:pass

def snapshot_file(destination):
    destination.parent.mkdir(parents=True,exist_ok=True)
    fd,name=tempfile.mkstemp(prefix='.backup-',dir=str(destination.parent))
    try:
        with os.fdopen(fd,'wb') as out, DATA_FILE.open('rb') as src:
            shutil.copyfileobj(src,out);out.flush();os.fsync(out.fileno())
        os.replace(name,destination);sync_dir(str(destination.parent))
    finally:
        if os.path.exists(name):os.unlink(name)

def write_data(data,reason=None):
    global LAST_WARNING
    validate_data(data);DIR.mkdir(parents=True,exist_ok=True)
    now=datetime.datetime.now();stamp=now.strftime('%Y%m%d_%H%M%S_%f')
    if DATA_FILE.exists():
        read_data()  # Never rotate corruption over a known-good backup.
        for folder,label in [('daily',now.strftime('%Y-%m-%d')),('hourly',now.strftime('%Y-%m-%d_%H'))]:
            dest=BACKUP_DIR/folder/(label+'.json')
            if not dest.exists():snapshot_file(dest)
        snapshot_file(ROLLING_DIR/(stamp+'.json'))
        if reason:snapshot_file(BACKUP_DIR/'manual'/(stamp+'_'+reason+'.json'))
    fd,name=tempfile.mkstemp(prefix='.taskdesk-',suffix='.tmp',dir=str(DIR))
    try:
        with os.fdopen(fd,'w',encoding='utf-8') as f:
            json.dump(data,f,ensure_ascii=False,allow_nan=False);f.flush();os.fsync(f.fileno())
        os.replace(name,DATA_FILE);sync_dir(str(DIR))
    finally:
        if os.path.exists(name):os.unlink(name)
    # Cleanup is post-commit housekeeping. It must not turn a committed save into a failure.
    try:
        for folder,limit in [(ROLLING_DIR,60),(BACKUP_DIR/'hourly',168),(BACKUP_DIR/'daily',90)]:
            for old in sorted(folder.glob('*.json'))[:-limit]:old.unlink()
        LAST_WARNING=''
    except OSError as e:LAST_WARNING='备份清理未完成，当前数据已保存：'+str(e)

def stats(data):
    return {'journalEntries':len(data.get('journal',{})),'logs':sum(map(len,data['logs'].values())),'videoEntries':len(data['vprog']),'taskDays':len(data['tasks']),'revision':data.get('_revision',0)}

def backup_list():
    items=[]
    for folder in ('manual','daily','hourly'):
        for p in sorted((BACKUP_DIR/folder).glob('*.json'),reverse=True)[:30]:
            try:
                d=json.loads(p.read_text());validate_data(d)
                items.append({'id':p.relative_to(BACKUP_DIR).as_posix(),'modified':p.stat().st_mtime,**stats(d)})
            except (ValueError,OSError):continue
    return sorted(items,key=lambda x:x['modified'],reverse=True)[:50]

class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(APP_DIR),**kwargs)
    def handle(self):
        try:super().handle()
        except (BrokenPipeError,ConnectionResetError):pass
    def trusted_request(self):
        host=self.headers.get('Host','');origin=self.headers.get('Origin')
        try:hostname=urllib.parse.urlparse('http://'+host).hostname
        except ValueError:hostname=None
        valid_origin=not origin or origin in ('http://'+host,)
        if hostname not in ('localhost','127.0.0.1','::1') or not valid_origin or self.headers.get('Sec-Fetch-Site')=='cross-site':
            self._send_json(403,{'error':'Local application requests only'});return False
        return True
    def _send_json(self,status,obj):
        body=json.dumps(obj,ensure_ascii=False,allow_nan=False).encode();self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)));self.end_headers()
        if self.command!='HEAD':self.wfile.write(body)
    def do_HEAD(self):self.do_GET()
    def do_GET(self):
        if not self.trusted_request():return
        parsed=urllib.parse.urlparse(self.path);route=urllib.parse.unquote(parsed.path)
        try:
            if route=='/api/health':
                self._send_json(200,{'ok':True,'version':SERVER_VERSION,'project':str(ROOT),'dataDirectory':str(DIR)});return
            if route=='/api/planning/status':self._send_json(200,planning.status());return
            if route=='/api/mindmaps':
                maps=[]
                for name in ('数据结构_第1章_绪论.xmind','数据结构_第2章_线性表.xmind','数据结构_第3章_栈队列和数组.xmind'):
                    rel='408教材与课程/学习笔记/'+name
                    item={'title':name.removesuffix('.xmind'),'path':'/library/'+rel,'roots':[]}
                    try:
                        with zipfile.ZipFile(resolve(rel)) as archive:
                            if archive.getinfo('content.json').file_size>16*1024*1024:raise ValueError('导图内容过大')
                            sheets=json.loads(archive.read('content.json'))
                        def topic(node):
                            notes=node.get('notes',{}).get('plain',{}).get('content','')
                            children=node.get('children',{})
                            return {'title':node.get('title','未命名节点'),'notes':notes,'children':[topic(child) for kind in ('attached','detached') for child in children.get(kind,[])]}
                        item['roots']=[topic(sheet['rootTopic']) for sheet in sheets if 'rootTopic' in sheet]
                    except (OSError,ValueError,KeyError,TypeError,zipfile.BadZipFile) as error:item['error']='预览暂不可用，可打开原文件查看'
                    maps.append(item)
                self._send_json(200,{'maps':maps});return
            if route=='/api/library':self._send_json(200,catalog('refresh=1' in parsed.query));return
            if route=='/api/storage':
                with DATA_LOCK:data=read_data()
                self._send_json(200,{'ok':True,**stats(data),'savedAt':DATA_FILE.stat().st_mtime,'warning':LAST_WARNING,'backups':backup_list()});return
            if route in ('/load','/api/float'):
                with DATA_LOCK:data=read_data()
                self._send_json(200,{'enabled':data['settings'].get('floatEnabled',True)} if route=='/api/float' else data);return
            if route=='/open':
                raw=urllib.parse.parse_qs(parsed.query).get('path',[''])[0];value=canonical(raw)
                if re.match(r'^https?://',value):target=value
                elif value=='/library':target=str(MATERIALS)
                elif value.startswith('/library/'):target=str(resolve(value[9:]))
                elif value=='/project':target=str(ROOT)
                elif value=='/practice':target=str(ROOT/'practice')
                else:self._send_json(400,{'error':'Unsupported location'});return
                if sys.platform!='darwin':
                    self._send_json(501,{'error':'系统打开功能目前仅支持 macOS；请在本机文件管理器中打开对应资料。'});return
                result=subprocess.run(['/usr/bin/open',target]);self._send_json(200 if result.returncode==0 else 500,{'ok':result.returncode==0});return
            if route.startswith('/library/'):path=resolve(route[9:])
            else:
                if route=='/':route='/index.html'
                path=(APP_DIR/route.lstrip('/')).resolve()
                if not path.is_relative_to(APP_DIR.resolve()):raise ValueError('Outside app')
                if path.suffix not in ('.html','.css','.js','.svg','.png','.ico','.json','.woff2'):raise ValueError('Private file')
            self.send_file(path)
        except (OSError,ValueError,TypeError) as e:
            self._send_json(503 if route in ('/load','/api/storage','/api/float') else 404,{'error':'无法读取；原始数据保留。请从数据备份检查恢复。'})
    def send_file(self,path):
        if not path.is_file():self._send_json(404,{'error':'文件不存在或尚未下载完成'});return
        size=path.stat().st_size;start=0;end=size-1;partial=False
        raw=self.headers.get('Range')
        if raw:
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',raw)
            if not m or not any(m.groups()):self.range_error(size);return
            if m[1]:start=int(m[1]);end=min(int(m[2]),end) if m[2] else end
            else:start=max(0,size-int(m[2]))
            if start>end or start>=size:self.range_error(size);return
            partial=True
        self.send_response(206 if partial else 200)
        ctype=mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
        if ctype.startswith('text/') or path.suffix in ('.js','.json','.svg'):ctype+='; charset=utf-8'
        self.send_header('Content-Type',ctype);self.send_header('Accept-Ranges','bytes');self.send_header('Content-Length',str(max(0,end-start+1)))
        self.send_header('Cache-Control','no-cache');self.send_header('X-Content-Type-Options','nosniff')
        if partial:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        self.end_headers()
        if self.command=='HEAD':return
        try:
            with path.open('rb') as f:
                f.seek(start);remaining=end-start+1
                while remaining>0:
                    chunk=f.read(min(256*1024,remaining))
                    if not chunk:break
                    self.wfile.write(chunk);remaining-=len(chunk)
        except (BrokenPipeError,ConnectionResetError):pass
    def range_error(self,size):
        self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.send_header('Content-Length','0');self.end_headers()
    def do_POST(self):
        if not self.trusted_request():return
        route=urllib.parse.urlparse(self.path).path
        if route=='/api/planning/generate':
            try:
                length=int(self.headers.get('Content-Length','0'))
                if not 0<=length<=planning.MAX_REQUEST_BYTES:
                    self.close_connection=True
                    self._send_json(413,{'error':'适配器请求不得超过 24576 字节。'});return
                self.connection.settimeout(10)
                raw=self.rfile.read(length)
                if len(raw)!=length:raise ValueError('Truncated request')
                content_type=self.headers.get('Content-Type','application/json').split(';',1)[0].strip().lower()
                text=raw.decode('utf-8')
                if content_type=='text/plain':payload=text
                elif content_type=='application/json':
                    payload=json.loads(text,parse_constant=lambda _:(_ for _ in ()).throw(ValueError('Nonfinite JSON')))
                else:raise ValueError('Unsupported content type')
                result=planning.generate(payload)
            except planning.PlanningError as e:
                self._send_json(e.status,{'error':e.message});return
            except (ValueError,UnicodeDecodeError,OSError,RecursionError):
                self._send_json(400,{'error':'请求格式无效；请使用 UTF-8 纯文本或有效 JSON。'});return
            self._send_json(200,result);return
        if route=='/activate':
            native=ROOT/'app/考研任务台Native.app'
            if sys.platform!='darwin' or not native.is_dir():
                self._send_json(501,{'error':'请先在 macOS 上运行 tools/build_native.sh 构建原生窗口。'});return
            env={**os.environ,'TASKDESK_PORT':str(PORT),'TASKDESK_PROJECT_ROOT':str(ROOT),'TASKDESK_DATA_DIR':str(DIR)}
            subprocess.Popen([str(native/'Contents/MacOS/taskdesk_bin')],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            self._send_json(200,{'ok':True});return
        if route not in ('/save','/api/restore','/api/timer','/api/float','/api/backup'):
            self._send_json(404,{'error':'Unknown route'});return
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=MAX_BODY:self._send_json(413,{'error':'Invalid body size'});return
            self.connection.settimeout(10)
            raw=self.rfile.read(length)
            if len(raw)!=length:raise ValueError('Truncated request')
            payload=json.loads(raw,parse_constant=lambda _:(_ for _ in ()).throw(ValueError('Nonfinite JSON')))
            if not isinstance(payload,dict):raise ValueError('Object required')
            if route=='/save':validate_data(payload)
            if route=='/api/timer' and payload.get('cmd') not in COMMANDS:raise ValueError('Bad command')
            if route=='/api/float' and not isinstance(payload.get('enabled'),bool):raise ValueError('Boolean required')
        except (ValueError,UnicodeDecodeError,socket.timeout):
            self._send_json(400,{'error':'Invalid request data'});return
        try:
            with DATA_LOCK:
                old=read_data()
                if route in ('/save','/api/restore'):
                    token=payload.get('_mutationId')
                    if token and token==old.get('_lastMutation'):
                        self._send_json(200,{'ok':True,'revision':old['_revision'],'replayed':True});return
                    if payload.get('_revision',0)!=old.get('_revision',0):self._send_json(409,{'error':'数据已被另一窗口更新，请先导出未保存修改，再重新载入。','revision':old.get('_revision',0)});return
                    if route=='/api/restore':
                        if (old['settings'].get('timer') or {}).get('running'):self._send_json(409,{'error':'先暂停番茄钟再恢复备份。'});return
                        incoming=payload.get('data')
                        if 'backupId' in payload:
                            bp=(BACKUP_DIR/payload['backupId']).resolve()
                            if not bp.is_relative_to(BACKUP_DIR.resolve()) or bp.suffix!='.json':raise ValueError('Invalid backup')
                            incoming=json.loads(bp.read_text())
                        validate_data(incoming);incoming=migrate_paths(copy.deepcopy(incoming));validate_data(incoming)
                        timer=incoming['settings'].get('timer')
                        if timer:timer.update(running=False,end=0,segmentStart=0,cmdQueue=[])
                    else:
                        incoming=copy.deepcopy(payload)
                        if _is_downgrade(incoming,old):self._send_json(409,{'error':'写入会丢失历史记录；已阻止。恢复旧备份请使用数据面板。'});return
                        old_timer=old['settings'].get('timer') or {};timer=incoming['settings'].get('timer') or {}
                        ack=max(timer.get('cmdAckTs',0),old_timer.get('cmdAckTs',0));timer['cmdAckTs']=ack
                        timer['cmdQueue']=[c for c in old_timer.get('cmdQueue',[]) if c['ts']>ack]
                        incoming['settings']['timer']=timer
                        incoming['settings']['floatEnabled']=old['settings'].get('floatEnabled',True)
                    incoming.pop('_mutationId',None);incoming['_lastMutation']=token or str(uuid.uuid4())
                    incoming['_revision']=old.get('_revision',0)+1;incoming['_v']=3
                    write_data(incoming,'restore' if route=='/api/restore' else None)
                    self._send_json(200,{'ok':True,'revision':incoming['_revision']});return
                if route=='/api/backup':
                    dest=BACKUP_DIR/'manual'/(datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')+'_manual.json');snapshot_file(dest)
                    self._send_json(200,{'ok':True,'backupId':dest.relative_to(BACKUP_DIR).as_posix()});return
                if route=='/api/timer':
                    timer=old['settings'].get('timer') or {};old['settings']['timer']=timer;queue=timer.setdefault('cmdQueue',[])
                    if len(queue)>=20:self._send_json(429,{'error':'Command queue full'});return
                    stamp=max(time.time(),timer.get('cmdAckTs',0)+.000001,(queue[-1]['ts']+.000001) if queue else 0)
                    queue.append({'cmd':payload['cmd'],'ts':stamp})
                else:old['settings']['floatEnabled']=payload['enabled']
                write_data(old)
                self._send_json(200,{'ok':True,'enabled':old['settings'].get('floatEnabled',True)})
        except (OSError,ValueError,TypeError,KeyError) as e:
            print('[storage]',e,flush=True);self._send_json(503,{'error':'保存未完成，原始文件保留。请导出当前修改并检查备份。'})
    def do_OPTIONS(self):
        if self.trusted_request():self._send_json(200,{'ok':True})
    def log_message(self,*args):pass

def main():
    if not 1<=PORT<=65535:raise SystemExit('TASKDESK_PORT must be between 1 and 65535')
    if not DATA_FILE.exists():raise SystemExit('尚未初始化数据。请先运行 python3 tools/init_data.py；不要用空文件覆盖已有记录。')
    DIR.mkdir(parents=True,exist_ok=True)
    lock=(DIR/'server.lock').open('a')
    try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
    except BlockingIOError:raise SystemExit('This data store already has a server')
    read_data()
    with http.server.ThreadingHTTPServer(('127.0.0.1',PORT),Handler) as httpd:
        try:httpd.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':main()
