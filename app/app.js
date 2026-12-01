
"use strict";
/* =====================================================
   考研任务台 · 设计规范 shadcn/ui (dark zinc) · 图标 Lucide
   布局：左侧 Tab 栏（首页/番茄钟/408/数学一/英语一/政治）+ 右侧内容
   本机 JSON 为主存储，浏览器保存缓存与草稿，可导出 JSON 备份
===================================================== */

/* ---------- Lucide 图标（内嵌SVG，离线可用） ---------- */
const ICONS={
  "shield-check":'<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"/><path d="m8 12 3 3 5-6"/>',
  "check":'<path d="M20 6 9 17l-5-5"/>',
  "x":'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "plus":'<path d="M5 12h14"/><path d="M12 5v14"/>',
  "copy":'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  "play":'<polygon points="6 3 20 12 6 21 6 3"/>',
  "pause":'<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  "rotate-ccw":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  "skip-back":'<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" x2="5" y1="19" y2="5"/>',
  "skip-forward":'<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
  "timer":'<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  "list-checks":'<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  "bar-chart-3":'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  "monitor-play":'<path d="M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"/><path d="M12 17v4"/><path d="M8 21h8"/><rect x="2" y="3" width="20" height="14" rx="2"/>',
  "folder":'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  "folder-open":'<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  "link":'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  "history":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  "file-text":'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  "clapperboard":'<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  "code":'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  "book-open":'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  "layers":'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  "chevron-right":'<path d="m9 18 6-6-6-6"/>',
  "pencil":'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  "volume-2":'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  "graduation-cap":'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  "flag":'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  "calendar":'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  "alert-triangle":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  "download":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  "upload":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  "home":'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  "cpu":'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  "sigma":'<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  "languages":'<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  "landmark":'<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  "target":'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  "image":'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  "more-vertical":'<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
  "check-circle":'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
  "rotate-ccw-2":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  "heart":'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  "sun":'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  "moon":'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  "maximize":'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  "minimize":'<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>'
};
function ic(n,s=16,cls=""){const p=ICONS[n]||"";
  return `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`}

/* ---------- 常量数据 ---------- */
const BASE = "/library";
const COURSE_DIR = BASE + "/408教材与课程/课程/C语言";
const PDF_DIR = BASE + "/408教材与课程/课件";

const PLAN={};let STUDY_PLAN={days:{}};
let _dailyGoalsImported=0;
async function loadLearningPlan(){
  // Explicitly supplied daily goals are imported once through the active page's normal save queue.
  if(!_serverWritable)return;
  const response=await fetch('/daily-goals.json',{cache:'no-store'});
  if(response.status===404)return;
  if(!response.ok)throw new Error('无法读取待写入的每日规划');
  const plan=await response.json();
  if(!plan||typeof plan.id!=='string'||!plan.days||typeof plan.days!=='object'||Array.isArray(plan.days))throw new Error('每日规划格式不正确');
  STUDY_PLAN=plan;
  const applied=Array.isArray(DB.settings.appliedDailyGoalPlans)?DB.settings.appliedDailyGoalPlans:[];
  if(applied.includes(plan.id))return;
  const journal=JSON.parse(JSON.stringify(DB.journal||{}));
  let count=0;
  for(const [date,goal] of Object.entries(plan.days)){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||typeof goal!=='string'||!goal.trim())throw new Error('每日规划条目不正确');
    const old=journal[date]||{goal:'',text:''};
    if((old.goal||'').includes(goal))continue;
    const merged=old.goal?.trim()?old.goal+'\n\n'+goal:goal;
    if(merged.length>5000)throw new Error(date+'的每日目标太长，未写入新规划');
    journal[date]={...old,goal:merged,updatedAt:Date.now()};count++;
  }
  DB.journal=journal;
  DB.settings.appliedDailyGoalPlans=[...applied,plan.id];
  _dailyGoalsImported=count;
}
function dailyTasks(){return []}

// Video chapters are discovered from the configured local course directories.
const CHAPTERS = [];

const SUBJECTS = [
  {k:"C语言",c:"var(--subject-c)"},{k:"英语",c:"var(--subject-english)"},{k:"数学",c:"var(--subject-math)"},
  {k:"数据结构",c:"var(--subject-ds)"},{k:"计组",c:"var(--subject-co)"},{k:"操作系统",c:"var(--subject-os)"},{k:"计网",c:"var(--subject-net)"},
  {k:"政治",c:"var(--subject-politics)"},{k:"其他",c:"var(--subject-other)"}
];
const SUB_COLOR = Object.fromEntries(SUBJECTS.map(s=>[s.k,s.c]));
const FOCUS_SUBJECTS=[...SUBJECTS,{k:'背单词',c:SUB_COLOR['英语']}];
SUB_COLOR['背单词']=SUB_COLOR['英语'];
function subjectColor(subject){return SUB_COLOR[subject]||"var(--subject-other)"}
// One record contract for timers, supplements and historical rows. In this workspace,
// unclassified English means vocabulary; an explicit activity (e.g. reading) wins.
function learningActivity(subject,activity){
  const subj=subject==='背单词'?'英语':subject||'其他';
  return {subj,activity:typeof activity==='string'&&activity.trim()?activity.trim():(subj==='英语'?'vocabulary':'study')};
}
function normalizeStudyLog(log){
  return {...log,...learningActivity(log.subj,log.activity),min:Number.isFinite(log.min)?Math.max(0,log.min):0};
}
function isVocabularyLog(log){const row=normalizeStudyLog(log);return row.subj==='英语'&&row.activity==='vocabulary'}
const DEFAULT_LINKS = [
  {name:"懒笔记 · 考研英语真题",url:"https://english-exam.lazynote.cn/kaoyan/"},
  {name:"懒笔记 · 四六级真题",url:"https://english-exam.lazynote.cn/"}
];
const MAT_CATS = [
  {k:"core",n:"核心资料",icon:"book-marked"},
  {k:"textbook",n:"课本教材",icon:"book-open"},
  {k:"exercises",n:"测试习题",icon:"file-question"},
  {k:"video",n:"视频课程",icon:"play-circle"},
  {k:"code",n:"代码与作业",icon:"code-2"},
  {k:"folder",n:"资料文件夹",icon:"folder"},
  {k:"link",n:"在线工具",icon:"link"},
];
const MATERIALS = {
  clang: [
    {cat:"video",n:"C 语言本地课程",p:COURSE_DIR},
    {cat:"folder",n:"课程课件",p:PDF_DIR},
    {cat:"code",n:"C 语言代码工作区",p:"/practice"},
    {cat:"folder",n:"学习资料根目录",p:BASE},
  ],
  s408: [
    {cat:"textbook",n:"408 参考教材",p:BASE+"/408教材与课程/参考教材"},
    {cat:"exercises",n:"408 习题",p:BASE+"/408教材与课程/习题"},
    {cat:"folder",n:"学习资料根目录",p:BASE},
  ],
  math: [
    {cat:"folder",n:"数学资料",p:BASE+"/数学"},
    {cat:"folder",n:"学习资料根目录",p:BASE},
  ],
  english: [
    {cat:"link",n:"懒笔记 · 考研英语真题",url:"https://english-exam.lazynote.cn/kaoyan/"},
    {cat:"folder",n:"英语资料",p:BASE+"/英语"},
    {cat:"folder",n:"学习资料根目录",p:BASE},
  ],
  politics: [
    {cat:"folder",n:"政治资料",p:BASE+"/政治"},
    {cat:"folder",n:"学习资料根目录",p:BASE},
  ],
};
const AV_COLORS=["#a78bfa","#22d3ee","#e879f9","#34d399","#fbbf24","#fb923c"];

/* ---------- 页面定义 ---------- */
const PAGE_META={
  storage:{t:"数据与备份",d:"本机文件是主存储 · 备份可检查、可恢复",icon:"shield-check"},
  home:{t:"首页",d:"今日安排与学习汇总",icon:"home"},
  roadmap:{t:"规划接口",d:"自定义适配器 · 自行接入，原样查看返回内容",icon:"calendar"},
  pomo:{t:"番茄钟",d:"专注计时与学习记录",icon:"timer"},
  clang:{t:"C 语言基础",d:"课程与学习资料 · 每日目标在首页自行填写",icon:"code"},
  s408:{t:"408 计算机学科综合",d:"数据结构 · 计组 · 操作系统 · 计网 · 按掌握情况推进",icon:"cpu"},
  math:{t:"数学一",d:"高数 · 线代 · 概率 · 每日目标自行安排",icon:"sigma"},
  english:{t:"英语一",d:"词汇与阅读 · 在每日目标中安排学习量",icon:"languages"},
  politics:{t:"政治",d:"基础概念 · 练习 · 复习与时政",icon:"landmark"}
};
const TILES=[
  {page:"s408",name:"408",sub:"数据结构 · 计组 · 操作系统 · 计网",pill:"ing",ptxt:"进行中",note:"基础知识 · 按实际进度"},
  {page:"math",name:"数学一",sub:"高数 · 线代 · 概率",pill:"ing",ptxt:"按月推进",note:"从基础概念和独立练习起步"},
  {page:"english",name:"英语一",sub:"每天30分钟起 · 词汇与阅读",pill:"ing",ptxt:"进行中",note:"单词 App 每日打卡"},
  {page:"politics",name:"政治",sub:"按需安排学习",pill:"todo",ptxt:"待安排",note:"结合自己的考试时间规划"}
];

/* ---------- 存储（健壮版：migrate + IndexedDB 双写 + 备份提醒） ----------
   设计原则：
   1. 任何损坏数据都降级为默认值，绝不抛异常让页面白屏
   2. 新增字段只改 SCHEMA_VER 和 migrate()，老数据自动补全
   3. 本机JSON为主存储；localStorage与IndexedDB仅作为缓存和草稿
   4. 累计变更 30 次或 3 天未备份时，弹一次提示导出 JSON
*/
const KEY="rw_vtask_v1";
const SCHEMA_VER=3;
const DEFAULT_DB=()=>({
  _v:SCHEMA_VER, tasks:{}, logs:{}, vprog:{}, journal:{},
  links:JSON.parse(JSON.stringify(DEFAULT_LINKS)),
  settings:{focus:25,brk:5,sound:true,page:"home",theme:"dark",floatEnabled:true,timer:null},
  motivImg:"", motivText:"", changeCount:0, lastBackupReminder:0
});
function migrate(raw){
  const d=Object.assign(DEFAULT_DB(), raw||{});
  // 逐字段修复损坏的子对象（解析失败/类型错误都降级为默认）
  d.tasks=(d.tasks&&typeof d.tasks==="object")?d.tasks:{};
  d.journal=d.journal||{};
  d.logs=(d.logs&&typeof d.logs==="object")?d.logs:{};
  d.vprog=(d.vprog&&typeof d.vprog==="object")?d.vprog:{};
  d.links=(Array.isArray(d.links)&&d.links.length)?d.links:JSON.parse(JSON.stringify(DEFAULT_LINKS));
  d.settings=Object.assign({focus:25,brk:5,sound:true,page:"home",theme:"dark",floatEnabled:true,timer:null},d.settings||{});
  // 旧版队列保存的是已执行历史；仅迁移时建立确认位置，之后不再跳过新指令。
  if(d.settings.timer && d.settings.timer.cmdAckTs==null){
    d.settings.timer.cmdAckTs=Math.max(0,...(d.settings.timer.cmdQueue||[]).map(c=>c.ts||0));
  }
  d.motivImg=(typeof d.motivImg==="string")?d.motivImg:"";
  d.motivText=(typeof d.motivText==="string")?d.motivText:"";
  d.changeCount=Math.max(0,parseInt(d.changeCount)||0);
  d.lastBackupReminder=parseInt(d.lastBackupReminder)||0;
  d._v=SCHEMA_VER;
  d.vprog=canonicalProgress(d.vprog);
  return d;
}
function loadDBSync(){
  let raw=null;
  try{ raw=JSON.parse(localStorage.getItem(KEY))||null }catch(e){ console.warn("[存储] localStorage 解析失败，将尝试 IndexedDB 兜底",e) }
  return migrate(raw);
}
let DB=loadDBSync();

/* IndexedDB 双写（异步、静默失败） */
const IDB_NAME="rw_vtask", IDB_STORE="kv";
let _idb=null, _idbFailed=false;
function idbOpen(){
  if(_idbFailed||!window.indexedDB) return Promise.reject(new Error("no-idb"));
  if(_idb) return Promise.resolve(_idb);
  return new Promise((res,rej)=>{
    const r=indexedDB.open(IDB_NAME,1);
    r.onupgradeneeded=()=>{ r.result.createObjectStore(IDB_STORE,{keyPath:"k"}) };
    r.onsuccess=()=>{ _idb=r.result; res(_idb) };
    r.onerror=()=>{ _idbFailed=true; rej(r.error) };
  });
}
async function idbWrite(db){
  try{ const idb=await idbOpen();
    const tx=idb.transaction(IDB_STORE,"readwrite");
    tx.objectStore(IDB_STORE).put({k:"main",v:db});
  }catch(e){/* 静默 */}
}
async function idbRead(){
  try{ const idb=await idbOpen();
    return new Promise(res=>{
      const tx=idb.transaction(IDB_STORE,"readonly");
      const r=tx.objectStore(IDB_STORE).get("main");
      r.onsuccess=()=>res(r.result?r.result.v:null);
      r.onerror=()=>res(null);
    });
  }catch(e){ return null }
}

// 在成功读取服务器前禁止回写；按顺序保存快照，避免请求乱序覆盖。
let _dataReady=false, _serverWritable=false, _serverRevision=0;
let _saveChain=Promise.resolve(), _pendingSaves=0, _saveGeneration=0;
const save=()=>{
  if(!_dataReady)return Promise.resolve(false);
  DB._v=SCHEMA_VER;
  const snapshot=JSON.parse(JSON.stringify(DB));
  try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){console.warn(e)}
  idbWrite(snapshot);
  if(!IS_HTTP||!_serverWritable){
    try{localStorage.setItem('taskdesk_unsaved',JSON.stringify(snapshot))}catch(e){}
    setStorageStatus('未写入服务器：请导出未保存修改',true);return Promise.resolve(false);
  }
  _saveGeneration++;_pendingSaves++;setStorageStatus('保存中…');
  _saveChain=_saveChain.then(async()=>{
    if(!_serverWritable)return;
    snapshot._revision=_serverRevision;snapshot._mutationId=crypto.randomUUID();
    let response;
    for(let attempt=0;attempt<2;attempt++){
      try{
        const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),8000);
        try{response=await fetch('/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(snapshot),signal:ctrl.signal})}finally{clearTimeout(tm)}
        break;
      }catch(e){if(attempt)throw e;}
    }
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'保存失败，请先导出修改再重新载入');
    _serverRevision=result.revision;DB._revision=result.revision;
    try{localStorage.removeItem('taskdesk_unsaved')}catch(e){}
  }).catch(e=>{
    _serverWritable=false;
    try{localStorage.setItem('taskdesk_unsaved',JSON.stringify(DB))}catch(err){}
    setStorageStatus(e.message||'保存失败，请导出修改',true);toast(e.message||'保存失败',8000);
    if(typeof T!=='undefined')freezeTimerForStorageFailure();
  }).finally(()=>{_pendingSaves--;if(_serverWritable&&_pendingSaves===0)setStorageStatus('已保存到本机 · '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}));});
  return _saveChain;
};

/* 提前定义 IIFE 依赖的变量（const 无提升，必须在前） */
const IS_HTTP=location.protocol==="http:";
// 本地文件 URL：HTTP 模式走服务器代理（WKWebView 拦截 file://），否则用 file://
const fileURL=p=>location.origin+canonicalPath(p).split('/').map(encodeURIComponent).join('/');
const openFolder=p=>IS_HTTP?`${location.origin}/open?path=${encodeURIComponent(p)}`:encodeURI('file://'+p);
const srcToPath=src=>{
  if(src.startsWith(location.origin+'/'))return decodeURIComponent(new URL(src).pathname);
  if(src.startsWith('file://'))return decodeURIComponent(src.replace('file://',''));
  return src;
};

/* 启动兜底：优先从本地文件加载 → IndexedDB → localStorage */
(async()=>{
  let loaded=false;
  let fetchOk=false;
  // 1. 尝试从文件加载（HTTP 模式）
  if(IS_HTTP){
    try{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),5000);
      let resp;
      try{resp=await fetch('/load',{cache:'no-store',signal:controller.signal})}finally{clearTimeout(timeout)}
      fetchOk=resp.ok;

      if(resp.ok){
        const text=await resp.text();
        if(text && text.trim()!=='{}' && text.trim()!==''){
          const fileData=JSON.parse(text);
          if(fileData && fileData._v){
            DB=migrate(fileData);
            DB.vprog=canonicalProgress(DB.vprog);
            _serverRevision=fileData._revision||0;
            try{ localStorage.setItem(KEY,JSON.stringify(DB)) }catch(e){}
            loaded=true;_serverWritable=true;
          }
        }
      }
    }catch(e){ console.warn("[存储] 文件加载失败",e) }
  }
  // 2. 如果文件没数据，尝试 IndexedDB
  if(!loaded){
    const lsEmpty=!localStorage.getItem(KEY);
    if(lsEmpty){
      const idbData=await idbRead();
      if(idbData){
        DB=migrate(idbData);
        try{ localStorage.setItem(KEY,JSON.stringify(DB)) }catch(e){}
        loaded=true;
      }
    }
  }
  // 3. 无论有没有加载到数据，都要 boot——数据已好则用真数据，没有则用默认
  try{await loadLearningPlan()}catch(e){setStorageStatus(e.message,true);}
  await loadLibrary();
  await loadMindMaps();
  await loadDailyHero();
  _dataReady=true;
  boot();
  renderUpgrade();
  let importedDailyGoalCount=0;
  if(_dailyGoalsImported&&_serverWritable){
    const count=_dailyGoalsImported;_dailyGoalsImported=0;
    await save();
    if(_serverWritable)importedDailyGoalCount=count;
  }
  setStorageStatus(_serverWritable?"已保存到本机":"只读：数据未加载，请检查备份",!_serverWritable);
  if(loaded){
    toast(importedDailyGoalCount?'已写入 '+importedDailyGoalCount+' 天每日规划，可在学习日历中查看':'已从本地存储恢复学习记录 ✅',importedDailyGoalCount?5000:3000);
  } else if(IS_HTTP && !fetchOk){
    toast("⚠️ 服务器加载失败，数据可能不完整",5000);
  }
})();

