// First-run browser integration uses synthetic records and tiny fake media.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert/strict');
const {spawn}=require('child_process');
const {once}=require('events');
const root=path.resolve(__dirname,'..');
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'pgee-public-'));
const dataDir=path.join(temporary,'data'),materials=path.join(temporary,'materials');
const port=18919,origin=`http://127.0.0.1:${port}`;
const env={...process.env,TASKDESK_PLANNING_ADAPTER:path.join(temporary,'not-configured.py'),TASKDESK_PORT:String(port),TASKDESK_DATA_DIR:dataDir,
  TASKDESK_MATERIALS:materials,TASKDESK_BACKUPS:path.join(temporary,'backups')};
let server,browser,output='';
function python(script){return spawn(process.env.TASKDESK_PYTHON||'python3',[path.join(root,script)],{env,stdio:['ignore','pipe','pipe']});}
async function ready(){
  for(let i=0;i<100;i++){
    if(server.exitCode!==null)throw Error(`Server exited: ${output}`);
    try{const result=await fetch(origin+'/api/health');if(result.ok){assert.equal((await result.json()).project,root);return;}}catch(error){if(error.code==='ERR_ASSERTION')throw error;}
    await new Promise(resolve=>setTimeout(resolve,50));
  }
  throw Error(`Server not ready: ${output}`);
}
async function check(label,action){await action();console.log('PASS',label);}
(async()=>{
  try{
    const initializer=python('tools/init_data.py');
    let initError='';initializer.stderr.on('data',d=>initError+=d);
    assert.equal((await once(initializer,'exit'))[0],0,initError);
    server=python('src/server.py');
    server.stderr.on('data',d=>output+=d);server.stdout.on('data',d=>output+=d);
    await ready();
    await check('first run starts with empty records and no bundled courses',async()=>{
      const data=await(await fetch(origin+'/load')).json();
      assert.deepEqual(data.logs,{});assert.deepEqual(data.journal,{});
      const library=await(await fetch(origin+'/api/library')).json();
      assert.equal(library.courses.length,5);assert.ok(library.courses.every(c=>c.count===0));
    });
    await check('course scanning excludes unfinished files and serves byte ranges',async()=>{
      const layout=JSON.parse(fs.readFileSync(path.join(root,'config/layout.json')));
      for(const course of layout.courses){
        const folder=path.join(materials,course.dir,'示例章节');fs.mkdirSync(folder,{recursive:true});
        fs.writeFileSync(path.join(folder,'01-示例.mp4'),Buffer.alloc(128,1));
        fs.writeFileSync(path.join(folder,'02-未完成.mp4.downloading'),'partial');
      }
      const library=await(await fetch(origin+'/api/library?refresh=1')).json();
      assert.ok(library.courses.every(c=>c.count===1&&c.missing===1));
      const video=origin+library.courses[0].chapters[0].videos[0].path.split('/').map(encodeURIComponent).join('/');
      const range=await fetch(video,{headers:{Range:'bytes=4-19'}});
      assert.equal(range.status,206);assert.equal((await range.arrayBuffer()).byteLength,16);
      assert.equal((await fetch(video,{method:'HEAD'})).headers.get('content-length'),'128');
    });
    await check('private paths and cross-origin writes are denied',async()=>{
      for(const route of ['/data/taskdesk_data.json','/src/server.py','/library/..%2F..%2Fetc/passwd']){
        assert.equal((await fetch(origin+route)).status,404);
      }
      assert.equal((await fetch(origin+'/load',{headers:{Origin:'https://example.invalid'}})).status,403);
    });
    browser=await chromium.launch({headless:true,...(process.env.TASKDESK_CHROME?{executablePath:process.env.TASKDESK_CHROME}:{})});
    const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Shanghai'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-12-01T10:00:00+08:00')});
    await page.goto(origin);await page.waitForFunction('typeof _dataReady!=="undefined" && _dataReady');
    await check('blank dashboard loads without browser errors',async()=>{
      assert.deepEqual(errors,[]);assert.deepEqual(await page.evaluate('ERROR_LOG'),[]);
      assert.equal(await page.evaluate('Object.keys(DB.journal).length'),0);
    });
    await check('unconfigured planning is explained without disabling local features',async()=>{
      await page.evaluate('activatePage("roadmap")');
      await page.waitForFunction('document.querySelector("#planningStatus").textContent.includes("尚未配置")');
      assert.equal(await page.locator('#planningGenerate').isDisabled(),true);
      await page.evaluate('activatePage("home")');
    });
    await check('tasks and daily goals persist across reload',async()=>{
      await page.evaluate('activatePage("home")');
      await page.locator('#newTask').fill('演示：完成一组基础题');await page.locator('#btnAddTask').click();
      await page.locator('#taskList [data-chk]').first().click();
      await page.locator('#todayGoal').fill('演示数据 · 复习线性表，完成基础练习');
      await page.waitForTimeout(1000);await page.evaluate('_saveChain');
      await page.reload();await page.waitForFunction('_dataReady');
      assert.match(await page.locator('#todayGoal').inputValue(),/演示数据/);
      assert.equal(await page.evaluate('DB.tasks[TODAY].custom[0].done'),true);
    });
    await check('journal text remains text and a backup can be created',async()=>{
      await page.locator('#writeToday').click();
      await page.locator('#journalText').fill('演示小结：理解数组边界。<img src=x onerror="window.badJournal=true">');
      await page.locator('#journalDone').click();await page.evaluate('_saveChain');
      assert.equal(await page.evaluate('window.badJournal'),undefined);
      const response=await fetch(origin+'/api/backup',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      assert.equal(response.status,200);
      assert.ok((await(await fetch(origin+'/api/storage')).json()).backups.length>0);
    });
    await check('conflicting window cannot replace newer records',async()=>{
      const remote=await(await fetch(origin+'/load')).json();
      remote._mutationId='public-test-other-window';
      assert.equal((await fetch(origin+'/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(remote)})).status,200);
      await page.evaluate('DB.motivText="stale draft";save()');await page.evaluate('_saveChain');
      assert.equal(await page.evaluate('_serverWritable'),false);
      assert.ok(await page.evaluate('localStorage.getItem("taskdesk_unsaved")'));
    });
    if(process.env.TASKDESK_SCREENSHOT){
      // Screenshot data are generated here; no personal records are imported.
      await page.reload();await page.waitForFunction('_dataReady');
      await page.evaluate(`DB.settings.theme='light';applyTheme();DB.journal[TODAY].text='演示小结：完成基础练习，明天复习错题。';
        DB.logs['2026-12-01']=[{id:'demo-1',min:65,subj:'数学',note:'演示记录'},{id:'demo-2',min:45,subj:'数据结构',note:'演示记录'}];
        DB.logs['2026-11-30']=[{id:'demo-3',min:90,subj:'英语',note:'演示记录'}];
        DB.motivText='演示数据 · 每天完成一个可验收的小目标。';save();renderStats();renderLogs();renderDailyEditors();renderMotiv();activatePage('home')`);
      await page.evaluate('_saveChain');await page.evaluate('window.scrollTo(0,0)');await page.waitForTimeout(3500);
      assert.equal(await page.evaluate('document.documentElement.classList.contains("light")'),true);
      const destination=path.resolve(process.env.TASKDESK_SCREENSHOT);fs.mkdirSync(path.dirname(destination),{recursive:true});
      await page.screenshot({path:destination,fullPage:true});
      if(process.env.TASKDESK_THEME_PREVIEWS){
        const directory=path.resolve(process.env.TASKDESK_THEME_PREVIEWS);fs.mkdirSync(directory,{recursive:true});
        await page.screenshot({path:path.join(directory,'light.png')});
        await page.locator('#btnTheme').click();await page.evaluate('_saveChain');
        await page.evaluate('window.scrollTo(0,0)');await page.waitForTimeout(300);
        await page.screenshot({path:path.join(directory,'dark.png')});
      }
    }
    assert.deepEqual(errors,[]);await context.close();
  }finally{
    if(browser)await browser.close();
    if(server&&server.exitCode===null){server.kill('SIGTERM');await once(server,'exit');}
    fs.rmSync(temporary,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);if(output)console.error(output);process.exitCode=1;});
