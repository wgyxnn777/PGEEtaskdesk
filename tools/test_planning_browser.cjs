// Browser -> local Python -> a user-owned synthetic adapter. No remote API.
const {chromium}=require('playwright');
const assert=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const {spawn}=require('child_process'),{once}=require('events');
const root=path.resolve(__dirname,'..'),temporary=fs.mkdtempSync(path.join(os.tmpdir(),'pgee-adapter-'));
const port=18921,origin=`http://127.0.0.1:${port}`;
let server,browser,output='';
async function check(label,fn){await fn();console.log('PASS',label);}
(async()=>{
  try{
    const adapter=path.join(temporary,'adapter.py');
    fs.writeFileSync(adapter,`def generate(payload):
    if payload == 'raise-error':
        raise RuntimeError('private-adapter-secret')
    if payload == 'plain-text':
        return '任意文本结果。<img src=x onerror="window.badPlan=true">'
    return {'自定义返回字段': payload, '其他数据': [None, False, 3.5]}
`);
    const env={...process.env,TASKDESK_PORT:String(port),TASKDESK_DATA_DIR:temporary,
      TASKDESK_BACKUPS:path.join(temporary,'backups'),TASKDESK_MATERIALS:path.join(temporary,'materials'),
      TASKDESK_PLANNING_ADAPTER:adapter};
    const fixture={_v:3,_revision:0,tasks:{},logs:{},vprog:{},links:[],motivImg:'',motivText:'',
      journal:{'2030-01-01':{goal:'原有目标，应保留',text:'原有小结，应保留'}},
      settings:{page:'home',focus:25,brk:5,sound:false,timer:null}};
    const master=path.join(temporary,'taskdesk_data.json');fs.writeFileSync(master,JSON.stringify(fixture));
    server=spawn(process.env.TASKDESK_PYTHON||'python3',[path.join(root,'src/server.py')],{env,stdio:['ignore','pipe','pipe']});
    server.stderr.on('data',d=>output+=d);server.stdout.on('data',d=>output+=d);
    let ready=false;
    for(let i=0;i<100;i++){
      if(server.exitCode!==null)throw Error(output);
      try{if((await fetch(origin+'/api/health')).ok){ready=true;break;}}catch{}
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    assert.ok(ready,output);
    await check('status detects the user adapter without exposing its absolute path',async()=>{
      const response=await(await fetch(origin+'/api/planning/status')).json();
      assert.equal(response.configured,true);assert.equal(response.adapter,'adapter.py');
      assert.ok(!JSON.stringify(response).includes(temporary));
    });
    browser=await chromium.launch({headless:true,...(process.env.TASKDESK_CHROME?{executablePath:process.env.TASKDESK_CHROME}:{})});
    const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Shanghai'});
    const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(origin);await page.waitForFunction('typeof _dataReady!=="undefined" && _dataReady');
    await page.evaluate('activatePage("roadmap")');await page.evaluate('_saveChain');
    const original=fs.readFileSync(master,'utf8');
    await check('arbitrary JSON input and output require no planning schema',async()=>{
      const payload={'任务':'月度复盘','说明':'演示输入：请求字段和返回格式由自己的适配器定义。'};
      await page.locator('#planningFormat').selectOption('json');
      await page.locator('#planningPayload').fill(JSON.stringify(payload,null,2));
      await page.locator('#planningGenerate').click();
      await page.waitForFunction('document.querySelector("#planningPreview").hidden===false');
      assert.deepEqual(JSON.parse(await page.locator('#planningResult').innerText()),{'自定义返回字段':payload,'其他数据':[null,false,3.5]});
      assert.equal(fs.readFileSync(master,'utf8'),original);
    });
    if(process.env.TASKDESK_PLANNING_SCREENSHOT){
      const target=path.resolve(process.env.TASKDESK_PLANNING_SCREENSHOT);fs.mkdirSync(path.dirname(target),{recursive:true});
      await page.evaluate('DB.settings.theme="light";applyTheme()');
      assert.equal(await page.evaluate('document.documentElement.classList.contains("light")'),true);
      await page.evaluate('window.scrollTo(0,0)');await page.waitForTimeout(3500);await page.screenshot({path:target,fullPage:true});
    }
    await check('plain text results are displayed without executing markup',async()=>{
      await page.locator('#planningFormat').selectOption('text');
      await page.locator('#planningPayload').fill('plain-text');
      assert.equal(await page.locator('#planningPreview').isVisible(),false);
      await page.locator('#planningGenerate').click();
      await page.waitForFunction('document.querySelector("#planningResult").textContent.includes("任意文本")');
      assert.equal(await page.evaluate('window.badPlan'),undefined);
      assert.equal(await page.locator('#planningResult img').count(),0);
      assert.equal(fs.readFileSync(master,'utf8'),original);
    });
    await check('invalid JSON is explained before invoking the adapter',async()=>{
      await page.locator('#planningFormat').selectOption('json');await page.locator('#planningPayload').fill('{bad');
      await page.locator('#planningGenerate').click();
      assert.match(await page.locator('#planningStatus').innerText(),/JSON/);
      assert.equal(await page.locator('#planningPreview').isVisible(),false);
    });
    await check('adapter failures hide error details and preserve all saved records',async()=>{
      await page.locator('#planningFormat').selectOption('text');await page.locator('#planningPayload').fill('raise-error');
      await page.locator('#planningGenerate').click();
      await page.waitForFunction('!document.querySelector("#planningGenerate").disabled');
      const status=await page.locator('#planningStatus').innerText();assert.match(status,/适配器|失败/);assert.ok(!status.includes('private-adapter-secret'));
      assert.equal(fs.readFileSync(master,'utf8'),original);
      assert.equal(await page.locator('#planningApply').count(),0);
    });
    assert.deepEqual(errors,[]);await context.close();
  }finally{
    if(browser)await browser.close();
    if(server&&server.exitCode===null){server.kill('SIGTERM');await once(server,'exit');}
    fs.rmSync(temporary,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);if(output)console.error(output);process.exitCode=1;});