/* ---------- 工具 ---------- */
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,"0");
const dateKey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
let TODAY=dateKey(new Date());
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const fmtMin=m=>{const sec=Math.max(0,Math.floor(m*60+0.00001)),h=Math.floor(sec/3600),min=Math.floor(sec%3600/60),rest=sec%60;return (h?h+"h":"")+(min?min+"m":"")+(rest?rest+"s":"")||"0min"};
function toast(msg,ms=2600){const t=$("toast");t.textContent=msg;t.classList.add("show");
  clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),ms)}
function copyText(s){
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(s).then(()=>toast("已复制路径"),()=>fallbackCopy(s));
  }else fallbackCopy(s);
}
function fallbackCopy(s){const ta=document.createElement("textarea");ta.value=s;document.body.appendChild(ta);
  ta.select();try{document.execCommand("copy");toast("已复制路径")}catch(e){toast("复制失败，请手动选择")}
  document.body.removeChild(ta)}

/* ---------- Tab 切换 ---------- */
function activatePage(k){
  if(!PAGE_META[k])k="home";
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+k));
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.page===k));
  $("pageTitle").textContent=PAGE_META[k].t;
  $("pageDesc").textContent=PAGE_META[k].d;
  if(k==="roadmap"){renderPlan();window.scrollTo({top:0,left:0,behavior:"auto"})}
  if(k==="home"&&$("homeGrid")?.dataset.layoutReady)requestAnimationFrame(fitStudyCalendar);
  syncCourseNav(k);
  updateCourseContinue(k);
  if(k==="s408"||k==="clang")revealLastWatched();
  // 只有页面真正改变时才 save，boot 时初始化不会触发
  if(DB.settings.page!==k){DB.settings.page=k;save()}
}
document.querySelector(".nav").addEventListener("click",e=>{
  const course=e.target.closest('[data-course]');if(course){selectCourse408(course.dataset.course);return;}
  const b=e.target.closest('.nav-item');
  if(b?.id==='csNavToggle'){
    DB.settings.csNavExpanded=DB.settings.page!=='s408'||!($('csNavToggle').getAttribute('aria-expanded')==='true');
    activatePage('s408');syncCourseNav('s408');save();return;
  }
  if(b)activatePage(b.dataset.page);
});

/* ---------- 静态图标注入 ---------- */
$("logoIc").innerHTML=ic("graduation-cap",20);
document.querySelectorAll("[data-ic]").forEach(el=>el.insertAdjacentHTML("afterbegin",ic(el.dataset.ic,15)));
document.querySelectorAll(".nav-item[data-page]").forEach(n=>n.insertAdjacentHTML("afterbegin",ic(PAGE_META[n.dataset.page].icon,16)));
$("capWarn").insertAdjacentHTML("afterbegin",ic("alert-triangle",13));
$("btnReset").textContent="停止";
$("pPrev").innerHTML=ic("skip-back",15);
$("pFull").innerHTML=ic("maximize",15);
$("pReset").innerHTML=ic("rotate-ccw",15);
$("pNext").innerHTML=ic("skip-forward",15);
$("pClose").innerHTML=ic("x",15);

/* ---------- 播放器：全屏 / 拖动 / 缩放 / 重置 ---------- */
(function(){
  const modal=$("modal"), box=$("playerBox"), head=$("playerHead"), resizer=$("pResize"), vid=$("video");
  const DEFAULT_W=920;
  function resetPlayer(){
    // 退出全屏（如果有）
    if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{})}
    box.classList.remove("fullscreen");
    // 去掉自定义位置/尺寸 → 回到居中初始样式
    box.style.left="";box.style.top="";
    box.style.width="";box.style.height="";
    box.style.transform="";
    $("pFull").innerHTML=ic("maximize",15);
    vid.style.maxHeight="";
  }
  function toggleFullscreen(){
    try{
      if(box.classList.contains("fullscreen")){
        // 退出全屏状态
        box.classList.remove("fullscreen");
        document.body.style.overflow="";
        if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
        $("pFull").innerHTML=ic("maximize",15);
        // 恢复 CSS 默认居中
        if(!box.style.width){box.style.left="";box.style.top="";box.style.transform=""}
        vid.style.maxHeight="";
        return;
      }
      // 进入：优先 Browser Fullscreen API（真全屏），失败就用 player.fullscreen CSS 类模拟
      const goFakeFull=()=>{
        box.classList.add("fullscreen");
        document.body.style.overflow="hidden";
        $("pFull").innerHTML=ic("minimize",15);
      };
      if(box.requestFullscreen){
        box.requestFullscreen().then(()=>{
          $("pFull").innerHTML=ic("minimize",15);
          document.addEventListener("fullscreenchange",function onFs(){
            if(!document.fullscreenElement){
              document.removeEventListener("fullscreenchange",onFs);
              // Fullscreen 退出时浏览器自动解除 box 的样式
              box.classList.remove("fullscreen");
              document.body.style.overflow="";
              $("pFull").innerHTML=ic("maximize",15);
              vid.style.maxHeight="";
            }
          });
        }).catch(()=>goFakeFull());
      }else{goFakeFull()}
    }catch(e){console.warn("toggleFullscreen",e)}
  }
  $("pFull").onclick=toggleFullscreen;
  $("pReset").onclick=resetPlayer;

  /* -- 拖动 player-head 移动弹窗 -- */
  let drag=null;
  head.addEventListener("mousedown",e=>{
    // 标题栏上的按钮不触发拖动
    if(e.target.closest("button"))return;
    // 全屏状态不可拖
    if(box.classList.contains("fullscreen")||document.fullscreenElement)return;
    const rect=box.getBoundingClientRect();
    drag={offX:e.clientX-rect.left,offY:e.clientY-rect.top,w:rect.width,h:rect.height};
    // 切到绝对坐标模式：去掉 left:50%/transform:translate，直接用 rect.left/top
    box.style.left=rect.left+"px";
    box.style.top=rect.top+"px";
    box.style.transform="none";
    e.preventDefault();
  });
  document.addEventListener("mousemove",e=>{
    if(!drag)return;
    const x=Math.max(0,Math.min(window.innerWidth-drag.w,e.clientX-drag.offX));
    const y=Math.max(0,Math.min(window.innerHeight-40,e.clientY-drag.offY));
    box.style.left=x+"px";box.style.top=y+"px";
  });
  document.addEventListener("mouseup",()=>{drag=null});

  /* -- 右下角 resize handle -- */
  let rsz=null;
  resizer.addEventListener("mousedown",e=>{
    if(box.classList.contains("fullscreen")||document.fullscreenElement)return;
    const rect=box.getBoundingClientRect();
    rsz={sx:e.clientX,sy:e.clientY,sw:rect.width,sh:rect.height};
    e.preventDefault();e.stopPropagation();
  });
  document.addEventListener("mousemove",e=>{
    if(!rsz)return;
    const nw=Math.max(420,Math.min(window.innerWidth,rsz.sw+(e.clientX-rsz.sx)));
    const nh=Math.max(300,Math.min(window.innerHeight,rsz.sh+(e.clientY-rsz.sy)));
    box.style.width=nw+"px";
    box.style.height=nh+"px";
    // 视频高度按剩余空间（扣除 head 57 + ctl 48 = 105px + border/margin 约 12 = 117）
    const vh=Math.max(180,nh-117);
    vid.style.maxHeight=vh+"px";
  });
  document.addEventListener("mouseup",()=>{rsz=null});

  /* -- F 键全屏，Esc 已在 closePlayer 绑 -- */
  document.addEventListener("keydown",e=>{
    if(!modal.classList.contains("show"))return;
    if(e.key==="f"||e.key==="F"){toggleFullscreen()}
  });

  // 暴露 resetPlayer 给外界（playVideo 启动时重置尺寸位置）
  window.resetPlayerSize=resetPlayer;
  window.togglePlayerFullscreen=toggleFullscreen;
})();

/* ---------- 主题切换 ---------- */
function applyTheme(){
  const light=DB.settings.theme==="light";
  document.documentElement.classList.toggle("light",light);
  const material=DB.settings.material==='paper'?'paper':'glass';
  document.documentElement.dataset.material=material;
  if($("materialStyle"))$("materialStyle").value=material;
  const btn=$("btnTheme");
  if(btn){
    btn.setAttribute('aria-label',light?'切换到深色模式':'切换到浅色模式');
    btn.title=light?'切换到深色模式':'切换到浅色模式';
    btn.querySelector(".txt").textContent=light?"夜间模式":"日间模式";
    const old=btn.querySelector(".theme-ic");
    if(old)old.remove();
    btn.insertAdjacentHTML("afterbegin",ic(light?"moon":"sun",16,"theme-ic"));
  }
}
$('materialStyle').addEventListener('change',()=>{
  DB.settings.material=$('materialStyle').value==='paper'?'paper':'glass';
  applyTheme();requestAnimationFrame(fitStudyCalendar);save();
});
$("btnTheme").addEventListener("click",()=>{
  DB.settings.theme=DB.settings.theme==="light"?"dark":"light";
  save();applyTheme();
});
applyTheme();

/* ---------- 顶栏 & 侧栏冲刺条 ---------- */
function renderHeader(){
  const now=new Date();
  const wd="日一二三四五六"[now.getDay()];
  $("dateLine").textContent=`${now.getFullYear()} 年 ${now.getMonth()+1} 月 ${now.getDate()} 日 · 星期${wd}`;
  $("cdExam").textContent="按自己的考试时间安排";
  $("phaseBadge").innerHTML=ic("target",13)+(isStudyBreak(TODAY)?"休息安排 · <b>按自己的节奏</b>":"学习记录 · <b>按实际进度</b>");
  const minutes=studyMinutes(TODAY),pct=Math.min(100,Math.floor(minutes/300*100));
  $("sprintPct").textContent=pct+"%";
  $("sprintCnt").textContent=fmtMin(minutes)+(isStudyBreak(TODAY)?" · 休息日不设目标":" · 5 小时参考线");
  $("sprintBar").style.width=pct+"%";
}

/* ---------- 科目总览（首页） ---------- */
function aggLogsBySubj(days){
  const now=new Date();
  const by={};
  for(let i=0;i<days;i++){
    const d=new Date(now);d.setDate(now.getDate()-i);
    const k=dateKey(d);
    statLogsOf(k).forEach(l=>{by[l.subj]=(by[l.subj]||0)+l.min});
  }
  return by;
}
// 每科目建议周时长（分钟），用于进度条计算
const SUBJ_WEEKLY_GOAL={s408:720,math:0,english:180,politics:0};
const SUBJ_PAGE_SUBJ={s408:"408",math:"数学",english:"英语",politics:"政治"};
function renderSubjTiles(){
  const weekBy=aggLogsBySubj(7);
  const totalBy=aggLogsBySubj(365);
  $("subjGrid").innerHTML=TILES.map(t=>{
    const subjName=SUBJ_PAGE_SUBJ[t.page]||t.page;
    const weekMin=t.page==="s408"?["C语言","408","数据结构","计组","操作系统","计网"].reduce((sum,k)=>sum+(weekBy[k]||0),0):(weekBy[subjName]||0);
    const totalMin=totalBy[subjName]||0;
    const goal=SUBJ_WEEKLY_GOAL[t.page]??600;
    const pct=goal?Math.min(100,Math.round(weekMin/goal*100)):0;
    const subColor=SUB_COLOR_SAFE(t.page);
    return `<button class="subj-tile" data-go="${t.page}">
      <span class="st-head"><span style="color:${subColor}">${ic(PAGE_META[t.page].icon,16)}</span>${t.name}
        <span class="pill ${t.pill}">${t.ptxt}</span></span>
      <span class="st-note">${t.sub}</span>
      <div class="st-prog">
        <div class="stp-row"><span>近7天 ${fmtMin(weekMin)}</span><b>${goal?"周目标 "+pct+"%":"暂未排期"}</b></div>
        <div class="mini-progress"><i style="width:${pct}%;background:${subColor}"></i></div>
      </div>
    </button>`;
  }).join("");
}
function SUB_COLOR_SAFE(page){return subjectColor({s408:"数据结构",math:"数学",english:"英语",politics:"政治"}[page])}
$("subjGrid").addEventListener("click",e=>{
  const b=e.target.closest("[data-go]");
  if(b)activatePage(b.dataset.go);
});

/* ---------- 今日任务 ---------- */
function todaySeed(){return []}
function renderTasks(){
  const td=DB.tasks[TODAY]=DB.tasks[TODAY]||{done:{},custom:[]};
  const seeds=todaySeed();
  const row=(key,text,done,tag,ch,custom,id)=>{
    let btns="";
    if(ch!=null)btns+=`<button class="icon-btn" data-play="${ch}" title="打开对应章节视频">${ic("monitor-play",14)}</button>`;
    if(custom)btns+=`<button class="icon-btn" data-edit-task="${id}" title="编辑">${ic("pencil",13)}</button><button class="icon-btn" data-defer-task="${id}" title="移到明天">${ic("calendar",13)}</button><button class="icon-btn" data-del="${id}" title="删除">${ic("x",13)}</button>`;
    const tagHtml=tag?`<span class="tag ${tag}">英语</span>`:"";
    return `<div class="task ${done?"done":""}" data-key="${key}">
      <span class="chk" data-chk="${key}">${ic("check",12)}</span>
      <span class="tk">${esc(text)}${tagHtml}</span>${btns}</div>`;
  };
  let html="";
  seeds.forEach(s=>{html+=row(s.key,s.t,!!td.done[s.key],s.tag,s.ch,false)});
  (td.custom||[]).forEach(c=>{html+=row("c"+c.id,c.text,!!c.done,null,null,true,c.id)});
  $("taskList").innerHTML=(seeds.length||td.custom.length)?html
    :`<div class="empty">可以把上面的目标拆成几步，也可以只写整体目标。</div>`;
  const all=[...seeds.map(s=>s.key),...(td.custom||[]).map(c=>"c"+c.id)];
  const dn=all.filter(k=>k[0]==="c"?(td.custom.find(c=>"c"+c.id===k)||{}).done:td.done[k]).length;
  const pct=all.length?Math.round(dn/all.length*100):0;
  $("taskBar").style.width=pct+"%";
  $("taskHint").textContent=dn+" / "+all.length;
}
$("taskList").addEventListener("click",e=>{
  const td=DB.tasks[TODAY]=DB.tasks[TODAY]||{done:{},custom:[]};
  const chk=e.target.closest("[data-chk]");
  if(chk){
    const k=chk.dataset.chk;
    if(k[0]==="c"){const c=td.custom.find(x=>"c"+x.id===k);if(c)c.done=!c.done}
    else td.done[k]=!td.done[k];
    save();renderTasks();renderPlan();renderHeader();return;
  }
  const edit=e.target.closest('[data-edit-task]');
  if(edit){const item=td.custom.find(t=>String(t.id)===edit.dataset.editTask);const value=prompt('修改待办',item.text);if(value?.trim()){item.text=value.trim().slice(0,500);save();renderTasks()}return}
  const defer=e.target.closest('[data-defer-task]');
  if(defer){const item=td.custom.find(t=>String(t.id)===defer.dataset.deferTask);const d=new Date(TODAY+'T12:00:00');d.setDate(d.getDate()+1);const key=dateKey(d);DB.tasks[key]||={done:{},custom:[]};DB.tasks[key].custom.push(item);td.custom=td.custom.filter(t=>t!==item);save();renderTasks();renderBacklog();toast('已移到明天');return}
  const del=e.target.closest("[data-del]");
  if(del){td.custom=td.custom.filter(x=>String(x.id)!==del.dataset.del);save();renderTasks();return}
  const play=e.target.closest("[data-play]");
  if(play){openChapter(parseInt(play.dataset.play),true)}
});
$("btnAddTask").onclick=()=>{
  const v=$("newTask").value.trim();if(!v)return;
  const td=DB.tasks[TODAY]=DB.tasks[TODAY]||{done:{},custom:[]};
  td.custom.push({id:Date.now(),text:v.slice(0,500),done:false});
  $("newTask").value="";save();renderTasks();
};
$("newTask").addEventListener("keydown",e=>{if(e.key==="Enter")$("btnAddTask").onclick()});

