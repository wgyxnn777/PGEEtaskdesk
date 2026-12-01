#!/usr/bin/env python3
"""Offline recovery: stop taskdesk first, then provide a validated snapshot."""
import argparse,fcntl,json,os,sys,tempfile,datetime,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'src'))
import server
from library import migrate_paths
p=argparse.ArgumentParser(description='停用任务台后，从 JSON 备份恢复；保留原主文件。')
p.add_argument('backup',type=Path);a=p.parse_args()
server.DIR.mkdir(parents=True,exist_ok=True)
lock=(server.DIR/'server.lock').open('a')
try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
except BlockingIOError:sys.exit('服务仍在运行，未修改任何记录。先退出任务台并停止服务。')
d=json.loads(a.backup.read_text());server.validate_data(d);migrate_paths(d)
t=d['settings'].get('timer') or {};t['running']=False;t['segmentStart']=0;t['cmdQueue']=[];d['settings']['timer']=t
stamp=datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')
if server.DATA_FILE.exists():
    dest=server.BACKUP_DIR/'recovery-original'/f'{stamp}.json';dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(server.DATA_FILE,dest)
    try:d['_revision']=max(d.get('_revision',0),json.loads(server.DATA_FILE.read_text()).get('_revision',0))
    except (ValueError,TypeError):pass
d['_revision']=d.get('_revision',0)+1;server.validate_data(d)
fd,name=tempfile.mkstemp(prefix='.recovery-',dir=server.DIR)
try:
    with os.fdopen(fd,'w') as out:json.dump(d,out,ensure_ascii=False,allow_nan=False);out.flush();os.fsync(out.fileno())
    os.replace(name,server.DATA_FILE);server.sync_dir(str(server.DIR))
finally:
    if os.path.exists(name):os.unlink(name)
print('恢复完成；原主文件已保留，计时器保持暂停。')
