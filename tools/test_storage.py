"""Adversarial storage tests. Temporary stores only; no user data is read or written."""
import copy, importlib.util, io, json, sys, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'src'))
import server

class StorageTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();root=Path(self.temp.name)
        self.patches=[patch.object(server,k,v) for k,v in {'DIR':root,'DATA_FILE':root/'data.json','BACKUP_DIR':root/'backups','ROLLING_DIR':root/'backups'/'rolling'}.items()]
        for p in self.patches:p.start()
        self.data={'_v':3,'_revision':7,'tasks':{'2026-10-07':{'done':{'p0':True},'custom':[]}},'logs':{'2026-10-07':[{'id':1,'min':25}]},'vprog':{'v:/library/a.mp4':{'t':5,'d':100,'pct':5}},'links':[],'settings':{'timer':{'mode':'focus','running':False,'cmdQueue':[],'cmdAckTs':0}}}
        server.DATA_FILE.write_text(json.dumps(self.data))
    def tearDown(self):
        for p in reversed(self.patches):p.stop()
        self.temp.cleanup()
    def request(self,path,payload=None,headers=None):
        h=object.__new__(server.Handler);h.path=path;h.command='GET' if payload is None else 'POST'
        raw=json.dumps(payload).encode() if payload is not None else b''
        h.headers={'Host':'localhost:8899','Content-Length':str(len(raw)),**(headers or {})}
        h.rfile=io.BytesIO(raw);h.connection=type('Connection',(),{'settimeout':lambda s,n:None})()
        out=[];h._send_json=lambda code,data:out.append((code,copy.deepcopy(data)))
        h.do_GET() if payload is None else h.do_POST()
        return out[0]
    def test_journal_roundtrip_backup_restore(self):
        self.data['journal']={'2026-10-08':{'goal':'示例学习目标','text':'小结\n完整内容','updatedAt':123}}
        code,result=self.request('/save',self.data);self.assertEqual(code,200)
        self.assertEqual(server.read_data()['journal'],self.data['journal'])
        self.assertEqual(self.request('/api/storage')[1]['journalEntries'],1)
        self.request('/api/backup',{})
        backup=self.request('/api/storage')[1]['backups'][0]['id']
        current=server.read_data();current['journal']['2026-10-08']['text']='改动';self.request('/save',current)
        current=server.read_data();self.assertEqual(self.request('/api/restore',{'_revision':current['_revision'],'backupId':backup})[0],200)
        self.assertEqual(server.read_data()['journal']['2026-10-08']['text'],'小结\n完整内容')
    def test_journal_cannot_be_dropped_by_old_client(self):
        self.data['journal']={'2026-10-08':{'text':'保留'}};server.DATA_FILE.write_text(json.dumps(self.data))
        incoming=copy.deepcopy(self.data);incoming.pop('journal');self.assertEqual(self.request('/save',incoming)[0],409)
    def test_invalid_journal_rejected(self):
        for journal in [[],{'2026-02-30':{}},{'bad':{}},{'2026-10-08':{'text':[]}},{'2026-10-08':{'text':'x'*10001}},{'2026-10-08':{'goal':'x'*5001}}]:
            incoming=copy.deepcopy(self.data);incoming['journal']=journal;self.assertEqual(self.request('/save',incoming)[0],400)
    def test_invalid_focus_ledger_rejected(self):
        for days in [[],{'2026-02-30':100},{'2026-10-12':-1},{'2026-10-12':'100'},{'2026-10-12':float('nan')}]:
            incoming=copy.deepcopy(self.data);incoming['settings']['timer']['focusDays']=days
            self.assertEqual(self.request('/save',incoming)[0],400)
    def test_timer_ms_and_final_log_saved_together(self):
        incoming=copy.deepcopy(self.data);incoming['logs']['2026-10-07'].append({'id':'timer-test','min':.25,'durationMs':15000})
        incoming['settings']['timer']={'mode':'idle','running':False,'cmdQueue':[]}
        self.assertEqual(self.request('/save',incoming)[0],200)
        self.assertEqual(server.read_data()['logs']['2026-10-07'][-1]['durationMs'],15000)
        self.assertEqual(server.read_data()['settings']['timer']['mode'],'idle')
    def test_revision_rejects_second_window(self):
        self.assertEqual(self.request('/save',self.data)[0],200);self.assertEqual(self.request('/save',self.data)[0],409)
    def test_replayed_save_is_idempotent(self):
        self.data['_mutationId']='same-operation';a=self.request('/save',self.data);b=self.request('/save',self.data)
        self.assertEqual(a[1]['revision'],b[1]['revision']);self.assertTrue(b[1]['replayed'])
    def test_stale_snapshot_retains_new_commands(self):
        self.request('/api/timer',{'cmd':'pause'});self.request('/save',self.data)
        self.assertEqual(server.read_data()['settings']['timer']['cmdQueue'][0]['cmd'],'pause')
    def test_ack_removes_only_executed_commands(self):
        self.request('/api/timer',{'cmd':'pause'});first=server.read_data()['settings']['timer']['cmdQueue'][0]['ts'];self.request('/api/timer',{'cmd':'add5'})
        self.data['settings']['timer']['cmdAckTs']=first;self.request('/save',self.data)
        self.assertEqual([c['cmd'] for c in server.read_data()['settings']['timer']['cmdQueue']],['add5'])
    def test_float_state_preserved(self):
        self.request('/api/float',{'enabled':False});self.request('/save',self.data);self.assertFalse(server.read_data()['settings']['floatEnabled'])
    def test_nested_corruption_rejected(self):
        bads=[]
        for field,value in [('logs',{'date':{}}),('tasks',{'date':{'done':[]}}),('vprog',{'v':{'pct':999}}),('links',[{'name':'x','url':'javascript:alert(1)'}])]:
            d=copy.deepcopy(self.data);d[field]=value;bads.append(d)
        d=copy.deepcopy(self.data);d['settings']['timer']['cmdQueue']=[{}];bads.append(d)
        for bad in bads:self.assertEqual(self.request('/save',bad)[0],400)
        self.assertEqual(server.read_data(),self.data)
    def test_nonfinite_rejected(self):
        self.data['vprog']['v:/library/a.mp4']['t']=float('nan');self.assertEqual(self.request('/save',self.data)[0],400)
    def test_future_schema_rejected(self):
        self.data['_v']=99;self.assertEqual(self.request('/save',self.data)[0],400)
    def test_missing_master_not_fresh_start(self):
        server.DATA_FILE.unlink();self.assertEqual(self.request('/load')[0],503);self.assertEqual(self.request('/save',self.data)[0],503);self.assertFalse(server.DATA_FILE.exists())
    def test_corrupt_master_preserved(self):
        server.DATA_FILE.write_text('{broken');self.assertEqual(self.request('/save',self.data)[0],503);self.assertEqual(server.DATA_FILE.read_text(),'{broken')
    def test_atomic_failure_preserves_previous_file(self):
        original=server.DATA_FILE.read_bytes()
        original_replace=server.os.replace
        def fail_master(src,dest):
            if Path(dest)==server.DATA_FILE:raise OSError('simulated disk full')
            return original_replace(src,dest)
        with patch.object(server.os,'replace',side_effect=fail_master):self.assertEqual(self.request('/save',self.data)[0],503)
        self.assertEqual(server.DATA_FILE.read_bytes(),original);self.assertEqual(list(server.DIR.glob('.taskdesk-*')),[])
    def test_backup_failure_aborts_write(self):
        original=server.DATA_FILE.read_bytes()
        with patch.object(server,'snapshot_file',side_effect=OSError('backup disk full')):self.assertEqual(self.request('/save',self.data)[0],503)
        self.assertEqual(server.DATA_FILE.read_bytes(),original)
    def test_cleanup_failure_still_reports_committed_save(self):
        server.ROLLING_DIR.mkdir(parents=True)
        for i in range(61):(server.ROLLING_DIR/f'000-{i:03}.json').write_text('{}')
        with patch.object(Path,'unlink',side_effect=OSError('cleanup failed')):self.assertEqual(self.request('/save',self.data)[0],200)
        self.assertEqual(server.read_data()['_revision'],8);self.assertIn('已保存',server.LAST_WARNING)
    def test_backups_capture_prewrite_state(self):
        self.request('/save',self.data)
        for directory in ['rolling','hourly','daily']:
            self.assertEqual(json.loads(next((server.BACKUP_DIR/directory).glob('*.json')).read_text()),self.data)
    def test_concurrent_commands_preserved(self):
        with ThreadPoolExecutor(max_workers=10) as pool:results=list(pool.map(lambda _:self.request('/api/timer',{'cmd':'add5'}),range(10)))
        self.assertTrue(all(x[0]==200 for x in results));queue=server.read_data()['settings']['timer']['cmdQueue'];self.assertEqual(len(queue),10);self.assertEqual(len({x['ts'] for x in queue}),10)
    def test_drop_historical_day_rejected(self):
        self.data['tasks']={};self.assertEqual(self.request('/save',self.data)[0],409)
    def test_restore_requires_current_revision_and_paused_timer(self):
        self.assertEqual(self.request('/api/restore',{'_revision':6,'data':self.data})[0],409)
        d=copy.deepcopy(self.data);d['settings']['timer']['running']=True;server.DATA_FILE.write_text(json.dumps(d))
        self.assertEqual(self.request('/api/restore',{'_revision':7,'data':self.data})[0],409)
    def test_restore_validates_and_keeps_pre_restore_backup(self):
        d=copy.deepcopy(self.data);d['logs']={}
        self.assertEqual(self.request('/api/restore',{'_revision':7,'data':d})[0],200)
        self.assertEqual(server.read_data()['logs'],{});self.assertFalse(server.read_data()['settings']['timer']['running'])
        self.assertEqual(json.loads(next((server.BACKUP_DIR/'manual').glob('*.json')).read_text()),self.data)
    def test_malformed_restore_never_replaces_current(self):
        self.assertEqual(self.request('/api/restore',{'_revision':7,'data':{'logs':{}}})[0],503);self.assertEqual(server.read_data(),self.data)
    def test_restore_path_escape_rejected(self):
        self.assertEqual(self.request('/api/restore',{'_revision':7,'backupId':'../../secret.json'})[0],503)
    def test_foreign_origin_host_and_cross_site_rejected(self):
        for headers in [{'Origin':'https://example.com'},{'Host':'evil.example'},{'Sec-Fetch-Site':'cross-site'}]:self.assertEqual(self.request('/load',headers=headers)[0],403)
    def test_same_origin_allowed(self):self.assertEqual(self.request('/load',headers={'Origin':'http://localhost:8899'})[0],200)

if __name__=='__main__':unittest.main(verbosity=2)