/* ---------- 番茄钟 ---------- */
const RING_C=2*Math.PI*95;
const ring=$("ring");ring.style.strokeDasharray=RING_C;ring.style.strokeDashoffset=0;
let T={mode:"idle",running:false,end:0,remain:DB.settings.focus*60000,startedAt:0,manualStop:false};
function isCountUp(){return T.mode==='focus'&&T.countUp===true}
function focusUntil(at){return isCountUp()?at:Math.min(at,T.end)}
function clockText(ms,up=false){const sec=up?Math.floor(Math.max(0,ms)/1000):Math.ceil(Math.max(0,ms)/1000);return up&&sec>=3600?pad(Math.floor(sec/3600))+':'+pad(Math.floor(sec/60)%60)+':'+pad(sec%60):pad(Math.floor(sec/60))+':'+pad(sec%60)}
function activeElapsed(at=Date.now()){
  return (T.elapsedMs||0)+(T.running?Math.max(0,focusUntil(at)-(T.segmentStart||T.startedAt)):0);
}
// Account only active intervals, split by local calendar date. Pending rows are a projection,
// never a second durable log. Settlement stores those same rows once per session/date.
function ensureFocusLedger(){
  if(T.mode!=='focus')return;
  T.sessionId||='legacy-'+T.startedAt;
  T.subj||=$('pomoSubj').value;
  if(!T.focusDays){T.focusDays={};if(T.elapsedMs>0)T.focusDays[dateKey(new Date(T.startedAt||Date.now()))]=T.elapsedMs;}
}
function addFocusSpan(days,start,end){
  for(let at=start;at<end;){
    const d=new Date(at),next=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime(),until=Math.min(end,next),key=dateKey(d);
    days[key]=(days[key]||0)+(until-at);at=until;
  }
}
function pendingFocusRows(at=Date.now()){
  if(T.mode!=='focus')return [];
  ensureFocusLedger();const days={...T.focusDays};
  if(T.running)addFocusSpan(days,T.segmentStart||T.startedAt,Math.max(T.segmentStart||T.startedAt,focusUntil(at)));
  return Object.entries(days).filter(([,ms])=>ms>0).map(([date,ms])=>({date,id:'timer-'+T.sessionId+'-'+date,sessionId:T.sessionId,type:'pomo',min:ms/60000,durationMs:ms,...learningActivity(T.subj),start:new Date(Math.max(T.startedAt,new Date(date+'T00:00:00').getTime())).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),end:new Date(Math.min(focusUntil(at)||at,new Date(new Date(date+'T12:00:00').setHours(24,0,0,0)).getTime())).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),note:$('pomoNote').value.trim(),pending:true}));
}
function checkpointFocus(at=Date.now()){
  if(T.mode!=='focus')return;
  ensureFocusLedger();
  if(T.running){const until=Math.max(T.segmentStart||T.startedAt,focusUntil(at));addFocusSpan(T.focusDays,T.segmentStart||T.startedAt,until);T.segmentStart=until;}
  T.elapsedMs=Object.values(T.focusDays).reduce((a,b)=>a+b,0);
}
function settleFocus(reason,at=Date.now()){
  if(T.mode!=='focus')return 0;
  checkpointFocus(at);const rows=pendingFocusRows(at);let ms=0;
  for(const row of rows){const {date,pending,...log}=row;log.reason=reason;log.note+=(reason==='early'?' (提前结束)':reason==='stop'?' (停止)':reason==='pause-timeout'?' (暂停5分钟自动结束)':'');DB.logs[date]||=[];
    if(!DB.logs[date].some(l=>l.id===log.id))DB.logs[date].push(log);ms+=log.durationMs;
  }
  return ms;
}
function refreshTimerStats(){if($('liveFocusSummary'))$('liveFocusSummary').textContent=T.mode==='focus'?'本轮已累计 '+fmtMin(pendingFocusRows().reduce((n,r)=>n+r.min,0))+(T.running?'（进行中）':'（已暂停）')+'，已计入统计；停止或提前结束会保留记录。':'';const day=dateKey(new Date());if(day!==TODAY){TODAY=day;renderTasks();renderDailyEditors();renderLogs();}renderStats(true);renderHistory();}
function freezeTimerForStorageFailure(){
  checkpointFocus();if(T.running){T.remain=Math.max(0,T.end-Date.now());T.running=false;}delete T.pausedAt;
  DB.settings.timer={...T,subj:T.subj||$('pomoSubj').value,note:T.mode==='focus'?$('pomoNote').value:'',cmdAckTs:_lastCmdTs};
  try{localStorage.setItem('taskdesk_unsaved',JSON.stringify(DB))}catch{}drawTimer();refreshTimerStats();
}
function saveTimer(){
  checkpointFocus();
  DB.settings.timer={...T,subj:T.subj||$('pomoSubj').value,note:T.mode==='focus'?$('pomoNote').value:'',
    focus:DB.settings.focus,brk:DB.settings.brk,cmdAckTs:_lastCmdTs};
  return save();
}
function beginPhase(mode,minutes){
  const now=Date.now(),countUp=mode==='focus'&&DB.settings.timerMode==='countup';
  T={mode,countUp,running:true,remain:countUp?0:minutes*60000,durationMs:countUp?0:minutes*60000,
     end:countUp?0:now+minutes*60000,startedAt:now,segmentStart:now,elapsedMs:0,manualStop:false,
     ...(mode==='focus'?{sessionId:crypto.randomUUID(),focusDays:{},subj:$('pomoSubj').value}:{})};
}
const PAUSE_TIMEOUT_MS=5*60*1000;
function endExpiredPause(now=Date.now()){
  if(!_dataReady||!_serverWritable||T.running||!['focus','break'].includes(T.mode)||!Number.isFinite(T.pausedAt)||T.pausedAt<=0||now-T.pausedAt<PAUSE_TIMEOUT_MS)return false;
  finishFocus('pause-timeout');return true;
}
function toggleTimer(){
  if(endExpiredPause())return;
  if(T.running&&!isCountUp()&&T.end<=Date.now()){onTimerEnd();return;}
  if(T.running){checkpointFocus();T.remain=Math.max(0,T.end-Date.now());T.running=false;T.pausedAt=Date.now();}
  else if(T.mode==='idle'){beginPhase('focus',DB.settings.focus)}
  else{T.end=Date.now()+T.remain;T.segmentStart=Date.now();T.running=true;delete T.pausedAt}
  saveTimer();drawTimer();refreshTimerStats();
}
function finishFocus(reason){
  const ms=settleFocus(reason);
  $('pomoNote').value='';
  const takeBreak=reason==='early'&&T.mode==='focus'&&!isCountUp();
  if(takeBreak)beginPhase('break',DB.settings.brk);
  else T={mode:'idle',running:false,end:0,remain:DB.settings.focus*60000,startedAt:0,manualStop:true};
  saveTimer();drawTimer();renderLogs();refreshTimerStats();
  if(reason==='pause-timeout')toast('暂停已满5分钟，计时已结束'+(ms>0?'，已保存 '+fmtMin(ms/60000):''),5000);
  else if(ms>0)toast('已记录 '+fmtMin(ms/60000)+(takeBreak?'，进入休息':''));
}
function restoreTimer(){
  const s=DB.settings.timer;
  $('pomoNote').value='';
  $('inFocus').value=DB.settings.focus;$('inBreak').value=DB.settings.brk;
  $('swSound').classList.toggle('on',DB.settings.sound);
  renderFloatSetting();
  _lastCmdTs=s?.cmdAckTs||0;
  if(!s||!['focus','break'].includes(s.mode)){
    T={mode:'idle',running:false,end:0,remain:DB.settings.focus*60000,startedAt:0};return;
  }
  const duration=s.durationMs||(s.mode==='break'?DB.settings.brk:DB.settings.focus)*60000;
  T={...s,durationMs:duration,elapsedMs:s.elapsedMs??Math.max(0,duration-(s.remain||duration)),
     segmentStart:s.segmentStart||(s.end-(s.remain||duration))};
  if(s.subj)$('pomoSubj').value=s.subj;
  $('pomoNote').value=s.mode==='focus'?(s.note||''):'';
  ensureFocusLedger();
  if(!T.running){
    if(!Number.isFinite(T.pausedAt)||T.pausedAt<=0){T.pausedAt=Date.now();saveTimer();}
    if(endExpiredPause())return;
  }else delete T.pausedAt;
  if(T.running&&!isCountUp()&&T.end<=Date.now())onTimerEnd();
  refreshTimerStats();
}
$("pomoSubj").innerHTML=FOCUS_SUBJECTS.map(s=>`<option>${s.k}</option>`).join("");
$("inFocus").value=DB.settings.focus;$("inBreak").value=DB.settings.brk;
$("swSound").classList.toggle("on",DB.settings.sound);

function timerSecs(){
  if(T.mode!=="idle"&&T.durationMs)return T.durationMs/1000;
  if(T.mode==="focus")return DB.settings.focus*60;
  if(T.mode==="break")return DB.settings.brk*60;
  return DB.settings.focus*60;
}
let _timerPublishedAt=0,_timerPublishedSignature='';
function publishTimerState(){
  const state={timer:{...T},theme:DB.settings.theme,timerMode:DB.settings.timerMode==='countup'?'countup':'countdown',material:DB.settings.material==='paper'?'paper':'glass',focus:DB.settings.focus,brk:DB.settings.brk,ready:_dataReady,writable:_serverWritable};
  const signature=JSON.stringify(state),now=Date.now();
  if(signature===_timerPublishedSignature&&now-_timerPublishedAt<1000)return;
  _timerPublishedSignature=signature;_timerPublishedAt=now;
  try{window.webkit.messageHandlers.timerBridge.postMessage(state)}catch{}
}
function drawTimer(){
  publishTimerState();
  $('pomoSubj').disabled=T.mode==='focus';
  $('swSound').setAttribute('aria-checked',String(DB.settings.sound));
  const up=isCountUp()||(T.mode==='idle'&&DB.settings.timerMode==='countup');
  document.querySelectorAll('[data-timer-mode]').forEach(button=>{button.disabled=T.mode!=='idle';button.setAttribute('aria-pressed',String(button.dataset.timerMode===(up?'countup':'countdown')))});
  $('timerDurations').hidden=up;$('autoNextRow').hidden=up;
  $('btnEarly').textContent=up?'结束并保存':'提前结束';$('btnReset').hidden=up;
  const total=timerSecs()*1000,left=up?(T.mode==='idle'?0:activeElapsed()):(T.running?Math.max(0,T.end-Date.now()):T.remain);
  $('timeText').textContent=clockText(left,up);$('timeText').classList.toggle('long-time',up&&left>=3600000);
  const background=document.querySelector('.ring-bg');
  let lap=1;
  ring.style.visibility='';background.style.stroke='';
  if(up)lap=TaskdeskTimerRing.render(left,ring,background,RING_C);
  else{
    const frac=total?Math.max(0,Math.min(1,left/total)):0;
    ring.style.strokeDashoffset=RING_C*(1-frac);
    ring.style.stroke=T.running?"var(--acc)":"var(--border-hi)";
  }
  const cyc=logsOf(TODAY).filter(l=>l.type==="pomo").length%4;
  [...$("cycle").children].forEach((el,i)=>el.classList.toggle("on",i<cyc));
  $("modeText").textContent=
    T.mode==="idle"?(up?"准备开始 · 正计时":"准备开始 · "+DB.settings.focus+" 分钟专注"):
    T.running?(up?"第 "+lap+" 圈 · 每圈60分钟":T.mode==="focus"?"专注中 · "+$("pomoSubj").value:"休息中"):(T.pausedAt?"已暂停 · 满5分钟自动结束":"已暂停");
  $("btnStart").innerHTML=(T.mode!=="idle"&&T.running)?ic("pause",14)+"暂停":ic("play",14)+(T.mode==="idle"?"开始专注":"继续");
  document.title=(T.running&&T.mode!=="idle")?$("timeText").textContent+" · "+(T.mode==="focus"?"专注":"休息")+" — 考研任务台":"考研任务台";
}
document.querySelectorAll('[data-timer-mode]').forEach(button=>button.onclick=()=>{if(!_dataReady||!_serverWritable||T.mode!=='idle')return;DB.settings.timerMode=button.dataset.timerMode==='countup'?'countup':'countdown';saveTimer();drawTimer()});
$("btnStart").onclick=()=>{if(_dataReady&&_serverWritable)toggleTimer();else toast("先解决数据保存问题，再开始计时",6000)};
$("btnReset").onclick=()=>runCmd('stop');
$('btnEarly').onclick=()=>runCmd('early');
$('pomoNote').onchange=()=>{if(_serverWritable)saveTimer()};
let lastLiveRefresh=0,lastTimerCheckpoint=0;
setInterval(()=>{
  if(!_dataReady)return;
  const now=Date.now();
  if(endExpiredPause(now))return;
  if(T.running){if(!isCountUp()&&T.end<=now)onTimerEnd();else drawTimer();}
  if(now-lastLiveRefresh>=1000){lastLiveRefresh=now;if(T.mode==='focus')refreshTimerStats();publishTimerState();}
  if(T.mode==='focus'&&T.running&&_serverWritable&&!_pendingSaves&&now-lastTimerCheckpoint>=10000){lastTimerCheckpoint=now;saveTimer();}
},250);
// 定时拉取服务器数据：1) 处理 mini.html 通过 /api/timer 写入的 cmdQueue；2) 同步 DB（防止两页数据漂移）
let _lastCmdTs=0, _polling=false;
setInterval(async()=>{
  if(!_dataReady||!IS_HTTP||!_serverWritable||_polling||_pendingSaves)return;
  _polling=true;
  const revisionAtStart=_serverRevision,generationAtStart=_saveGeneration;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  try{
    const r=await fetch('/load',{cache:'no-store',signal:controller.signal});
    if(!r.ok)return;
    const remote=await r.json();
    if(!remote.settings)return;
    // A snapshot read before a local save can arrive after that save commits.
    // Discard it and poll again; it is not evidence of another writer.
    if(_pendingSaves||_serverRevision!==revisionAtStart||_saveGeneration!==generationAtStart)return;
    if((remote._revision||0)!==_serverRevision){_serverWritable=false;freezeTimerForStorageFailure();setStorageStatus("另一窗口更新了记录，请导出修改后重新载入",true);return;}
    DB.settings.floatEnabled=remote.settings.floatEnabled!==false;
    renderFloatSetting();
    const queue=(remote.settings.timer?.cmdQueue)||[];
    // 服务端保存确认位置；按顺序执行所有未确认指令，包括空队列后的第一条。
    for(const c of queue.filter(c=>c.ts>_lastCmdTs).sort((a,b)=>a.ts-b.ts)){
      _lastCmdTs=c.ts;
      runCmd(c.cmd);
      saveTimer();
    }
  }catch(e){console.warn('[同步]',e)}finally{clearTimeout(timeout);_polling=false}
},800);
function runCmd(cmd){
  if(!cmd||!_dataReady||!_serverWritable)return;
  if(endExpiredPause())return;
  if(T.running&&!isCountUp()&&T.end<=Date.now()){onTimerEnd();if(cmd!=='stop')return;}
  if(cmd==="pause"){
    toggleTimer();
  }else if(cmd==="add5"){
    if(isCountUp())return;
    if(T.mode==="idle")return;
    const add=5*60000;
    T.remain=Math.max(0,(T.running?(T.end-Date.now()):T.remain))+add;
    T.durationMs=(T.durationMs||timerSecs()*1000)+add;
    T.end=Date.now()+T.remain;
    saveTimer();drawTimer();toast("已延长 5 分钟");
  }else if(cmd==="sub5"){
    if(isCountUp())return;
    if(T.mode==="idle")return;
    const cur=(T.running?(T.end-Date.now()):T.remain);
    T.remain=Math.max(Math.min(30000,cur),cur-5*60000);
    T.durationMs=Math.max(1,(T.durationMs||timerSecs()*1000)-(cur-T.remain));
    T.end=Date.now()+T.remain;
    saveTimer();drawTimer();toast("已缩短 5 分钟");
  }else if(cmd==="early"){
    if(T.mode==='focus')finishFocus(isCountUp()?'stop':'early');
    else if(T.mode==='break')finishFocus('stop');
  }else if(cmd==="stop"){
    finishFocus('stop');
  }else if(cmd==="focus_prev"){
    // 休息模式下提前结束休息 → 进入专注
    if(T.mode==="break"&&T.running){
      beginPhase("focus",DB.settings.focus);
      saveTimer();drawTimer();toast("休息已跳过，进入专注");
    }
  }
}
document.addEventListener("visibilitychange",()=>{if(endExpiredPause())return;if(T.running&&T.end-Date.now()<=0&&!isCountUp())onTimerEnd()});
window.addEventListener("focus",()=>endExpiredPause());
let audioCtx=null;
function initAudio(){
  if(!audioCtx){try{audioCtx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
  if(audioCtx&&audioCtx.state==="suspended"){audioCtx.resume()}
}
document.addEventListener("click",()=>initAudio(),{once:true});
function beep(){
  if(!DB.settings.sound)return;
  initAudio();if(!audioCtx)return;
  try{
    [0,0.35,0.7].forEach((t,i)=>{
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.connect(g);g.connect(audioCtx.destination);
      o.type="sine";o.frequency.value=660+i*220;
      g.gain.setValueAtTime(.28,audioCtx.currentTime+t);
      g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+t+.32);
      o.start(audioCtx.currentTime+t);o.stop(audioCtx.currentTime+t+.34);
    });
  }catch(e){}
}
let titleFlash=null;
function flashTitle(msg){
  clearInterval(titleFlash);
  const orig="考研任务台";
  let flip=false;
  titleFlash=setInterval(()=>{
    document.title=flip?"🔔 "+msg+" 🔔":orig;
    flip=!flip;
  },800);
  setTimeout(()=>{clearInterval(titleFlash);document.title=orig},8000);
}
function notify(title,body){
  if("Notification"in window&&Notification.permission==="granted"){
    try{new Notification(title,{body:body})}catch(e){}
  }
}
function onTimerEnd(){
  if(T.mode==="idle"||!T.running||isCountUp()||T.end>Date.now())return;
  const wasFocus=T.mode==="focus";
  if(wasFocus){
    const min=settleFocus('complete',T.end)/60000;
    toast('专注完成！'+fmtMin(min)+' 已记录，开始休息',5000);
    flashTitle('专注完成 · 休息时间');notify('专注完成',fmtMin(min)+' 已记录');
  }else{
    toast("休息结束！准备好下一轮了",5000);
    flashTitle("休息结束 · 准备下一轮");
    notify("休息结束","准备好下一轮专注了");
  }
  beep();
  if(wasFocus){
    const n=logsOf(TODAY).filter(l=>l.type==="pomo").length;
    const long=n%4===0;
    beginPhase("break",long?15:DB.settings.brk);
    if(long)toast("已连续 4 个番茄！这次休息 15 分钟",4000);
    $("pomoNote").value="";
  }else{
    // 休息结束后默认等待；仅用户选择自动连续时开始下一轮。
    if(T.manualStop||!DB.settings.autoNext){
      T.mode="idle";T.running=false;T.remain=DB.settings.focus*60000;
    }else{
      beginPhase("focus",DB.settings.focus);
      toast("已自动进入下一轮专注 · "+DB.settings.focus+" 分钟",4000);
    }
  }
  drawTimer();saveTimer();renderLogs();refreshTimerStats();
}
$("inFocus").onchange=()=>{DB.settings.focus=Math.min(120,Math.max(5,+$("inFocus").value||25));$("inFocus").value=DB.settings.focus;
  if(T.mode==="idle")T.remain=DB.settings.focus*60000;save();drawTimer()};
$("inBreak").onchange=()=>{DB.settings.brk=Math.min(30,Math.max(1,+$("inBreak").value||5));$("inBreak").value=DB.settings.brk;save()};
$("swSound").onclick=()=>{
  DB.settings.sound=!DB.settings.sound;
  $("swSound").setAttribute("aria-checked",String(DB.settings.sound));
  $("swSound").classList.toggle("on",DB.settings.sound);
  if(DB.settings.sound&&"Notification"in window&&Notification.permission==="default"){
    Notification.requestPermission();
  }
  save();
};

function renderFloatSetting(){
  const enabled=DB.settings.floatEnabled!==false;
  $('swFloat').classList.toggle('on',enabled);
  $('swFloat').setAttribute('aria-checked',String(enabled));
}
$('swFloat').onclick=async()=>{
  if(!_dataReady)return;
  const button=$('swFloat');button.disabled=true;
  try{
    const enabled=DB.settings.floatEnabled===false;
    const r=await fetch('/api/float',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled})});
    if(!r.ok)throw new Error();
    DB.settings.floatEnabled=enabled;
    renderFloatSetting();
    toast(enabled?'桌面悬浮计时器已显示':'桌面悬浮计时器已隐藏');
  }catch(e){toast('设置失败，请检查本地服务')}finally{button.disabled=false}
};

/* ---------- 记录与统计 ---------- */
const logsOf=d=>DB.logs[d]||[];
// Normalize copies at the statistics boundary. Keep stored historical rows untouched.
function statLogsOf(date){const committed=logsOf(date);return [...committed,...pendingFocusRows().filter(r=>r.date===date&&!committed.some(l=>l.id===r.id))].map(normalizeStudyLog)}
function renderStats(live=false){
  renderStudyCalendar(live);renderHeader();renderSubjTiles();
  const m=dailyStudyBreakdown(TODAY).by;
  const total=Object.values(m).reduce((a,b)=>a+b,0);
  const pomos=logsOf(TODAY).filter(l=>l.type==="pomo").length;
  $("todayTotal").textContent=+(total.toFixed(2));
  $("pomoCount").textContent=pomos?("番茄 ×"+pomos):"";
  const max=Math.max(60,...Object.values(m));
  const rowHtml=(k,c)=>{const v=m[k]||0;return `<div class="subj-row"><span class="sd" style="background:${c}"></span>
      <span class="sn">${k}</span>
      <span class="sb"><i style="width:${v/max*100}%;background:${c}"></i></span>
      <span class="sv">${v?fmtMin(v):"—"}</span></div>`};
  const known=new Set(SUBJECTS.map(s=>s.k));
  const extraKeys=Object.keys(m).filter(k=>!known.has(k));
  $("subjRows").innerHTML=SUBJECTS.map(s=>rowHtml(s.k,s.c)).join("")+extraKeys.map(k=>rowHtml(k,subjectColor(k))).join("");
  $("capWarn").style.display=(m["C语言"]||0)>=300?"flex":"none";
  const days=[];const now=new Date();
  for(let i=6;i>=0;i--){
    const d=new Date(now);d.setDate(now.getDate()-i);
    const k=dateKey(d);
    const by=dailyStudyBreakdown(k).by;
    days.push({label:(d.getMonth()+1)+"/"+d.getDate(),by,total:Object.values(by).reduce((a,b)=>a+b,0),today:i===0});
  }
  const scale=Math.max(300,...days.map(d=>d.total));
  const subjJson=encodeURIComponent(JSON.stringify(SUBJECTS.map(s=>({k:s.k,c:s.c}))));
  $("chart").innerHTML=days.map((d,idx)=>{
    const segs=SUBJECTS.filter(s=>d.by[s.k]).map(s=>{
      const h=Math.max(3,d.by[s.k]/scale*100);
      return `<i style="height:${h}%;background:${s.c};opacity:1"></i>`;
    }).join("");
    const inner=d.total?`<div class="stack" style="height:${Math.max(4,d.total/scale*100)}%">${segs}</div>`
      :`<div style="width:100%;height:3px;border-radius:3px;background:var(--track)"></div>`;
    const byJson=encodeURIComponent(JSON.stringify(d.by));
    return `<div class="col ${d.today?"today":""}" data-idx="${idx}" data-total="${d.total}" data-today="${d.today?1:0}" data-label="${d.label}" data-by="${byJson}" title="${d.label} · ${fmtMin(d.total)}">${inner}<span class="dl">${d.label}</span></div>`;
  }).join("");
  // hover 联动：悬浮某天时，上方显示那天的数据
  const chart=$("chart");
  chart.onmouseover=e=>{
    const col=e.target.closest(".col");
    if(!col)return;
    const idx=+col.dataset.idx;
    if(renderStats._hoverIdx===idx)return;
    renderStats._hoverIdx=idx;
    const d=days[idx];
    renderStats._restore(); // 存一份今天的数据备份
    const by=JSON.parse(decodeURIComponent(col.dataset.by));
    const total=+col.dataset.total;
    // 渲染那天的数据到上方
    $("todayTotal").textContent=+(total.toFixed(2));
    const max=Math.max(60,...Object.values(by));
    const known=new Set(SUBJECTS.map(s=>s.k));
    const extraKeys=Object.keys(by).filter(k=>!known.has(k));
    $("subjRows").innerHTML=SUBJECTS.map(s=>{
      const v=by[s.k]||0;const c=s.c;
      return `<div class="subj-row"><span class="sd" style="background:${c}"></span>
        <span class="sn">${s.k}</span>
        <span class="sb"><i style="width:${v/max*100}%;background:${c}"></i></span>
        <span class="sv">${v?fmtMin(v):"—"}</span></div>`;
    }).join("")+extraKeys.map(k=>{
      const v=by[k]||0;const c=subjectColor(k);
      return `<div class="subj-row"><span class="sd" style="background:${c}"></span>
        <span class="sn">${k}</span>
        <span class="sb"><i style="width:${v/max*100}%;background:${c}"></i></span>
        <span class="sv">${v?fmtMin(v):"—"}</span></div>`;
    }).join("");
    // 给日期标签加高亮
    chart.querySelectorAll(".col").forEach(c=>c.classList.remove("hover"));
    col.classList.add("hover");
  };
  chart.onmouseout=e=>{
    if(!e.relatedTarget||!e.relatedTarget.closest(".col")){
      renderStats._hoverIdx=null;
      chart.querySelectorAll(".col").forEach(c=>c.classList.remove("hover"));
      renderStats._restore && renderStats._restore();
    }
  };
  // 存恢复函数（hover 前已完成今日数据渲染，此时存下来）
  const _todayTotal=$("todayTotal").textContent;
  const _todaySubjHtml=$("subjRows").innerHTML;
  const _todayPomo=$("pomoCount").textContent;
  renderStats._restore=()=>{
    $("todayTotal").textContent=_todayTotal;
    $("subjRows").innerHTML=_todaySubjHtml;
    $("pomoCount").textContent=_todayPomo;
    chart.querySelectorAll(".col").forEach(c=>c.classList.remove("hover"));
  };
}
/* ---------- 历史学习汇总（环形饼图 + 趋势柱状图 + 科目统计） ---------- */
let HIST_RANGE=7;
// Build one date window for the total, pie, trend and subject bars.
function historyWindow(){
  const now=new Date(),end=dateKey(now),all=HIST_RANGE==='all'||HIST_RANGE===365;
  let start;
  if(all){
    const dates=[...Object.keys(DB.logs),...pendingFocusRows().map(row=>row.date)].filter(day=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&day<=end&&dateKey(new Date(day+'T12:00:00'))===day).sort();
    start=dates[0]||end;
  }else{const d=new Date(now);d.setHours(12,0,0,0);d.setDate(d.getDate()-(HIST_RANGE-1));start=dateKey(d)}
  const days=[],by={},sessions=new Set();
  for(const d=new Date(start+'T12:00:00');dateKey(d)<=end;d.setDate(d.getDate()+1)){
    const date=dateKey(d),day=dailyStudyBreakdown(date),total=day.total;
    for(const [subject,min] of Object.entries(day.by))by[subject]=(by[subject]||0)+min;
    statLogsOf(date).forEach((log,index)=>{
      if(log.min>0&&log.type==='pomo'&&!log.pending)sessions.add(log.sessionId||log.id||date+'-'+index);
    });
    days.push({date,total,isToday:date===end});
  }
  return {start,end,days,by,count:sessions.size,label:all?'全部':`近${HIST_RANGE}天`};
}
function renderHistory(){
  const window=historyWindow(),totalBy=window.by;
  const totalMin=Object.values(totalBy).reduce((a,b)=>a+b,0);
  $('histRangeTitle').textContent=window.label+' · 学习时长';
  $('histTrendTitle').textContent=window.label+'趋势';
  $('histSubjectTitle').textContent=window.label+' · 按科目统计';
  $('histRangeHint').textContent=window.start+' 至 '+window.end;
  $("histTotalMin").textContent=fmtMin(totalMin);
  $("histPomoCnt").textContent=window.count;

  // 2. 环形饼图
  const pieData=Object.entries(totalBy).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const pieR=68, pieWidth=14;
  const pieColor=subj=>subjectColor(subj);
  // Draw arcs in one coordinate system: CSS transform origins must not move SVG sectors.
  const piePoint=fraction=>{
    const angle=fraction*2*Math.PI-Math.PI/2;
    return `${80+pieR*Math.cos(angle)} ${80+pieR*Math.sin(angle)}`;
  };
  let pieSvg=`<svg viewBox="0 0 160 160" role="img" aria-label="${window.label}学习时长按科目分布">`;
  let cumul=0;
  pieData.forEach(([subj,min],i)=>{
    const pct=min/totalMin;
    const end=i===pieData.length-1?1:cumul+pct;
    const attrs=`class="pie-slice" data-subject="${esc(subj)}" fill="none" stroke="${pieColor(subj,i)}" stroke-width="${pieWidth}"`;
    if(pieData.length===1){
      pieSvg+=`<circle ${attrs} cx="80" cy="80" r="${pieR}"/>`;
    }else{
      pieSvg+=`<path ${attrs} stroke-linecap="butt" d="M ${piePoint(cumul)} A ${pieR} ${pieR} 0 ${end-cumul>0.5?1:0} 1 ${piePoint(end)}"/>`;
    }
    cumul=end;
  });
  if(totalMin===0){pieSvg+=`<circle cx="80" cy="80" r="${pieR}" fill="none" stroke="var(--track)" stroke-width="${pieWidth}"/>`}
  pieSvg+=`</svg>`;
  $("pieWrap").innerHTML=pieSvg;
  $("pieLegend").innerHTML=pieData.length?pieData.map(([s,m],i)=>{
    const pct=Math.round(m/totalMin*100);
    return `<div class="pl-row"><span class="pl-dot" style="background:${pieColor(s,i)}"></span>
      <span class="pl-name">${s}</span><span class="pl-val">${fmtMin(m)} · ${pct}%</span></div>`;
  }).join(""):`<div class="pl-row" style="color:var(--fg4)">暂无记录，开始学习就能看到分布</div>`;

  // 3. Trend uses the same inclusive calendar-day window.
  const days=window.days;
  const maxTotal=Math.max(60,...days.map(d=>d.total));
  const barHtml=days.map(d=>{
    const h=Math.max(3,d.total/maxTotal*100);
    const isEmpty=d.total===0;
    return `<div class="trend-bar${d.isToday?' today':''}" data-date="${d.date}" data-minutes="${d.total}" style="height:${h}%;${isEmpty?'opacity:.25':''}"
      title="${d.date} · ${fmtMin(d.total)}"></div>`;
  }).join("");
  $("trendWrap").innerHTML=barHtml;

  // 4. Subject bars use the same aggregation as the pie.
  const sorted=Object.entries(totalBy).sort((a,b)=>b[1]-a[1]);
  const maxVal=Math.max(60,...sorted.map(([,v])=>v));
  $("subjStat").innerHTML=sorted.length?sorted.map(([s,m])=>{
    const c=subjectColor(s);
    const w=m/maxVal*100;
    return `<div class="ss-row"><span class="ss-dot" style="background:${c}"></span>
      <span class="ss-name">${s}</span><div class="ss-bar"><i style="width:${w}%;background:${c}"></i></div>
      <span class="ss-val">${fmtMin(m)}</span></div>`;
  }).join(""):`<div class="ss-row" style="color:var(--fg4);font-size:11px">${window.label}暂无记录</div>`;
}
// 趋势切换按钮
document.addEventListener("click",e=>{
  const btn=e.target.closest(".ts-btn");
  if(btn){
    document.querySelectorAll(".ts-btn").forEach(b=>b.classList.remove("on"));
    btn.classList.add("on");
    const range=btn.dataset.range==='all'?'all':Number(btn.dataset.range);
    if(!['all',7,30,90].includes(range))return;
    HIST_RANGE=range;
    renderHistory();
  }
});
function renderLogs(){
  const logs=logsOf(TODAY).map(normalizeStudyLog).reverse();
  $("logList").innerHTML=logs.length?logs.map(l=>`
    <div class="log-row">
      <span class="lt">${l.type==="pomo"?ic("timer",12)+esc(l.start+" → "+l.end):ic("pencil",11)+"手动补记"}</span>
      <span class="ls"><i style="background:${subjectColor(l.subj)}"></i>${esc(isVocabularyLog(l)?'背单词':l.subj)}</span>
      <span class="lm">${fmtMin(l.min)}</span>
      <span class="lnote ${l.note?"":"empty"}" data-edit="${l.id}" title="点击修改备注">${l.note?esc(l.note):ic("pencil",11)+"写一句学了什么"}</span>
      <span class="lx" data-rm="${l.id}">${ic("x",13)}</span>
    </div>`).join("")
  :`<div class="empty">今天还没有记录 · 完成一个番茄钟，或在下方手动补记</div>`;
  const manual=document.createElement("div");
  manual.style.cssText="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center";
  manual.innerHTML=`
    <select id="mSubj">${FOCUS_SUBJECTS.map(s=>`<option>${s.k}</option>`).join("")}</select>
    <input id="mMin" type="number" placeholder="分钟" min="1" max="600" style="width:76px">
    <input id="mNote" placeholder="学了什么（选填）" style="flex:1;min-width:140px;padding:8px 10px;font-size:12.5px;border-radius:9px">
    <button class="btn small" id="btnManual">补记</button>`;
  $("logList").appendChild(manual);
  $("btnManual").onclick=()=>{
    const min=Math.max(1,Math.min(600,+$("mMin").value||0));
    if(!min){toast("先填分钟数");return}
    DB.logs[TODAY]=DB.logs[TODAY]||[];
    DB.logs[TODAY].push({id:Date.now(),type:"manual",start:"",end:"",min,...learningActivity($("mSubj").value),note:$("mNote").value.trim()});
    save();renderLogs();renderStats();renderHistory();toast("已补记 "+min+" 分钟");
  };
}
$("logList").addEventListener("click",e=>{
  const rm=e.target.closest("[data-rm]");
  if(rm){DB.logs[TODAY]=logsOf(TODAY).filter(l=>String(l.id)!==rm.dataset.rm);save();renderLogs();renderStats();renderHistory();return}
  const ed=e.target.closest("[data-edit]");
  if(ed){
    const log=logsOf(TODAY).find(l=>String(l.id)===ed.dataset.edit);
    if(!log)return;
    const v=prompt("这一段学了什么？",log.note||"");
    if(v!==null){log.note=v.trim();save();renderLogs()}
  }
});

/* ---------- 视频库 ---------- */
const vpKey=p=>"v:"+canonicalPath(p);
function vprog(p){return DB.vprog[vpKey(p)]||null}
function lastWatched(courseId){
  const path=DB.settings.lastVideoByCourse?.[courseId]||DB.settings.lastVideoPath;
  const found=findVideo(path);
  return found&&(CHAPTERS[found.ci].subjectId||'c')===courseId ? found : null;
}
function revealLastWatched(){
  requestAnimationFrame(()=>{
    const row=document.querySelector('.page.active .last-watched');
    if(row&&!$("modal").classList.contains("show"))row.scrollIntoView({block:"center"});
  });
}
function renderChapters(){
  const last=lastWatched('c');
  $("chList").innerHTML=CHAPTERS.map((ch,ci)=>({ch,ci})).filter(({ch})=>ch.subjectId==='c').map(({ch,ci})=>{
    const fin=ch.v.filter(v=>{const p=vprog((ch.base||COURSE_DIR)+"/"+ch.f+"/"+v);return p&&p.pct>=95}).length;
    const pdfBtns=(ch.pdf||[]).map(pdfName=>`<a class="icon-btn" data-pdf="${esc(pdfName)}" href="${fileURL(PDF_DIR+"/"+pdfName)}" target="_blank" title="课件 ${esc(pdfName)}" onclick="event.stopPropagation()">${ic("file-text",14)}</a>`).join("");
    return `<div class="ch" id="ch${ci}">
      <div class="ch-head" data-ch="${ci}">
        <span class="ch-num">${pad(ci+1)}</span>
        <span class="ch-name">${esc(ch.n)}</span>
        <span class="ch-meta">${fin?`<b>${fin}</b>/`:""}${ch.v.length} 集</span>
        ${pdfBtns}
        <span class="chev">${ic("chevron-right",14)}</span>
      </div>
      <div class="ch-body">${ch.v.map((v,vi)=>{
        const p=vprog((ch.base||COURSE_DIR)+"/"+ch.f+"/"+v);
        const pct=p?p.pct:0;
        const recent=last?.ci===ci&&last.vi===vi;
        return `<div class="vid ${recent?"last-watched":""} ${pct>=95?"finished":""}" data-v="${ci}:${vi}">
          <span class="vp">${ic(pct>=95?"check":"play",13)}</span>
          <div class="vmain">
            <div class="vline">
              <span class="vn">${esc(v.replace(/\.mp4$/,""))}</span>
              ${recent?'<b class="watch-label">上次观看</b>':''}
              <span class="vprog">${pct?(pct>=95?"已看完":pct+"%"):""}</span>
            </div>
            ${pct?`<div class="vbar"><i style="width:${pct}%"></i></div>`:""}
          </div>
        </div>`;
      }).join("")}</div>
    </div>`;
  }).join("");
  const openSet=new Set();
  dailyTasks(TODAY).forEach(d=>{if(d.ch!=null)openSet.add(d.ch)});
  (PLAN[TODAY]||[]).forEach(p=>{if(p.ch!=null)openSet.add(p.ch)});
  if(last)openSet.add(last.ci);
  openSet.forEach(ci=>{const el=$("ch"+ci);if(el)el.classList.add("open")});
}
$("chList").addEventListener("click",e=>{
  const vid=e.target.closest("[data-v]");
  if(vid){const [ci,vi]=vid.dataset.v.split(":").map(Number);playVideo(ci,vi);return}
  const head=e.target.closest(".ch-head");
  if(head&&!e.target.closest("[data-pdf]"))head.parentElement.classList.toggle("open");
});
/* 播放器 */
let PL={ci:0,vi:0};
let lastSave=0;
let currentSpeed=1.5;
function nextEpisode(ci,vi){
  const ch=CHAPTERS[ci];
  if(vi+1<ch.v.length)return {ci,vi:vi+1};
  const course=LIBRARY.courses.find(c=>c.id===ch.subjectId);
  if(!course)return null;
  const chapters=orderedCourseChapters(course);
  const next=chapters[chapters.findIndex(c=>c.ci===ci)+1];
  return next?{ci:next.ci,vi:0}:null;
}
function playVideo(ci,vi,resumeExact=false){
  PL.ci=ci;PL.vi=vi;
  DB.settings.lastVideo={ci,vi};
  const ch=CHAPTERS[ci];const name=ch.v[vi];
  const path=(ch.base||COURSE_DIR)+"/"+ch.f+"/"+name;
  $("pTitle").textContent=name.replace(/\.mp4$/,"");
  $("pChap").textContent=(ch.subject||"C语言")+" · "+ch.n+" · "+(vi+1)+"/"+ch.v.length;
  const v=$("video");
  if(v.src)saveNow(v);
  v.src=fileURL(path);
  const history=DB.settings.lastVideoByCourse??={};
  const previous=findVideo(DB.settings.lastVideoPath);
  if(previous)history[CHAPTERS[previous.ci].subjectId||'c']=DB.settings.lastVideoPath;
  history[ch.subjectId||'c']=path;
  const next=nextEpisode(ci,vi);
  for(const button of [$("pNext"),$("pNextControl")]){
    button.disabled=!next;
    button.title=next?"下一集 · "+CHAPTERS[next.ci].v[next.vi]:"已是最后一集";
  }
  DB.settings.lastVideoPath=path;save();renderResume();
  v.playbackRate=currentSpeed;
  const prog=vprog(path);
  v.onloadedmetadata=null;
  if(prog&&(resumeExact ? prog.t>0&&prog.t<prog.d : prog.t>5&&prog.t<(prog.d||1e9)*0.98)){
    v.onloadedmetadata=()=>{
      if(Math.abs(v.duration-prog.d)<30)v.currentTime=prog.t;
    };
  }
  $("modal").classList.add("show");
  renderChapters();
}
function saveNow(v){
  if(!v.src||!v.duration||isNaN(v.duration))return;
  const path=srcToPath(v.src);
  if(!path.startsWith("/library/408教材与课程/课程/"))return;
  DB.vprog[vpKey(path)]={...DB.vprog[vpKey(path)],t:v.currentTime,d:v.duration,pct:Math.min(100,Math.round(v.currentTime/v.duration*100)),updatedAt:Date.now()};
  save();
}
$("video").addEventListener("timeupdate",()=>{
  const now=Date.now();
  if(now-lastSave>15000){lastSave=now;saveNow($("video"))}
});
$("video").addEventListener("pause",()=>saveNow($("video")));
$("video").addEventListener("ended",()=>saveNow($("video")));
$("pClose").onclick=closePlayer;
function closePlayer(){
  // 关闭时顺便退出全屏 / 重置窗口尺寸
  if(typeof window.resetPlayerSize==="function")window.resetPlayerSize();
  saveNow($("video"));$("video").pause();$("modal").classList.remove("show");renderChapters();renderCourseLibrary();renderResume();
  document.body.style.overflow="";
  revealLastWatched();
  updateCourseContinue(DB.settings.page);
}
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closePlayer()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("modal").classList.contains("show"))closePlayer()});
$("pPrev").onclick=()=>{if(PL.vi>0)playVideo(PL.ci,PL.vi-1)};
$("pNextControl").innerHTML=ic("skip-forward",16)+"下一集";
$("pNextControl").onclick=$("pNext").onclick=()=>{
  const next=nextEpisode(PL.ci,PL.vi);
  if(next)playVideo(next.ci,next.vi);
};
$("speeds").addEventListener("click",e=>{
  const b=e.target.closest("[data-s]");if(!b)return;
  currentSpeed=parseFloat(b.dataset.s);
  $("video").playbackRate=currentSpeed;
  [...$("speeds").children].forEach(x=>x.classList.toggle("on",x===b));
});
function openChapter(ci,scroll){
  activatePage("s408");
  renderChapters();
  const el=$("ch"+ci);
  if(el){el.classList.add("open");if(scroll)el.scrollIntoView({behavior:"smooth",block:"start"})}
}

/* ---------- 学习资料（按类别分组） ---------- */
function renderMaterials(){
  ["clang","s408","math","english","politics"].forEach(subj=>{
    const el=$("mat-"+subj);if(!el)return;
    const items=MATERIALS[subj]||[];
    if(!items.length){el.innerHTML='<div class="mat-empty">暂无资料 · 随时可加</div>';return}
    const cats={};
    items.forEach(i=>{if(!cats[i.cat])cats[i.cat]=[];cats[i.cat].push(i)});
    el.innerHTML=Object.entries(cats).map(([cat,list])=>{
      const meta=MAT_CATS.find(c=>c.k===cat)||{n:cat,icon:"folder"};
      return `<div class="mat-cat">
        <h3 class="mat-h">${ic(meta.icon,15)}<span>${meta.n}</span><span class="mat-c">${list.length}</span></h3>
        <div class="mat-list">
          ${list.map(i=>{
            const icon=i.icon||meta.icon;
            if(i.pending){
              return `<div class="res-row pending mat-item">
                <span class="ri">${ic(icon,15)}</span>
                <span class="rm"><span class="rn">${esc(i.n)}</span>${i.note?`<span class="rd">${esc(i.note)}</span>`:""}</span>
              </div>`;
            }
            const href=i.url||openFolder(i.p);
            const isUrl=!!i.url;
            return `<a class="res-row mat-item" href="${esc(href)}" target="_blank" data-url="${isUrl?1:0}">
              <span class="ri">${ic(icon,15)}</span>
              <span class="rm"><span class="rn">${esc(i.n)}</span>${i.p?`<span class="rd">${esc(i.p.replace(BASE+"/",""))}</span>`:""}</span>
              <span class="go">${ic("chevron-right",14)}</span>
            </a>`;
          }).join("")}
        </div>
      </div>`;
    }).join("");
  });
}
// 打开外部网址：优先请求后端用系统默认浏览器打开（最可靠），失败再退回 window.open
function openExternal(url){
  if(!url)return;
  if(IS_HTTP){
    // 后端 /open?path= 支持 http(s) 链接，用 NSWorkspace/open 打开系统浏览器
    fetch("/open?path="+encodeURIComponent(url))
      .then(r=>{if(!r.ok)throw 0})
      .catch(()=>{try{window.open(url,"_blank")}catch(e){location.href=url}});
  }else{
    try{window.open(url,"_blank")}catch(e){location.href=url}
  }
}
document.addEventListener("click",e=>{
  const item=e.target.closest(".mat-item");
  if(!item)return;
  e.preventDefault();
  const href=item.getAttribute("href");
  const isUrl=item.dataset.url==="1";
  if(isUrl){openExternal(href);return}
  if(IS_HTTP){
    fetch(href).then(r=>{if(!r.ok)throw 0;toast(item.closest(".mindmap-card")?"已打开思维导图":"已打开 Finder",2000)}).catch(()=>toast("打开失败",3000));
  }else if(navigator.clipboard){
    let p=decodeURIComponent(href.replace(IS_HTTP?"http://localhost:8899/open?path=":"file://",""));
    navigator.clipboard.writeText(p).then(()=>toast("路径已复制 · 在 Finder 按 Cmd+Shift+G 前往",4000));
  }
});
function renderLinks(){
  $("linkList").innerHTML=DB.links.map((l,i)=>{
    const ch=l.name?l.name.trim()[0]||"·":"·";
    const col=AV_COLORS[i%AV_COLORS.length];
    return `<a class="link-row" href="${esc(l.url||"javascript:void(0)")}" target="${l.url?"_blank":""}">
      <span class="link-avatar" style="background:${col}">${esc(ch)}</span>
      <span class="lmain"><span class="ln">${esc(l.name||"未命名")}</span><br><span class="lu">${esc(l.url||"待补充网址")}</span></span>
      <span class="link-del" data-ld="${i}">${ic("x",13)}</span></a>`;
  }).join("");
}
$("linkList").addEventListener("click",e=>{
  const d=e.target.closest("[data-ld]");
  if(d){e.preventDefault();DB.links.splice(+d.dataset.ld,1);save();renderLinks();return}
  const row=e.target.closest(".link-row");
  if(row){
    const href=row.getAttribute("href");
    if(href && href!=="javascript:void(0)"){e.preventDefault();openExternal(href)}
  }
});
$("btnAddLink").onclick=()=>{
  const n=$("lnName").value.trim(),u=$("lnUrl").value.trim();
  if(!n){toast("填个名称");return}
  if(u&&!/^https?:\/\//.test(u)){toast("网址要以 http(s):// 开头");return}
  DB.links.push({name:n,url:u});
  $("lnName").value="";$("lnUrl").value="";save();renderLinks();
};

/* ---------- 备份 ---------- */
$("btnExport").onclick=()=>exportSnapshot(DB);
$("btnImport").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    const incoming=JSON.parse(await f.text());
    if(!incoming||!incoming.tasks||!incoming.logs||!incoming.vprog||!incoming.settings)throw new Error('备份缺少必要字段');
    if(!confirm('恢复这份备份将替换当前记录。系统会先备份现有记录；番茄钟需先暂停。是否继续？'))return;
    await restoreSnapshot({data:incoming});
  }catch(err){toast(err.message||'恢复失败，当前数据未替换',8000)}finally{e.target.value=''}
};

/* ---------- 跨天自动刷新 ---------- */
let curDay=TODAY;
setInterval(()=>{
  const k=dateKey(new Date());
  if(k!==curDay){curDay=k;TODAY=k;renderTasks();renderPlan();renderStats();renderLogs();renderHistory();renderHeader();renderDailyEditors();toast("新的一天开始，今日任务已刷新")}
},30000);

/* ---------- beforeunload 兜底保存（番茄钟状态 + 视频进度） ---------- */
window.addEventListener("beforeunload",()=>{
  if(T.running)saveTimer();
  const v=$("video");
  if(!v.paused&&v.currentTime>0)saveNow(v);
});

/* ---------- 激励照片框 ---------- */
function renderMotiv(){
  const note=$('motivQuote');
  if(note&&!note.matches(':focus'))note.textContent=DB.motivText||'';
  renderDailyHero();
}
$('motivQuote').addEventListener('input',()=>{
  DB.motivText=$('motivQuote').textContent.trim();
  clearTimeout($('motivQuote')._t);$('motivQuote')._t=setTimeout(()=>save(),800);
});
$('motivQuote').addEventListener('blur',()=>{DB.motivText=$('motivQuote').textContent.trim();save()});

// Planning starts empty. Generated plans are previewed and adopted explicitly.
function isStudyBreak(date){return !!STUDY_PLAN.rest&&STUDY_PLAN.rest.start<=date&&date<=STUDY_PLAN.rest.end}
function renderPlan(){
  for(const id of ['roadmapCurrent','mathRoadmap','csRoadmap']){
    const holder=$(id);if(!holder)continue;
    const message=document.createElement('p');message.className='res-note';
    message.textContent='尚未创建规划。可以手写每日目标，也可自行接入规划服务。';
    const button=document.createElement('button');button.type='button';button.className='btn ghost';
    button.textContent='打开规划扩展接口';button.onclick=()=>activatePage('roadmap');
    holder.replaceChildren(message,button);
  }
  for(const id of ['concentratedPlan','roadmapTable','roadmapWindow']){
    const holder=$(id);if(holder)holder.replaceChildren();
  }
}
document.querySelectorAll('[data-open-roadmap]').forEach(button=>button.onclick=()=>activatePage('roadmap'));
$('roadmapWriteToday').onclick=()=>{activatePage('home');$('todayGoal').scrollIntoView({block:'center'});$('todayGoal').focus()};

/* ---------- 视频进度右键快捷菜单 ---------- */
function markVideo(ci,vi,done){
  const ch=CHAPTERS[ci], name=ch.v[vi];
  const path=(ch.base||COURSE_DIR)+"/"+ch.f+"/"+name;
  if(done){
    DB.vprog[vpKey(path)]={t:0,d:0,pct:100,manual:true};
  }else{
    delete DB.vprog[vpKey(path)];
  }
  save();renderChapters();renderCourseLibrary();renderResume();
  toast(done?"已标记为已看完":"已重置进度");
}
const CTX=$("ctxMenu");
function showCtx(x,y,items){
  CTX.innerHTML=items.map((it,i)=>
    it.sep?`<div class="ctx-sep"></div>`:
    `<div class="ctx-item ${it.danger?"danger":""}" data-i="${i}">${ic(it.icon||"more-vertical",14)}${esc(it.label)}</div>`
  ).join("");
  CTX.style.left=Math.min(x,innerWidth-200)+"px";
  CTX.style.top=Math.min(y,innerHeight-(items.length*36+16))+"px";
  CTX.classList.add("show");
  CTX._items=items;
}
CTX.addEventListener("click",e=>{
  const it=e.target.closest(".ctx-item");
  if(!it)return;
  const item=CTX._items[+it.dataset.i];
  CTX.classList.remove("show");
  if(item&&item.act)item.act();
});
document.addEventListener("click",()=>CTX.classList.remove("show"));
document.addEventListener("contextmenu",e=>{
  // 只在视频库的 .vid 上触发
  const vidEl=e.target.closest(".vid[data-v]");
  if(!vidEl)return;
  e.preventDefault();
  const [ci,vi]=vidEl.dataset.v.split(":").map(Number);
  const ch=CHAPTERS[ci], name=ch.v[vi];
  const path=(ch.base||COURSE_DIR)+"/"+ch.f+"/"+name;
  const p=vprog(path);
  const isDone=p&&p.pct>=95;
  showCtx(e.clientX,e.clientY,[
    {icon:isDone?"rotate-ccw-2":"check-circle",label:isDone?"取消已看完":"标记为已看完",act:()=>markVideo(ci,vi,!isDone)},
    {sep:true},
    {icon:"play",label:"播放 / 跳到上次位置",act:()=>playVideo(ci,vi)},
    {icon:"rotate-ccw",label:"重置进度",act:()=>markVideo(ci,vi,false)}
  ]);
});

/* ---------- 启动 ---------- */
const ERROR_LOG=[];
function safeRun(name,fn){
  try{ fn() }catch(e){
    ERROR_LOG.push({name,err:e.message,stack:e.stack?.split('\n').slice(0,3).join('\n')});
    console.error(`[boot] ${name} 报错:`,e);
  }
}
function boot(){
  safeRun("applyTheme",applyTheme);
  safeRun("renderHeader",renderHeader);
  safeRun("renderSubjTiles",renderSubjTiles);
  safeRun("renderTasks",renderTasks);
  safeRun("renderStats",renderStats);
  safeRun("renderLogs",renderLogs);
  safeRun("renderChapters",renderChapters);
  safeRun("renderMaterials",renderMaterials);
  safeRun("renderLinks",renderLinks);
  safeRun("renderMotiv",renderMotiv);
  safeRun("renderPlan",renderPlan);
  safeRun("renderHistory",renderHistory);
  safeRun("activatePage",()=>activatePage(DB.settings.page||"home"));
  safeRun("restoreTimer",restoreTimer);
  safeRun("drawTimer",drawTimer);
  // 调试面板
  const errs=ERROR_LOG.length;
  document.title = errs?`考研任务台 · 有待处理问题`:`考研任务台`;
  if(errs){
    const list=ERROR_LOG.map(e=>`${e.name}: ${e.err}`).join('<br>');
    document.body.insertAdjacentHTML('afterbegin',`<div style="position:fixed;top:0;left:0;right:0;background:#dc2626;color:#fff;padding:8px 16px;font-size:12px;z-index:99999;font-family:monospace">⚠️ ${errs} 个渲染报错:<br>${list}</div>`);
  }
}
// boot() 已移至 IIFE 异步回调中，确保数据加载完成后再渲染


/* Learning actions, library and explicit recovery. Included after the base script. */
let LIBRARY={courses:[]}, libraryError='';
function canonicalPath(value){return value}
function canonicalProgress(input){
  const out={};
  for(const [key,value] of Object.entries(input||{})){
    const k=key.startsWith('v:')?'v:'+canonicalPath(key.slice(2)):key;
    if(!out[k]||(value.pct||0)>(out[k].pct||0))out[k]=value;
  }
  return out;
}
async function loadLibrary(refresh=false){
  try{
    const r=await fetch('/api/library'+(refresh?'?refresh=1':''));if(!r.ok)throw new Error('课程目录读取失败');
    const data=await r.json();if(!Array.isArray(data.courses))throw new Error('课程目录格式错误');
    const all=[];
    data.courses.forEach(course=>course.chapters.forEach((ch,i)=>{
      const ci=all.length;ch.ci=ci;
      all.push({n:ch.name,f:ch.folder,base:'/library/'+course.dir,subject:course.name,subjectId:course.id,pdf:[],v:ch.videos.map(v=>v.name),kind:ch.kind});
    }));
    CHAPTERS.splice(0,CHAPTERS.length,...all);LIBRARY=data;libraryError='';
  }catch(e){libraryError=e.message}
}
function setStorageStatus(message,error=false){
  const element=document.getElementById('storageStatus');if(!element)return;
  element.textContent=message;element.classList.toggle('storage-error',error);element.title=message;
}
function findVideo(path){
  path=canonicalPath(path||'');
  for(let ci=0;ci<CHAPTERS.length;ci++){
    const ch=CHAPTERS[ci],prefix=(ch.base||COURSE_DIR)+'/'+ch.f+'/';
    if(path.startsWith(prefix)){const vi=ch.v.indexOf(path.slice(prefix.length));if(vi>=0)return {ci,vi};}
  }
  return null;
}
function renderResume(){
  const candidate=DB.settings.lastVideoPath||Object.entries(DB.vprog).filter(([k,v])=>k.startsWith('v:')&&v.t>0&&v.pct<95).sort((a,b)=>(b[1].updatedAt||0)-(a[1].updatedAt||0))[0]?.[0].slice(2);
  const found=findVideo(candidate);
  const target=document.getElementById('resumeCourse');if(!target)return;
  if(found){
    const ch=CHAPTERS[found.ci],progress=vprog(candidate);
    target.innerHTML=`<div class="resume-row"><div><b>${esc(ch.v[found.vi].replace(/\.mp4$/i,''))}</b><p class="res-note">${esc(ch.subject||'C语言')} · ${progress?.pct>=95?'已看完，可复习或选择下一课':`已看 ${progress?.pct||0}%`}</p></div><button class="btn ghost" data-resume="${found.ci}:${found.vi}">${ic('play',14)}继续课程</button></div>`;
  }else target.innerHTML='<p class="res-note">从 C 语言或 408 课程库开始，进度会记在这里。</p>';
}
function orderedCourseChapters(course){
  if(course.id==='c')return course.chapters;
  const chapterNumber=name=>{
    const match=name.match(/第([一二三四五六七八九十零两\d]+)章/);
    if(!match)return Infinity;
    if(/^\d+$/.test(match[1]))return Number(match[1]);
    const digits={零:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
    const [tens,ones]=match[1].split('十');
    return match[1].includes('十')?(digits[tens]||1)*10+(digits[ones]||0):(digits[tens]||0);
  };
  const rank={'主课':0,'练习':1,'补充':2};
  return course.chapters.map((chapter,index)=>({chapter,index,number:chapterNumber(chapter.name)}))
    .sort((a,b)=>(a.number-b.number)||(rank[a.chapter.kind]??3)-(rank[b.chapter.kind]??3)||a.index-b.index)
    .map(item=>item.chapter);
}
const COURSE_408={ds:'数据结构',co:'计算机组成原理',os:'操作系统',net:'计算机网络'};
let MIND_MAPS=[];
function syncCourseNav(page=DB.settings.page){
  const id=COURSE_408[DB.settings.course408]?DB.settings.course408:'ds';$('courseSubject').value=id;
  const expanded=DB.settings.csNavExpanded??(page==='s408');
  $('csNavToggle').setAttribute('aria-expanded',String(expanded));$('csCourseNav').hidden=!expanded;
  document.querySelectorAll('[data-course]').forEach(button=>{const active=page==='s408'&&button.dataset.course===id;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')});
  if(page==='s408'){$('pageTitle').textContent=COURSE_408[id]+' · 408';renderCourseLibrary()}
}
function currentCourseVideo(page){
  if(page==="clang")return lastWatched("c");
  if(page==="s408")return lastWatched($("courseSubject").value);
  return null;
}
function updateCourseContinue(page){
  const button=$("courseContinue");
  button.hidden=page!=="clang"&&page!=="s408";
  if(button.hidden)return;
  const last=currentCourseVideo(page);
  button.disabled=!last;
  button.title=last?CHAPTERS[last.ci].v[last.vi]:"本课程暂无观看记录";
}
$("courseContinue").innerHTML=ic("play",14)+"继续播放";
$("courseContinue").onclick=()=>{
  const last=currentCourseVideo(DB.settings.page);
  if(last)playVideo(last.ci,last.vi,true);
};
function selectCourse408(id){
  if(!COURSE_408[id])return;
  DB.settings.course408=id;DB.settings.csNavExpanded=true;$('courseSubject').value=id;
  $('courseSearch').value='';$('courseKind').value='all';
  activatePage('s408');save();
}
async function loadMindMaps(){
  try{const response=await fetch('/api/mindmaps',{cache:'no-store'});if(!response.ok)throw 0;MIND_MAPS=(await response.json()).maps||[]}catch{MIND_MAPS=[]}
}
function renderMindMaps(id){
  $('dsMindmaps').hidden=id!=='ds';
  const count=node=>1+(node.children||[]).reduce((n,child)=>n+count(child),0);
  $('mindmapCards').innerHTML=MIND_MAPS.length?MIND_MAPS.map((map,index)=>`<article class="mindmap-card"><span class="mindmap-label">第 ${index+1} 章 · 思维导图</span><h3>${esc(map.roots[0]?.title||map.title)}</h3><p class="res-note">${map.error?esc(map.error):map.roots.reduce((n,node)=>n+count(node),0)+' 个知识节点'}</p><div class="action-row"><button class="btn small" data-mindmap="${index}" ${map.error?'disabled':''}>展开阅读</button><a class="btn small ghost mat-item" href="${esc(openFolder(map.path))}" data-url="0">用 XMind 打开</a></div></article>`).join(''):'<p class="res-note">思维导图暂未加载，请刷新目录重试。</p>';
}
function openMindMap(index){
  const map=MIND_MAPS[index];if(!map)return;
  const branch=(node,depth)=>`<details ${depth<2?'open':''}><summary>${esc(node.title)}</summary>${node.notes?`<p class="mindmap-note">${esc(node.notes)}</p>`:''}${(node.children||[]).length?`<div class="mindmap-children">${node.children.map(child=>branch(child,depth+1)).join('')}</div>`:''}</details>`;
  $('mindmapTitle').textContent=map.roots[0]?.title||map.title;$('mindmapTree').innerHTML=map.roots.map(root=>branch(root,0)).join('');$('mindmapDialog').showModal();
}
function renderCourseLibrary(){
  const holder=document.getElementById('courseLibrary');if(!holder)return;
  const course=LIBRARY.courses.find(c=>c.id===$('courseSubject').value),query=$('courseSearch').value.trim().toLowerCase(),kind=$('courseKind').value;
  if(!course){holder.textContent=libraryError||'正在读取课程';return}
  $('courseHeading').textContent=course.name;renderMindMaps(course.id);
  $('librarySummary').textContent=`${course.name} · ${course.count} 个已下载视频 · ${course.chapters.length} 组 · ${course.missing} 个待下载项目`;
  const last=lastWatched(course.id);
  holder.innerHTML=orderedCourseChapters(course).filter(ch=>kind==='all'||ch.kind===kind).map(ch=>{
    const videos=ch.videos.map((v,vi)=>({...v,vi})).filter(v=>(ch.name+' '+v.name).toLowerCase().includes(query));if(!videos.length)return '';
    const done=ch.videos.filter(v=>(vprog(v.path)?.pct||0)>=95).length;
    return `<details class="course-chapter" ${query||ch.ci===last?.ci?'open':''}><summary><span>${esc(ch.name)}</span><span class="course-meta">${ch.kind} · ${done}/${ch.videos.length}</span></summary><div>${videos.map(v=>{
      const progress=vprog(v.path)||{},finished=progress.pct>=95;
      const recent=ch.ci===last?.ci&&v.vi===last.vi;
      return `<div class="course-video${recent?' last-watched':''}"><button class="course-play" data-library-play="${ch.ci}:${v.vi}" title="播放 ${esc(v.name)}">${ic(finished?'check-circle':'play',15)}<span>${esc(v.name.replace(/\.mp4$/i,''))}</span>${recent?'<b class="watch-label">上次观看</b>':''}<small>${finished?'已看完':progress.pct?progress.pct+'%':''}</small></button><button class="icon-btn" data-library-mark="${ch.ci}:${v.vi}" title="${finished?'标为未看完':'标为已看完'}" aria-label="${finished?'标为未看完':'标为已看完'}">${ic(finished?'rotate-ccw-2':'check',14)}</button></div>`;
    }).join('')}</div></details>`;
  }).join('')||'<p class="empty">没有匹配课程，试试别的关键词或类型。</p>';
  const missing=course.pending.filter(x=>!x.available);$('missingFiles').hidden=!missing.length;
  $('missingList').innerHTML=missing.map(x=>`<p>${esc(x.expected)}</p>`).join('');
}
function renderBacklog(){
  const pending=[];
  for(const [date,day] of Object.entries(DB.tasks))if(date<TODAY)for(const task of day.custom||[])if(!task.done)pending.push({date,task});
  $('backlogList').innerHTML=pending.length?pending.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,20).map(({date,task})=>`<div class="backlog-row"><span>${esc(task.text)}<small> ${date}</small></span><button class="btn small ghost" data-bring="${date}:${task.id}">放到今天</button></div>`).join(''):'<p class="res-note">没有遗留的自定义待办。目标由你填写，未完成事项不会自动叠加。</p>';
}
async function refreshStorage(){
  try{
    const r=await fetch('/api/storage');const state=await r.json();if(!r.ok)throw new Error(state.error);
    $('storageDetail').textContent=`主记录可读 · ${state.logs} 条学习记录 · ${state.videoEntries} 条视频进度 · ${state.journalEntries||0} 天目标/小结 · 最近写入 ${new Date(state.savedAt*1000).toLocaleString('zh-CN')}${state.warning?' · '+state.warning:''}`;
    $('backupList').innerHTML=state.backups.length?state.backups.map(b=>`<div class="backup-row"><div><b>${esc(b.id)}</b><p class="res-note">${b.logs} 条记录 · ${b.videoEntries} 条视频进度 · ${b.journalEntries||0} 天目标/小结 · ${new Date(b.modified*1000).toLocaleString('zh-CN')}</p></div><button class="btn small ghost" data-restore="${esc(b.id)}">恢复</button></div>`).join(''):'<p class="res-note">还没有可列出的备份。点击“立即创建本地备份”。</p>';
  }catch(e){$('storageDetail').textContent=e.message||'主文件不可读。原始文件保留，可按维护指南使用离线恢复工具检查备份。';}
}
function exportSnapshot(data){
  const text=JSON.stringify(data,null,2),name='考研任务台备份_'+TODAY+'.json';
  if(window.webkit?.messageHandlers?.exportBackup){window.webkit.messageHandlers.exportBackup.postMessage({text,name});return}
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function restoreSnapshot(payload){
  if(!_serverWritable)throw new Error('先导出未保存修改并重新载入，或使用离线恢复工具。');
  if(T.running)throw new Error('请先暂停番茄钟，再恢复备份。');
  await _saveChain;
  if(!_serverWritable)throw new Error('现有修改尚未成功保存，恢复已取消。');
  const r=await fetch('/api/restore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,_revision:_serverRevision,_mutationId:crypto.randomUUID()})});
  const result=await r.json();if(!r.ok)throw new Error(result.error||'恢复失败');
  _serverWritable=false;setStorageStatus('备份已恢复，正在重新载入…');location.reload();
}
function renderUpgrade(){
  renderCourseLibrary();renderResume();renderBacklog();
  $('homeFocus').onclick=()=>activatePage('pomo');
  initJournal();
  $('storageStatus').onclick=()=>{activatePage('storage');refreshStorage()};
  $('mindmapCards').onclick=e=>{const button=e.target.closest('[data-mindmap]');if(button)openMindMap(Number(button.dataset.mindmap))};$('mindmapClose').onclick=()=>$('mindmapDialog').close();
  $('courseKind').onchange=renderCourseLibrary;$('courseSearch').oninput=renderCourseLibrary;
  $('refreshLibrary').onclick=async()=>{await loadLibrary(true);await loadMindMaps();renderCourseLibrary();renderChapters();renderResume();updateCourseContinue(DB.settings.page);toast(libraryError||'课程目录已刷新')};
  $('courseLibrary').onclick=e=>{
    const play=e.target.closest('[data-library-play]'),mark=e.target.closest('[data-library-mark]');
    if(play){const [ci,vi]=play.dataset.libraryPlay.split(':').map(Number);playVideo(ci,vi)}
    if(mark){const [ci,vi]=mark.dataset.libraryMark.split(':').map(Number),ch=CHAPTERS[ci],path=(ch.base||COURSE_DIR)+'/'+ch.f+'/'+ch.v[vi];markVideo(ci,vi,(vprog(path)?.pct||0)<95)}
  };
  $('resumeCourse').onclick=e=>{const b=e.target.closest('[data-resume]');if(b)playVideo(...b.dataset.resume.split(':').map(Number))};
  $('backlogList').onclick=e=>{const b=e.target.closest('[data-bring]');if(!b)return;const [day,id]=b.dataset.bring.split(':');const task=DB.tasks[day].custom.find(t=>String(t.id)===id);if(!task)return;DB.tasks[TODAY]||={done:{},custom:[]};DB.tasks[TODAY].custom.push(task);DB.tasks[day].custom=DB.tasks[day].custom.filter(t=>t!==task);save();renderTasks();renderBacklog()};
  $('manualBackup').onclick=async()=>{try{await _saveChain;if(!_serverWritable)throw new Error('请先导出未保存修改');const r=await fetch('/api/backup',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});if(!r.ok)throw new Error('备份失败');toast('本地备份已创建');refreshStorage()}catch(e){toast(e.message)}};
  $('exportCurrent').onclick=()=>exportSnapshot(DB);
  $('exportDraft').onclick=()=>{const raw=localStorage.getItem('taskdesk_unsaved');if(raw)exportSnapshot(JSON.parse(raw));else toast('没有检测到未保存修改')};
  $('importCurrent').onclick=()=>$('importFile').click();
  $('reloadData').onclick=()=>{if(_serverWritable||confirm('未保存修改已留在本机草稿中；建议先导出。现在重新载入服务器记录？'))location.reload()};
  $('backupList').onclick=async e=>{const b=e.target.closest('[data-restore]');if(b&&confirm('恢复 '+b.dataset.restore+'？系统会先备份当前记录，恢复后的番茄钟保持暂停。'))try{await restoreSnapshot({backupId:b.dataset.restore})}catch(err){toast(err.message,8000)}};
  $('openMaterials').onclick=()=>fetch('/open?path=%2Flibrary');$('openProject').onclick=()=>fetch('/open?path=%2Fproject');
  document.querySelector('[data-page="storage"]').addEventListener('click',refreshStorage);
  $('video').addEventListener('error',()=>toast('视频暂时无法播放：请确认已下载完成，或刷新课程目录。',6000));
  const checkbox=$('autoNext');if(checkbox){checkbox.checked=!!DB.settings.autoNext;checkbox.onchange=()=>{DB.settings.autoNext=checkbox.checked;save()};}
  $('taskList').closest('.card').classList.add('tasks-primary');
  $('subjGrid').closest('.card').classList.add('stats-secondary');
  initDailyPhotos();
  initHomeLayout();
  // The dashboard reflects actual subject logs, including each of the four 408 subjects.
  renderSubjTiles();
}


/* ---------- User-authored daily goals and reflection calendar ---------- */
let calendarMonthKey=TODAY.slice(0,7),journalDateKey=TODAY,previewHideTimer;
const journalTimers=new Map(),JOURNAL_DRAFT_KEY='taskdesk_journal_drafts';
function studyMinutes(date){return dailyStudyBreakdown(date).total}
function journalEntry(date){return DB.journal?.[date]||{goal:'',text:''}}
function journalDrafts(){try{const d=JSON.parse(localStorage.getItem(JOURNAL_DRAFT_KEY)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}}
function validJournalDraft(d){return d&&typeof d.goal==='string'&&d.goal.length<=5000&&typeof d.text==='string'&&d.text.length<=10000}
function dailyStudyBreakdown(date){
  const by={};let words=0;
  for(const log of statLogsOf(date)){
    const {min,subj:subject}=log;
    by[subject]=(by[subject]||0)+min;
    if(subject==='英语'&&log.activity==='vocabulary')words+=min;
  }
  return {by,words,total:Object.values(by).reduce((n,min)=>n+min,0)};
}
function ringMarkup(date,large=false){
  const {by,words,total}=dailyStudyBreakdown(date),size=large?176:56,center=size/2,radius=large?76:23,inner=large?49:12;
  const point=(fraction,r=radius)=>{const angle=fraction*2*Math.PI-Math.PI/2;return `${center+r*Math.cos(angle)} ${center+r*Math.sin(angle)}`};
  const arc=(start,end,r,attrs)=>end-start>=1?`<circle ${attrs} cx="${center}" cy="${center}" r="${r}"/>`:`<path ${attrs} d="M ${point(start,r)} A ${r} ${r} 0 ${end-start>0.5?1:0} 1 ${point(end,r)}"/>`;
  let svg=`<svg class="study-ring ${large?'large-ring':''} ${total>=300?'complete':''}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="ring-track" cx="${center}" cy="${center}" r="${radius}"/>`;
  const subjects=[...SUBJECTS.map(s=>s.k),...Object.keys(by).filter(s=>!SUB_COLOR[s])];
  const entries=subjects.filter(subject=>by[subject]>0),denominator=Math.max(300,total);let cumulative=0;
  entries.forEach((subject,i)=>{
    const end=i===entries.length-1?Math.min(1,total/300):cumulative+by[subject]/denominator;
    svg+=arc(cumulative,end,radius,`class="subject-arc" data-subject="${esc(subject)}" stroke="${subjectColor(subject)}"`);cumulative=end;
  });
  svg+=`<circle class="vocab-track" cx="${center}" cy="${center}" r="${inner}"/>`;
  if(words>0)svg+=arc(0,Math.min(1,words/20),inner,`class="vocab-fill"`);
  if(large)svg+=`<text class="vocab-count" x="${center}" y="${center-3}" text-anchor="middle">${Math.floor(words)} / 20</text><text class="vocab-label" x="${center}" y="${center+18}" text-anchor="middle">单词 · 分钟</text>`;
  return svg+'</svg>';
}
// Date-specific overview; manual records contribute time, not focus-session count.
function renderJournalOverview(){
  if(!$('journalDialog').open)return;
  const date=journalDateKey,{by,total}=dailyStudyBreakdown(date);
  $('journalMinutes').textContent=`累计 ${fmtMin(total)} · 5 小时参考满环`;
  const entries=Object.entries(by).filter(([,min])=>min>0).sort((a,b)=>b[1]-a[1]);
  const rows=statLogsOf(date).filter(r=>Number.isFinite(r.min)&&r.min>0);
  const recorded=new Set(),pending=new Set();let manual=0;
  rows.forEach((r,i)=>{if(r.type==='pomo')(r.pending?pending:recorded).add(r.sessionId||r.id||'legacy-'+i);else manual++});
  for(const id of recorded)pending.delete(id);
  const r=69,c=2*Math.PI*r;let offset=0;
  let svg=`<svg viewBox="0 0 176 176" role="img" aria-label="${esc(date)}各科学习时长占比"><circle class="overview-track" cx="88" cy="88" r="${r}"/>`;
  for(const [subject,min] of entries){
    const fraction=min/total;
    svg+=`<circle class="overview-arc" data-subject="${esc(subject)}" cx="88" cy="88" r="${r}" stroke="${subjectColor(subject)}" stroke-dasharray="${fraction*c} ${c}" stroke-dashoffset="${-offset*c}" transform="rotate(-90 88 88)"/>`;
    offset+=fraction;
  }
  svg+='</svg>';
  const hint=`已记录 ${recorded.size} 次番茄专注 · 补记 ${manual} 条`+(pending.size?` · ${pending.size} 次${T.running?'进行中':'已暂停'}，时长已计入`:'');
  $('journalOverview').innerHTML=`<div class="overview-top"><div class="overview-dial">${svg}<div class="overview-dial-center"><span>当日学习</span><strong>${fmtMin(total)}</strong></div></div><div class="overview-details"><div class="overview-metrics"><div><span>专注次数</span><strong id="overviewFocusCount">${recorded.size}<small> 次</small></strong></div><div><span>学习总时长</span><strong id="overviewTotal">${fmtMin(total)}</strong></div><div><span>学过科目</span><strong id="overviewSubjectCount">${entries.length}<small> 科</small></strong></div></div><p class="overview-hint">${hint}</p><p class="overview-caption">圆盘按当天实际时长分配 · 含补记，背单词计入英语</p></div></div><div class="overview-subjects">${entries.length?entries.map(([subject,min])=>`<div class="overview-subject"><i style="background:${subjectColor(subject)}"></i><span>${esc(subject)}</span><strong>${fmtMin(min)}</strong><small>${(min/total*100).toFixed(1)}%</small></div>`).join(''):'<p class="overview-empty">这一天还没有学习记录，可以在下面补记。</p>'}</div>`;
}
function vocabularySummary(date){const minutes=dailyStudyBreakdown(date).words;return `背单词 ${fmtMin(minutes)} / 20分钟${minutes>=20?' · 已达标':''}`}
let _journalLogBusy=false;
function updateVocabularyEditor(){
  if(!$('journalDialog').open)return;
  const date=journalDateKey,subject=$('journalLogSubject').value;
  const breakdown=dailyStudyBreakdown(date);
  const recorded=subject==='背单词'?breakdown.words:(breakdown.by[subject]||0);
  $('journalVocabularyStatus').textContent=`${date} · ${subject}已记录 ${fmtMin(recorded)}`+(subject==='背单词'?` / 20分钟${recorded>=20?' · 已达标':''}`:'');
  $('journalVocabularyAdd').disabled=date>TODAY||_journalLogBusy||!_serverWritable;
  $('journalVocabularyAdd').textContent=_journalLogBusy?'保存中…':'添加时长';
  $('journalLogHint').textContent=date>TODAY?'未来日期可以写目标，学习时长请在完成后补记。':'记入 '+date+' 和所选科目。“英语”和“背单词”默认计入单词内圈，总时长只累计一次。';
}
async function addJournalLog(){
  if(!_dataReady||_journalLogBusy||journalDateKey>TODAY)return;
  if(!_serverWritable){toast('请先处理保存提示，再补记时长');return;}
  const subject=$('journalLogSubject').value,min=Number($('journalVocabularyMinutes').value),date=journalDateKey;
  if(!FOCUS_SUBJECTS.some(s=>s.k===subject)){toast('请选择科目');return;}
  if(!Number.isFinite(min)||min<=0||min>600){toast('请输入大于 0、不超过 600 的分钟数');return;}
  _journalLogBusy=true;updateVocabularyEditor();
  try{
    DB.logs[date]||=[];
    DB.logs[date].push({id:crypto.randomUUID(),type:'manual',start:'',end:'',min,...learningActivity(subject),note:'补记'+subject});
    renderLogs();renderStats();renderHistory();
    await save();
    if(_serverWritable){$('journalVocabularyMinutes').value='';toast('已补记 '+date+' · '+subject+' '+fmtMin(min));}
    else toast('尚未写入服务器，补记已留在本机草稿中');
  }finally{_journalLogBusy=false;updateVocabularyEditor();}
}
function renderStudyCalendar(live=false){
  if(!$('studyCalendar'))return;
  renderJournalOverview();
  const minutes=studyMinutes(TODAY);
  $('todayStudyRing').innerHTML=ringMarkup(TODAY,true)+`<b>${fmtMin(minutes)} <span>${isStudyBreak(TODAY)?'休息日 · 不设时长目标':'/ 5小时参考'}</span></b><small>${isStudyBreak(TODAY)?'不安排新课，自由休息':minutes>=300?'已到 5 小时参考线':minutes>=240?'已积累 4 小时，按状态安排':'按自己的节奏积累有效学习'}</small><small>${vocabularySummary(TODAY)}</small>`;
  if(live&&$('studyCalendar').children.length){
    for(const cell of $('studyCalendar').querySelectorAll('[data-journal-day]')){
      const date=cell.dataset.journalDay,min=studyMinutes(date);cell.querySelector('.study-ring-slot').innerHTML=ringMarkup(date);
      cell.classList.toggle('is-complete',min>=300);cell.querySelector('.calendar-minutes').innerHTML=`<span class="calendar-duration">${min?fmtMin(min):'—'}</span>`+(min>=300?' <span class="done-label">5h+</span>':'');
      cell.setAttribute('aria-label',`${date}，已学习${fmtMin(min)}，5小时参考满环，${vocabularySummary(date)}`);
    }
    if($('journalDialog').open)$('journalMinutes').textContent=`累计 ${fmtMin(studyMinutes(journalDateKey))} · 5 小时参考满环`;
    updateVocabularyEditor();
    return;
  }
  const [year,month]=calendarMonthKey.split('-').map(Number),first=new Date(year,month-1,1,12),offset=(first.getDay()+6)%7,count=new Date(year,month,0,12).getDate();
  $('calendarMonth').textContent=`${year} 年 ${month} 月`;
  let html=Array.from({length:offset},()=>'<div class="calendar-spacer" aria-hidden="true"></div>').join('');
  for(let day=1;day<=count;day++){
    const date=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`,min=studyMinutes(date),entry=journalEntry(date),text=entry.text||entry.goal||'';
    html+=`<button class="calendar-day ${isStudyBreak(date)?'is-travel':''} ${date===TODAY?'is-today':''} ${date>TODAY?'is-future':''} ${min>=300?'is-complete':''}" data-journal-day="${date}" aria-label="${date}，已学习${min}分钟，300分钟参考满环，${vocabularySummary(date)}，${entry.text?'有小结':entry.goal?'有每日目标':'尚无小结'}" ${date===TODAY?'aria-current="date"':''}><span class="calendar-day-top"><b>${day}${isStudyBreak(date)?' · 休息':''}</b><span class="study-ring-slot">${ringMarkup(date)}</span></span><span class="calendar-minutes"><span class="calendar-duration">${min?fmtMin(min):'—'}</span>${min>=300?' <span class="done-label">5h+</span>':''}</span><span class="calendar-excerpt ${text?'':'empty-excerpt'}">${esc(text|| (date>TODAY?'写下计划':'写一句小结…'))}</span></button>`;
  }
  $('studyCalendar').innerHTML=html;hideJournalPreview();
  requestAnimationFrame(fitStudyCalendar);
}
function setJournalMessage(date,text,error=false){
  for(const [id,key] of [['todayGoalStatus',TODAY],['journalStatus',journalDateKey]])if(key===date&&$(id)){ $(id).textContent=text;$(id).classList.toggle('journal-error',error); }
}
function updateDraftButtons(){
  const drafts=journalDrafts();
  for(const [id,date] of [['recoverTodayDraft',TODAY],['recoverJournalDraft',journalDateKey]]){
    const draft=drafts[date],entry=journalEntry(date);$(id).hidden=!validJournalDraft(draft)||(draft.goal===(entry.goal||'')&&draft.text===(entry.text||''));
  }
}
function renderDailyEditors(){
  $('todayGoal').value=journalEntry(TODAY).goal||'';updateDraftButtons();
}
function scheduleJournal(date,field,value){
  DB.journal||={};DB.journal[date]={...journalEntry(date),[field]:value,updatedAt:Date.now()};
  const entry={goal:'',text:'',...DB.journal[date]},drafts=journalDrafts();drafts[date]=entry;
  try{localStorage.setItem(JOURNAL_DRAFT_KEY,JSON.stringify(drafts))}catch{toast('本机草稿空间不足，请尽快导出备份')}
  setJournalMessage(date,'正在保存…');clearTimeout(journalTimers.get(date));journalTimers.set(date,setTimeout(()=>persistJournal(date),600));
  if(date===TODAY&&field==='goal'&&document.activeElement!==$('todayGoal'))$('todayGoal').value=value;
  renderStudyCalendar();updateDraftButtons();
}
async function persistJournal(date){
  clearTimeout(journalTimers.get(date));journalTimers.delete(date);
  const stamp=DB.journal?.[date]?.updatedAt;await save();
  if(_serverWritable&&_pendingSaves===0){
    if(DB.journal?.[date]?.updatedAt===stamp){const drafts=journalDrafts();delete drafts[date];try{localStorage.setItem(JOURNAL_DRAFT_KEY,JSON.stringify(drafts))}catch{}setJournalMessage(date,'已保存到本机');}
    updateDraftButtons();return true;
  }
  if(!_serverWritable)setJournalMessage(date,'未写入服务器，草稿保留在本机；请先导出修改',true);
  return _serverWritable;
}
function recoverJournalDraft(date){
  const draft=journalDrafts()[date];if(!validJournalDraft(draft))return;
  scheduleJournal(date,'goal',draft.goal);scheduleJournal(date,'text',draft.text);
  renderDailyEditors();if($('journalDialog').open&&journalDateKey===date){$('journalGoal').value=draft.goal;$('journalText').value=draft.text;}
}
function openJournal(date){
  hideJournalPreview();journalDateKey=date;const entry=journalEntry(date);
  $('journalDate').textContent=date+' · 每日小结';$('journalMinutes').textContent=`累计 ${fmtMin(studyMinutes(date))} · 5 小时参考满环`;
  $('journalGoal').value=entry.goal||'';$('journalText').value=entry.text||'';$('journalStatus').textContent='输入后自动保存';$('journalStatus').classList.remove('journal-error');updateDraftButtons();
  $('journalLogSubject').value=$('pomoSubj').value||'数学';
  $('journalVocabularyMinutes').value='20';$('journalVocabularyAdd').disabled=date>TODAY;
  if(!$('journalDialog').open)$('journalDialog').showModal();
  updateVocabularyEditor();renderJournalOverview();
}
async function closeJournal(){
  if(journalTimers.has(journalDateKey)&&!await persistJournal(journalDateKey))return;
  if(!_serverWritable&&journalDrafts()[journalDateKey]){toast('保存尚未完成，草稿已保留。可在数据与备份中导出当前修改。');}
  $('journalDialog').close();renderDailyEditors();
}
function hideJournalPreview(){clearTimeout(previewHideTimer);$('journalPreview').hidden=true}
function showJournalPreview(button){
  if($('homeGrid')?.classList.contains('is-editing-layout')){hideJournalPreview();return;}
  clearTimeout(previewHideTimer);const date=button.dataset.journalDay,entry=journalEntry(date);
  const {by,total}=dailyStudyBreakdown(date);
  const distribution=Object.entries(by).filter(([,min])=>min>0).map(([subject,min])=>`${subject} ${fmtMin(min)} · ${Math.round(min/total*100)}%`).join('\n');
  const sections=[['每日目标',entry.goal],['学习时长',distribution],['背单词 · 每日20分钟',vocabularySummary(date)],['每日小结',entry.text]].filter(([,text])=>text?.trim());
  if(!sections.length){hideJournalPreview();return;}
  const box=$('journalPreview');box.replaceChildren();
  const title=document.createElement('b'),body=document.createElement('div');title.textContent=date;
  for(const [label,text] of sections){
    const section=document.createElement('section'),heading=document.createElement('h3'),content=document.createElement('p');
    heading.textContent=label;content.textContent=text;section.append(heading,content);body.append(section);
  }
  box.append(title,body);box.hidden=false;
  const rect=button.getBoundingClientRect(),width=Math.min(340,innerWidth-24);box.style.width=width+'px';box.style.left=Math.max(12,Math.min(rect.left,innerWidth-width-12))+'px';box.style.top=Math.max(12,rect.bottom+8+box.offsetHeight>innerHeight?rect.top-box.offsetHeight-8:rect.bottom+8)+'px';
}
function initJournal(){
  renderDailyEditors();renderStudyCalendar();
  $('todayGoal').oninput=e=>scheduleJournal(TODAY,'goal',e.target.value);$('todayGoal').onblur=()=>{if(journalTimers.has(TODAY))persistJournal(TODAY)};
  $('journalGoal').oninput=e=>scheduleJournal(journalDateKey,'goal',e.target.value);$('journalText').oninput=e=>scheduleJournal(journalDateKey,'text',e.target.value);
  $('journalLogSubject').innerHTML=FOCUS_SUBJECTS.map(subject=>`<option value="${esc(subject.k)}">${esc(subject.k)}</option>`).join('');
  $('journalLogSubject').onchange=updateVocabularyEditor;
  $('homeVocabulary').onclick=()=>{openJournal(TODAY);$('journalLogSubject').focus()};
  $('journalVocabularyAdd').onclick=addJournalLog;
  $('writeToday').onclick=()=>openJournal(TODAY);$('journalClose').onclick=closeJournal;$('journalDone').onclick=closeJournal;
  $('journalDialog').addEventListener('cancel',e=>{e.preventDefault();closeJournal()});
  $('journalDialog').onclick=e=>{const r=$('journalDialog').getBoundingClientRect();if(e.target===$('journalDialog')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeJournal()};
  $('recoverTodayDraft').onclick=()=>recoverJournalDraft(TODAY);$('recoverJournalDraft').onclick=()=>recoverJournalDraft(journalDateKey);
  function shiftMonth(delta){const [y,m]=calendarMonthKey.split('-').map(Number),date=new Date(y,m-1+delta,1,12);calendarMonthKey=dateKey(date).slice(0,7);renderStudyCalendar()}
  $('calendarPrev').onclick=()=>shiftMonth(-1);$('calendarNext').onclick=()=>shiftMonth(1);$('calendarToday').onclick=()=>{calendarMonthKey=TODAY.slice(0,7);renderStudyCalendar()};
  $('studyCalendar').onclick=e=>{const b=e.target.closest('[data-journal-day]');if(b)openJournal(b.dataset.journalDay)};
  $('studyCalendar').onpointerover=e=>{const b=e.target.closest('[data-journal-day]');if(b&&(!e.relatedTarget||!b.contains(e.relatedTarget)))showJournalPreview(b)};
  $('studyCalendar').onpointerout=e=>{const b=e.target.closest('[data-journal-day]');if(b&&!b.contains(e.relatedTarget))previewHideTimer=setTimeout(hideJournalPreview,150)};
  $('studyCalendar').onfocusin=e=>{const b=e.target.closest('[data-journal-day]');if(b)showJournalPreview(b)};
  $('studyCalendar').onfocusout=()=>{previewHideTimer=setTimeout(hideJournalPreview,150)};
  $('journalPreview').onpointerenter=()=>clearTimeout(previewHideTimer);$('journalPreview').onpointerleave=hideJournalPreview;
  window.addEventListener('scroll',e=>{if(!$('journalPreview').contains(e.target))hideJournalPreview()},true);window.addEventListener('resize',hideJournalPreview);
  window.addEventListener('beforeunload',()=>{for(const day of journalTimers.keys())persistJournal(day)});
}

// The native mini controls the same in-memory timer; it never toggles a stale disk copy.
window.__taskdeskFloatCommand=async function(cmd){
  if(!_dataReady||!_serverWritable)return {ok:false,error:'主窗口尚未就绪或保存异常，请在主窗口处理'};
  if(!['pause','add5','sub5','early','stop','focus_prev'].includes(cmd))return {ok:false,error:'不支持的操作'};
  runCmd(cmd);publishTimerState();await _saveChain;publishTimerState();
  return {ok:_serverWritable,error:_serverWritable?'':'保存未完成，已暂停并保留草稿'};
};

/* Personalized home: normal document flow, explicit editing and persisted layout. */
const HOME_WIDGETS=[
  {id:'calendar',name:'学习日历',selector:'#studyCalendar',span:12},
  {id:'focus',name:'专注与今日汇总',selector:'#todayStudyRing',span:12},
  {id:'tasks',name:'每日目标',selector:'#todayGoal',span:7},
  {id:'resume',name:'继续课程',selector:'#resumeCourse',span:5},
  {id:'roadmap',name:'规划入口',selector:'#roadmapCurrent',span:12},
  {id:'subjects',name:'科目总览',selector:'#subjGrid',span:12},
  {id:'stats',name:'今日学习',selector:'#todayTotal',span:6},
  {id:'links',name:'快捷入口',selector:'#linkList',span:6},
  {id:'backlog',name:'待处理',selector:'#backlogList',span:12},
];
let homeLayoutEditing=false,homeLayoutDraft=[],homeDragId=null,homeLayoutFrame=0;
function normalizeHomeLayout(value){
  const rows=Array.isArray(value?.items)?value.items:[],known=new Map(HOME_WIDGETS.map(w=>[w.id,w])),seen=new Set(),items=[];
  for(const row of rows){
    const def=known.get(row?.id);
    if(!def||seen.has(row.id))continue;
    const widths=def.id==='calendar'?[6,12]:[4,5,6,7,12];
    items.push({id:row.id,span:widths.includes(row.span)?row.span:def.span});seen.add(row.id);
  }
  for(const def of HOME_WIDGETS)if(!seen.has(def.id))items.push({id:def.id,span:def.span});
  return items;
}
function applyHomeLayout(items){
  const grid=$('homeGrid');
  if(!grid)return;
  items.forEach((item,index)=>{
    const card=grid.querySelector(`[data-home-widget="${item.id}"]`);
    if(!card)return;
    if(grid.children[index]!==card)grid.insertBefore(card,grid.children[index]||null);
    card.style.setProperty('--home-widget-order',index);
    card.style.setProperty('--home-widget-span',item.span);
    card.dataset.homeSpan=item.span;
    card.querySelector('[data-widget-width]').value=String(item.span);
    card.querySelector('[data-widget-up]').disabled=index===0;
    card.querySelector('[data-widget-down]').disabled=index===items.length-1;
  });
  requestAnimationFrame(fitStudyCalendar);
}
function setHomeLayoutEditing(editing){
  homeLayoutEditing=editing;hideJournalPreview();$('homeGrid').classList.toggle('is-editing-layout',editing);
  $('editHomeLayout').hidden=editing;
  for(const id of ['resetHomeLayout','cancelHomeLayout','saveHomeLayout'])$(id).hidden=!editing;
  $('homeLayoutStatus').textContent=editing?'拖动手柄调整位置，或用 ↑ ↓；选择宽度后保存。'+(innerWidth<=1000?' 窄窗口自动单列。':''):'首页布局已就绪 · 可随时编辑';
  requestAnimationFrame(fitStudyCalendar);
}
function moveHomeWidget(id,targetId,after=false){
  if(!homeLayoutEditing||id===targetId)return;
  const item=homeLayoutDraft.find(w=>w.id===id);
  if(!item||!homeLayoutDraft.some(w=>w.id===targetId))return;
  homeLayoutDraft=homeLayoutDraft.filter(w=>w.id!==id);
  const index=homeLayoutDraft.findIndex(w=>w.id===targetId);
  homeLayoutDraft.splice(index+(after?1:0),0,item);applyHomeLayout(homeLayoutDraft);
}
function fitStudyCalendar(){
  const grid=$('homeGrid'),card=grid?.querySelector('[data-home-widget="calendar"]');
  if(!card||!$('page-home').classList.contains('active'))return;
  const dates=$('studyCalendar').querySelectorAll('[data-journal-day]');
  if(!dates.length)return;
  const [year,month]=calendarMonthKey.split('-').map(Number);
  const first=new Date(year,month-1,1,12),offset=(first.getDay()+6)%7;
  const weeks=Math.ceil((offset+dates.length)/7);
  const gridTop=grid.getBoundingClientRect().top+scrollY;
  const height=Math.max(320,Math.min(780,Math.floor(innerHeight-gridTop-16)));
  card.style.setProperty('--calendar-fit-height',height+'px');
  card.style.setProperty('--calendar-weeks',weeks);
  const calendar=$('studyCalendar'),calendarStyle=getComputedStyle(calendar);
  const cellHeight=(calendar.clientHeight-parseFloat(calendarStyle.rowGap)*(weeks-1))/weeks;
  const cellWidth=dates[0].clientWidth;
  card.classList.toggle('calendar-tight',cellHeight<65||cellWidth<105);
  card.classList.toggle('calendar-micro',cellHeight<48);
  const cellStyle=getComputedStyle(dates[0]);
  const cellInnerWidth=cellWidth-parseFloat(cellStyle.paddingLeft)-parseFloat(cellStyle.paddingRight);
  const cellInnerHeight=cellHeight-parseFloat(cellStyle.paddingTop)-parseFloat(cellStyle.paddingBottom);
  const ring=Math.max(18,Math.floor(Math.min(cellInnerWidth*.45,cellInnerHeight*.62,100)));
  card.style.setProperty('--calendar-ring-size',ring+'px');
  card.style.setProperty('--calendar-day-number-size',Math.min(32,Math.max(14,Math.round(ring*.4)))+'px');
}
function initHomeLayout(){
  const grid=$('homeGrid');if(!grid||grid.dataset.layoutReady)return;
  for(const def of HOME_WIDGETS){
    const card=grid.querySelector(def.selector)?.closest('.card');if(!card||card.parentElement!==grid)continue;
    card.classList.add('home-widget');card.dataset.homeWidget=def.id;
    const bar=document.createElement('div');bar.className='widget-layout-controls';
    const widths=def.id==='calendar'?[[12,'整行'],[6,'半行']]:[[12,'整行'],[6,'半行'],[4,'三分之一'],[7,'宽半行'],[5,'窄半行']];
    bar.innerHTML=`<button type="button" class="widget-drag-handle" data-widget-drag="${def.id}" aria-label="拖动${def.name}" title="拖动调整位置">⠿ <span>${def.name}</span></button><div class="widget-layout-options"><button type="button" class="widget-move" data-widget-up="${def.id}" aria-label="上移${def.name}">↑</button><button type="button" class="widget-move" data-widget-down="${def.id}" aria-label="下移${def.name}">↓</button><label><span class="sr-only">${def.name}宽度</span><select data-widget-width="${def.id}" aria-label="${def.name}宽度">${widths.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label></div>`;
    card.prepend(bar);
  }
  grid.dataset.layoutReady='true';
  homeLayoutDraft=normalizeHomeLayout(DB.settings.homeLayout);applyHomeLayout(homeLayoutDraft);
  $('editHomeLayout').onclick=()=>{homeLayoutDraft=normalizeHomeLayout(DB.settings.homeLayout);applyHomeLayout(homeLayoutDraft);setHomeLayoutEditing(true)};
  $('cancelHomeLayout').onclick=()=>{homeLayoutDraft=normalizeHomeLayout(DB.settings.homeLayout);applyHomeLayout(homeLayoutDraft);setHomeLayoutEditing(false)};
  $('resetHomeLayout').onclick=()=>{homeLayoutDraft=normalizeHomeLayout(null);applyHomeLayout(homeLayoutDraft);$('homeLayoutStatus').textContent='已恢复默认预览，点击“保存布局”生效。'};
  $('saveHomeLayout').onclick=async()=>{
    if(!_serverWritable){toast('请先处理保存提示，再保存布局');return;}
    const button=$('saveHomeLayout');button.disabled=true;
    DB.settings.homeLayout={version:1,items:homeLayoutDraft.map(w=>({...w}))};
    try{await save();if(_serverWritable){setHomeLayoutEditing(false);toast('首页布局已保存')}}finally{button.disabled=false}
  };
  grid.addEventListener('change',event=>{
    const select=event.target.closest('[data-widget-width]');if(!homeLayoutEditing||!select)return;
    const item=homeLayoutDraft.find(w=>w.id===select.dataset.widgetWidth);
    if(item){item.span=Number(select.value);applyHomeLayout(homeLayoutDraft)}
  });
  grid.addEventListener('click',event=>{
    if(!homeLayoutEditing)return;
    const button=event.target.closest('[data-widget-up],[data-widget-down]');if(!button)return;
    const id=button.dataset.widgetUp||button.dataset.widgetDown,index=homeLayoutDraft.findIndex(w=>w.id===id);
    const target=homeLayoutDraft[index+(button.hasAttribute('data-widget-up')?-1:1)];
    if(target)moveHomeWidget(id,target.id,button.hasAttribute('data-widget-down'));
  });
  // Pointer capture works on WebKit as well as touch screens; no native HTML drag dependency.
  let gesture=null,dragPreview=null,dragScrollFrame=0;
  function updateDropTarget(){
    if(!gesture?.active)return;
    const card=document.elementFromPoint(gesture.x,gesture.y)?.closest('.home-widget');
    grid.querySelectorAll('.is-layout-drop-target').forEach(c=>c.classList.remove('is-layout-drop-target'));
    gesture.target=card?.dataset.homeWidget||null;
    if(card&&gesture.target!==gesture.id){card.classList.add('is-layout-drop-target');gesture.after=gesture.y>card.getBoundingClientRect().top+card.offsetHeight/2;}
  }
  function scrollWhileDragging(){
    dragScrollFrame=0;if(!gesture?.active)return;
    const topEdge=Math.max(70,document.querySelector('.topbar').getBoundingClientRect().bottom+16);
    const delta=gesture.y<topEdge?-14:gesture.y>innerHeight-50?14:0;
    if(delta){window.scrollBy(0,delta);updateDropTarget();dragScrollFrame=requestAnimationFrame(scrollWhileDragging);}
  }
  function clearDrag(){
    cancelAnimationFrame(dragScrollFrame);dragScrollFrame=0;
    dragPreview?.remove();dragPreview=null;gesture=null;homeDragId=null;
    grid.querySelectorAll('.is-layout-dragging,.is-layout-drop-target').forEach(c=>c.classList.remove('is-layout-dragging','is-layout-drop-target'));
  }
  grid.addEventListener('pointerdown',event=>{
    const handle=event.target.closest('[data-widget-drag]');
    if(!homeLayoutEditing||!handle||event.button!==0)return;
    gesture={id:handle.dataset.widgetDrag,pointer:event.pointerId,startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,active:false,target:null,after:false};
    handle.setPointerCapture(event.pointerId);event.preventDefault();
  });
  grid.addEventListener('pointermove',event=>{
    if(!gesture||event.pointerId!==gesture.pointer)return;
    gesture.x=event.clientX;gesture.y=event.clientY;
    if(!gesture.active&&Math.hypot(gesture.x-gesture.startX,gesture.y-gesture.startY)<6)return;
    if(!gesture.active){
      gesture.active=true;homeDragId=gesture.id;hideJournalPreview();
      grid.querySelector(`[data-home-widget="${gesture.id}"]`).classList.add('is-layout-dragging');
      dragPreview=document.createElement('div');dragPreview.className='home-layout-drag-preview';
      dragPreview.textContent='移动 '+HOME_WIDGETS.find(w=>w.id===gesture.id).name;document.body.append(dragPreview);
    }
    dragPreview.style.left=Math.max(6,Math.min(innerWidth-170,gesture.x+14))+'px';dragPreview.style.top=Math.max(6,Math.min(innerHeight-38,gesture.y+14))+'px';
    updateDropTarget();if(!dragScrollFrame)dragScrollFrame=requestAnimationFrame(scrollWhileDragging);
    event.preventDefault();
  });
  grid.addEventListener('pointerup',event=>{
    if(!gesture||event.pointerId!==gesture.pointer)return;
    if(gesture.active&&gesture.target)moveHomeWidget(gesture.id,gesture.target,gesture.after);
    clearDrag();
  });
  grid.addEventListener('pointercancel',clearDrag);
  const scheduleFit=()=>{cancelAnimationFrame(homeLayoutFrame);homeLayoutFrame=requestAnimationFrame(fitStudyCalendar)};
  window.addEventListener('resize',scheduleFit);
  if(window.ResizeObserver){const observer=new ResizeObserver(scheduleFit);for(const element of [$('homeLayoutToolbar'),document.querySelector('.topbar'),grid.querySelector('.calendar-heading'),grid.querySelector('.calendar-legend')])observer.observe(element);}
  scheduleFit();
}

/* Daily literature and a separate local photo library. No network services or accounts. */
const HERO_EPOCH='2000-01-01',HERO_PHOTO_KEY='daily-photo-library-v1',HERO_PHOTO_LIMIT=24;
let dailyQuotes=[],dailyPhotoFiles=[],dailyPhotoLibrary=[],heroLastDay='',dailyPhotosBusy=false;
function dailyOrdinal(date){const [y,m,d]=date.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/864e5)}
function dailyIndex(date,length){return length?((dailyOrdinal(date)-dailyOrdinal(HERO_EPOCH))%length+length)%length:0}
function isStoredPhoto(photo){return photo&&typeof photo.id==='string'&&typeof photo.name==='string'&&photo.name.length<=180&&typeof photo.data==='string'&&photo.data.length<=3*1024*1024&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=\s]+$/.test(photo.data)}
async function readDailyPhotos(){
  try{const db=await idbOpen();return await new Promise((resolve,reject)=>{const request=db.transaction(IDB_STORE,'readonly').objectStore(IDB_STORE).get(HERO_PHOTO_KEY);request.onsuccess=()=>resolve(Array.isArray(request.result?.v)?request.result.v.filter(isStoredPhoto).slice(0,HERO_PHOTO_LIMIT):[]);request.onerror=()=>reject(request.error)})}catch(e){return []}
}
async function storeDailyPhotos(photos){
  const db=await idbOpen();
  await new Promise((resolve,reject)=>{const tx=db.transaction(IDB_STORE,'readwrite');tx.objectStore(IDB_STORE).put({k:HERO_PHOTO_KEY,v:photos});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('图库保存失败'))});
  dailyPhotoLibrary=photos;renderDailyHero();renderDailyPhotoLibrary();
}
async function loadDailyHero(){
  const get=async(path,fallback)=>{try{const r=await fetch(path,{cache:'no-store'});if(r.ok)return await r.json()}catch(e){console.warn('[每日卡片]',e)}return fallback};
  const [library,manifest,stored]=await Promise.all([get('/daily-quotes.json',{quotes:[]}),get('/assets/daily-photos/catalog.json',{photos:[]}),readDailyPhotos()]);
  dailyQuotes=Array.isArray(library.quotes)?library.quotes.filter(q=>q&&typeof q.text==='string'&&q.text.length<=120&&typeof q.author==='string'&&typeof q.work==='string'&&(q.original===true||/^https?:\/\//.test(q.sourceUrl||''))):[];
  dailyPhotoFiles=Array.isArray(manifest.photos)?manifest.photos.filter(p=>p&&typeof p.file==='string'&&!/[\\/]/.test(p.file)&&/\.png$/i.test(p.file)).map(p=>({id:'file:'+p.file,name:p.name||p.file,url:'/assets/daily-photos/'+encodeURIComponent(p.file),bundled:true})):[];
  dailyPhotoLibrary=stored;
}
function effectiveDailyPhotos(){
  const photos=[...dailyPhotoFiles,...dailyPhotoLibrary.map(p=>({...p,url:p.data}))];
  if(/^data:image\/(jpeg|png|webp);base64,/.test(DB.motivImg||'')&&!photos.some(p=>p.url===DB.motivImg))photos.unshift({id:'legacy-motiv',name:'原今日图片',url:DB.motivImg,legacy:true});
  return photos;
}
function renderDailyHero(date=dateKey(new Date())){
  heroLastDay=date;
  const quote=dailyQuotes[dailyIndex(date,dailyQuotes.length)],text=$('dailyQuoteText'),credit=$('dailyQuoteCredit'),source=$('dailyQuoteSource');
  text.textContent=quote?.text||'每日一读';
  credit.textContent=quote?`${quote.author} · ${quote.work}`:'学习提示暂不可用';
  source.hidden=!quote?.sourceUrl;if(quote?.sourceUrl)source.href=quote.sourceUrl;else source.removeAttribute('href');
  const photos=effectiveDailyPhotos(),photo=photos[dailyIndex(date,photos.length)],image=$('heroDailyPhoto');
  const card=image.closest('.focus-card');
  if(photo){if(image.getAttribute('src')!==photo.url)image.src=photo.url;card.classList.add('has-daily-photo');image.hidden=false;image.onerror=()=>{image.hidden=true;card.classList.remove('has-daily-photo')}}
  else{image.removeAttribute('src');image.hidden=true;card.classList.remove('has-daily-photo')}
  $('openPhotoLibrary').textContent=photos.length?`照片库 · ${photos.length}`:'照片库';
}
function renderDailyPhotoLibrary(){
  const photos=effectiveDailyPhotos();
  $('photoLibraryStatus').textContent=photos.length?`${photos.length} 张照片 · 同一天保持同一张，次日自动轮换`:'还没有照片。添加多张后，即可每日轮换。';
  const grid=$('dailyPhotoGrid');grid.replaceChildren();
  for(const photo of photos){
    const figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption');image.src=photo.url;image.alt=photo.name;caption.textContent=photo.name;
    figure.append(image,caption);
    if(!photo.bundled&&!photo.legacy){const button=document.createElement('button');button.type='button';button.className='btn small ghost';button.textContent='移出图库';button.onclick=async()=>{if(dailyPhotosBusy)return;dailyPhotosBusy=true;renderDailyPhotoLibrary();try{await storeDailyPhotos(dailyPhotoLibrary.filter(p=>p.id!==photo.id))}catch(e){toast('图库未能保存，请先导出备份')}finally{dailyPhotosBusy=false;renderDailyPhotoLibrary()}};figure.append(button)}
    else{const label=document.createElement('small');label.textContent=photo.legacy?'原有图片，学习备份中保留':'内置照片';figure.append(label)}
    grid.append(figure);
  }
  for(const id of ['addDailyPhotos','exportDailyPhotos','restoreDailyPhotos'])$(id).disabled=dailyPhotosBusy;
}
function fileAsDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file)})}
function decodedImage(url){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('图片无法读取'));image.src=url})}
async function prepareDailyPhoto(file){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>15*1024*1024)throw new Error('请选择15MB以内的JPEG、PNG或WebP照片');
  const image=await decodedImage(await fileAsDataURL(file)),scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);
  const photo={id:crypto.randomUUID(),name:file.name.slice(0,180),data:canvas.toDataURL('image/jpeg',.82)};
  if(!isStoredPhoto(photo))throw new Error('照片处理后仍过大，请换一张较小的图片');return photo;
}
async function exportDailyPhotoLibrary(){
  const photos=[];
  for(const photo of effectiveDailyPhotos()){
    const data=photo.url.startsWith('data:')?photo.url:await fileAsDataURL(await(await fetch(photo.url)).blob());
    photos.push({id:photo.id,name:photo.name,data});
  }
  if(!photos.length){toast('图库里还没有照片');return}
  const text=JSON.stringify({kind:'taskdesk-daily-photos',version:1,photos}),name='每日照片库_'+dateKey(new Date())+'.json';
  if(window.webkit?.messageHandlers?.exportBackup)window.webkit.messageHandlers.exportBackup.postMessage({text,name});
  else{const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
}
function initDailyPhotos(){
  const trigger=$('openPhotoLibrary');if(trigger.dataset.ready)return;trigger.dataset.ready='true';
  trigger.onclick=()=>{renderDailyPhotoLibrary();$('photoLibraryDialog').showModal()};
  $('closePhotoLibrary').onclick=()=>$('photoLibraryDialog').close();
  $('addDailyPhotos').onclick=()=>$('dailyPhotoFiles').click();
  $('restoreDailyPhotos').onclick=()=>$('dailyPhotoBackup').click();
  $('exportDailyPhotos').onclick=async()=>{try{await exportDailyPhotoLibrary()}catch(e){toast('图库导出失败，请重试')}};
  $('dailyPhotoFiles').onchange=async event=>{
    const files=[...event.target.files];if(!files.length)return;
    if(dailyPhotoLibrary.length+files.length>HERO_PHOTO_LIMIT){toast('本地图库最多24张，请分批整理');event.target.value='';return}
    dailyPhotosBusy=true;renderDailyPhotoLibrary();
    try{const added=[];for(const file of files)added.push(await prepareDailyPhoto(file));await storeDailyPhotos([...dailyPhotoLibrary,...added]);toast('已加入 '+added.length+' 张照片')}
    catch(e){toast(e.message||'图库保存失败，请检查本地存储空间')}
    finally{dailyPhotosBusy=false;event.target.value='';renderDailyPhotoLibrary()}
  };
  $('dailyPhotoBackup').onchange=async event=>{
    const file=event.target.files[0];if(!file)return;
    dailyPhotosBusy=true;renderDailyPhotoLibrary();
    try{
      if(file.size>(HERO_PHOTO_LIMIT*3+1)*1024*1024)throw new Error('图库文件过大');
      const payload=JSON.parse(await file.text());
      if(payload.kind!=='taskdesk-daily-photos'||payload.version!==1||!Array.isArray(payload.photos)||payload.photos.length>HERO_PHOTO_LIMIT||!payload.photos.every(isStoredPhoto))throw new Error('这不是有效的照片库备份');
      const photos=[...new Map(payload.photos.map(p=>[p.data,{id:crypto.randomUUID(),name:p.name,data:p.data}])).values()];
      for(const photo of photos)await decodedImage(photo.data);
      if(!confirm('用这份备份恢复本地照片库？当前图库可先导出备份。'))return;
      await storeDailyPhotos(photos);toast('照片库已恢复');
    }catch(e){toast(e.message||'图库导入失败')}
    finally{dailyPhotosBusy=false;event.target.value='';renderDailyPhotoLibrary()}
  };
  const refresh=()=>{const date=dateKey(new Date());if(date!==heroLastDay)renderDailyHero(date)};
  setInterval(refresh,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}
