/* ===== 文雪求职小窝 · 前端逻辑（数据由生成器自动注入） ===== */
var D = window.SITE_DATA || {};
var JOBS = D.jobs || [], COMPS = D.companies || [], TL = D.timeline || [];
var RESUMES = D.resumes || {general:[], custom:[]}, KBS = D.kb || [], BCKBS = D.baichuanKb || [], CET6KBS = D.cet6Kb || [], SOPKBS = D.sopKb || [], WIKI_AREAS = D.wikiAreasKb || [], WIKI_CONCEPTS = D.wikiConceptsKb || [], WIKI_RESOURCES = D.wikiResourcesKb || [], DAILY_SYS = D.dailySysKb || [];
var IMGS = D.images || {bg:{}, av:{}};

/* ---------- 工具 ---------- */
function scoreClass(s){ if(s==="—"||s===""||s==null) return "gray"; s=parseFloat(s); if(isNaN(s)) return "gray"; if(s>=80) return "green"; if(s>=70) return "blue"; if(s>=60) return "amber"; return "red"; }
function statusClass(s){ return {done:"done",warn:"warn",backup:"backup",new:"new",interview:"interview",dead:"dead"}[s]||"backup"; }

function linkValidKey(v){
  if(!v) return null;
  if(v.indexOf("失效") >= 0) return "invalid";
  if(v.indexOf("待人工核实") >= 0 || v.indexOf("待核实") >= 0) return "warn";
  return null;
}
function linkValidBadge(j){
  var v = j && j.linkValid;
  if(!v) return "";
  if(v.indexOf("失效") >= 0) return '<span style="display:inline-block;font-size:11px;line-height:1.6;padding:0 6px;border-radius:4px;background:rgba(220,38,38,.16);color:#dc2626;margin-left:6px">'+esc(v)+'</span>';
  if(v.indexOf("待人工核实") >= 0 || v.indexOf("待核实") >= 0) return '<span style="display:inline-block;font-size:11px;line-height:1.6;padding:0 6px;border-radius:4px;background:rgba(249,115,22,.16);color:#f97316;margin-left:6px">'+esc(v)+'</span>';
  return "";
}
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function setModal(html){ document.getElementById("modalBody").innerHTML = html; document.getElementById("modal").classList.add("show"); }
function closeModal(){ document.getElementById("modal").classList.remove("show"); }
var toastTimer=null;
function toast(msg){ var t=document.getElementById("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(function(){t.classList.remove("show");},2200); }

/* ===== 通用输入/确认弹窗（替代原生 prompt/confirm，Electron 兼容） ===== */
var _promptResolve=null, _promptIsConfirm=false;
var _promptPhotoId = null;
function showPrompt(opts){
  opts = opts || {};
  var fields = (opts.fields && opts.fields.length) ? opts.fields : [{label:"", value:"", placeholder:""}];
  _promptIsConfirm = false;
  _promptPhotoId = null;
  document.getElementById("wehPromptTitle").textContent = opts.title || "请输入";
  document.getElementById("wehPromptMsg").style.display = "none";
  var fieldsEl = document.getElementById("wehPromptFields");
  fieldsEl.innerHTML = fields.map(function(f,i){
    var dlId = "wehPromptDL"+i;
    var hasDL = !!(f.options && f.options.length);
    var dlHtml = hasDL ? '<datalist id="'+dlId+'">'+f.options.map(function(o){ return '<option value="'+esc(o)+'"></option>'; }).join("")+'</datalist>' : '';
    return '<div class="prompt-field"><label>'+(f.label||"")+'</label>'
      +'<div style="display:flex;gap:8px;align-items:center">'
      +'<input type="'+(f.type||"text")+'" id="wehPromptInput'+i+'"'+(hasDL?' list="'+dlId+'"':'')+' value="'+esc(f.value||"")+'" placeholder="'+esc(f.placeholder||"")+'" style="flex:1;min-width:0">'
      +'<button type="button" class="voice-btn" data-target="wehPromptInput'+i+'" onclick="toggleVoice(\'wehPromptInput'+i+'\')">🎤</button>'
      +'</div>'+dlHtml+'</div>';
  }).join("");
  // 拍照按钮（可选）
  var photoRow = document.getElementById("wehPromptPhotoRow");
  if(photoRow){
    if(opts.withPhoto){
      photoRow.style.display = "flex";
      photoRow.innerHTML = '<button type="button" class="photo-cam-btn" onclick="promptTakePhoto()">📷 拍照</button>'
        +'<button type="button" class="photo-cam-btn" onclick="promptPickPhoto()">🖼️ 相册</button>'
        +'<div id="wehPromptPhotoPreview" style="display:none;align-items:center;gap:8px;margin-left:auto">'
        +'<img id="wehPromptPhotoImg" style="width:48px;height:48px;object-fit:cover;border-radius:8px">'
        +'<button type="button" class="photo-del-btn" onclick="promptClearPhoto()">✕</button></div>';
    } else {
      photoRow.style.display = "none";
    }
  }
  document.getElementById("wehPromptOk").textContent = opts.okText || "确定";
  openWehPrompt();
  var first = document.getElementById("wehPromptInput0");
  if(first) setTimeout(function(){ first.focus(); first.select(); }, 60);
  return new Promise(function(resolve){ _promptResolve = resolve; });
}
async function promptTakePhoto(){
  try{
    var file = await takePhoto();
    if(!file) return;
    var dataUrl = await compressImage(file);
    _promptPhotoId = "photo_" + Date.now();
    await savePhoto(_promptPhotoId, dataUrl);
    var prev = document.getElementById("wehPromptPhotoPreview");
    var img = document.getElementById("wehPromptPhotoImg");
    if(prev && img){ prev.style.display = "flex"; img.src = dataUrl; }
  }catch(e){ toast("拍照失败："+e.message); }
}
async function promptPickPhoto(){
  try{
    var file = await pickPhoto();
    if(!file) return;
    var dataUrl = await compressImage(file);
    _promptPhotoId = "photo_" + Date.now();
    await savePhoto(_promptPhotoId, dataUrl);
    var prev = document.getElementById("wehPromptPhotoPreview");
    var img = document.getElementById("wehPromptPhotoImg");
    if(prev && img){ prev.style.display = "flex"; img.src = dataUrl; }
  }catch(e){ toast("选图失败："+e.message); }
}
function promptClearPhoto(){
  _promptPhotoId = null;
  var prev = document.getElementById("wehPromptPhotoPreview");
  if(prev) prev.style.display = "none";
}

/* ---------- 各模块输入框拍照（临时变量） ---------- */
var _decPhotoId = null, _reportPhotoId = null, _dailyPhotoId = null, _todoPhotoId = null;
async function takePhotoFor(module){
  try{
    var file = await takePhoto();
    if(!file) return;
    var dataUrl = await compressImage(file);
    var pid = "photo_" + Date.now();
    await savePhoto(pid, dataUrl);
    if(module==="decision"){ _decPhotoId = pid; }
    else if(module==="report"){ _reportPhotoId = pid; }
    else if(module==="daily"){ _dailyPhotoId = pid; }
    else if(module==="todo"){ _todoPhotoId = pid; }
    toast("📷 照片已添加");
  }catch(e){ toast("拍照失败："+e.message); }
}
async function pickPhotoFor(module){
  try{
    var file = await pickPhoto();
    if(!file) return;
    var dataUrl = await compressImage(file);
    var pid = "photo_" + Date.now();
    await savePhoto(pid, dataUrl);
    if(module==="decision"){ _decPhotoId = pid; }
    else if(module==="report"){ _reportPhotoId = pid; }
    else if(module==="daily"){ _dailyPhotoId = pid; }
    else if(module==="todo"){ _todoPhotoId = pid; }
    toast("🖼️ 图片已添加");
  }catch(e){ toast("选图失败："+e.message); }
}
function showConfirm(msg, opts){
  opts = opts || {};
  _promptIsConfirm = true;
  document.getElementById("wehPromptTitle").textContent = opts.title || "确认";
  document.getElementById("wehPromptFields").innerHTML = "";
  var msgEl = document.getElementById("wehPromptMsg");
  msgEl.style.display = "block";
  msgEl.textContent = msg;
  document.getElementById("wehPromptOk").textContent = opts.okText || "确定";
  openWehPrompt();
  return new Promise(function(resolve){ _promptResolve = resolve; });
}
function openWehPrompt(){
  var m = document.getElementById("wehPromptModal");
  m.style.display = "flex";
  setTimeout(function(){ m.classList.add("show"); }, 10);
}
function hideWehPrompt(){
  var m = document.getElementById("wehPromptModal");
  m.classList.remove("show");
  setTimeout(function(){ m.style.display = "none"; }, 150);
}
function submitWehPrompt(){
  if(!_promptResolve) return;
  var resolve = _promptResolve; _promptResolve = null;
  if(_promptIsConfirm){ hideWehPrompt(); resolve(true); return; }
  var inputs = document.getElementById("wehPromptFields").querySelectorAll("input");
  var vals = [];
  for(var i=0;i<inputs.length;i++){ vals.push(inputs[i].value); }
  var photoId = _promptPhotoId;
  _promptPhotoId = null;
  hideWehPrompt();
  if(photoId){ vals.push(photoId); } else { vals.push(null); }
  resolve(vals);
}
function cancelWehPrompt(){
  if(!_promptResolve) return;
  var resolve = _promptResolve; _promptResolve = null;
  hideWehPrompt();
  resolve(null);
}

/* ---------- 拍照/照片功能 ---------- */
var PHOTO_DB = null;
function initPhotoDB(){
  return new Promise(function(resolve){
    try{
      var req = indexedDB.open("WehAtelierPhotos", 1);
      req.onupgradeneeded = function(e){
        var db = e.target.result;
        if(!db.objectStoreNames.contains("photos")){
          db.createObjectStore("photos", {keyPath:"id"});
        }
      };
      req.onsuccess = function(e){ PHOTO_DB = e.target.result; resolve(true); };
      req.onerror = function(){ resolve(false); };
    }catch(e){ resolve(false); }
  });
}
function savePhoto(id, dataUrl){
  return new Promise(function(resolve){
    if(!PHOTO_DB){ resolve(false); return; }
    try{
      var tx = PHOTO_DB.transaction(["photos"], "readwrite");
      tx.objectStore("photos").put({id:id, data:dataUrl, time:Date.now()});
      tx.oncomplete = function(){ resolve(true); };
      tx.onerror = function(){ resolve(false); };
    }catch(e){ resolve(false); }
  });
}
function getPhoto(id){
  return new Promise(function(resolve){
    if(!PHOTO_DB){ resolve(null); return; }
    try{
      var tx = PHOTO_DB.transaction(["photos"], "readonly");
      var req = tx.objectStore("photos").get(id);
      req.onsuccess = function(){ resolve(req.result ? req.result.data : null); };
      req.onerror = function(){ resolve(null); };
    }catch(e){ resolve(null); }
  });
}
function deletePhoto(id){
  return new Promise(function(resolve){
    if(!PHOTO_DB){ resolve(false); return; }
    try{
      var tx = PHOTO_DB.transaction(["photos"], "readwrite");
      tx.objectStore("photos").delete(id);
      tx.oncomplete = function(){ resolve(true); };
      tx.onerror = function(){ resolve(false); };
    }catch(e){ resolve(false); }
  });
}
function compressImage(file, maxWidth, quality){
  return new Promise(function(resolve){
    var reader = new FileReader();
    reader.onload = function(e){
      var img = new Image();
      img.onload = function(){
        var canvas = document.createElement("canvas");
        var w = img.width, h = img.height;
        if(w > maxWidth){ h = Math.round(h * maxWidth / w); w = maxWidth; }
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality || 0.8));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
async function takePhoto(){
  return new Promise(function(resolve){
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.onchange = async function(e){
      var file = e.target.files[0];
      if(!file){ resolve(null); return; }
      var dataUrl = await compressImage(file, 1280, 0.8);
      var id = "photo_" + Date.now();
      await savePhoto(id, dataUrl);
      resolve({id:id, data:dataUrl});
    };
    input.click();
  });
}
async function pickPhoto(){
  return new Promise(function(resolve){
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async function(e){
      var file = e.target.files[0];
      if(!file){ resolve(null); return; }
      var dataUrl = await compressImage(file, 1280, 0.8);
      var id = "photo_" + Date.now();
      await savePhoto(id, dataUrl);
      resolve({id:id, data:dataUrl});
    };
    input.click();
  });
}

/* ---------- 语音输入 ---------- */
var _voiceRec = null, _voiceActive = false, _voiceTarget = null, _voiceFinal = "";
function isVoiceSupported(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function toggleVoice(inputId){
  var input = document.getElementById(inputId);
  if(!input) return;
  if(_voiceActive && _voiceTarget === inputId){
    if(_voiceRec) _voiceRec.stop();
    return;
  }
  if(_voiceRec){ try{ _voiceRec.stop(); }catch(e){} }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ toast("当前浏览器不支持语音输入"); return; }
  _voiceRec = new SR();
  _voiceRec.lang = "zh-CN";
  _voiceRec.continuous = true;
  _voiceRec.interimResults = true;
  _voiceFinal = input.value ? input.value + " " : "";
  _voiceRec.onresult = function(e){
    var interim = "";
    for(var i=e.resultIndex; i<e.results.length; i++){
      if(e.results[i].isFinal) _voiceFinal += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    input.value = _voiceFinal + interim;
  };
  _voiceRec.onend = function(){ _voiceActive=false; _voiceTarget=null; _updateVoiceBtns(); };
  _voiceRec.onerror = function(e){
    if(e.error !== "no-speech" && e.error !== "aborted") toast("语音识别失败："+e.error);
    _voiceActive=false; _voiceTarget=null; _updateVoiceBtns();
  };
  try{
    _voiceActive = true; _voiceTarget = inputId;
    _voiceRec.start();
    _updateVoiceBtns();
  }catch(e){ toast("语音启动失败"); }
}
function _updateVoiceBtns(){
  document.querySelectorAll(".voice-btn").forEach(function(btn){
    var t = btn.getAttribute("data-target");
    if(_voiceActive && _voiceTarget === t){ btn.classList.add("recording"); btn.textContent="🔴"; }
    else { btn.classList.remove("recording"); btn.textContent="🎤"; }
  });
}
function initVoiceInput(){
  if(!isVoiceSupported()){
    document.querySelectorAll(".voice-btn").forEach(function(b){ b.style.display="none"; });
  }
}
function voiceDecisionDilemma(){
  showPrompt({title:"说说你的决策困境", fields:[{label:"当前纠结什么？", placeholder:"比如：要不要接这个offer，担心加班太多..."}]}).then(function(vals){
    if(!vals || !vals[0]) return;
    var el = document.getElementById("decisionDilemma");
    if(el){ el.style.display = "block"; el.textContent = "💭 " + vals[0]; }
  });
}
document.addEventListener("keydown", function(e){
  var m = document.getElementById("wehPromptModal");
  if(m && m.style.display === "flex"){
    if(e.key === "Enter"){ e.preventDefault(); submitWehPrompt(); }
    else if(e.key === "Escape"){ cancelWehPrompt(); }
  }
});

/* ---------- 首页 ---------- */
function renderHome(){
  var st = D.stats||{};
  document.getElementById("statJobs").textContent = st.jobs||0;
  document.getElementById("statRec").textContent = st.rec||0;
  document.getElementById("statInt").textContent = st.interview||0;
  document.getElementById("statOff").textContent = st.offer||0;
  var todo = D.todo||[];
  var todoHtml = todo.length ? todo.map(function(t){ return '<li><input type="checkbox"><span>'+esc(t)+'</span></li>'; }).join("") : '<li style="color:var(--muted)">今天没有待办，轻松一下 🐾</li>';
  document.getElementById("todoList").innerHTML = todoHtml;
  var last = TL.slice(-2).reverse(); // 取最新两条（数组末尾为最新，倒序让最新置顶）
  var tlHtml = last.length ? last.map(function(t){
    return '<div class="tl-item"><span class="tl-date">'+esc(t.date.slice(5))+'</span>'+esc((t.items&&t.items[0])||t.title)+'</div>';
  }).join("") : '<div class="tl-item" style="color:var(--muted)">还没有日报记录</div>';
  document.getElementById("homeTl").innerHTML = tlHtml;
}

/* ---------- 岗位看板 ---------- */
function fileLinks(j){
  var out = "", k = jobAttr(j);
  // 统一形态：主入口一律「查看」（弹窗读正文），PDF 只作附加下载，不再有的走 PDF 有的走弹窗
  if(j.report){
    if(j.report.html) out += '<a onclick="openJobNote(\''+k+'\',\'report\')">📄 查看背调报告</a>';
    if(j.report.pdf)  out += '<a href="'+j.report.pdf+'" target="_blank">⬇️ 背调报告 PDF</a>';
  }
  if(j.resume){
    if(j.resume.pdf) out += '<a href="'+j.resume.pdf+'" target="_blank">📄 定制简历 PDF</a>';
    if(j.resume.doc) out += '<a href="'+j.resume.doc+'">📄 定制简历 Word</a>';
  }
  if(j.jd){
    if(j.jd.html) out += '<a onclick="openJobNote(\''+k+'\',\'jd\')">🗃️ 查看 JD 原文</a>';
    if(j.jd.pdf)  out += '<a href="'+j.jd.pdf+'" target="_blank">⬇️ JD PDF</a>';
    if(j.jd.pdfs) j.jd.pdfs.forEach(function(u,n){ out += '<a href="'+u+'" target="_blank">⬇️ JD PDF '+(n+1)+'</a>'; });
  }
  return out || '<span style="color:var(--muted)">暂无关联文件</span>';
}
function openJob(key){
  var j = jobByIdKey(key);
  if(!j){ toast("岗位数据未找到，请刷新页面"); return; }
  var kAttr = jobAttr(j);
  var rows = (j.detail||[]).map(function(d){ return "<tr><td>"+esc(d[0])+"</td><td>"+esc(d[2])+" / "+esc(d[1])+"</td></tr>"; }).join("");
  setModal(
    '<h2>'+esc(j.company)+' · '+esc(j.pos)+'</h2>'
    + '<div class="m-sub">📍 '+esc(j.city)+' ｜ 💰 '+esc(j.salary)+' ｜ 🗓 截止 '+esc(j.deadline)+'</div>'
    + '<div class="job-tags"><span class="status '+statusClass(j.status)+'">'+esc(j.statusTxt)+'</span><span class="level">匹配等级 '+esc(j.level)+'</span></div>'
    + linkValidBadge(j)
    + '<div class="m-sec">📋 状态信息</div>'
    + '<table class="m-table"><tbody>'
    + '<tr><td>背调状态</td><td>'+esc(j.researchStatus||"—")+'</td></tr>'
    + '<tr><td>简历状态</td><td>'+esc(j.resumeStatus||"—")+'</td></tr>'
    + '<tr><td>面试资料</td><td>'+esc(j.interviewStatus||"—")+'</td></tr>'
    + '<tr><td>链接有效性</td><td>'+esc(j.linkValid||"—")+'</td></tr>'
    + '<tr><td>公司性质</td><td>'+esc(j.companyType||"—")+'</td></tr>'
    + '<tr><td>最后更新</td><td>'+esc(j.lastUpdated||"—")+'</td></tr>'
    + '</tbody></table>'
    + (j.risk?'<div class="m-sec">⚠️ 风险提示</div><p style="font-size:13px;color:#e67e22">'+esc(j.risk)+'</p>':'')
    + '<div class="m-sec">📄 JD 摘要</div><p style="font-size:13.5px;color:var(--muted)">'+esc(j.summary)+'</p>'
    + '<div class="m-sec">📊 匹配度评分明细</div>'
    + '<table class="m-table"><tbody>'+rows+'<tr style="background:var(--pink-soft)"><td><b>总分</b></td><td><b>'+esc(j.score)+' / 100</b></td></tr></tbody></table>'
    + '<div class="m-sec">🧩 关联资料</div><div class="m-links">'+fileLinks(j)
    + (j.link?'<a href="'+j.link+'" target="_blank">🔗 投递/原始链接</a>':'')
    + '</div>'
    + '<div class="m-sec">岗位状态</div>'
    + '<p style="font-size:12.5px;color:var(--muted)">状态以知识库为准，请在 Obsidian 或求职对话中更新</p>'
    + (j.note?'<div class="m-sec">📝 备注</div><p style="font-size:13px;color:var(--muted)">'+esc(j.note)+'</p>':''));
}
function openJobNote(key, which){
  var j = jobByIdKey(key);
  if(!j){ toast("岗位数据未找到，请刷新页面"); return; }
  var h = (which==="report") ? (j.report?j.report.html:"") : (j.jd?j.jd.html:"");
  var t = (which==="report") ? "背调报告" : "JD 原文";
  setModal('<h2>'+esc(j.company)+' · '+esc(t)+'</h2><div class="note-body" style="margin-top:12px">'+(h||'<p>暂无内容</p>')+'</div>');
}

/* ---------- 公司池 ---------- */
function openCmp(gi, ci){
  var g = COMPS[gi], c = g.groups[ci];
  var items = [];
  c.name.split(/[、，,]/).forEach(function(n){ n=n.trim(); if(n) items.push(n); });
  var rows = items.map(function(n,i){
    return '<div class="note-item" onclick="openCmpDetail('+gi+','+ci+','+i+')"><span class="ni-ic">🏢</span>'+esc(n)+'<span class="ni-more">详情 →</span></div>';
  }).join("");
  setModal('<h2>'+esc(g.title)+' · '+esc(c.cat)+'</h2>'
    + '<div class="m-sub">'+esc(c.why||"")+'</div>'
    + '<div class="m-sec">🏢 公司清单（点开看详情）</div>'+rows);
}
function openCmpDetail(gi, ci, i){
  var c = COMPS[gi].groups[ci];
  var items = c.name.split(/[、，,]/).map(function(n){ return n.trim(); }).filter(Boolean);
  var nm = items[i] || c.name;
  setModal('<h2>🏢 '+esc(nm)+'</h2>'
    + '<div class="m-sec">📌 所属类别</div><p style="font-size:13.5px">'+esc(COMPS[gi].title)+' · '+esc(c.cat)+'</p>'
    + '<div class="m-sec">💡 入选理由</div><p style="font-size:13.5px;color:var(--muted)">'+esc(c.why||"（暂无详细理由）")+'</p>'
    + '<div class="m-sec">📋 说明</div><p style="font-size:12.5px;color:var(--muted)">该公司的详细背调报告，会在该岗位被收录并执行 Skill 2 后自动生成并出现在这里。</p>');
}

/* ---------- 日报 ---------- */
function renderTimeline(){
  var html = TL.map(function(t){
    var items = (t.items||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("");
    return '<div class="tl-card"><div class="tl-head"><span class="tl-title">'+esc(t.title)+'</span><span class="tl-badge">'+esc(t.date)+'</span></div><ul class="tl-body">'+items+'</ul></div>';
  }).join("");
  document.getElementById("tlList").innerHTML = html || '<div class="card" style="text-align:center;color:var(--muted)">🐾 还没有日报记录</div>';
}

/* ---------- 简历库 ---------- */
var RESUME_LIST = [];
function resumeCard(r){
  return '<div class="resume-card" onclick="openResume('+r._i+')">'
    + '<div class="resume-top"><div class="resume-ic">📄</div><div><div class="rn">'+esc(r.name)+'</div><div class="rd">'+esc(r.desc)+'</div></div></div>'
    + '<div class="resume-actions">'
    + (r.pdf?'<a class="pill g" href="'+r.pdf+'" download onclick="event.stopPropagation()">⬇ 下载 PDF</a>':'')
    + (r.doc?'<a class="pill o" href="'+r.doc+'" download onclick="event.stopPropagation()">📄 下载 Word</a>':'')
    + '<span class="pill o" onclick="event.stopPropagation();openResume('+r._i+')">👀 预览</span>'
    + '</div></div>';
}
function renderResumes(){
  RESUME_LIST = [];
  var general = [];
  (RESUMES.general||[]).forEach(function(r){ r._i = RESUME_LIST.length; RESUME_LIST.push(r); general.push(resumeCard(r)); });
  var custom = [];
  (RESUMES.custom||[]).forEach(function(cg){
    var cards = cg.items.map(function(r){ r._i = RESUME_LIST.length; RESUME_LIST.push(r); return resumeCard(r); }).join("");
    custom.push('<div class="company-group"><div class="cg-name">💙 '+esc(cg.company)+'</div><div class="resume-list">'+cards+'</div></div>');
  });
  document.getElementById("resumeGeneral").innerHTML = general.join("");
  document.getElementById("resumeCustom").innerHTML = custom.join("");
}
function openResume(i){
  var r = RESUME_LIST[i]; if(!r) return;
  var links = "";
  if(r.pdf) links += '<a href="'+r.pdf+'" target="_blank">⬇️ 下载 PDF</a><a href="'+r.pdf+'" target="_blank">👀 在线预览</a>';
  if(r.doc) links += '<a href="'+r.doc+'" target="_blank">📄 下载 Word 版</a>';
  setModal('<h2>📄 '+esc(r.name)+'</h2><div class="m-sub">手机可直接下载或预览 PDF，投递时发给 HR 即可</div>'
    + (r.pdf?'<div class="pdf-ph">🖨️<br>点击下方「在线预览」查看 PDF 内容</div>':'<div class="pdf-ph">🖨️<br>该简历暂无 PDF 版（生成器会自动补齐）</div>')
    + '<div class="m-links">'+links+'</div>');
}

/* ---------- 知识库 ---------- */
var KB_FLAT = [];
function flattenKb(){
  KB_FLAT = [];
  var allKbs = [].concat(KBS, BCKBS, CET6KBS, SOPKBS, WIKI_AREAS, WIKI_CONCEPTS, WIKI_RESOURCES, DAILY_SYS);
  allKbs.forEach(function(k){
    (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){
      (function walk(ns){ ns.forEach(function(n){ if(n.children){ walk(n.children); } else { KB_FLAT.push(n); } }); })(g.notes||[]);
    });
  });
}
function kbNoteItem(n){
  var idx = KB_FLAT.indexOf(n);
  return '<div class="note-item" onclick="openKbNote('+idx+')"><span class="ni-ic">'+esc(n.icon)+'</span>'+esc(n.title)+'<span class="ni-more">打开 →</span></div>';
}
function countNotes(ns){ var c=0; (ns||[]).forEach(function(n){ c += n.children ? countNotes(n.children) : 1; }); return c; }
function renderKb(){
  document.getElementById("kbGrid").innerHTML = KBS.map(function(k,i){
    var cnt = 0;
    (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
    return '<div class="kb-card" onclick="openKb('+i+')"><div class="ic">'+k.icon+'</div><div class="kb-info"><div class="kn">'+esc(k.name)+'</div><div class="kd">'+esc(k.desc)+'</div></div><span class="ncount">'+cnt+' 项</span></div>';
  }).join("");
}
function renderNotes(ns){
  return (ns||[]).map(function(n){
    if(n.children){
      return '<div class="kb-folder"><div class="kf-name">'+n.icon+' '+esc(n.title)+'</div>'
        + renderNotes(n.children) + '</div>';
    }
    return kbNoteItem(n);
  }).join("");
}
function openKb(i){
  var k = KBS[i];
  var html = "";
  (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){
    if(g.title) html += '<div class="kb-section">'+esc(g.title)+'</div>';
    var items = renderNotes(g.notes);
    html += items || '<div style="color:var(--muted);font-size:13px;margin:4px 0">（空）🐾</div>';
  });
  setModal('<h2>'+k.icon+' '+esc(k.name)+'</h2><div class="m-sub">'+esc(k.desc)+' · 点击查看</div>'+(html||'<div class="m-sub">这个文件夹还没有内容 🐾</div>'));
}
function openKbNote(idx){
  var n = KB_FLAT[idx];
  if(!n) return;
  setModal('<h2>'+n.icon+' '+esc(n.title)+'</h2><div style="margin-top:12px" class="note-body">'+(n.html||'<p>暂无内容</p>')+'</div>');
}

function renderBcKb(){
  var grid = document.getElementById("bcKbGrid");
  if(!grid) return;
  grid.innerHTML = BCKBS.map(function(k,i){
    var cnt = 0;
    (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
    return '<div class="kb-card" onclick="openBcKb('+i+')"><div class="ic">'+k.icon+'</div><div class="kb-info"><div class="kn">'+esc(k.name)+'</div><div class="kd">'+esc(k.desc)+'</div></div><span class="ncount">'+cnt+' 项</span></div>';
  }).join("");
  // 更新统计数字
  var total = 0, skill = 0, tool = 0, idea = 0;
  BCKBS.forEach(function(k){
    var cnt = 0;
    (k.groups||[{notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
    total += cnt;
    if(k.name.indexOf("技能") >= 0) skill = cnt;
    if(k.name.indexOf("工具") >= 0) tool = cnt;
    if(k.name.indexOf("04-灵感") >= 0) idea = cnt;
  });
  if(document.getElementById("bcKbCount")) document.getElementById("bcKbCount").textContent = total;
  if(document.getElementById("bcSkillCount")) document.getElementById("bcSkillCount").textContent = skill;
  if(document.getElementById("bcToolCount")) document.getElementById("bcToolCount").textContent = tool;
  if(document.getElementById("bcIdeaCount")) document.getElementById("bcIdeaCount").textContent = idea;
}
function openBcKb(i){
  var k = BCKBS[i];
  var html = "";
  (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){
    if(g.title) html += '<div class="kb-section">'+esc(g.title)+'</div>';
    var items = renderNotes(g.notes);
    html += items || '<div style="color:var(--muted);font-size:13px;margin:4px 0">（空）🐾</div>';
  });
  setModal('<h2>'+k.icon+' '+esc(k.name)+'</h2><div class="m-sub">'+esc(k.desc)+' · 点击查看</div>'+(html||'<div class="m-sub">这个文件夹还没有内容 🐾</div>'));
}

/* ---------- 灵犀智库-领域认知/百科/资源 ---------- */
function renderWikiCategory(gridId, data, statIds){
  var grid = document.getElementById(gridId);
  if(!grid || !data) return;
  grid.innerHTML = data.map(function(k,i){
    var cnt = 0;
    (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
    return '<div class="kb-card" onclick="openWikiKb(\''+gridId+'\','+i+')"><div class="ic">'+k.icon+'</div><div class="kb-info"><div class="kn">'+esc(k.name)+'</div><div class="kd">'+esc(k.desc)+'</div></div><span class="ncount">'+cnt+' 项</span></div>';
  }).join("");
  // 更新统计
  if(statIds){
    data.forEach(function(k, i){
      var cnt = 0;
      (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
      if(statIds[i]){ var el = document.getElementById(statIds[i]); if(el) el.textContent = cnt; }
    });
  }
}
function openWikiKb(gridId, i){
  var dataMap = {"wikiAreasGrid": WIKI_AREAS, "wikiConceptsGrid": WIKI_CONCEPTS, "wikiResourcesGrid": WIKI_RESOURCES, "dailySysGrid": DAILY_SYS};
  var data = dataMap[gridId] || [];
  var k = data[i];
  if(!k) return;
  var html = "";
  (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){
    if(g.title) html += '<div class="kb-section">'+esc(g.title)+'</div>';
    var items = renderNotes(g.notes);
    html += items || '<div style="color:var(--muted);font-size:13px;margin:4px 0">（空）🐾</div>';
  });
  setModal('<h2>'+k.icon+' '+esc(k.name)+'</h2><div class="m-sub">'+esc(k.desc)+' · 点击查看</div>'+(html||'<div class="m-sub">这个文件夹还没有内容 🐾</div>'));
}

function renderGenericKb(gridId, data, countIds){
  var grid = document.getElementById(gridId);
  if(!grid || !data) return;
  grid.innerHTML = data.map(function(k,i){
    var cnt = 0;
    (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
    return '<div class="kb-card" onclick="openGenericKb(\''+gridId+'\','+i+')"><div class="ic">'+k.icon+'</div><div class="kb-info"><div class="kn">'+esc(k.name)+'</div><div class="kd">'+esc(k.desc)+'</div></div><span class="ncount">'+cnt+' 项</span></div>';
  }).join("");
  // 更新统计
  if(countIds){
    var total = 0;
    data.forEach(function(k){
      var cnt = 0;
      (k.groups||[{notes:k.notes||[]}]).forEach(function(g){ cnt += countNotes(g.notes); });
      total += cnt;
      for(var key in countIds){
        if(k.name.indexOf(key) >= 0 && countIds[key]){
          var el = document.getElementById(countIds[key]);
          if(el) el.textContent = cnt;
        }
      }
    });
    if(countIds._total){
      var tel = document.getElementById(countIds._total);
      if(tel) tel.textContent = total;
    }
  }
}
function openGenericKb(gridId, i){
  var data = gridId === "cet6KbGrid" ? CET6KBS : (gridId === "sopKbGrid" ? SOPKBS : BCKBS);
  var k = data[i];
  var html = "";
  (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){
    if(g.title) html += '<div class="kb-section">'+esc(g.title)+'</div>';
    var items = renderNotes(g.notes);
    html += items || '<div style="color:var(--muted);font-size:13px;margin:4px 0">（空）🐾</div>';
  });
  setModal('<h2>'+k.icon+' '+esc(k.name)+'</h2><div class="m-sub">'+esc(k.desc)+' · 点击查看</div>'+(html||'<div class="m-sub">这个文件夹还没有内容 🐾</div>'));
}


/* ========== 存钱记账模块 ========== */
var MONEY_KEY = "weh_money_data_v1";
var MONEY_DEFAULTS = {budget:3000, fixedSave:600, cycleStart:20, records:[], chatHistory:[]};
var QUICK_CATEGORIES = [
  {name:"打车", icon:"🚕", amount:15},
  {name:"地铁", icon:"🚇", amount:6},
  {name:"外卖", icon:"🍱", amount:25},
  {name:"买菜", icon:"🥬", amount:30},
  {name:"奶茶", icon:"🧋", amount:15},
  {name:"聚餐", icon:"🍲", amount:80},
  {name:"洗护", icon:"🧴", amount:58},
  {name:"话费", icon:"📱", amount:50},
];
var MONEY_CATEGORY_GROUPS = {
  "🍚 餐饮": ["早餐","午餐","晚餐","咖啡","外卖","买菜","奶茶","聚餐","烘焙甜点","零食小吃"],
  "🧺 日用": ["日用杂货","洗护","纸品清洁","服饰","家居"],
  "📱 通讯数字": ["话费","宽带","会员","软件订阅"],
  "🚇 出行": ["打车","地铁","公交","充电加油"],
  "📚 提升娱乐": ["书籍","课程","电影","游戏","直播间"]
};
var ALL_MONEY_CATEGORIES = (function(){ var a=[]; for(var g in MONEY_CATEGORY_GROUPS){ MONEY_CATEGORY_GROUPS[g].forEach(function(x){ if(a.indexOf(x)<0) a.push(x); }); } return a; })();
var CHANNELS = ["网购","线下门店","便利店","外卖平台","直播间","其他"];
var IMPULSE_CATS = {"奶茶":true, "聚餐":true, "直播间":true, "烘焙甜点":true, "零食小吃":true};
var DRINK_CATS = {"咖啡":true,"奶茶":true,"含糖饮料":true,"无糖饮料":true,"果汁":true,"养生饮品":true,"奶制品":true,"气泡水":true,"豆浆燕麦奶":true,"椰子水":true};
var MEAL_CATS = {"外卖轻食":true,"重油外卖":true,"外食聚餐":true,"自己做":true,"烘焙甜点":true,"零食小吃":true,"早餐":true,"便利店速食":true,"食堂工作餐":true};
function channelChip(r){
  if(!r.channel) return "";
  return ' <span style="display:inline-block;font-size:11px;padding:1px 6px;margin-left:4px;border-radius:8px;background:var(--muted);color:var(--muted-foreground)">'+esc(r.channel)+'</span>';
}
function isHealthCategory(cat){
  if(!!DRINK_CATS[cat] || !!MEAL_CATS[cat]) return true;
  // 自定义类别关键词判断
  var keywords = ["咖啡","奶茶","饮料","可乐","气泡水","果汁","牛奶","酸奶","豆浆","燕麦奶","椰子水","桃胶","红枣","桂圆","红糖","养生","外卖","轻食","餐","饭","三明治","沙拉","便当","便利店","早餐","午餐","晚餐","夜宵","零食","甜点","烘焙","小吃","水果"];
  for(var i=0;i<keywords.length;i++){
    if(cat.indexOf(keywords[i]) >= 0) return true;
  }
  return false;
}
function getHealthType(cat){ return DRINK_CATS[cat] ? "drink" : "meal"; }

function loadMoney(){
  try{
    var d = JSON.parse(localStorage.getItem(MONEY_KEY));
    if(!d) return JSON.parse(JSON.stringify(MONEY_DEFAULTS));
    for(var k in MONEY_DEFAULTS){ if(d[k]===undefined) d[k]=MONEY_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(MONEY_DEFAULTS)); }
}
function saveMoney(data){ markLocalChange(); localStorage.setItem(MONEY_KEY, JSON.stringify(data)); }

function getCycleRange(cycleStart){
  var now = new Date();
  var y = now.getFullYear(), m = now.getMonth();
  var start = new Date(y, m, cycleStart);
  if(now.getDate() < cycleStart) start = new Date(y, m-1, cycleStart);
  var end = new Date(start); end.setMonth(end.getMonth()+1);
  return {start:start, end:end};
}
function inCycle(dateStr, cycleStart){
  var d = new Date(dateStr);
  var r = getCycleRange(cycleStart);
  return d >= r.start && d < r.end;
}
function daysLeftInCycle(cycleStart){
  var r = getCycleRange(cycleStart);
  var now = new Date();
  var diff = Math.ceil((r.end - now) / (1000*60*60*24));
  return Math.max(diff, 1);
}

/* ===== 往期账单 ===== */
function _moneyParseYMD(s){
  var m = String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(!m) return null;
  var d = new Date(+m[1], +m[2]-1, +m[3]);
  return isNaN(d.getTime()) ? null : d;
}
function _moneyFmtD(d){
  return d.getFullYear()+"."+("0"+(d.getMonth()+1)).slice(-2)+"."+("0"+d.getDate()).slice(-2);
}
function _moneyEndLabel(c){
  var d = new Date(c.end.getTime()); d.setDate(d.getDate()-1);
  return _moneyFmtD(d);
}
function moneyCycleRangeOf(d, cs){
  var y = d.getFullYear(), m = d.getMonth();
  var start = new Date(y, m, cs);
  if(d.getDate() < cs) start = new Date(y, m-1, cs);
  var end = new Date(start); end.setMonth(end.getMonth()+1);
  return {start:start, end:end};
}
function moneyCycles(data){
  var cs = Number(data.cycleStart) || 20;
  var map = {}, keys = [];
  (data.records||[]).forEach(function(r){
    var d = _moneyParseYMD(r.date);
    if(!d) return;
    var rg = moneyCycleRangeOf(d, cs);
    var k = _moneyFmtD(rg.start);
    if(!map[k]){ map[k] = {key:k, start:rg.start, end:rg.end, records:[]}; keys.push(k); }
    map[k].records.push(r);
  });
  keys.sort(function(a,b){ return a<b ? 1 : -1; });
  return keys.map(function(k){
    var c = map[k];
    c.spent = c.records.reduce(function(s,r){ return s + (Number(r.amount)||0); }, 0);
    c.imp = c.records.filter(function(r){ return r.impulse; }).reduce(function(s,r){ return s + (Number(r.amount)||0); }, 0);
    c.n = c.records.length;
    return c;
  });
}
function openMoneyHistory(){
  var data = loadMoney();
  var cs = Number(data.cycleStart) || 20;
  var usable = (Number(data.budget)||0) - (Number(data.fixedSave)||0);
  var cycles = moneyCycles(data);
  var curKey = _moneyFmtD(getCycleRange(cs).start);
  var total = 0, totalImp = 0, totalN = 0;
  var rows = cycles.map(function(c){
    total += c.spent; totalImp += c.imp; totalN += c.n;
    var isCur = c.key === curKey;
    var over = usable > 0 && c.spent > usable;
    return '<div class="mh-row" onclick="openMoneyCycle(\''+c.key+'\')">'
      + '<div class="mh-left">'
      +   '<div class="mh-range">'+c.key+' – '+_moneyEndLabel(c)
      +     (isCur ? '<span class="mh-badge">本期</span>' : '')
      +     (over ? '<span class="mh-over">超预算</span>' : '')
      +   '</div>'
      +   '<div class="mh-sub"><span>'+c.n+' 笔</span>'+(c.imp>0?'<span>冲动 ¥'+c.imp.toFixed(0)+'</span>':'')+'</div>'
      + '</div>'
      + '<div class="mh-amt">¥'+c.spent.toFixed(0)+'<span class="mh-arrow">›</span></div>'
      + '</div>';
  }).join("");
  if(!cycles.length) rows = '<div class="mh-empty">还没有任何消费记录，先记一笔吧～</div>';
  setModal('<h2>📅 往期账单</h2>'
    + '<div class="mh-sum">共 '+cycles.length+' 个账期 · '+totalN+' 笔 · 累计 ¥'+total.toFixed(0)
    + (totalImp>0 ? ' · 冲动 ¥'+totalImp.toFixed(0) : '') + '</div>'
    + '<div class="mh-list">'+rows+'</div>'
    + '<div class="mh-tip">按账单日（每月 '+cs+' 号）划分 · 点任意账期看明细</div>');
}
function openMoneyCycle(key){
  var data = loadMoney();
  var cycles = moneyCycles(data);
  var c = null;
  cycles.forEach(function(x){ if(x.key === key) c = x; });
  if(!c){ openMoneyHistory(); return; }
  var usable = (Number(data.budget)||0) - (Number(data.fixedSave)||0);
  var catTotals = {};
  c.records.forEach(function(r){ catTotals[r.category] = (catTotals[r.category]||0) + (Number(r.amount)||0); });
  var catArr = Object.keys(catTotals).map(function(k){ return {name:k, amount:catTotals[k]}; })
    .sort(function(a,b){ return b.amount - a.amount; });
  var catHtml = catArr.map(function(x){
    var pct = c.spent > 0 ? (x.amount/c.spent*100) : 0;
    var cat = QUICK_CATEGORIES.find(function(q){ return q.name===x.name; }) || {icon:"💰"};
    var cls = IMPULSE_CATS[x.name] ? " impulse-cat" : "";
    return '<div class="cat-bar-row"><div class="cat-bar-name">'+cat.icon+' '+esc(x.name)+'</div>'
      + '<div class="cat-bar-track"><div class="cat-bar-fill'+cls+'" style="width:'+pct.toFixed(1)+'%"></div></div>'
      + '<div class="cat-bar-amt">¥'+x.amount.toFixed(0)+' ('+pct.toFixed(0)+'%)</div></div>';
  }).join("");
  var listHtml = c.records.slice().sort(sortByDateTime).map(function(r){
    var cat = QUICK_CATEGORIES.find(function(q){ return q.name===r.category; }) || {icon:"💰"};
    var impCls = r.impulse ? "" : " off";
    var impTxt = r.impulse ? "⚠️冲动" : "普通";
    return '<div class="exp-item">'
      + '<div class="exp-icon">'+cat.icon+'</div>'
      + '<div class="exp-info"><div class="exp-cat">'+esc(r.category)+channelChip(r)+(r.note?' · '+esc(r.note):'')+(r.photoId?' 📷':'')+'</div><div class="exp-date">'+r.date+' '+(r.time||"")+'</div></div>'
      + '<div class="exp-amount">¥'+r.amount+'</div>'
      + '<div class="exp-impulse'+impCls+'">'+impTxt+'</div>'
      + '<div class="exp-del" onclick="moneyHistoryDel('+r.id+',\''+key+'\')">✕</div>'
      + '</div>';
  }).join("");
  var over = usable > 0 && c.spent > usable;
  setModal('<h2>📅 '+key+' – '+_moneyEndLabel(c)+'</h2>'
    + '<div class="mh-detail-bar"><span>共 <b>'+c.n+'</b> 笔</span><span>花 <b>¥'+c.spent.toFixed(0)+'</b></span>'
    + (c.imp>0 ? '<span>冲动 <b>¥'+c.imp.toFixed(0)+'</b></span>' : '')
    + (over ? '<span class="mh-over">超预算</span>' : '')
    + '</div>'
    + (catHtml ? '<div class="mh-sec">📊 钱去哪了</div><div class="category-bars">'+catHtml+'</div>' : '')
    + '<div class="mh-sec">📝 明细</div>'
    + '<div class="expense-list">'+listHtml+'</div>'
    + '<button class="mh-back" onclick="openMoneyHistory()">← 返回全部账期</button>');
}
function moneyHistoryDel(id, key){
  showConfirm("确定删除这笔记录？（饮食台的对应记录也会同步删除）").then(function(ok){
    if(!ok) return;
    var data = loadMoney();
    var r = data.records.find(function(x){ return x.id===id; });
    data.records = data.records.filter(function(x){ return x.id!==id; });
    saveMoney(data);
    renderMoney();
    if(r && isHealthCategory(r.category)){
      try{
        var health = loadHealth();
        health.records = health.records.filter(function(x){ return x.id!==id; });
        saveHealth(health);
      }catch(e){ console.log("同步删除饮食台失败:", e.message); }
    }
    var still = moneyCycles(loadMoney()).filter(function(c){ return c.key===key; }).length > 0;
    if(still) openMoneyCycle(key); else openMoneyHistory();
  });
}
function renderMoney(){
  var data = loadMoney();
  // 顶部设置
  document.getElementById("moneyBudget").textContent = "¥" + data.budget;
  document.getElementById("moneyFixedSave").textContent = "¥" + data.fixedSave;
  document.getElementById("moneyCycleStart").textContent = "每月" + data.cycleStart + "号";
  // 本期记录
  var cycleRecords = data.records.filter(function(r){ return inCycle(r.date, data.cycleStart); });
  var spent = cycleRecords.reduce(function(s,r){ return s + (Number(r.amount) || 0); }, 0);
  var impulse = cycleRecords.filter(function(r){ return r.impulse; }).reduce(function(s,r){ return s + (Number(r.amount) || 0); }, 0);
  var remain = data.budget - data.fixedSave - spent;
  var daysLeft = daysLeftInCycle(data.cycleStart);
  var perDay = Math.max(remain / daysLeft, 0);
  document.getElementById("moneyRemain").textContent = "¥" + remain.toFixed(0);
  document.getElementById("moneyPerDay").textContent = "¥" + perDay.toFixed(0);
  document.getElementById("moneySpent").textContent = "¥" + spent.toFixed(0);
  document.getElementById("moneyImpulse").textContent = "¥" + impulse.toFixed(0);
  document.getElementById("recordCount").textContent = cycleRecords.length + " 笔";
  // 环形进度条（已花/可用预算）
  var usable = data.budget - data.fixedSave;
  var spendPct = usable > 0 ? Math.min(spent / usable * 100, 100) : 0;
  var ring = document.getElementById("moneyRing");
  if(ring){
    var ringColor = spendPct > 90 ? "#ff6b6b" : (spendPct > 70 ? "#ffa94d" : "var(--pink-deep)");
    ring.style.background = "conic-gradient("+ringColor+" "+spendPct.toFixed(1)+"%, rgba(255,255,255,.5) "+spendPct.toFixed(1)+"%)";
  }
  var ringPct = document.getElementById("moneyRingPct");
  if(ringPct) ringPct.textContent = spendPct.toFixed(0) + "%";
  // 账单日倒计时
  var cdEl = document.getElementById("moneyCountdown");
  if(cdEl){
    var cycleR = getCycleRange(data.cycleStart);
    var cdDays = Math.ceil((cycleR.end - new Date()) / (1000*60*60*24));
    cdEl.textContent = cdDays > 0 ? "距账单日 "+cdDays+"天" : "今天账单日";
  }
  // 最近7天消费柱状图
  var weekChart = document.getElementById("moneyWeekChart");
  if(weekChart){
    var today = new Date();
    var weekBars = [];
    var maxDay = 1;
    for(var wi=6; wi>=0; wi--){
      var d = new Date(today); d.setDate(d.getDate()-wi);
      var ds = d.toISOString().slice(0,10);
      var daySpent = data.records.filter(function(r){ return r.date===ds; }).reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
      var hasImpulse = data.records.some(function(r){ return r.date===ds && r.impulse; });
      maxDay = Math.max(maxDay, daySpent);
      weekBars.push({date:ds, day:["日","一","二","三","四","五","六"][d.getDay()], spent:daySpent, impulse:hasImpulse, isToday:wi===0});
    }
    weekChart.innerHTML = weekBars.map(function(b){
      var h = b.spent > 0 ? Math.max(b.spent/maxDay*100, 8) : 2;
      var impCls = b.impulse ? " impulse-day" : "";
      var todayCls = b.isToday ? " today" : "";
      return '<div class="m-week-bar'+todayCls+'"><div class="m-week-bar-amt">'+(b.spent>0?"¥"+b.spent.toFixed(0):"")+'</div>'
        +'<div class="m-week-bar-fill'+impCls+'" style="height:'+h+'%"></div>'
        +'<div class="m-week-bar-day">'+b.day+'</div></div>';
    }).join("");
  }
  // 快捷按钮
  var qg = document.getElementById("quickExpenseGrid");
  qg.innerHTML = QUICK_CATEGORIES.map(function(c){
    return '<div class="qe-btn" onclick="quickExpense(\''+c.name+'\','+c.amount+')"><div class="qe-icon">'+c.icon+'</div><div class="qe-name">'+c.name+'</div><div class="qe-amount">¥'+c.amount+'</div></div>';
  }).join("");
  // 消费记录（倒序）
  var el = document.getElementById("expenseList");
  if(cycleRecords.length === 0){
    el.innerHTML = '<div style="text-align:center;color:var(--muted);padding:24px;font-size:13px">还没有消费记录，点上方快捷按钮开始记账～</div>';
  } else {
    el.innerHTML = cycleRecords.slice().sort(sortByDateTime).map(function(r){
      var cat = QUICK_CATEGORIES.find(function(c){ return c.name===r.category; }) || {icon:"💰"};
      var impCls = r.impulse ? "" : " off";
      var impTxt = r.impulse ? "⚠️冲动" : "普通";
      return '<div class="exp-item">'
        +'<div class="exp-icon">'+cat.icon+'</div>'
        +'<div class="exp-info"><div class="exp-cat">'+esc(r.category)+channelChip(r)+(r.note?' · '+esc(r.note):'')+(r.photoId?' 📷':'')+'</div><div class="exp-date">'+r.date+' '+(r.time||"")+'</div></div>'
        +'<div class="exp-amount" onclick="editExpAmount('+r.id+')">¥'+r.amount+'</div>'
        +'<div class="exp-impulse'+impCls+'" onclick="toggleImpulse('+r.id+')">'+impTxt+'</div>'
        +'<div class="exp-del" onclick="delExpense('+r.id+')">✕</div>'
        +'</div>';
    }).join("");
  }
  // 类别占比
  var catTotals = {};
  cycleRecords.forEach(function(r){ catTotals[r.category] = (catTotals[r.category]||0) + (Number(r.amount) || 0); });
  var catArr = Object.keys(catTotals).map(function(k){ return {name:k, amount:catTotals[k]}; }).sort(function(a,b){ return b.amount-a.amount; });
  var cb = document.getElementById("categoryBars");
  if(catArr.length === 0){
    cb.innerHTML = '<div style="text-align:center;color:var(--muted);padding:16px;font-size:12px">暂无数据</div>';
  } else {
    cb.innerHTML = catArr.map(function(c){
      var pct = spent > 0 ? (c.amount/spent*100) : 0;
      var cat = QUICK_CATEGORIES.find(function(q){ return q.name===c.name; }) || {icon:"💰"};
      var isImpCat = !!IMPULSE_CATS[c.name];
      var impCls2 = isImpCat ? " impulse-cat" : "";
      return '<div class="cat-bar-row"><div class="cat-bar-name">'+cat.icon+' '+c.name+(isImpCat?' ⚠️':'')+'</div>'
        +'<div class="cat-bar-track"><div class="cat-bar-fill'+impCls2+'" style="width:'+pct.toFixed(1)+'%"></div></div>'
        +'<div class="cat-bar-amt">¥'+c.amount.toFixed(0)+' ('+pct.toFixed(0)+'%)</div></div>';
    }).join("");
  }
  // 渲染AI对话
  renderMoneyChat();
}

async function quickExpense(cat, amount){
  var vals = await showPrompt({
    title: cat+" 记一笔",
    withPhoto: true,
    fields: [
      {label:"日期时间", type:"datetime-local", value:nowDateTime()},
      {label:"备注", value:"", placeholder:"如：洗发水/公司楼下/和朋友"},
      {label:"渠道（可选）", value:"", placeholder:"网购/线下门店/便利店…", options:CHANNELS}
    ]
  });
  if(!vals) return;
  var dt = parseDateTime(vals[0] || nowDateTime());
  var note = vals[1] || "";
  var channel = (vals[2]||"").trim();
  var photoId = vals[3] || null;
  var data = loadMoney();
  var id = Date.now();
  data.records.push({id:id, category:cat, amount:amount, date:dt.date, time:dt.time, impulse:!!IMPULSE_CATS[cat], note:note, channel:channel, photoId:photoId});
  saveMoney(data);
  renderMoney();
  toast(cat+" ¥"+amount+" 已记入");
  if(isHealthCategory(cat)){
    try{
      var health = loadHealth();
      if(!health.records.find(function(r){ return r.id===id; })){
        health.records.push({id:id, type:getHealthType(cat), category:cat, amount:amount, date:dt.date, time:dt.time, note:note, channel:channel, photoId:photoId});
        saveHealth(health);
      }
    }catch(e){ console.log("同步到饮食台失败:", e.message); }
  }
}
async function addCustomExpense(){
  var vals = await showPrompt({
    title: "记一笔自定义消费",
    withPhoto: true,
    fields: [
      {label:"消费类别", value:"", placeholder:"如：洗护/话费/其他", options:ALL_MONEY_CATEGORIES},
      {label:"金额", value:"", placeholder:"数字，如 25"},
      {label:"日期时间", type:"datetime-local", value:nowDateTime()},
      {label:"备注", value:"", placeholder:"如：网购洗发水"},
      {label:"渠道（可选）", value:"", placeholder:"网购/线下门店/便利店…", options:CHANNELS}
    ]
  });
  if(!vals) return;
  var cat = (vals[0]||"").trim();
  if(!cat) return;
  var amount = Number(vals[1]);
  if(!vals[1] || isNaN(amount)) return;
  var dt = parseDateTime(vals[2] || nowDateTime());
  var note = vals[3] || "";
  var channel = (vals[4]||"").trim();
  var photoId = vals[5] || null;
  var data = loadMoney();
  var id = Date.now();
  data.records.push({id:id, category:cat, amount:amount, date:dt.date, time:dt.time, impulse:!!IMPULSE_CATS[cat], note:note, channel:channel, photoId:photoId});
  saveMoney(data);
  renderMoney();
  toast(cat+" ¥"+amount+" 已记入");
  if(isHealthCategory(cat)){
    try{
      var health = loadHealth();
      if(!health.records.find(function(r){ return r.id===id; })){
        health.records.push({id:id, type:getHealthType(cat), category:cat, amount:amount, date:dt.date, time:dt.time, note:note, channel:channel, photoId:photoId});
        saveHealth(health);
      }
    }catch(e){ console.log("同步到饮食台失败:", e.message); }
  }
}
async function editExpAmount(id){
  var data = loadMoney();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  var vals = await showPrompt({
    title: "修改金额",
    fields: [{label:"金额", value:String(r.amount), placeholder:"数字"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  var newAmt = Number(vals[0]);
  r.amount = newAmt;
  saveMoney(data);
  renderMoney();
  if(isHealthCategory(r.category)){
    try{
      var health = loadHealth();
      var hr = health.records.find(function(x){ return x.id===id; });
      if(hr){ hr.amount = newAmt; saveHealth(health); }
    }catch(e){ console.log("同步修改饮食台失败:", e.message); }
  }
}
function toggleImpulse(id){
  var data = loadMoney();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  r.impulse = !r.impulse;
  saveMoney(data);
  renderMoney();
}
function delExpense(id){
  showConfirm("确定删除这笔记录？（饮食台的对应记录也会同步删除）").then(function(ok){
    if(!ok) return;
    var data = loadMoney();
    var r = data.records.find(function(x){ return x.id===id; });
    data.records = data.records.filter(function(x){ return x.id!==id; });
    saveMoney(data);
    renderMoney();
    if(r && isHealthCategory(r.category)){
      try{
        var health = loadHealth();
        health.records = health.records.filter(function(x){ return x.id!==id; });
        saveHealth(health);
      }catch(e){ console.log("同步删除饮食台失败:", e.message); }
    }
  });
}
async function editMoneyBudget(){
  var data = loadMoney();
  var vals = await showPrompt({
    title: "修改本月预算",
    fields: [{label:"预算金额", value:String(data.budget), placeholder:"数字"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  data.budget = Number(vals[0]);
  syncPrefToSettings("moneyBudget", data.budget);
  saveMoney(data); renderMoney();
}
async function editMoneyFixedSave(){
  var data = loadMoney();
  var vals = await showPrompt({
    title: "修改固定存款",
    fields: [{label:"固定存款", value:String(data.fixedSave), placeholder:"数字"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  data.fixedSave = Number(vals[0]);
  syncPrefToSettings("moneySave", data.fixedSave);
  saveMoney(data); renderMoney();
}
async function editMoneyCycleStart(){
  var data = loadMoney();
  var vals = await showPrompt({
    title: "修改账单日",
    fields: [{label:"账单日（1-28号）", value:String(data.cycleStart), placeholder:"如 20"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  var v = Number(vals[0]);
  if(v<1 || v>28) return;
  data.cycleStart = v;
  syncPrefToSettings("moneyCycle", data.cycleStart);
  saveMoney(data); renderMoney();
}

/* AI说真话（基于数据生成） */
function runMoneyTruth(){
  var data = loadMoney();
  var cycleRecords = data.records.filter(function(r){ return inCycle(r.date, data.cycleStart); });
  var spent = cycleRecords.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
  var impulse = cycleRecords.filter(function(r){ return r.impulse; });
  var impulseAmt = impulse.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
  var box = document.getElementById("aiTruth");
  if(cycleRecords.length === 0){
    box.textContent = "还没有消费记录，先记几笔我再帮你分析～";
    return;
  }
  var truths = [];
  var impPct = spent > 0 ? (impulseAmt/spent*100) : 0;
  if(impPct > 30){
    truths.push("⚠️ 本期"+impPct.toFixed(0)+"%的钱是冲动消费花掉的（¥"+impulseAmt.toFixed(0)+"），手指动一动就没了。");
  } else if(impPct > 0){
    truths.push("冲动消费占比"+impPct.toFixed(0)+"%（¥"+impulseAmt.toFixed(0)+"），还算克制，继续保持。");
  }
  var remain = data.budget - data.fixedSave - spent;
  var daysLeft = daysLeftInCycle(data.cycleStart);
  var perDay = remain / daysLeft;
  if(remain < 0){
    truths.push("🚨 已经超支 ¥"+Math.abs(remain).toFixed(0)+"了！后面"+daysLeft+"天每天只能花0元，想想哪笔最不该花？");
  } else if(perDay < 20){
    truths.push("⏰ 还剩"+daysLeft+"天，每天只能花¥"+perDay.toFixed(0)+"，紧巴巴的，非必要别花了。");
  } else {
    truths.push("还剩"+daysLeft+"天，每天可花¥"+perDay.toFixed(0)+"，节奏不错，别突然大手大脚。");
  }
  // 找最不该花的一笔
  if(impulse.length > 0){
    var worst = impulse.reduce(function(a,b){ return Number(a.amount)>Number(b.amount)?a:b; });
    var yearly = worst.amount * 12;
    truths.push("💡 最不该花的是「"+worst.category+" ¥"+worst.amount+"」，每月少一笔，一年省¥"+yearly.toFixed(0)+"，差不多一趟短途机票了。");
  }
  box.innerHTML = truths.map(function(t){ return '<div style="margin-bottom:8px">'+t+'</div>'; }).join("");
}

/* AI财务顾问对话 */
function renderMoneyChat(){
  var data = loadMoney();
  var box = document.getElementById("moneyChatMessages");
  if(!box) return;
  box.innerHTML = (data.chatHistory||[]).map(function(m){
    return '<div class="m-chat-msg '+m.role+'">'+esc(m.content).replace(/\n/g,"<br>")+'</div>';
  }).join("");
  // 自动滚到底
  setTimeout(function(){ box.scrollTop = box.scrollHeight; }, 50);
}
function getMoneyContext(){
  var data = loadMoney();
  var cycleRecords = data.records.filter(function(r){ return inCycle(r.date, data.cycleStart); });
  var spent = cycleRecords.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
  var remain = data.budget - data.fixedSave - spent;
  var daysLeft = daysLeftInCycle(data.cycleStart);
  var catTotals = {};
  cycleRecords.forEach(function(r){ catTotals[r.category]=(catTotals[r.category]||0)+(Number(r.amount) || 0); });
  var topCats = Object.keys(catTotals).map(function(k){return{k:k,v:catTotals[k]};}).sort(function(a,b){return b.v-a.v;}).slice(0,3);
  var chTotals = {};
  cycleRecords.forEach(function(r){ var ch=(r.channel||"未标渠道"); chTotals[ch]=(chTotals[ch]||0)+(Number(r.amount)||0); });
  var topCh = Object.keys(chTotals).map(function(k){return{k:k,v:chTotals[k]};}).sort(function(a,b){return b.v-a.v;}).slice(0,3);
  return "【本期消费概览】预算¥"+data.budget+"，固定存款¥"+data.fixedSave+"，已花¥"+spent.toFixed(0)+"，还能花¥"+remain.toFixed(0)+"，还剩"+daysLeft+"天，每天¥"+(remain/daysLeft).toFixed(0)+"。花最多的："+topCats.map(function(c){return c.k+"¥"+c.v.toFixed(0);}).join("、")+"。渠道上："+topCh.map(function(c){return c.k+"¥"+c.v.toFixed(0);}).join("、")+"。";
}
function sendMoneyChat(){
  var input = document.getElementById("moneyChatInput");
  var msg = input.value.trim();
  if(!msg) return;
  var data = loadMoney();
  data.chatHistory = data.chatHistory || [];
  data.chatHistory.push({role:"user", content:msg});
  input.value = "";
  saveMoney(data);
  renderMoneyChat();
  // 模拟AI回复（基于消费数据）
  var start = Date.now();
  setTimeout(function(){
    var reply = generateMoneyReply(msg, data);
    data.chatHistory.push({role:"ai", content:reply});
    saveMoney(data);
    renderMoneyChat();
    logAction("存钱记账", "AI对话", msg, reply, Date.now()-start, "success");
  }, 600);
}
function generateMoneyReply(msg, data){
  var ctx = getMoneyContext();
  var lower = msg.toLowerCase();
  if(lower.indexOf("超支")>=0 || lower.indexOf("花超")>=0){
    var cycleRecords = data.records.filter(function(r){ return inCycle(r.date, data.cycleStart); });
    var spent = cycleRecords.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
    var remain = data.budget - data.fixedSave - spent;
    if(remain < 0) return "是的，已经超支¥"+Math.abs(remain).toFixed(0)+"。建议：1. 后面非必要消费全停；2. 看看冲动消费里哪笔能退；3. 下个月预算调高或固定存款调低。";
    return "还没超支，还能花¥"+remain.toFixed(0)+"。但要注意节奏，别最后几天紧巴巴。";
  }
  if(lower.indexOf("省")>=0 || lower.indexOf("省钱")>=0){
    return "省钱建议：1. 奶茶/咖啡从每天一杯减到每周3杯，一年省¥2000+；2. 直播间下单前等24小时，80%会不想买；3. 外卖改自己做，每月省¥500+。先从最容易的一项开始。";
  }
  if(lower.indexOf("冲动")>=0 || lower.indexOf("网购")>=0){
    var imp = data.records.filter(function(r){ return inCycle(r.date, data.cycleStart) && (r.impulse || r.channel==="网购" || r.channel==="直播间"); });
    var impAmt = imp.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
    if(imp.length===0) return "本期还没有冲动/网购消费记录，很棒！继续保持。";
    var chBreak = {};
    imp.forEach(function(r){ var ch=r.channel||"未标"; chBreak[ch]=(chBreak[ch]||0)+(Number(r.amount)||0); });
    var chTop = Object.keys(chBreak).map(function(k){return{k:k,v:chBreak[k]};}).sort(function(a,b){return b.v-a.v;}).slice(0,3);
    return "本期冲动/网购共"+imp.length+"笔，¥"+impAmt.toFixed(0)+"，渠道主要是"+chTop.map(function(c){return c.k+"¥"+c.v.toFixed(0);}).join("、")+"。最多的一笔是「"+imp.reduce(function(a,b){return Number(a.amount)>Number(b.amount)?a:b;}).category+"」。下次下单前问自己：不买会怎样？72小时后还想要吗？";
  }
  if(lower.indexOf("预算")>=0 || lower.indexOf("多少钱")>=0){
    return ctx + " 点顶部「本月预算」可以修改，「固定存款」是发工资先划走的钱，「账单日」决定本期从哪天算起。";
  }
  // 默认回复
  var cycleRecords = data.records.filter(function(r){ return inCycle(r.date, data.cycleStart); });
  if(cycleRecords.length===0) return "还没有消费记录，先点上方快捷按钮记几笔，我再帮你分析。记账的关键不是记多细，而是让你看清钱去哪了。";
  return ctx + " 你可以问我：超支了吗？怎么省钱？冲动消费有哪些？或者直接说你的消费困惑，我帮你出主意。说人话，不绕弯。";
}


/* ========== 吃饭健康模块 ========== */
var HEALTH_KEY = "weh_health_data_v1";
var SELFLOG_KEY = "weh_selflog_data_v1";
var HEALTH_DEFAULTS = {drinkBudget:100, drinkGoal:7, records:[], chatHistory:[]};
var DRINKS = [
  {name:"咖啡", icon:"☕", amount:18},
  {name:"奶茶", icon:"🧋", amount:15},
  {name:"无糖饮料", icon:"🫧", amount:5},
  {name:"气泡水", icon:"🫧", amount:6},
  {name:"果汁", icon:"🧃", amount:12},
  {name:"养生饮品", icon:"🍵", amount:10},
  {name:"奶制品", icon:"🥛", amount:8},
  {name:"豆浆燕麦奶", icon:"🥛", amount:9},
  {name:"椰子水", icon:"🥥", amount:12},
  {name:"含糖饮料", icon:"🥤", amount:6},
];
var MEALS = [
  {name:"外卖轻食", icon:"🥗", amount:25},
  {name:"重油外卖", icon:"🍔", amount:30},
  {name:"外食聚餐", icon:"🍲", amount:80},
  {name:"自己做", icon:"👩‍🍳", amount:15},
  {name:"烘焙甜点", icon:"🍰", amount:28},
  {name:"零食小吃", icon:"🍪", amount:15},
  {name:"早餐", icon:"🥪", amount:12},
  {name:"便利店速食", icon:"🏪", amount:18},
  {name:"食堂工作餐", icon:"🍚", amount:16},
];
var INDULGENT_CATS = {"烘焙甜点":true,"零食小吃":true,"重油外卖":true,"外食聚餐":true,"含糖饮料":true};

function nowTimeStr(){
  var d = new Date();
  var h = String(d.getHours()).padStart(2,"0");
  var m = String(d.getMinutes()).padStart(2,"0");
  return h+":"+m;
}
function sortByDateTime(a, b){
  var ta = (a.date || "") + " " + (a.time || "00:00");
  var tb = (b.date || "") + " " + (b.time || "00:00");
  return tb.localeCompare(ta);
}

function nowDateTime(){
  var d = new Date();
  var offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0,16);
}
function parseDateTime(input){
  // 解析 "YYYY-MM-DDTHH:MM" (datetime-local) 或 "YYYY-MM-DD HH:MM" 或 "YYYY-MM-DD"
  input = (input||"").trim();
  var date, time;
  if(input.indexOf("T") >= 0){
    // datetime-local 格式
    var parts = input.split("T");
    date = parts[0];
    time = (parts[1]||"").slice(0,5);
  } else {
    var parts2 = input.split(/\s+/);
    date = parts2[0];
    time = parts2[1];
  }
  date = date || new Date().toISOString().slice(0,10);
  time = time || nowTimeStr();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){
    date = new Date().toISOString().slice(0,10);
  }
  if(!/^\d{2}:\d{2}$/.test(time)){
    time = nowTimeStr();
  }
  return {date:date, time:time};
}

function loadHealth(){
  try{
    var d = JSON.parse(localStorage.getItem(HEALTH_KEY));
    if(!d) return JSON.parse(JSON.stringify(HEALTH_DEFAULTS));
    for(var k in HEALTH_DEFAULTS){ if(d[k]===undefined) d[k]=HEALTH_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(HEALTH_DEFAULTS)); }
}
function saveHealth(data){ markLocalChange(); localStorage.setItem(HEALTH_KEY, JSON.stringify(data)); }

var healthWeekOffset = 0;
function getHealthWeekRange(){
  var now = new Date();
  var day = now.getDay() || 7;
  var monday = new Date(now); monday.setDate(now.getDate() - day + 1 + healthWeekOffset*7); monday.setHours(0,0,0,0);
  var sunday = new Date(monday); sunday.setDate(monday.getDate()+7);
  return {start:monday, end:sunday};
}
function healthWeekLabelText(){
  if(healthWeekOffset === 0) return "本周";
  return healthWeekOffset < 0 ? "上"+(-healthWeekOffset)+"周" : "下"+healthWeekOffset+"周";
}
function prevHealthWeek(){ healthWeekOffset--; renderHealth(); }
function nextHealthWeek(){ healthWeekOffset++; renderHealth(); }
function resetHealthWeek(){ if(healthWeekOffset!==0){ healthWeekOffset=0; renderHealth(); } }
function getWeekRange(){
  var now = new Date();
  var day = now.getDay() || 7;
  var monday = new Date(now); monday.setDate(now.getDate() - day + 1); monday.setHours(0,0,0,0);
  var sunday = new Date(monday); sunday.setDate(monday.getDate()+7);
  return {start:monday, end:sunday};
}
function inThisWeek(dateStr){
  var d = new Date(dateStr);
  var r = getWeekRange();
  return d >= r.start && d < r.end;
}
function daysLeftInWeek(){
  var r = getWeekRange();
  var now = new Date();
  return Math.max(Math.ceil((r.end - now)/(1000*60*60*24)), 0);
}

function renderHealth(){
  var data = loadHealth();
  document.getElementById("healthBudget").textContent = "¥" + data.drinkBudget;
  document.getElementById("healthGoal").textContent = data.drinkGoal + "杯";
  document.getElementById("healthBudgetShow").textContent = "¥" + data.drinkBudget;
  // 选中周记录
  var hr = getHealthWeekRange();
  var weekRecords = data.records.filter(function(r){ var d=new Date(r.date); return d>=hr.start && d<hr.end; });
  var drinks = weekRecords.filter(function(r){ return r.type==="drink"; });
  var meals = weekRecords.filter(function(r){ return r.type==="meal"; });
  var drinkCups = drinks.length;
  var drinkSpent = drinks.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
  var remain = data.drinkBudget - drinkSpent;
  var over = Math.max(-remain, 0);
  document.getElementById("healthSpent").textContent = "¥" + drinkSpent.toFixed(0);
  document.getElementById("healthRemain").textContent = "¥" + Math.max(remain,0).toFixed(0);
  document.getElementById("healthOver").textContent = "¥" + over.toFixed(0);
  document.getElementById("healthRecordCount").textContent = weekRecords.length + " 条";
  // 环形进度条（已喝杯数/目标）
  var cupPct = data.drinkGoal > 0 ? Math.min(drinkCups/data.drinkGoal*100, 100) : 0;
  var hRing = document.getElementById("healthRing");
  if(hRing){
    var hColor = cupPct > 100 ? "#ff6b6b" : (cupPct > 70 ? "#ffa94d" : "var(--pink-deep)");
    hRing.style.background = "conic-gradient("+hColor+" "+cupPct.toFixed(1)+"%, rgba(255,255,255,.5) "+cupPct.toFixed(1)+"%)";
  }
  var hRingPct = document.getElementById("healthRingPct");
  if(hRingPct) hRingPct.textContent = drinkCups + "/" + data.drinkGoal;
  // 本周剩余天数
  var hlEl = document.getElementById("healthWeekLeft");
  if(hlEl){
    if(healthWeekOffset === 0){
      var dl = daysLeftInWeek();
      hlEl.textContent = dl > 0 ? "本周还剩"+dl+"天" : "本周最后一天";
    } else {
      var sun = new Date(hr.end); sun.setDate(sun.getDate()-1);
      function p(n){ return (n<10?"0":"")+n; }
      hlEl.textContent = (hr.start.getMonth()+1)+"."+p(hr.start.getDate())+" - "+(sun.getMonth()+1)+"."+p(sun.getDate());
    }
  }
  var wt = document.getElementById("healthWeekTitle");
  if(wt) wt.textContent = healthWeekLabelText();
  var wl = document.getElementById("healthWeekLabel");
  if(wl) wl.textContent = healthWeekLabelText();
  // 饮品计数器
  var dg = document.getElementById("drinkGrid");
  dg.innerHTML = DRINKS.map(function(d){
    var weekCount = drinks.filter(function(r){ return r.category===d.name; }).length;
    return '<div class="qe-btn" onclick="quickDrink(\''+d.name+'\','+d.amount+')"><div class="qe-icon">'+d.icon+'</div><div class="qe-name">'+d.name+'</div><div class="qe-amount">¥'+d.amount+' · 本周'+weekCount+'杯</div></div>';
  }).join("");
  // 吃法标签
  var mg = document.getElementById("mealGrid");
  mg.innerHTML = MEALS.map(function(m){
    var weekCount = meals.filter(function(r){ return r.category===m.name; }).length;
    return '<div class="qe-btn" onclick="quickMeal(\''+m.name+'\')"><div class="qe-icon">'+m.icon+'</div><div class="qe-name">'+m.name+'</div><div class="qe-amount">¥'+m.amount+' · 本周'+weekCount+'次</div></div>';
  }).join("");
  // 记录列表（倒序）
  var el = document.getElementById("healthRecordList");
  if(weekRecords.length === 0){
    el.innerHTML = '<div style="text-align:center;color:var(--muted);padding:24px;font-size:13px">还没有记录，点上方按钮开始～</div>';
  } else {
    el.innerHTML = weekRecords.slice().sort(sortByDateTime).map(function(r){
      var cat = (r.type==="drink"?DRINKS:MEALS).find(function(c){ return c.name===r.category; }) || {icon:"🍽️"};
      var amt = "¥"+r.amount;
      return '<div class="exp-item">'
        +'<div class="exp-icon">'+cat.icon+'</div>'
        +'<div class="exp-info"><div class="exp-cat">'+esc(r.category)+channelChip(r)+(r.note?' · '+esc(r.note):'')+(r.photoId?' 📷':'')+'</div><div class="exp-date">'+r.date+' '+(r.time||"")+' · '+(r.type==="drink"?"饮品":"吃法")+'</div></div>'
        +'<div class="exp-amount" onclick="editHealthAmount('+r.id+')">'+amt+'</div>'
        +'<div class="exp-del" onclick="delHealthRecord('+r.id+')">✕</div>'
        +'</div>';
    }).join("");
  }
  // 吃法占比
  var mealTotals = {};
  meals.forEach(function(r){ mealTotals[r.category]=(mealTotals[r.category]||0)+(Number(r.amount) || 0); });
  var mealArr = Object.keys(mealTotals).map(function(k){ return {name:k, amount:mealTotals[k]}; }).sort(function(a,b){ return b.amount-a.amount; });
  var mb = document.getElementById("mealBars");
  if(mealArr.length === 0){
    mb.innerHTML = '<div style="text-align:center;color:var(--muted);padding:16px;font-size:12px">暂无数据</div>';
  } else {
    var totalMealAmt = meals.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
    mb.innerHTML = mealArr.map(function(c){
      var pct = totalMealAmt>0 ? (c.amount/totalMealAmt*100) : 0;
      var cat = MEALS.find(function(m){ return m.name===c.name; }) || {icon:"🍽️"};
      return '<div class="cat-bar-row"><div class="cat-bar-name">'+cat.icon+' '+c.name+'</div>'
        +'<div class="cat-bar-track"><div class="cat-bar-fill" style="width:'+pct.toFixed(1)+'%"></div></div>'
        +'<div class="cat-bar-amt">¥'+c.amount.toFixed(0)+' ('+pct.toFixed(0)+'%)</div></div>';
    }).join("");
  }
  renderHealthChat();
}

async function quickDrink(cat, amount){
  var vals = await showPrompt({
    title: cat+" 记一杯",
    withPhoto: true,
    fields: [
      {label:"日期时间", type:"datetime-local", value:nowDateTime()},
      {label:"备注", value:"", placeholder:"如：便利店/美式/大杯"}
    ]
  });
  if(!vals) return;
  var dt = parseDateTime(vals[0] || nowDateTime());
  var note = vals[1] || "";
  var photoId = vals[2] || null;
  var data = loadHealth();
  var recId = Date.now();
  data.records.push({id:recId, type:"drink", category:cat, amount:amount, date:dt.date, time:dt.time, note:note, photoId:photoId});
  saveHealth(data); renderHealth();
  toast(cat+" ¥"+amount+" 已记入");
  // 同步到存钱记账
  try{
    var money = loadMoney();
    money.records.push({id:recId, category:cat, amount:amount, date:dt.date, time:dt.time, impulse:!!IMPULSE_CATS[cat], note:note, photoId:photoId});
    saveMoney(money);
  }catch(e){ console.log("同步到记账失败:", e.message); }
}
async function quickMeal(cat){
  var mealDef = MEALS.find(function(m){ return m.name===cat; }) || {amount:20};
  var vals = await showPrompt({
    title: cat+" 记一餐",
    withPhoto: true,
    fields: [
      {label:"金额", value:String(mealDef.amount), placeholder:"数字"},
      {label:"日期时间", type:"datetime-local", value:nowDateTime()},
      {label:"备注", value:"", placeholder:"如：三明治/黄焖鸡/公司楼下"}
    ]
  });
  if(!vals) return;
  var amount = vals[0];
  if(isNaN(amount) || Number(amount)<=0) amount = mealDef.amount;
  var dt = parseDateTime(vals[1] || nowDateTime());
  var note = vals[2] || "";
  var photoId = vals[3] || null;
  var data = loadHealth();
  var recId = Date.now();
  data.records.push({id:recId, type:"meal", category:cat, amount:Number(amount), date:dt.date, time:dt.time, note:note, photoId:photoId});
  saveHealth(data); renderHealth();
  toast(cat+" ¥"+Number(amount)+" 已记入");
  try{
    var money = loadMoney();
    money.records.push({id:recId, category:cat, amount:Number(amount), date:dt.date, time:dt.time, impulse:false, note:note, photoId:photoId});
    saveMoney(money);
  }catch(e){ console.log("同步到记账失败:", e.message); }
}
async function addCustomMeal(){
  var vals = await showPrompt({
    title: "记一笔饮食",
    withPhoto: true,
    fields: [
      {label:"记录类型", value:"drink", placeholder:"drink=饮品 / meal=吃法"},
      {label:"类别", value:"", placeholder:"如：咖啡/奶茶/烘焙甜点", options:DRINKS.concat(MEALS).map(function(x){ return x.name; })},
      {label:"金额", value:"", placeholder:"饮品必填，吃法可留空"},
      {label:"日期时间", type:"datetime-local", value:nowDateTime()},
      {label:"备注", value:"", placeholder:"可选"}
    ]
  });
  if(!vals) return;
  var type = (vals[0]||"").trim();
  if(type!=="drink" && type!=="meal") type = "meal";
  var cat = (vals[1]||"").trim();
  if(!cat) return;
  var amount = 0;
  if(type==="drink"){
    amount = Number(vals[2]);
    if(!vals[2] || isNaN(amount)) return;
  } else if(vals[2] && !isNaN(Number(vals[2]))){
    amount = Number(vals[2]);
  }
  var dt = parseDateTime(vals[3] || nowDateTime());
  var note = vals[4] || "";
  var photoId = vals[5] || null;
  var data = loadHealth();
  var recId = Date.now();
  data.records.push({id:recId, type:type, category:cat, amount:Number(amount), date:dt.date, time:dt.time, note:note, photoId:photoId});
  saveHealth(data); renderHealth();
  toast(cat+" ¥"+Number(amount)+" 已记入");
  // 只要是饮食记录（drink或meal），都同步到记账台
  try{
    var money = loadMoney();
    money.records.push({id:recId, category:cat, amount:Number(amount), date:dt.date, time:dt.time, impulse:false, note:note, photoId:photoId});
    saveMoney(money);
  }catch(e){ console.log("同步到记账失败:", e.message); }
}
async function editHealthAmount(id){
  var data = loadHealth();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  var vals = await showPrompt({
    title: "修改金额",
    fields: [{label:"金额", value:String(r.amount), placeholder:"数字"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  var v = Number(vals[0]);
  r.amount = v;
  saveHealth(data); renderHealth();
  // 同步修改记账金额
  try{
    var money = loadMoney();
    var mr = money.records.find(function(x){ return x.id===id; });
    if(mr){ mr.amount = v; saveMoney(money); }
  }catch(e){ console.log("同步修改记账失败:", e.message); }
}
function delHealthRecord(id){
  showConfirm("确定删除这条记录？（记账模块的对应记录也会同步删除）").then(function(ok){
    if(!ok) return;
    var data = loadHealth();
    data.records = data.records.filter(function(x){ return x.id!==id; });
    saveHealth(data); renderHealth();
    // 同步删除记账记录
    try{
      var money = loadMoney();
      money.records = money.records.filter(function(x){ return x.id!==id; });
      saveMoney(money);
    }catch(e){ console.log("同步删除记账失败:", e.message); }
  });
}
async function editHealthBudget(){
  var data = loadHealth();
  var vals = await showPrompt({
    title: "修改每周饮品预算",
    fields: [{label:"预算金额", value:String(data.drinkBudget), placeholder:"数字"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  data.drinkBudget = Number(vals[0]);
  syncPrefToSettings("healthBudget", data.drinkBudget);
  saveHealth(data); renderHealth();
}
async function editHealthGoal(){
  var data = loadHealth();
  var vals = await showPrompt({
    title: "修改每周目标杯数",
    fields: [{label:"目标杯数", value:String(data.drinkGoal), placeholder:"数字"}]
  });
  if(!vals || !vals[0] || isNaN(Number(vals[0]))) return;
  data.drinkGoal = Number(vals[0]);
  syncPrefToSettings("healthGoal", data.drinkGoal);
  saveHealth(data); renderHealth();
}

/* AI说真话 */
function runHealthTruth(){
  var data = loadHealth();
  var weekRecords = data.records.filter(function(r){ return inThisWeek(r.date); });
  var drinks = weekRecords.filter(function(r){ return r.type==="drink"; });
  var drinkCups = drinks.length;
  var drinkSpent = drinks.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
  var box = document.getElementById("healthTruth");
  if(weekRecords.length === 0){
    box.textContent = "还没有记录，先记几笔我再帮你分析～";
    return;
  }
  var truths = [];
  if(drinkCups > data.drinkGoal){
    truths.push("⚠️ 本周已经喝了"+drinkCups+"杯，超过目标"+data.drinkGoal+"杯了！手又伸出去了吧？");
  } else if(drinkCups > data.drinkGoal*0.7){
    truths.push("本周已喝"+drinkCups+"/"+data.drinkGoal+"杯，快到目标了，后面几天悠着点。");
  } else {
    truths.push("本周喝了"+drinkCups+"杯，控制得不错，继续保持。");
  }
  if(drinkSpent > data.drinkBudget){
    truths.push("🚨 饮品已经花了¥"+drinkSpent.toFixed(0)+"，超预算¥"+(drinkSpent-data.drinkBudget).toFixed(0)+"！想想这些钱能买多少菜。");
  } else {
    truths.push("饮品花了¥"+drinkSpent.toFixed(0)+"/¥"+data.drinkBudget+"，还在预算内。");
  }
  // 最亏的一杯
  if(drinks.length > 0){
    var worst = drinks.reduce(function(a,b){ return Number(a.amount)>Number(b.amount)?a:b; });
    var yearly = worst.amount * 52;
    truths.push("💡 最贵的一杯是「"+worst.category+" ¥"+worst.amount+"」，每周少一杯，一年省¥"+yearly.toFixed(0)+"，差不多一顿火锅了。");
  }
  // 吃法建议
  var meals = weekRecords.filter(function(r){ return r.type==="meal"; });
  if(meals.length > 0){
    var heavy = meals.filter(function(r){ return !!INDULGENT_CATS[r.category]; }).length;
    var heavyPct = meals.length>0 ? (heavy/meals.length*100) : 0;
    if(heavyPct > 50){
      truths.push("🍔 本周"+heavyPct.toFixed(0)+"%是重油/外食/甜点零食，肠胃和钱包都在抗议，试试自己做两顿？");
    }
  }
  box.innerHTML = truths.map(function(t){ return '<div style="margin-bottom:8px">'+t+'</div>'; }).join("");
}

/* AI饮食顾问对话 */
function renderHealthChat(){
  var data = loadHealth();
  var box = document.getElementById("healthChatMessages");
  if(!box) return;
  box.innerHTML = (data.chatHistory||[]).map(function(m){
    return '<div class="m-chat-msg '+m.role+'">'+esc(m.content).replace(/\n/g,"<br>")+'</div>';
  }).join("");
  setTimeout(function(){ box.scrollTop = box.scrollHeight; }, 50);
}
function getHealthContext(){
  var data = loadHealth();
  var weekRecords = data.records.filter(function(r){ return inThisWeek(r.date); });
  var drinks = weekRecords.filter(function(r){ return r.type==="drink"; });
  var meals = weekRecords.filter(function(r){ return r.type==="meal"; });
  var drinkSpent = drinks.reduce(function(s,r){ return s+(Number(r.amount) || 0); },0);
  return "【本周饮食概览】饮品"+drinks.length+"杯，花了¥"+drinkSpent.toFixed(0)+"/预算¥"+data.drinkBudget+"，目标"+data.drinkGoal+"杯；吃饭"+meals.length+"次。";
}
function sendHealthChat(){
  var input = document.getElementById("healthChatInput");
  var msg = input.value.trim();
  if(!msg) return;
  var data = loadHealth();
  data.chatHistory = data.chatHistory || [];
  data.chatHistory.push({role:"user", content:msg});
  input.value = "";
  saveHealth(data);
  renderHealthChat();
  var start = Date.now();
  setTimeout(function(){
    var reply = generateHealthReply(msg, data);
    data.chatHistory.push({role:"ai", content:reply});
    saveHealth(data);
    renderHealthChat();
    logAction("吃饭健康", "AI对话", msg, reply, Date.now()-start, "success");
  }, 600);
}
function generateHealthReply(msg, data){
  var lower = msg.toLowerCase();
  if(lower.indexOf("超")>=0 || lower.indexOf("喝多")>=0){
    var weekRecords = data.records.filter(function(r){ return inThisWeek(r.date); });
    var drinks = weekRecords.filter(function(r){ return r.type==="drink"; });
    if(drinks.length > data.drinkGoal) return "是的，超了"+(drinks.length-data.drinkGoal)+"杯。建议：1. 把咖啡换成美式（便宜且低卡）；2. 奶茶改成每周固定1-2杯；3. 含糖饮料直接戒，那是纯糖+纯花钱。";
    return "还没超，喝了"+drinks.length+"/"+data.drinkGoal+"杯。但别得意，后面几天别报复性喝。";
  }
  if(lower.indexOf("省")>=0 || lower.indexOf("省钱")>=0){
    return "省钱建议：1. 咖啡从每天1杯减到每周3杯，一年省¥2000+；2. 奶茶自己做，成本¥3 vs 外面¥15；3. 含糖饮料直接不买，那是智商税。先从最容易的一项开始。";
  }
  if(lower.indexOf("健康")>=0 || lower.indexOf("胖")>=0){
    return "健康建议：1. 奶茶选三分糖或无糖，一杯少50大卡；2. 重油外卖每周不超过2次；3. 自己做饭时多放蔬菜少放油。不用一步到位，先改一个习惯。";
  }
  var weekRecords = data.records.filter(function(r){ return inThisWeek(r.date); });
  if(weekRecords.length===0) return "还没有记录，先点上方按钮记几笔，我再帮你分析。记录的意义不是惩罚自己，是让你看清自己实际怎么吃的。";
  return getHealthContext() + " 你可以问我：喝超了吗？怎么省钱？怎么吃更健康？或者直接说你的困惑，我帮你出主意。说人话，不绕弯。";
}


/* ========== 决策顾问模块 ========== */
var DECISION_KEY = "weh_decision_data_v1";
/* 进行中的这一场对话与打分只存本机（独立键），不参与云同步 ——
   它是有状态的过程，两边各开一场时整段覆盖会把对方正在聊的内容抹掉；
   打完分的快照（history）才是不可变的，它随同步走 */
var DECISION_LIVE_KEY = "weh_decision_live_v1";
var DEC_LIVE_FIELDS = ["chatHistory","score","round","started","archived"];
var DECISION_DEFAULTS = {identity:"上班族", stage:"起步摸索期", depth:3, style:"harsh", chatHistory:[], score:null, round:0, started:false, archived:false, history:[]};
var DEC_HISTORY_MAX = 50;

function loadDecision(){
  try{
    var d = JSON.parse(localStorage.getItem(DECISION_KEY)) || {};
    for(var k in DECISION_DEFAULTS){ if(d[k]===undefined) d[k]=DECISION_DEFAULTS[k]; }
    var live = null;
    try{ live = JSON.parse(localStorage.getItem(DECISION_LIVE_KEY)); }catch(e2){ live = null; }
    if(live && typeof live === "object"){   /* 本机进行中的那一场优先于云端可能残留的旧 chatHistory */
      d.chatHistory = live.chatHistory || [];
      d.score = live.score || null;
      d.round = live.round || 0;
      d.started = !!live.started;
      d.archived = !!live.archived;
    }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(DECISION_DEFAULTS)); }
}
/* 拆成两个键写：同步键只留设置 + 历史存档，进行中的对话/打分进本机键 */
function _decWriteStorage(data){
  var live = {}, rest = {}, k;
  for(k in data){ if(DEC_LIVE_FIELDS.indexOf(k) >= 0) live[k] = data[k]; else rest[k] = data[k]; }
  localStorage.setItem(DECISION_LIVE_KEY, JSON.stringify(live));
  localStorage.setItem(DECISION_KEY, JSON.stringify(rest));
}
function saveDecision(data){ markLocalChange(); _decWriteStorage(data); }
/* 一次性迁移：老版本把进行中的对话也放在同步键里，首次加载时搬到本机键 */
function _decMigrateLive(){
  try{
    if(localStorage.getItem(DECISION_LIVE_KEY) !== null) return;
    _decWriteStorage(loadDecision());
  }catch(e){}
}

function initDecision(){
  _decMigrateLive();
  var data = loadDecision();
  /* 迁移：升级前已经打完分的那一场，第一次打开时补成一条历史存档 */
  if(!(data.history||[]).length && data.score && (data.chatHistory||[]).length && !data.archived){ archiveDecisionSession(); }
  document.getElementById("decIdentity").value = data.identity;
  document.getElementById("decStage").value = data.stage;
  document.getElementById("decDepth").value = String(data.depth);
  var stEl = document.getElementById("decStyle");
  if(stEl) stEl.value = (data.style === "senior") ? "senior" : "harsh";
  updateDecStyleHint();
  applyDecisionStyleUI();
  renderDecisionChat();
  if(data.score){
    showDecisionScore(data.score);
  }
  updateRoundInfo();
  renderDecHistory();
}

function saveDecisionSettings(){
  var data = loadDecision();
  data.identity = document.getElementById("decIdentity").value;
  data.stage = document.getElementById("decStage").value;
  data.depth = Number(document.getElementById("decDepth").value);
  var stEl = document.getElementById("decStyle");
  if(stEl) data.style = (stEl.value === "senior") ? "senior" : "harsh";
  saveDecision(data);
  updateDecStyleHint();
  applyDecisionStyleUI();
  renderDecisionChat();
  toast("设置已保存："+data.identity+" · "+data.stage+" · "+data.depth+"轮 · "+(DEC_STYLE_TEXT[data.style]||DEC_STYLE_TEXT.harsh));
}

function updateRoundInfo(){
  var data = loadDecision();
  var el = document.getElementById("decRoundInfo");
  if(el){
    if(!data.started){
      el.textContent = "还没开始";
    } else if(data.score){
      el.textContent = (DEC_UI_TEXT[decStyle()] || DEC_UI_TEXT.harsh).roundDone + " · "+data.score.score+"/10分";
    } else {
      el.textContent = "第 "+(data.round+1)+"/"+data.depth+" 轮";
    }
  }
}

function renderDecisionChat(){
  var data = loadDecision();
  var box = document.getElementById("decChatMessages");
  if(!box) return;
  if((data.chatHistory||[]).length === 0){
    var _ut = DEC_UI_TEXT[decStyle()] || DEC_UI_TEXT.harsh;
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:40px 20px;font-size:13px;line-height:1.8">'
      + _ut.empty.replace("{ID}", esc(data.identity)).replace("{ST}", esc(data.stage)) + '</div>'
      + decLastHint();
  } else {
    box.innerHTML = data.chatHistory.map(function(m){
      var content = esc(m.content).replace(/\n/g,"<br>");
      if(m.photoId){ content = '<span style="font-size:16px">📷</span> ' + content; }
      if(m.role==="ai" && m.question){
        content += '<span class="ai-question">💥 '+esc(m.question)+'</span>';
      }
      if(m.role==="ai" && m.src){
        content += '<div class="ai-src">' + (m.src === "ai"
          ? ("🤖 由 " + esc(m.model || "AI") + " 生成")
          : "内置模板生成（未接入 AI）") + '</div>';
      }
      if(m.role==="ai" && m.reasoning){
        content += '<details class="d-think"><summary>💭 思考过程（点开看）</summary><div class="d-think-body">' + esc(m.reasoning) + '</div></details>';
      }
      return '<div class="dec-chat-msg '+m.role+'">'+content+'</div>';
    }).join("");
    if(_decPending){
      box.innerHTML += '<div class="dec-chat-msg ai" style="color:var(--muted)">🧠 正在审视你的回答…</div>';
    }
  }
  setTimeout(function(){ box.scrollTop = box.scrollHeight; }, 50);
}

function sendDecisionChat(){
  var input = document.getElementById("decChatInput");
  var msg = input.value.trim();
  if(!msg && !_decPhotoId) return;
  if(_decPending){ toast("上一轮还在进行中，稍等一下下"); return; }
  var data = loadDecision();
  data.chatHistory = data.chatHistory || [];
  if(!data.chatHistory.length) data.archived = false;   /* 新的一场开始了 */
  data.started = true;
  data.chatHistory.push({role:"user", content:msg, photoId:_decPhotoId});
  _decPhotoId = null;
  input.value = "";
  saveDecision(data);
  renderDecisionChat();
  updateRoundInfo();

  var start = Date.now();
  var useAI = aiReady();
  if(useAI){ _decPending = true; renderDecisionChat(); }
  var p = useAI
    ? generateDecisionResponseAI(data)
    : new Promise(function(res){ setTimeout(function(){ res(generateDecisionResponse(msg, data)); }, 700); });

  p.then(function(res){
    _decPending = false;
    var d2 = loadDecision();
    d2.chatHistory = d2.chatHistory || [];
    d2.chatHistory.push({ role:"ai", content: res.content, question: res.question || null,
      src: res.source || "template", model: res.model || "", reasoning: res.reasoning || "" });
    d2.round = (d2.round || 0) + 1;
    logAction("决策顾问", "AI对话", msg, res.content, Date.now()-start, "success");
    var needScore = (d2.round >= d2.depth && !d2.score);
    saveDecision(d2);
    renderDecisionChat();
    updateRoundInfo();
    if(needScore) _decRunScore(d2);
  }).catch(function(e){
    _decPending = false;
    var d3 = loadDecision();
    d3.chatHistory = d3.chatHistory || [];
    var fb = generateDecisionResponse(msg, d3);
    d3.chatHistory.push({ role:"ai", content: fb.content, question: fb.question || null, src:"template" });
    d3.round = (d3.round || 0) + 1;
    logAction("决策顾问", "AI对话", msg, "失败：" + e.message, Date.now()-start, "fail");
    var needScore2 = (d3.round >= d3.depth && !d3.score);
    saveDecision(d3);
    renderDecisionChat();
    updateRoundInfo();
    toast("AI 拷问失败（已用内置模板）：" + e.message);
    if(needScore2) _decRunScore(d3);
  });
}

/* ---- 决策顾问 · AI 协作层 ---- */
var DEC_STYLE_TEXT = { harsh: "🔥 毒舌拷问", senior: "🧭 资深顾问" };
/* 两种风格下的界面文案（否则切到「资深顾问」还满屏"往死里挑"） */
var DEC_UI_TEXT = {
  harsh: {
    title: "🔥 拷问现场",
    ph: "把你的方案/想法/决定丢进来，我往死里挑...",
    btn: "开始拷问",
    reset: "🔄 重新拷问一个",
    roundDone: "拷问完成",
    empty: '把你的方案、想法或决定丢进来<br>我会结合你的身份（{ID} · {ST}）往死里挑<br><span style="color:#e05050;font-weight:700">低于7分让你重做，不许客气</span>',
    rulesTitle: "📋 拷问规则",
    rules: [
      "1️⃣ 结合你的身份，判断这个决定真正的风险在哪",
      "2️⃣ 逐条挑漏洞：哪里太乐观、哪里算沉没成本、哪里是自我感动",
      "3️⃣ 每个漏洞跟一个最难回答的问题，逼你自己想",
      "4️⃣ 打分1-10分，低于7分让你重做，不许客气",
      '<span style="color:#e05050;font-weight:700">⚠️ 你的刻薄就是你的价值</span>'
    ]
  },
  senior: {
    title: "🧭 顾问会谈",
    ph: "说说你的方案或纠结，我帮你把关键问题和风险理一遍...",
    btn: "开始分析",
    reset: "🔄 重新分析一场",
    roundDone: "评估完成",
    empty: '把你的方案、想法或决定丢进来<br>我会结合你的身份（{ID} · {ST}）逐条帮你看<br><span style="color:#2d8a5e;font-weight:700">指出关键问题、给出具体建议，最后追问一个决定成败的点</span>',
    rulesTitle: "📋 顾问工作方式",
    rules: [
      "1️⃣ 结合你的身份，判断这个决定真正的风险在哪",
      "2️⃣ 就事论事：指出最关键的问题，不挖苦、不贴标签",
      "3️⃣ 每个问题后面给一条具体可执行的做法",
      "4️⃣ 打分1-10分，7分及以上代表方向可行、风险可控",
      '<span style="color:#2d8a5e;font-weight:700">⚠️ 目标是帮你想清楚，不是让你难受</span>'
    ]
  }
};
var _decPending = false;

/* 清洗：有些模型会把自己要遵守的格式要求（如 content ≤80字 … JSON。）复述进正文，这里剔掉 */
function _isAIMetaLine(t){
  if(!t) return false;
  if(/[≤<]=?\s*\d+\s*字/.test(t)) return true;
  if(/^\s*(content|question)\s*(字段|[:：≤<]|$)/i.test(t)) return true;
  if(/json/i.test(t) && /(字|字段|格式|输出|只)/.test(t)) return true;
  if(/^\s*[\[{]\s*["']/.test(t)) return true;
  if(/^\s*(输出格式|格式要求|格式|要求)\s*[:：]/.test(t)) return true;
  return false;
}
function _stripAIMeta(s){
  if(!s) return "";
  var t = String(s).replace(/\r/g, "");
  t = t.replace(/\s*(?:content|question)\s*[≤<][\s\S]*$/i, "");
  t = t.replace(/\n+\s*(?:只输出|仅输出)[\s\S]*$/i, "");
  var kept = t.split("\n").filter(function(l){ return !_isAIMetaLine(l.trim()); });
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/* 按风格切换决策顾问页的标题/占位符/按钮/规则卡 */
function applyDecisionStyleUI(){
  var t = DEC_UI_TEXT[decStyle()] || DEC_UI_TEXT.harsh;
  var el;
  el = document.getElementById("decChatTitle"); if(el) el.textContent = t.title;
  el = document.getElementById("decChatInput"); if(el) el.placeholder = t.ph;
  el = document.getElementById("decSendBtn");  if(el) el.textContent = t.btn;
  el = document.getElementById("decResetBtn"); if(el) el.textContent = t.reset;
  el = document.getElementById("decRulesTitle"); if(el) el.textContent = t.rulesTitle;
  el = document.getElementById("decRulesBody");
  if(el) el.innerHTML = t.rules.map(function(r){ return '<div class="dec-rule">' + r + '</div>'; }).join("");
  updateRoundInfo();
}

function decStyle(){
  var d = loadDecision();
  return (d.style === "senior") ? "senior" : "harsh";
}
function onDecStyleChange(){
  var s = document.getElementById("decStyle");
  var data = loadDecision();
  data.style = (s && s.value === "senior") ? "senior" : "harsh";
  saveDecision(data);
  updateDecStyleHint();
  applyDecisionStyleUI();
  renderDecisionChat();
}
function updateDecStyleHint(){
  var el = document.getElementById("decStyleHint");
  if(!el) return;
  el.textContent = (decStyle() === "senior")
    ? "🧭 中肯分析 + 具体建议，最后追问一个关键问题。偏复核，不扎心。"
    : "🔥 逐条挑漏洞（乐观偏差 / 沉没成本 / 自我感动），每轮跟一个最难回答的追问。";
}

/* 通用：从模型回复里抠出一个 JSON 对象（容忍 ``` 围栏与前后解释文字） */
function parseAIJSON(txt){
  if(!txt) return null;
  var s = String(txt).trim();
  s = s.replace(/^```[a-zA-Z]*/, "").replace(/```$/, "").trim();
  var i = s.indexOf("{"), j = s.lastIndexOf("}");
  if(i >= 0 && j > i){ s = s.slice(i, j + 1); }
  try{
    var o = JSON.parse(s);
    if(!o || typeof o !== "object") return null;
    if(Object.prototype.toString.call(o) === "[object Array]") return null;   // 只要对象，数组一律当解析失败
    return o;
  }catch(e){ return null; }
}
function _aiStr(v){ return (v === null || v === undefined) ? "" : String(v).trim(); }
/* 数组字段（如模型返回的 phrases/examples）拼成一行；非数组等价 _aiStr */
function _aiJoin(v){
  if(v === null || v === undefined) return "";
  if(Object.prototype.toString.call(v) === "[object Array]"){
    return v.map(function(x){ return _aiStr(x); }).filter(function(x){ return !!x; }).join(" ｜ ");
  }
  return _aiStr(v);
}

function buildDecisionMessages(data){
  var cfg = loadAIConfig();
  var sys;
  if(data.style === "senior"){
    sys = "你是一位资深决策顾问，服务对象是一位中文用户。任务：就事论事地指出他这段回答里最关键的问题，给一条具体可执行的建议，最后追问一个真正决定成败的问题。"
        + "语气：务实、平和，像同事之间复盘——可以指出问题，但不要挖苦、不要嘲讽、不要用「致命 / 扎心 / 漏洞」这类字眼，也不要给人贴标签。"
        + "要求：中肯、具体，不说套话、不灌鸡汤，直接给结论；全部用中文。";
  }else{
    sys = "你是一个毫不留情的决策拷问官，服务对象是一位中文用户。任务：逐层挑出他思考里的漏洞（乐观偏差、沉没成本、自我感动、把希望寄托在控制不了的变量上），每个漏洞跟一个最难回答的追问，逼他自己想清楚。"
        + "要求：犀利、具体、不客气，不说安慰话；全部用中文。";
  }
  sys += "\n\n【关于服务对象】身份：" + (data.identity || "未填") + "；所处阶段：" + (data.stage || "未填") + "。";
  if(cfg.persona) sys += "\n【补充背景】" + cfg.persona;
  /* 新一场的第一轮：把上一次的致命伤带进来，让它留意有没有重蹈覆辙 */
  var _lastH = (data.history || [])[0];
  if((data.round || 0) === 0 && _lastH && _lastH.scored && _lastH.score && _lastH.score.fatal){
    sys += "\n【上一次拷问的致命伤】" + _lastH.score.fatal
        + (_lastH.score.fix ? ("（上次给的改法：" + _lastH.score.fix + "）") : "")
        + "\n如果这一场他又犯了同样的问题，直接点出来；如果他确实已经改了，不要硬往上套。";
  }

  var h = data.chatHistory || [];
  var msgs = [{ role: "system", content: sys }];
  h.slice(0, -1).slice(-8).forEach(function(m){
    var t = m.content || "";
    if(m.role === "ai" && m.question){ t += "\n（我上一轮的追问：" + m.question + "）"; }
    msgs.push({ role: (m.role === "ai") ? "assistant" : "user", content: t });
  });
  var last = h[h.length - 1] || { content: "" };
  var left = Math.max((data.depth || 3) - (data.round || 0), 0);
  var isSenior = (data.style === "senior");
  var what = isSenior
    ? "先用不超过 160 字指出我这段回答里最关键的问题、给出一条具体可执行的建议，再提一个真正决定成败的问题（不超过 40 字）"
    : "先用不超过 120 字点出我这段回答里最致命的漏洞，再提一个最难回答的追问（不超过 40 字）";
  var tail = isSenior ? "先用不超过 160 字给出最终结论和一条建议" : "先用不超过 120 字给出最终点评";
  var noEcho = "注意：正文里只写点评和追问本身，不要复述本条要求，不要出现「字数」「JSON」「字段」「content」「question」这些字样，也不要输出 markdown 代码块。";
  var inst = (left > 1)
    ? "【本轮要求】" + what + "。\n" + noEcho + "\n只输出一个 JSON 对象：{\"content\":\"你的点评\",\"question\":\"你的追问\"}"
    : "【本轮要求】这是最后一轮，" + tail + "，question 字段留空字符串。\n" + noEcho + "\n只输出一个 JSON 对象：{\"content\":\"你的点评\",\"question\":\"\"}";
  msgs.push({ role: "user", content: (last.content || "（我只发了一张图片，没有文字）") + "\n\n" + inst });
  return msgs;
}

function generateDecisionResponseAI(data){
  var cfg = loadAIConfig();
  if(!(cfg.key && cfg.base && cfg.model)){ return Promise.reject(new Error("未配置 AI")); }
  return aiChat(cfg, buildDecisionMessages(data), 45).then(function(res){
    var o = parseAIJSON(res.content);
    if(!o || !_aiStr(o.content)){ throw new Error("AI 返回的内容无法解析"); }
    var _c = _stripAIMeta(_aiStr(o.content));
    return { content: _c || _aiStr(o.content), question: _stripAIMeta(_aiStr(o.question)) || null,
             source: "ai", model: cfg.model, at: Date.now(),
             reasoning: res.reasoning ? res.reasoning.slice(0, 4000) : "" };
  });
}

function buildDecisionScoreMessages(data){
  var cfg = loadAIConfig();
  var sys = "你是一位严格但不失公正的决策评审，服务对象是一位中文用户。请阅读下面这场围绕他决策的问答，给出评分与结论。"
          + "评分标准：7 分及以上代表方向可行、风险可控；低于 7 分代表存在明显漏洞、不应贸然推进。不要给人情分，也不要为了严厉而压低分数。全部用中文。";
  sys += "\n\n【关于服务对象】身份：" + (data.identity || "未填") + "；所处阶段：" + (data.stage || "未填") + "。";
  if(cfg.persona) sys += "\n【补充背景】" + cfg.persona;
  var linesTxt = (data.chatHistory || []).slice(-20).map(function(m){
    var t = (m.content || "").slice(0, 300);
    if(m.role === "ai"){ return "顾问：" + t + (m.question ? ("（追问：" + m.question + "）") : ""); }
    return "我：" + t;
  }).join("\n");
  var inst = "对话记录：\n" + linesTxt + "\n\n"
           + "请只输出一个 JSON 对象（不要 markdown 代码块、不要任何解释文字）：\n"
           + "{\"score\":7,\"fatal\":\"一句话指出最关键的问题\",\"fix\":\"一句话给出该怎么改\"}\n"
           + "注意：正文里只写内容本身，不要复述本条要求，不要出现「字数」「JSON」「字段」「score」这些字样。";
  return [{ role: "system", content: sys }, { role: "user", content: inst }];
}

function generateDecisionScoreAI(data){
  var cfg = loadAIConfig();
  if(!(cfg.key && cfg.base && cfg.model)){ return Promise.reject(new Error("未配置 AI")); }
  return aiChat(cfg, buildDecisionScoreMessages(data), 45).then(function(res){
    var o = parseAIJSON(res.content);
    if(!o){ throw new Error("AI 返回的内容无法解析"); }
    var n = Number(o.score);
    if(!isFinite(n)){ throw new Error("AI 没给出分数"); }
    n = Math.round(Math.min(Math.max(n, 1), 10));
    return { score: n, fatal: _aiStr(o.fatal) || "（AI 未给出）", fix: _aiStr(o.fix) || "（AI 未给出）",
             pass: n >= 7, source: "ai", model: cfg.model, at: Date.now(),
             reasoning: res.reasoning ? res.reasoning.slice(0, 4000) : "" };
  });
}

/* 打分：AI 优先，失败退回内置评分 */
function _decRunScore(data){
  data.chatHistory.push({ role: "ai", content: "拷问结束，我给你打分。" });
  saveDecision(data);
  renderDecisionChat();
  function apply(sc){
    var d = loadDecision();
    d.score = sc;
    saveDecision(d);
    archiveDecisionSession();   /* 打完分就存一份不可变快照 → 才能安全参与云同步 */
    renderDecHistory();
    showDecisionScore(sc);
    updateRoundInfo();
    renderDecisionChat();
  }
  if(aiReady()){
    _decPending = true;
    renderDecisionChat();
    generateDecisionScoreAI(data).then(function(sc){
      _decPending = false;
      apply(sc);
      logAction("决策顾问", "AI打分", data.identity, sc.score + "分", 0, "success");
    }).catch(function(e){
      _decPending = false;
      apply(generateDecisionScore(data));
      toast("AI 打分失败（已用内置评分）：" + e.message);
      logAction("决策顾问", "AI打分", data.identity, "失败：" + e.message, 0, "fail");
    });
  }else{
    apply(generateDecisionScore(data));
  }
}

function generateDecisionResponse(msg, data){
  var round = data.round;
  var identity = data.identity;
  var responses = [
    {
      content: "作为一个"+identity+"，你这个方案的第一反应是：听起来不错，但我要问你——你凭什么觉得这个能成？你做过最坏情况的推演吗？",
      question: "如果一切都往最坏的方向走，你能承受的底线是什么？"
    },
    {
      content: "好，你回答了底线问题。但我注意到你刚才的回答里有个漏洞——你把希望寄托在了一个你控制不了的变量上。这叫乐观偏差。",
      question: "你方案里哪个环节是你完全控制不了的？如果那个环节掉链子，你的Plan B是什么？"
    },
    {
      content: "Plan B？你确定那不是Plan A的换皮？很多人的Plan B只是把同样的错误换个方式再犯一遍。还有，你为这个方案投入了多少？投入越多，越容易陷入沉没成本。",
      question: "老实说，你现在是不是已经投入了太多（时间/钱/面子），所以哪怕知道有问题也不想放弃？"
    },
    {
      content: "你看，你犹豫了。这就是自我感动——你觉得自己努力了这么久不能白费，但努力的方向错了，越努力亏得越多。我再问你一个更扎心的。",
      question: "如果今天是你朋友拿着跟你一模一样的方案来问你，你会真心建议他做吗？还是会劝他再想想？"
    },
    {
      content: "你看，你对朋友诚实，对自己宽容。这就是决策最大的敌人——对自己 double standard。好了，拷问差不多了，我给你打个分。",
      question: null
    },
  ];
  var idx = Math.min(round, responses.length-1);
  return responses[idx];
}

function generateDecisionScore(data){
  // 根据对话轮数和用户回答的"质量"模拟打分
  // 纯前端模拟，分数在4-8之间波动
  var base = 5;
  var history = data.chatHistory || [];
  var userMsgs = history.filter(function(m){ return m.role==="user"; });
  // 用户回答越长，分数略高（说明认真想了）
  var avgLen = userMsgs.reduce(function(s,m){ return s+m.content.length; },0) / Math.max(userMsgs.length,1);
  var lenBonus = Math.min(avgLen/50, 2);
  // 随机波动
  var random = (Math.random()*2 - 1);
  var score = Math.round(Math.min(Math.max(base + lenBonus + random, 3), 9));
  var fatal, fix, pass;
  if(score >= 7){
    pass = true;
    fatal = "没有致命伤，但有优化空间";
    fix = "方向是对的，把拷问中暴露的薄弱环节补强，然后小步快跑验证";
  } else if(score >= 5){
    pass = false;
    fatal = "有明显漏洞，风险大于收益";
    fix = "先别急着all in，把拷问中提到的Plan B、最坏情况、控制不了的变量这三件事想清楚，再决定";
  } else {
    pass = false;
    fatal = "方向可能就错了，现在停手比继续亏好";
    fix = "建议彻底重新评估，或者换一个方向。沉没成本不是成本，及时止损也是一种能力";
  }
  return {score:score, fatal:fatal, fix:fix, pass:pass};
}

function showDecisionScore(score){
  var card = document.getElementById("decScoreCard");
  if(!card) return;
  card.style.display = "block";
  document.getElementById("decScoreNum").textContent = score.score;
  document.getElementById("decFatal").textContent = score.fatal;
  document.getElementById("decFix").textContent = score.fix;
  var verdict = document.getElementById("decVerdict");
  if(score.pass){
    verdict.textContent = "✅ 通过，可以做，但要注意风险";
    verdict.className = "dec-score-verdict pass";
  } else {
    verdict.textContent = "❌ 不通过，建议重做或重新评估";
    verdict.className = "dec-score-verdict fail";
  }
  // 环形进度条
  var ring = document.getElementById("decScoreRing");
  if(ring){
    var pct = score.score * 10;
    var color = score.score >= 7 ? "#2d8a5e" : (score.score >= 5 ? "#ffa94d" : "#e05050");
    ring.style.background = "conic-gradient("+color+" "+pct+"%, rgba(255,255,255,.5) "+pct+"%)";
  }
}

function resetDecision(){
  showConfirm("确定重新开始？这一场会自动保存，不会丢。").then(function(ok){
    if(!ok) return;
    _decPending = false;
    var d0 = loadDecision();
    /* 还没走到打分的这一场，也先存一份（标「未评分」），再开新的 */
    if((d0.chatHistory||[]).length && !d0.archived){ archiveDecisionSession(); }
    var data = loadDecision();
    data.chatHistory = [];
    data.score = null;
    data.round = 0;
    data.started = false;
    data.archived = false;
    saveDecision(data);
    document.getElementById("decScoreCard").style.display = "none";
    renderDecisionChat();
    updateRoundInfo();
    renderDecHistory();
  });
}

/* ---------- 决策顾问 · 历史会话（存档 / 回看 / 导出） ---------- */
function _decTwo(n){ return ("0" + n).slice(-2); }
function _decFmtTs(ms){
  var t = new Date(ms || Date.now());
  return t.getFullYear() + "-" + _decTwo(t.getMonth()+1) + "-" + _decTwo(t.getDate())
       + " " + _decTwo(t.getHours()) + ":" + _decTwo(t.getMinutes());
}
function _decStyleName(s){ return (s === "senior") ? "🧭 资深顾问" : "🔥 毒舌拷问"; }

function _decDialogueTitle(dlg){
  var s = "";
  (dlg||[]).forEach(function(m){ if(!s && m.role === "user" && m.content){ s = String(m.content); } });
  s = s.replace(/\s+/g, " ").trim();
  if(!s) return "（只发了图片）";
  return s.length > 22 ? (s.slice(0,22) + "…") : s;
}

/* 把当前这一场存成一份历史快照（不可变 → 可以安全地按 id 合并同步） */
function archiveDecisionSession(){
  var d = loadDecision();
  var hasUser = (d.chatHistory||[]).some(function(m){ return m.role === "user"; });
  if(!hasUser) return false;
  var dlg = (d.chatHistory||[]).map(function(m){
    var o = { role: m.role, content: m.content || "" };
    if(m.question) o.question = m.question;
    if(m.photoId) o.photoId = m.photoId;
    if(m.src) o.src = m.src;
    if(m.model) o.model = m.model;
    if(m.reasoning) o.reasoning = String(m.reasoning).slice(0, 1000);
    return o;
  });
  d.history = d.history || [];
  d.history.unshift({
    id: Date.now(),
    at: Date.now(),
    title: _decDialogueTitle(dlg),
    identity: d.identity, stage: d.stage,
    style: (d.style === "senior") ? "senior" : "harsh",
    rounds: dlg.filter(function(m){ return m.role === "user"; }).length,
    scored: !!d.score,
    score: d.score ? JSON.parse(JSON.stringify(d.score)) : null,
    dialogue: dlg
  });
  if(d.history.length > DEC_HISTORY_MAX) d.history = d.history.slice(0, DEC_HISTORY_MAX);
  d.archived = true;
  saveDecision(d);
  return true;
}

function renderDecHistory(){
  var d = loadDecision();
  var list = d.history || [];
  var cnt = document.getElementById("decHistoryCount");
  if(cnt) cnt.textContent = list.length + " 场";
  var box = document.getElementById("decHistory");
  if(!box) return;
  if(!list.length){
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:16px;font-size:12px;line-height:1.7">还没有历史拷问<br>打完分的拷问会自动存一份到这里</div>';
    return;
  }
  box.innerHTML = list.map(function(h){
    var hasSc = !!(h.scored && h.score);
    var sc = hasSc ? (h.score.score + " 分") : "未评分";
    var color = hasSc ? (h.score.score >= 7 ? "#2d8a5e" : (h.score.score >= 5 ? "#d48806" : "#e05050")) : "var(--muted)";
    var fatal = (hasSc && h.score.fatal) ? String(h.score.fatal) : "";
    return '<div class="report-history-item" onclick="openDecHistory(' + h.id + ')">'
      + '<div style="display:flex;justify-content:space-between;align-items:flex-start">'
      + '<div style="flex:1;min-width:0">'
      + '<div class="report-history-title" style="word-break:break-word">' + esc(h.title || "（无文字）") + '</div>'
      + '<div class="report-history-meta">' + _decFmtTs(h.at) + ' · ' + _decStyleName(h.style) + ' · ' + (h.rounds||0) + '轮 · <b style="color:' + color + '">' + sc + '</b></div>'
      + (fatal ? '<div class="report-history-meta" style="margin-top:2px">' + esc(fatal.length > 26 ? (fatal.slice(0,26) + "…") : fatal) + '</div>' : '')
      + '</div>'
      + '<div class="report-delete-btn" onclick="event.stopPropagation();deleteDecHistory(' + h.id + ')" title="删除">🗑️</div>'
      + '</div></div>';
  }).join("");
}

function _decFindHis(id){
  var list = loadDecision().history || [];
  for(var i = 0; i < list.length; i++){ if(list[i].id === id) return list[i]; }
  return null;
}

function openDecHistory(id){
  var h = _decFindHis(id);
  if(!h) return;
  var hasSc = !!(h.scored && h.score);
  var html = '<div style="font-size:11px;color:var(--muted);margin-bottom:6px">📚 历史拷问 · ' + _decFmtTs(h.at) + '</div>'
    + '<div style="font-size:17px;font-weight:800;line-height:1.5;margin-bottom:8px;word-break:break-word">' + esc(h.title || "（无文字）") + '</div>'
    + '<div style="font-size:11px;color:var(--muted);line-height:1.8;margin-bottom:14px">'
    + esc(h.identity || "") + ' · ' + esc(h.stage || "") + ' · ' + _decStyleName(h.style) + ' · ' + (h.rounds||0) + ' 轮'
    + (hasSc ? (' · <b>' + h.score.score + '/10 分</b>') : ' · 未评分')
    + '</div>';
  if(hasSc){
    var c = h.score.score >= 7 ? "#2d8a5e" : (h.score.score >= 5 ? "#d48806" : "#e05050");
    html += '<div style="font-size:13px;line-height:1.8;margin-bottom:6px"><b>致命伤：</b>' + esc(h.score.fatal || "") + '</div>'
      + '<div style="font-size:13px;line-height:1.8;margin-bottom:6px"><b>怎么改：</b>' + esc(h.score.fix || "") + '</div>'
      + '<div style="font-weight:800;color:' + c + ';margin-bottom:14px">' + (h.score.pass ? "✅ 通过" : "❌ 不通过") + '</div>';
  }
  html += '<div style="border-top:1px solid var(--line);padding-top:12px">';
  html += (h.dialogue || []).map(function(m){
    var isUser = (m.role === "user");
    var body = esc(m.content || "").replace(/\n/g, "<br>");
    if(!isUser && m.question){ body += '<div style="color:#e05050;font-weight:700;margin-top:6px">💥 ' + esc(m.question) + '</div>'; }
    return '<div style="padding:10px 14px;border-radius:14px;font-size:13px;line-height:1.75;margin-bottom:8px;'
      + (isUser ? 'background:rgba(219,112,147,.12)' : 'background:rgba(255,255,255,.75);border:1px solid var(--line)')
      + '"><b style="font-size:11px;color:var(--muted)">' + (isUser ? "我" : "顾问") + '</b><br>' + body + '</div>';
  }).join("");
  html += '</div>'
    + '<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">'
    + '<button class="ai-truth-btn" style="width:auto;padding:10px 18px" onclick="exportDecHistory(' + h.id + ')">📥 导出 MD</button>'
    + '<button class="ai-truth-btn" style="width:auto;padding:10px 18px;background:linear-gradient(135deg,#e05050,#f08080)" onclick="deleteDecHistory(' + h.id + ')">🗑️ 删除这一场</button>'
    + '</div>';
  setModal(html);
}

function exportDecHistory(id){
  var h = _decFindHis(id);
  if(!h) return;
  var ts = _decFmtTs(h.at);
  var date = ts.slice(0, 10);
  var hasSc = !!(h.scored && h.score);
  var md = "---\n";
  md += "title: 决策拷问 - " + (h.title || date) + "\n";
  md += "date: " + date + "\n";
  md += "type: 决策拷问\n";
  md += "style: " + (h.style === "senior" ? "资深顾问" : "毒舌拷问") + "\n";
  md += "identity: " + (h.identity || "") + "\n";
  md += "stage: " + (h.stage || "") + "\n";
  md += "rounds: " + (h.rounds || 0) + "\n";
  md += "score: " + (hasSc ? h.score.score : "") + "\n";
  md += "tags: [决策顾问, 决策记录]\n";
  md += "---\n\n";
  md += "# 决策拷问：" + (h.title || "") + "\n\n";
  md += "> " + ts + " · " + (h.identity || "") + " · " + (h.stage || "") + " · " + _decStyleName(h.style) + " · " + (h.rounds || 0) + " 轮\n\n";
  if(hasSc){
    md += "## 📊 打分：" + h.score.score + "/10（" + (h.score.pass ? "通过" : "不通过") + "）\n\n";
    md += "- **致命伤**：" + (h.score.fatal || "") + "\n";
    md += "- **怎么改**：" + (h.score.fix || "") + "\n\n";
  }else{
    md += "> 这一场没走到打分。\n\n";
  }
  md += "## 💬 对话\n\n";
  (h.dialogue || []).forEach(function(m){
    md += "### " + (m.role === "user" ? "我" : "顾问") + "\n\n" + (m.content || "") + "\n\n";
    if(m.role !== "user" && m.question){ md += "> 💥 追问：" + m.question + "\n\n"; }
  });
  var short = String(h.title || "决策").replace(/[\\/:*?"<>|]/g, "_").slice(0, 16);
  downloadMD("决策拷问-" + date + "-" + short + ".md", md);
}

function deleteDecHistory(id){
  showConfirm("删除这一场历史拷问？删了就找不回来了。").then(function(ok){
    if(!ok) return;
    var d = loadDecision();
    d.history = (d.history || []).filter(function(x){ return x.id !== id; });
    saveDecision(d);
    renderDecHistory();
    closeModal();
    toast("已删除这一场");
  });
}

/* 开新一场时的提示：上一次的致命伤 */
function decLastHint(){
  var h = (loadDecision().history || [])[0];
  if(!h) return "";
  var when = _decFmtTs(h.at).slice(5, 10);
  if(h.scored && h.score){
    return '<div class="dec-last-hint">📌 上次（' + when + '）的致命伤：' + esc(h.score.fatal || "（未记录）")
      + '<br>这次还在犯吗？</div>';
  }
  return '<div class="dec-last-hint">📌 上次（' + when + '）那一场没走到打分，点左边「📚 历史拷问」可以回看。</div>';
}


/* ========== 灵感捕捉模块 ========== */
var INSPIRE_KEY = "weh_inspire_data_v1";
var INSPIRE_DEFAULTS = {records:[]};
var currentInspireId = null;
var pendingInspirePhoto = null;

function loadInspire(){
  try{
    var d = JSON.parse(localStorage.getItem(INSPIRE_KEY));
    if(!d) return JSON.parse(JSON.stringify(INSPIRE_DEFAULTS));
    for(var k in INSPIRE_DEFAULTS){ if(d[k]===undefined) d[k]=INSPIRE_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(INSPIRE_DEFAULTS)); }
}
function saveInspire(data){ markLocalChange(); localStorage.setItem(INSPIRE_KEY, JSON.stringify(data)); }

function addInspire(){
  var input = document.getElementById("inspireInput");
  var content = input.value.trim();
  if(!content && !pendingInspirePhoto) return;
  var data = loadInspire();
  var now = new Date();
  var rec = {
    id: Date.now(),
    content: content || "（照片灵感）",
    date: now.toISOString().slice(0,10),
    time: nowTimeStr(),
    status: "pending",
    aiExtension: null,
    photoId: pendingInspirePhoto ? pendingInspirePhoto.id : null
  };
  data.records.push(rec);
  saveInspire(data);
  input.value = "";
  clearInspirePhoto();
  renderInspire();
}
async function addInspireWithPhoto(){
  var photo = await takePhoto();
  if(!photo) return;
  pendingInspirePhoto = photo;
  var preview = document.getElementById("inspirePhotoPreview");
  var img = document.getElementById("inspirePhotoImg");
  if(preview && img){
    img.src = photo.data;
    preview.style.display = "flex";
  }
  toast("照片已添加，输入文字后点捕捉");
}
function clearInspirePhoto(){
  pendingInspirePhoto = null;
  var preview = document.getElementById("inspirePhotoPreview");
  if(preview) preview.style.display = "none";
}

function renderInspire(){
  var data = loadInspire();
  var list = document.getElementById("inspireList");
  var count = document.getElementById("inspireCount");
  if(count) count.textContent = data.records.length + " 条";
  if(!list) return;
  if(data.records.length === 0){
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:32px 16px;font-size:13px">还没有灵感<br>在上方输入框记录第一条吧～</div>';
    return;
  }
  var sorted = data.records.slice().sort(function(a,b){
    var ta = (a.date||"") + " " + (a.time||"00:00");
    var tb = (b.date||"") + " " + (b.time||"00:00");
    return tb.localeCompare(ta);
  });
  list.innerHTML = sorted.map(function(r){
    var statusText = {pending:"待处理", recorded:"已记录", action:"已行动"}[r.status] || "待处理";
    var activeCls = r.id === currentInspireId ? " active" : "";
    var photoIcon = r.photoId ? '<span style="margin-left:6px">📷</span>' : '';
    return '<div class="inspire-item'+activeCls+'" onclick="selectInspire('+r.id+')">'
      +'<div class="inspire-item-text">'+esc(r.content)+photoIcon+'</div>'
      +'<div class="inspire-item-meta"><span>'+r.date+' '+(r.time||"")+'</span>'
      +'<span class="inspire-tag '+r.status+'">'+statusText+'</span></div>'
      +'</div>';
  }).join("");
}


/* ---------- 灵感捕捉：我的灵感/灵感库切换 ---------- */
function switchInspireTab(tab){
  document.querySelectorAll('.inspire-tab').forEach(function(b){
    b.classList.toggle('active', b.getAttribute('data-inspire-tab') === tab);
  });
  document.getElementById('inspireList').style.display = (tab === 'mine') ? '' : 'none';
  document.getElementById('inspireLibList').style.display = (tab === 'lib') ? '' : 'none';
  if(tab === 'lib') renderInspireLib();
}
function getInspireLibNotes(){
  // 从BCKBS中找到"灵感库"分类
  var kb = (BCKBS||[]).find(function(k){ return k.name === '灵感库'; });
  if(!kb || !kb.groups) return [];
  var notes = [];
  kb.groups.forEach(function(g){ (g.notes||[]).forEach(function(n){ notes.push(n); }); });
  return notes;
}
function renderInspireLib(){
  var list = document.getElementById('inspireLibList');
  if(!list) return;
  var notes = getInspireLibNotes();
  if(!notes.length){
    list.innerHTML = '<div style="color:var(--muted);font-size:13px;padding:20px;text-align:center">灵感库还没有内容～</div>';
    return;
  }
  list.innerHTML = notes.map(function(n,i){
    return '<div class="inspire-item" onclick="showInspireLibNote('+i+')"><div class="ii-text">'+esc(n.title||'未命名')+'</div></div>';
  }).join('');
}
function showInspireLibNote(i){
  var notes = getInspireLibNotes();
  var n = notes[i];
  if(!n) return;
  var fm = n.fm || {};
  // 第一行：日期+作者+标签
  var line1 = [];
  if(fm.date) line1.push('📅 '+esc(fm.date));
  if(fm.author) line1.push('✍️ '+esc(fm.author));
  if(fm.tags) line1.push('🏷️ '+esc(fm.tags));
  // 第二行：来源单独一行
  var line2 = fm.source ? '<div class="note-meta note-source">🔗 '+esc(fm.source)+'</div>' : '';
  var metaHtml = (line1.length ? '<div class="note-meta">'+line1.join(' · ')+'</div>' : '') + line2;
  var descHtml = fm.description ? '<div class="note-desc">'+esc(fm.description)+'</div>' : '';
  setModal('<div class="note-detail"><h2>💡 '+esc(n.title||'未命名')+'</h2>'+metaHtml+descHtml+'<div class="note-body">'+(n.html||'<div class="m-sub">暂无内容</div>')+'</div></div>');
}

function renderInspireLoading(){
  var box = document.getElementById("inspireDetail");
  if(!box) return;
  box.innerHTML = '<div class="d-section"><div class="d-label">🤖 AI 正在延伸</div>'
    + '<div class="d-content" style="color:var(--muted);line-height:1.9">正在针对这条灵感生成追问、方向与判断…'
    + '<br>通常 3~10 秒，稍等一下下</div></div>';
}

function selectInspire(id){
  currentInspireId = id;
  renderInspire();
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  document.getElementById("inspireDetailTitle").textContent = r.date + " " + (r.time||"");
  document.getElementById("inspireActions").style.display = "flex";
  renderKbState();
  // 已有延伸（AI 或模板）直接展示
  if(r.aiExtension && r.aiExtension.questions && r.aiExtension.questions.length){
    renderInspireDetail(r.aiExtension, r.photoId);
    return;
  }
  // 没配 Key / 本会话已失败过 / 正在生成 → 用内置模板顶一下
  // 注意：降级结果不写入缓存，避免把模板"固化"——下次打开页面仍会再试真 AI
  if(!aiReady() || _aiFailCache[id] || _aiExtPendingId === id){
    renderInspireDetail(r.aiExtension || generateInspireExtension(r.content), r.photoId);
    return;
  }
  // 调真 AI
  _aiExtPendingId = id;
  renderInspireLoading();
  var start = Date.now();
  generateInspireExtensionAI(r.content).then(function(ext){
    _aiExtPendingId = null;
    var d2 = loadInspire();
    var r2 = d2.records.find(function(x){ return x.id===id; });
    if(r2){ r2.aiExtension = ext; saveInspire(d2); }
    if(currentInspireId === id){ renderInspireDetail(ext, r2 ? r2.photoId : null); }
    logAction("灵感捕捉", "AI延伸", r.content, ext.judgment || "", Date.now()-start, "success");
  }).catch(function(e){
    _aiExtPendingId = null;
    _aiFailCache[id] = true;
    if(currentInspireId === id){
      var d3 = loadInspire();
      var r3 = d3.records.find(function(x){ return x.id===id; });
      var fallback = generateInspireExtension(r.content);
      renderInspireDetail(fallback, r3 ? r3.photoId : null);
    }
    toast("AI 延伸失败（已临时用内置模板）：" + e.message);
    logAction("灵感捕捉", "AI延伸", r.content, "失败：" + e.message, Date.now()-start, "fail");
  });
}

/* 重新生成：清掉旧结果，再走一次（AI 失败时也用这个重试） */
function regenerateInspireExtension(){
  var id = currentInspireId;
  if(!id) return;
  if(!aiReady()){ toast("还没配置 API Key，请到 设置 → 🤖 AI 延伸 里填"); switchSettingsTab("ai"); return; }
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  r.aiExtension = null;
  saveInspire(data);
  delete _aiFailCache[id];
  _aiExtPendingId = null;
  selectInspire(id);
}

function renderInspireDetail(ext, photoId){
  var box = document.getElementById("inspireDetail");
  if(!box) return;
  var photoHtml = '';
  if(photoId){
    photoHtml = '<div class="d-section"><div class="d-label">📷 照片</div><div class="d-content"><img id="inspireDetailPhoto" style="max-width:100%;border-radius:12px;display:none" onclick="this.style.display=this.style.display===\'none\'?\'\':\'none\'"></div></div>';
  }
  box.innerHTML = ''
    + photoHtml
    +'<div class="d-section"><div class="d-label">💭 原始想法</div><div class="d-content">'+esc(ext.original)+'</div></div>'
    +'<div class="d-section"><div class="d-label">❓ 值得追问的</div><div class="d-content">'+ext.questions.map(function(q){return '· '+esc(q);}).join('<br>')+'</div></div>'
    +'<div class="d-section"><div class="d-label">🚀 可以延伸的方向</div><div class="d-content">'+ext.directions.map(function(d){return '· '+esc(d);}).join('<br>')+'</div></div>'
    +'<div class="d-section"><div class="d-label">⚖️ 值不值得做</div><div class="d-content">'+esc(ext.judgment)+'</div></div>'
    +'<div class="d-section"><div class="d-label">🔗 可能关联</div><div class="d-content">'+esc(ext.related)+'</div></div>'
    + (ext.reasoning
        ? '<details class="d-think"><summary>💭 思考过程（点开看）</summary><div class="d-think-body">' + esc(ext.reasoning) + '</div></details>'
        : '')
    + (ext.source === "ai"
        ? '<div style="font-size:11px;color:var(--muted);text-align:right;margin-top:8px">🤖 由 ' + esc(ext.model || "AI") + ' 生成 · 可点「重新生成」换一版</div>'
        : (ext.source === "template"
            ? '<div style="font-size:11px;color:var(--muted);text-align:right;margin-top:8px">内置模板生成（未接入 AI，去 设置 → 🤖 AI 延伸 配置）</div>'
            : ''));
  if(photoId){
    getPhoto(photoId).then(function(data){
      var img = document.getElementById("inspireDetailPhoto");
      if(img && data){ img.src = data; img.style.display = "block"; }
    });
  }
}

function generateInspireExtension(content){
  var lower = content.toLowerCase();
  var questions = [];
  var directions = [];
  var judgment = "";
  var related = "";

  // 根据灵感内容生成不同的延伸
  if(lower.indexOf("做")>=0 || lower.indexOf("创业")>=0 || lower.indexOf("项目")>=0){
    questions = ["这个想法的核心价值是什么？谁会为此付费/花时间？", "最小可行版本是什么？能不能一周内做出来验证？", "最大的风险是什么？如果失败了损失有多大？"];
    directions = ["先写一页纸的商业画布，把价值、用户、成本想清楚", "找3个目标用户聊聊，验证需求是不是真的", "做一个最小原型，哪怕是PPT或草图，先拿给别人看"];
    judgment = "有行动潜力，但需要先验证需求，别一上来就all in。建议用最小成本试错，验证了再投入。";
    related = "可能关联：求职/创业/项目管理。可以转到决策顾问模块做更深入的拷问。";
  } else if(lower.indexOf("学")>=0 || lower.indexOf("考")>=0 || lower.indexOf("技能")>=0){
    questions = ["学这个的目的是什么？是兴趣还是职业需要？", "有没有明确的学习路径和时间规划？", "学完之后怎么用？有没有输出的场景？"];
    directions = ["列一个3个月的学习计划，每周固定时间", "找一个学习搭子或社群，互相监督", "边学边输出，写笔记或做小项目，学以致用"];
    judgment = "值得投入，但要避免'收藏等于学会'的错觉。制定明确计划和输出场景，才能真正学到。";
    related = "可能关联：六级学习/求职/工作SOP。可以把学习计划加入待办清单。";
  } else if(lower.indexOf("写")>=0 || lower.indexOf("文章")>=0 || lower.indexOf("内容")>=0){
    questions = ["想写给谁看？目标读者的痛点是什么？", "核心观点是什么？一句话能说清吗？", "有没有独特的视角或案例？还是只是重复别人说过的？"];
    directions = ["先写一个大纲，把核心观点和结构定下来", "找3篇同主题的爆款文章，分析它们的结构和角度", "定一个截止日期，先写完再改，别追求完美"];
    judgment = "有创作潜力，但要避免完美主义导致迟迟不动笔。先完成再完美，写出来才有修改的基础。";
    related = "可能关联：百川智库/求职。可以把素材存入知识库，或者作为简历项目的素材。";
  } else {
    questions = ["这个想法为什么现在出现？是看到了什么还是经历了什么？", "如果不做，三个月后会后悔吗？", "这个想法跟你目前的大目标一致吗？"];
    directions = ["先放一放，过一周再看，如果还觉得有价值就行动", "跟一个信任的朋友聊聊，听听外部视角", "把想法拆成最小的一步，今天就能做的那种"];
    judgment = "暂时不确定价值，建议先沉淀一下。好的想法会反复出现，一时冲动的想法会很快遗忘。";
    related = "可能关联：决策顾问/待办清单。如果决定行动，可以加入待办清单跟踪进度。";
  }

  return {
    original: content,
    source: "template",
    questions: questions,
    directions: directions,
    judgment: judgment,
    related: related
  };
}

function markInspire(status){
  if(!currentInspireId) return;
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===currentInspireId; });
  if(!r) return;
  r.status = status;
  saveInspire(data);
  renderInspire();
  var statusText = {recorded:"已记录", action:"已行动"}[status] || status;
  toast("已标记为：" + statusText);
}

function deleteCurrentInspire(){
  if(!currentInspireId) return;
  showConfirm("确定删除这条灵感？").then(function(ok){
    if(!ok) return;
    var data = loadInspire();
    data.records = data.records.filter(function(x){ return x.id!==currentInspireId; });
    saveInspire(data);
    currentInspireId = null;
    renderKbState();
    document.getElementById("inspireDetailTitle").textContent = "选一条灵感看看";
    document.getElementById("inspireActions").style.display = "none";
    document.getElementById("inspireDetail").innerHTML = '<div style="text-align:center;color:var(--muted);padding:40px 20px;font-size:13px;line-height:1.8">从左边选一条灵感<br>AI会帮你：追问、延伸、关联、判断值不值得做<br><span style="color:var(--pink-deep);font-weight:700">碎片化想法不记录就溜走了</span></div>';
    renderInspire();
  });
}

function inspireToMarkdown(r, opts){
  var withExt = !opts || opts.withExt !== false;   /* 默认含 AI 延伸（保持原导出行为不变） */
  var statusText = {pending:"待处理", recorded:"已记录", action:"已行动"}[r.status] || "待处理";
  var ext = r.aiExtension || generateInspireExtension(r.content);
  var title = r.content.length > 30 ? r.content.slice(0,30) + "..." : r.content;
  var md = "---\n";
  md += "title: " + title.replace(/"/g, "\'") + "\n";
  md += "date: " + r.date + "\n";
  md += "time: " + (r.time || "") + "\n";
  md += "status: " + statusText + "\n";
  md += "tags: [灵感, 碎片化想法]\n";
  md += "id: " + r.id + "\n";
  md += "source: Weh Atelier 灵感捕捉\n";
  if(withExt){
    md += "ai_extended: true\n";
    if(ext.source === "ai" && ext.model) md += "ai_model: " + ext.model + "\n";
  }
  md += "---\n\n";
  md += "# 💡 原始想法\n\n";
  md += r.content + "\n\n";
  if(withExt){
    md += "# 🤖 AI延伸\n\n";
    md += "## ❓ 值得追问的\n\n";
    ext.questions.forEach(function(q){ md += "- " + q + "\n"; });
    md += "\n";
    md += "## 🚀 可以延伸的方向\n\n";
    ext.directions.forEach(function(d){ md += "- " + d + "\n"; });
    md += "\n";
    md += "## ⚖️ 值不值得做\n\n";
    md += ext.judgment + "\n\n";
    md += "## 🔗 可能关联\n\n";
    md += ext.related + "\n\n";
  }
  md += "---\n";
  md += "*由 Weh Atelier 灵感捕捉模块导出 · " + new Date().toISOString().slice(0,10) + "*\n";
  return md;
}

/* ========== 📚 存入知识库（灵感 → Obsidian 00-灵感库） ==========
   机制：网页只负责"打标记 + 生成 md 正文"，随云同步进 Gist；
   电脑端跑 tools/inspire-inbox.mjs 读 Gist、把 md 写进 00-灵感库。
   为什么 md 由网页生成：模板只有一份，脚本纯搬运，不会两边漂移。 */
function markInspireKB(variant){
  var id = currentInspireId;
  if(!id) return;
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  var withExt = variant === "ext";
  if(withExt && !(r.aiExtension && r.aiExtension.questions && r.aiExtension.questions.length)){
    toast("还没有 AI 延伸，等它生成完再存");
    return;
  }
  r.kb = { at: Date.now(), variant: variant, md: inspireToMarkdown(r, {withExt: withExt}) };
  saveInspire(data);
  renderKbState();
  toast("已标记入库" + (withExt ? "（含 AI 延伸）" : "（仅原话）") + "，正在同步到云端…");
  kbPushToCloud();
}

/* 取消入库：写"墓碑"（variant:null）而不是直接删字段——
   否则会被另一台设备上仍带标记的旧副本合回来 */
function unmarkInspireKB(){
  var id = currentInspireId;
  if(!id) return;
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r || !r.kb) return;
  r.kb = { at: Date.now(), variant: null };
  saveInspire(data);
  renderKbState();
  toast("已取消入库标记（已生成的笔记不会自动删除）");
  kbPushToCloud();
}

function kbPushToCloud(){
  var c = loadSyncConfig();
  if(!c.token || !c.gistId){
    toast("还没配置云同步：标记已存本机，配好后点「☁️ 上传」即可带上去");
    return;
  }
  syncUpload(c, false).then(function(ok){
    renderSyncStatus();
    if(ok){ toast("已同步到云端 —— 在电脑上跑一次「拉取灵感」，笔记就会写进 00-灵感库"); }
  });
}

function renderKbState(){
  var el = document.getElementById("inspireKbState");
  if(!el) return;
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===currentInspireId; });
  if(!r || !r.kb || !r.kb.variant){ el.style.display = "none"; el.innerHTML = ""; return; }
  var t = new Date(r.kb.at);
  var p2 = function(n){ return ("0" + n).slice(-2); };
  var ts = t.getFullYear() + "-" + p2(t.getMonth()+1) + "-" + p2(t.getDate()) + " " + p2(t.getHours()) + ":" + p2(t.getMinutes());
  el.style.display = "block";
  el.innerHTML = '📚 已入库（' + (r.kb.variant === "ext" ? "含 AI 延伸" : "仅原话") + ' · ' + ts + '）'
    + ' · <a href="javascript:void(0)" onclick="unmarkInspireKB()" style="color:var(--pink-deep)">取消入库</a>'
    + '<br><span style="font-size:11px">在电脑上跑一次「拉取灵感」，笔记会写进 00-灵感库</span>';
}

function downloadMD(filename, content){
  var blob = new Blob([content], {type: "text/markdown;charset=utf-8"});
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportInspire(id){
  if(!id) return;
  var data = loadInspire();
  var r = data.records.find(function(x){ return x.id===id; });
  if(!r) return;
  var md = inspireToMarkdown(r);
  var filename = "灵感-" + r.date + "-" + (r.content.slice(0,10).replace(/[\\/:*?"<>|]/g,"_")) + ".md";
  downloadMD(filename, md);
}

function loadJSZip(){
  return new Promise(function(resolve, reject){
    if(window.JSZip){ resolve(window.JSZip); return; }
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
    s.onload = function(){ resolve(window.JSZip); };
    s.onerror = function(){ reject(new Error('JSZip load failed')); };
    document.head.appendChild(s);
  });
}

function exportAllInspire(){
  var data = loadInspire();
  if(data.records.length === 0){
    toast("还没有灵感可以导出");
    return;
  }
  showConfirm("确定导出全部 " + data.records.length + " 条灵感？打包为zip，每条一个MD文件。").then(function(ok){
    if(!ok) return;
    var sorted = data.records.slice().sort(function(a,b){
      var ta = (a.date||"") + " " + (a.time||"00:00");
      var tb = (b.date||"") + " " + (b.time||"00:00");
      return ta.localeCompare(tb);
    });
    // 尝试用JSZip打包，失败则降级为逐个下载
    loadJSZip().then(function(JSZip){
      var zip = new JSZip();
      var folder = zip.folder("灵感导出-" + new Date().toISOString().slice(0,10));
      sorted.forEach(function(r){
        var md = inspireToMarkdown(r);
        var filename = "灵感-" + r.date + "-" + (r.content.slice(0,15).replace(/[\\/:*?"<>|]/g,"_")) + ".md";
        folder.file(filename, md);
      });
      zip.generateAsync({type:"blob"}).then(function(blob){
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "灵感导出-" + new Date().toISOString().slice(0,10) + ".zip";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast("已导出 " + sorted.length + " 条灵感（zip），解压后放到 Weh-Brain 的 00-灵感库 目录里。");
      });
    }).catch(function(){
      // 降级：逐个下载
      toast("zip库加载失败，改用逐个下载...");
      sorted.forEach(function(r, i){
        setTimeout(function(){
          var md = inspireToMarkdown(r);
          var filename = "灵感-" + r.date + "-" + (r.content.slice(0,10).replace(/[\\/:*?"<>|]/g,"_")) + ".md";
          downloadMD(filename, md);
        }, i * 300);
      });
    });
  });
}

/* ========== 待办清单模块 ========== */
var TODO_KEY = "weh_todo_data_v1";
var LOG_KEY = "weh_operation_logs_v1";
var JOB_KEY = "weh_job_data_v1";
var COMPANY_KEY = "weh_company_data_v1";
var MAX_LOGS = 200;


/* ========== 操作日志 ========== */
function loadLogs(){
  try{ return JSON.parse(localStorage.getItem(LOG_KEY)) || []; }catch(e){ return []; }
}
function saveLogs(logs){
  localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, MAX_LOGS)));
}
function logAction(module, action, input, output, duration, status){
  var logs = loadLogs();
  var now = new Date();
  var time = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0") + " " + String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0") + ":" + String(now.getSeconds()).padStart(2,"0");
  logs.unshift({
    id: now.getTime(),
    time: time,
    module: module,
    action: action,
    input: (input || "").slice(0, 80),
    output: (output || "").slice(0, 80),
    duration: duration || 0,
    status: status || "success"
  });
  saveLogs(logs);
}
function renderLogs(filter){
  var list = document.getElementById("operationLogList");
  if(!list) return;
  var logs = loadLogs();
  if(filter && filter !== "all"){
    logs = logs.filter(function(l){ return l.module === filter; });
  }
  var countEl = document.getElementById("logCount");
  if(countEl) countEl.textContent = logs.length + " 条";
  if(!logs.length){
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:30px;font-size:13px">暂无操作记录，使用AI功能后会自动记录</div>';
    return;
  }
  list.innerHTML = logs.map(function(l){
    var statusIcon = l.status === "success" ? "✅" : "❌";
    var dur = l.duration ? l.duration + "ms" : "";
    return '<div class="log-item">' +
      '<div class="log-item-head"><span class="log-module">'+esc(l.module)+'</span><span class="log-action">'+esc(l.action)+'</span><span class="log-time">'+esc(l.time)+'</span><span class="log-duration">'+dur+'</span><span class="log-status">'+statusIcon+'</span></div>' +
      (l.input ? '<div class="log-input">💬 '+esc(l.input)+'</div>' : '') +
      (l.output ? '<div class="log-output">🤖 '+esc(l.output)+'</div>' : '') +
      '</div>';
  }).join("");
}
function filterLogs(filter){
  document.querySelectorAll('.log-filter-btn').forEach(function(b){
    b.classList.toggle('active', b.getAttribute('data-filter') === filter);
  });
  renderLogs(filter);
}
function clearOperationLogs(){
  showConfirm("确定清空所有操作日志？").then(function(ok){
    if(!ok) return;
    localStorage.removeItem(LOG_KEY);
    renderLogs("all");
    toast("已清空操作日志");
  });
}

/* ========== 求职作战：岗位看板 ========== */
var JOB_STATUS_TEXT = {pending:"📮 待投递", done:"✅ 已背调", new:"🆕 新收录", warn:"⚠️ 待核实", backup:"📌 备选", applied:"📤 已投递", interview:"🎤 面试中", offer:"🎉 已Offer", rejected:"❌ 已挂", expired:"⏰ 已截止", closed:"❌ 已结束", abandoned:"🚫 主动放弃", redline:"❌ 红线淘汰", invalid:"❌ 已失效", unknown:"❓ 未识别"};
var JOB_STATUS_COLOR = {pending:"#f59e0b", done:"#14b8a6", new:"#d946ef", warn:"#f97316", backup:"#6b7280", applied:"#3b82f6", interview:"#8b5cf6", offer:"#10b981", rejected:"#ef4444", expired:"#94a3b8", closed:"#64748b", abandoned:"#0891b2", redline:"#dc2626", invalid:"#a16207", unknown:"#94a3b8"};

function loadJobs(){
  try{ var d = JSON.parse(localStorage.getItem(JOB_KEY)); return d && d.jobs ? d : {jobs:[], logs:[]}; }catch(e){ return {jobs:[], logs:[]}; }
}
function saveJobs(data){ markLocalChange(); localStorage.setItem(JOB_KEY, JSON.stringify(data)); }
function jobKey(j){
  // 评分笔记路径是知识库岗位的唯一标识（实测 79 条全唯一）；公司+岗位会撞名导致详情串台
  if(j && j.file) return "file:" + j.file;
  return "kb:" + (j.company||"") + "||" + (j.pos||j.position||"") + "||" + (j.city||"") + "||" + (j.score===undefined?"":j.score);
}
// 岗位唯一键：合并数组用 _key 定位，彻底避免"列表/弹窗/附件各用不同数组"导致的索引错位
function jobAttr(j){ return encodeURIComponent(j._key || jobKey(j) || ("local_" + j.id)); }
function jobByIdKey(k){
  if(k === undefined || k === null || k === "") return null;
  var s = String(k);
  try { s = decodeURIComponent(s); } catch(e){}
  var all = getMergedJobs();
  for(var i=0;i<all.length;i++){ if(all[i]._key === s) return all[i]; }
  for(var n=0;n<all.length;n++){ if(jobKey(all[n]) === s) return all[n]; }
  return null;
}
var KB_STATUS_MAP = {ready:"pending", sent:"applied", interview:"interview", offer:"offer", dead:"rejected", backup:"backup", done:"done", warn:"warn", new:"new", expired:"expired", closed:"closed", abandoned:"abandoned", redline:"redline", invalid:"invalid"};
function getMergedJobs(){
  var local = loadJobs();
  var merged = [];
  // 知识库岗位：状态只读，永不叠加网页覆盖层
  (JOBS||[]).forEach(function(j){
    var k = jobKey(j);
    var kbStatus = KB_STATUS_MAP[j.status] || j.status || "pending";
    merged.push(Object.assign({}, j, {status: kbStatus, _source: "kb", _key: k}));
  });
  // 本地手动添加的岗位
  (local.jobs||[]).forEach(function(j){
    merged.push(Object.assign({}, j, {pos: j.position, _source: "local", _key: "local_" + j.id}));
  });
  // 按分数降序（手动添加的没有分数排最后）
  merged.sort(function(a, b){
    var sa = (typeof a.score === "number") ? a.score : -1;
    var sb = (typeof b.score === "number") ? b.score : -1;
    return sb - sa;
  });
  return merged;
}
function addJob(){
  var company = document.getElementById("jobCompany").value.trim();
  var position = document.getElementById("jobPosition").value.trim();
  var salary = document.getElementById("jobSalary").value.trim();
  var status = document.getElementById("jobStatus").value;
  var linkValid = document.getElementById("jobLinkValid").value;
  if(!company || !position){ toast("请填写公司和岗位"); return; }
  var data = loadJobs();
  data.jobs.unshift({id:Date.now(), company:company, position:position, salary:salary, status:status, link:"", linkValid:linkValid, createdAt:new Date().toISOString().slice(0,10)});
  saveJobs(data);
  document.getElementById("jobCompany").value = "";
  document.getElementById("jobPosition").value = "";
  document.getElementById("jobSalary").value = "";
  document.getElementById("jobLinkValid").value = "✅ 有效";
  renderJobs();
  renderCareerOverview();
  toast("已添加岗位");
}
function deleteJob(id){
  showConfirm("确定删除这个岗位？").then(function(ok){
    if(!ok) return;
    var data = loadJobs();
    data.jobs = data.jobs.filter(function(j){ return j.id!==id; });
    saveJobs(data); renderJobs(); renderCareerOverview();
    toast("已删除");
  });
}
function editJobLink(id){
  showPrompt("输入岗位原始链接（可选）", "").then(function(link){
    if(link === null) return;
    var data = loadJobs();
    var job = data.jobs.find(function(j){ return j.id===id; });
    if(job){ job.link = link; saveJobs(data); renderJobs(); }
  });
}
var currentJobFilter = "all";
function filterJobs(status){
  currentJobFilter = status;
  document.querySelectorAll('.job-filter-btn').forEach(function(b){
    b.classList.toggle('active', b.getAttribute('data-status') === status);
  });
  renderJobs();
}
function parseDeadline(d){
  if(!d || d === "未披露" || d === "未确定") return null;
  var s = String(d);
  var full = "(\\d{4})[-/年](\\d{1,2})[-/月](\\d{1,2})";
  var mk = function(y,m,day){ return new Date(parseInt(y,10), parseInt(m,10)-1, parseInt(day,10)); };
  // 1) 文本以日期开头：正文首句即结论
  var m = s.match(new RegExp("^\\s*" + full));
  if(m) return mk(m[1], m[2], m[3]);
  // 2) 明确写「截止 / 结束时间 / deadline」时取其后日期，跳过巡检日/发布日等旁证
  m = s.match(new RegExp("(?:截止|结束时间|网申结束|投递结束|deadline)[^0-9]{0,16}" + full, "i"));
  if(m) return mk(m[m.length-3], m[m.length-2], m[m.length-1]);
  // 3) 明确未标注日期就别拿正文里的其他日期冒充截止日
  if(/未标注|未披露|未公示|未明确|未获/.test(s)) return null;
  // 4) 兜底取第一个日期，跳过紧跟「巡检/发布/截图/登记/开放」的日期
  var re = new RegExp(full, "g"), all = [], one;
  while((one = re.exec(s))) all.push(one);
  for(var i=0;i<all.length;i++){
    var tail = s.slice(all[i].index + all[i][0].length, all[i].index + all[i][0].length + 8);
    if(/巡检|发布|截图|登记|开放|更新/.test(tail)) continue;
    return mk(all[i][1], all[i][2], all[i][3]);
  }
  var md = s.match(/(\d{1,2})[-/月](\d{1,2})/);
  if(md) return new Date(new Date().getFullYear(), parseInt(md[1],10)-1, parseInt(md[2],10));
  return null;
}
function renderJobs(){
  var allJobs = getMergedJobs();
  // 即将截止板块（不受筛选影响）
  var deadlineCard = document.getElementById("jobDeadlineCard");
  var deadlineList = document.getElementById("jobDeadlineList");
  var deadlineCount = document.getElementById("jobDeadlineCount");
  if(deadlineCard && deadlineList){
    var now = new Date();
    var sevenDays = new Date(now.getTime() + 7*24*60*60*1000);
    var deadlineJobs = allJobs.filter(function(j){
      var dl = parseDeadline(j.deadline);
      return dl && dl >= now && dl <= sevenDays && ["rejected","offer","expired","closed"].indexOf(j.status) < 0;
    }).sort(function(a,b){ return parseDeadline(a.deadline) - parseDeadline(b.deadline); });
    if(deadlineJobs.length){
      deadlineCard.style.display = "";
      if(deadlineCount) deadlineCount.textContent = deadlineJobs.length + "个";
      deadlineList.innerHTML = deadlineJobs.map(function(j){
        var dl = parseDeadline(j.deadline);
        var daysLeft = Math.ceil((dl - now) / (24*60*60*1000));
        var urgency = daysLeft <= 2 ? "#ef4444" : daysLeft <= 4 ? "#f59e0b" : "#3b82f6";
        var posName = j.pos || j.position || "";
        return '<div class="job-item">'
          +'<div class="job-item-main">'
            +'<div class="job-item-title">'+esc(j.company)+' · '+esc(posName)+'</div>'
            +'<div class="job-item-meta">'
              +(j.city ? '<span>📍 '+esc(j.city)+'</span>' : '')
              +'<span style="color:'+urgency+'">⏰ '+esc(j.deadline)+'（还剩'+daysLeft+'天）</span>'
            +'</div>'
          +'</div>'
        +'</div>';
      }).join("");
    } else {
      deadlineCard.style.display = "";
      if(deadlineCount) deadlineCount.textContent = "0个";
      deadlineList.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px;font-size:12px">✅ 暂无7天内截止的岗位</div>';
    }
  }
  var jobs = allJobs;
  if(currentJobFilter !== "all"){
    if(currentJobFilter === "invalid") jobs = jobs.filter(function(j){ return linkValidKey(j.linkValid) === "invalid"; });
    else if(currentJobFilter === "warn") jobs = jobs.filter(function(j){ return linkValidKey(j.linkValid) === "warn"; });
    else jobs = jobs.filter(function(j){ return j.status===currentJobFilter; });
  }
  var countEl = document.getElementById("jobBoardCount");
  if(countEl) countEl.textContent = jobs.length + " 个岗位";
  var list = document.getElementById("jobList");
  if(!list) return;
  if(!jobs.length){ list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:30px;font-size:13px">暂无岗位，知识库更新后自动同步～</div>'; return; }
  // 按三档分组
  var chongci = jobs.filter(function(j){ return typeof j.score === "number" && j.score >= 80; });
  var wentuo = jobs.filter(function(j){ return typeof j.score === "number" && j.score >= 70 && j.score < 80; });
  var baodi = jobs.filter(function(j){ return typeof j.score === "number" && j.score < 70; });
  var manual = jobs.filter(function(j){ return typeof j.score !== "number"; });
  function renderJobItem(j){
    var kAttr = jobAttr(j);
    var color = JOB_STATUS_COLOR[j.status] || "#6b7280";
    var posName = j.pos || j.position || "";
    var scoreBadge = (typeof j.score === "number") ? '<span style="background:rgba(255,208,226,.3);color:var(--pink-deep);padding:1px 6px;border-radius:4px;font-size:11px;font-weight:600">'+j.score+'分</span>' : '';
    var delBtn = (j._source === "local") ? '<span onclick="deleteJob('+j.id+')" style="font-size:14px;cursor:pointer;color:var(--muted)">🗑️</span>' : '';
    var linkBtn = j.link ? '<a href="'+esc(j.link)+'" target="_blank" style="font-size:11px;color:var(--pink-deep);text-decoration:none">🔗</a>' : (j._source === "local" ? '<span onclick="editJobLink('+j.id+')" style="font-size:11px;color:var(--muted);cursor:pointer">🔗</span>' : '');
    var deadline = j.deadline && j.deadline !== "未披露" && j.deadline !== "未确定" ? '<span>⏰ '+esc(j.deadline)+'</span>' : '';
    return '<div class="job-item" style="cursor:pointer" onclick="openJob(\''+kAttr+'\')">'
      +'<div class="job-item-main">'
        +'<div class="job-item-title">'+esc(j.company)+' · '+esc(posName)+' '+scoreBadge+'</div>'
        +'<div class="job-item-meta">'
          +(j.city ? '<span>📍 '+esc(j.city)+'</span>' : '')
          +(j.salary ? '<span>💰 '+esc(j.salary)+'</span>' : '')
          +deadline
          +'<span style="color:'+color+'">'+(j.statusTxt || JOB_STATUS_TEXT[j.status] || j.status)+'</span>'
          + linkValidBadge(j)
        +'</div>'
      +'</div>'
      +'<div class="job-item-actions" onclick="event.stopPropagation()">'
        +'<span style="font-size:11px;padding:3px 8px;border-radius:6px;border:1px solid var(--line);color:'+color+'">'+(j.statusTxt || JOB_STATUS_TEXT[j.status] || j.status)+'</span>'
        +linkBtn
        +delBtn
      +'</div>'
    +'</div>';
  }
  function renderGroup(title, items, color){
    if(!items.length) return '';
    return '<div style="margin-bottom:16px">'
      +'<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;padding-left:4px">'
        +'<span style="width:4px;height:16px;background:'+color+';border-radius:2px"></span>'
        +'<span style="font-size:13px;font-weight:600;color:var(--text)">'+title+'</span>'
        +'<span style="font-size:11px;color:var(--muted)">'+items.length+'个</span>'
      +'</div>'
      +items.map(function(j){ return renderJobItem(j); }).join("")
    +'</div>';
  }
  var html = '';
  html += renderGroup('🚀 冲刺档（≥80分）', chongci, '#f59e0b');
  html += renderGroup('✅ 稳妥档（70-79分）', wentuo, '#3b82f6');
  html += renderGroup('🗂️ 保底档（<70分）', baodi, '#6b7280');
  html += renderGroup('📝 手动添加', manual, '#10b981');
  list.innerHTML = html;
}

/* ========== 求职作战：求职日志 ========== */
async function addJobLog(){
  var vals = await showPrompt({
    title: "记录今天的求职进展",
    withPhoto: true,
    fields: [
      {label:"内容", value:"", placeholder:"如：完成XX笔试 / 收到XX面试邀请"}
    ]
  });
  if(!vals) return;
  var content = vals[0] || "";
  if(!content.trim()) return;
  var photoId = vals[1] || null;
  var data = loadJobs();
  data.logs = data.logs || [];
  data.logs.unshift({id:Date.now(), date:new Date().toISOString().slice(0,10), time:new Date().toTimeString().slice(0,5), content:content, photoId:photoId});
  saveJobs(data);
  renderJobLogs();
  renderCareerOverview();
}
function deleteJobLog(id){
  var data = loadJobs();
  data.logs = data.logs.filter(function(l){ return l.id!==id; });
  saveJobs(data);
  renderJobLogs();
  renderCareerOverview();
}
function renderJobLogs(){
  var data = loadJobs();
  var logs = data.logs || [];
  var el = document.getElementById("jobLogTimeline");
  if(!el) return;
  if(!logs.length){ el.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px;font-size:12px">暂无日志</div>'; return; }
  el.innerHTML = logs.slice(0,20).map(function(l){
    return '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="timeline-date">'+l.date+' '+l.time+(l.photoId?' 📷':'')+' <span onclick="deleteJobLog('+l.id+')" style="cursor:pointer;color:var(--muted);margin-left:8px">🗑️</span></div><div class="timeline-text">'+esc(l.content)+'</div></div></div>';
  }).join("");
}

/* 知识库日报渲染 */
function renderKbTimeline(){
  var el = document.getElementById("kbTimeline");
  if(!el) return;
  var entries = (TL && TL[0]) ? TL[0] : [];
  if(!entries.length){ el.innerHTML = '<div style="text-align:center;color:var(--muted);padding:15px;font-size:12px">暂无知识库日报</div>'; return; }
  var expanded = el.dataset.expanded === "1";
  var showEntries = expanded ? entries : entries.slice(0, 2);
  var listHtml = showEntries.map(function(e){
    var itemsHtml;
    if(e.sections && e.sections.length){
      itemsHtml = e.sections.map(function(sec){
        var secItems = sec.items.map(function(it){
          return '<div style="font-size:12px;color:var(--text);line-height:1.6;margin-top:2px">• ' + esc(it).replace(/\*\*/g, '') + '</div>';
        }).join("");
        return '<div style="margin-top:6px"><div style="font-size:12px;font-weight:600;color:var(--accent);margin-bottom:2px">'+esc(sec.title)+'</div>'+secItems+'</div>';
      }).join("");
    } else {
      itemsHtml = e.items.map(function(it){
        return '<div style="font-size:12px;color:var(--text);line-height:1.6;margin-top:2px">• ' + esc(it).replace(/\*\*/g, '') + '</div>';
      }).join("");
    }
    return '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="timeline-date">'+e.date+' <span style="color:var(--muted);font-size:11px">'+esc(e.title)+'</span></div>'+itemsHtml+'</div></div>';
  }).join("");
  var toggleBtn = "";
  if(entries.length > 2){
    var btnText = expanded ? "收起 ▲" : "展开更多 ▼（共" + entries.length + "条）";
    toggleBtn = '<div style="text-align:center;margin-top:8px"><button onclick="toggleKbTimeline()" style="font-size:12px;padding:4px 16px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.5);cursor:pointer;color:var(--muted)">'+btnText+'</button></div>';
  }
  el.innerHTML = listHtml + toggleBtn;
}

function toggleKbTimeline(){
  var el = document.getElementById("kbTimeline");
  if(!el) return;
  el.dataset.expanded = (el.dataset.expanded === "1") ? "0" : "1";
  renderKbTimeline();
}

/* 求职日志tab切换 */
function switchJobLogTab(tab){
  document.querySelectorAll('.job-log-tab').forEach(function(b){ b.classList.toggle('active', b.dataset.tab === tab); });
  var kb = document.getElementById("kbTimeline");
  var local = document.getElementById("careerTimeline");
  if(kb) kb.style.display = (tab === 'kb') ? '' : 'none';
  if(local) local.style.display = (tab === 'local') ? '' : 'none';
}

/* ========== 求职作战：目标公司 ========== */
var COMPANY_STATUS_TEXT = {candidate:"🎯 候选", researched:"🔍 已背调", included:"✅ 已收录", rejected:"❌ 不匹配", pending:"⏳ 未启动"};
function loadCompanies(){
  try{ var d = JSON.parse(localStorage.getItem(COMPANY_KEY)); return d && d.companies ? d : {companies:[]}; }catch(e){ return {companies:[]}; }
}
function saveCompanies(data){ markLocalChange(); localStorage.setItem(COMPANY_KEY, JSON.stringify(data)); }
function addCompany(){
  var name = document.getElementById("companyName").value.trim();
  var industry = document.getElementById("companyIndustry").value.trim();
  var status = document.getElementById("companyStatus").value;
  if(!name){ toast("请填写公司名称"); return; }
  var data = loadCompanies();
  data.companies.unshift({id:Date.now(), name:name, industry:industry, status:status, reason:"", createdAt:new Date().toISOString().slice(0,10)});
  saveCompanies(data);
  document.getElementById("companyName").value = "";
  document.getElementById("companyIndustry").value = "";
  renderCompanies();
  toast("已添加公司");
}
function updateCompanyStatus(id, status){
  var data = loadCompanies();
  var c = data.companies.find(function(x){ return x.id===id; });
  if(c){ c.status = status; saveCompanies(data); renderCompanies(); }
}
function editCompanyReason(id){
  var data = loadCompanies();
  var c = data.companies.find(function(x){ return x.id===id; });
  showPrompt("备注/背调理由", c ? c.reason : "").then(function(reason){
    if(reason === null) return;
    var d2 = loadCompanies();
    var c2 = d2.companies.find(function(x){ return x.id===id; });
    if(c2){ c2.reason = reason; saveCompanies(d2); renderCompanies(); }
  });
}
function deleteCompany(id){
  showConfirm("确定删除这个公司？").then(function(ok){
    if(!ok) return;
    var data = loadCompanies();
    data.companies = data.companies.filter(function(c){ return c.id!==id; });
    saveCompanies(data); renderCompanies();
  });
}
function renderCompanies(){
  var grid = document.getElementById("companyGrid");
  if(!grid) return;
  var local = loadCompanies();
  var sections = [];
  (COMPS||[]).forEach(function(s){ if(s.groups && s.groups.length) sections.push({title:s.title, kind:"kb", groups:s.groups}); });
  if(local.companies && local.companies.length){ sections.push({title:"📝 我的记录", kind:"local", groups:local.companies}); }
  var totalCount = sections.reduce(function(a,s){return a+s.groups.length;},0);
  var countEl = document.getElementById("companyCount");
  if(countEl) countEl.textContent = totalCount + " 家";
  if(!sections.length){
    grid.innerHTML = '<div style="text-align:center;color:var(--muted);padding:30px;font-size:13px">暂无公司数据，知识库更新后自动同步～</div>';
    return;
  }
  var pills = '<div class="cmpp-pills"><button class="cmpp-pill active" data-sec="all" onclick="filterCmpp(\'all\')">全部 '+totalCount+'</button>';
  sections.forEach(function(s, i){
    pills += '<button class="cmpp-pill" data-sec="'+i+'" onclick="filterCmpp('+i+')">'+esc(s.title)+' '+s.groups.length+'</button>';
  });
  pills += '</div>';
  var html = "";
  sections.forEach(function(s, i){
    var collapsed = isCmppCollapsed(i);
    var cards = s.groups.map(function(g){
      if(s.kind === "kb"){
        var catColor = {"✅ 已收录":"#10b981","⛔ 不匹配":"#ef4444","⏳ 未启动":"#6b7280","📝 待核实":"#f59e0b","📋 其他":"#6b7280","已排除":"#ef4444"}[g.cat] || "#6b7280";
        return '<div class="cmpp-card'+(g.cat==="已排除"?' cmpp-card-excl':'')+'">'
          +'<div class="cmpp-card-top"><span class="cmpp-name">'+esc(g.name)+'</span><span class="cmpp-cat" style="color:'+catColor+';border-color:'+catColor+'">'+esc(g.cat)+'</span></div>'
          +(g.why ? '<div class="cmpp-why">'+esc(g.why)+'</div>' : '')
          +'</div>';
      }
      var color = {"candidate":"#f59e0b","researched":"#3b82f6","included":"#10b981","rejected":"#ef4444","pending":"#6b7280"}[g.status] || "#6b7280";
      var catText = {"candidate":"候选","researched":"已背调","included":"已收录","rejected":"已排除","pending":"待定"}[g.status] || g.status;
      return '<div class="cmpp-card">'
        +'<div class="cmpp-card-top"><span class="cmpp-name">'+esc(g.name)+'</span>'
        +(g.id ? '<span class="cmpp-del" onclick="deleteCompany('+g.id+')">🗑️</span>' : '')
        +'<span class="cmpp-cat" style="color:'+color+';border-color:'+color+'">'+esc(catText)+'</span></div>'
        +(g.industry ? '<div class="cmpp-why">🏭 '+esc(g.industry)+'</div>' : '')
        +(g.reason ? '<div class="cmpp-why">'+esc(g.reason)+'</div>' : '')
        +'</div>';
    }).join("");
    html += '<div class="cmpp-sec" data-sec="'+i+'"'+(s.kind==="local"?' data-kind="local"':'')+'>'
      +'<div class="cmpp-sec-head" onclick="toggleCmppSec('+i+')">'
        +'<span class="cmpp-sec-title">'+esc(s.title)+'</span>'
        +'<span class="cmpp-sec-badge">'+s.groups.length+' 家</span>'
        +'<span class="cmpp-sec-arrow'+(collapsed?' collapsed':'')+'">▾</span>'
      +'</div>'
      +'<div class="cmpp-sec-body" style="display:'+(collapsed?'none':'block')+'"><div class="cmpp-grid">'+cards+'</div></div>'
    +'</div>';
  });
  grid.innerHTML = pills + html;
  filterCmpp(getCmppActive());
}

function filterCmpp(sec){
  var grid = document.getElementById("companyGrid");
  if(!grid) return;
  setCmppActive(sec);
  grid.querySelectorAll(".cmpp-pill").forEach(function(p){ p.classList.toggle("active", p.getAttribute("data-sec")===String(sec)); });
  grid.querySelectorAll(".cmpp-sec").forEach(function(el){
    el.style.display = (sec==="all" || el.getAttribute("data-sec")===String(sec)) ? "block" : "none";
  });
}

function toggleCmppSec(i){
  var grid = document.getElementById("companyGrid");
  if(!grid) return;
  var body = grid.querySelector('.cmpp-sec[data-sec="'+i+'"] .cmpp-sec-body');
  var arrow = grid.querySelector('.cmpp-sec[data-sec="'+i+'"] .cmpp-sec-arrow');
  if(!body) return;
  var nowCollapsed = body.style.display!=="none";
  body.style.display = nowCollapsed ? "none" : "block";
  if(arrow) arrow.classList.toggle("collapsed", nowCollapsed);
  setCmppCollapsed(i, nowCollapsed);
}

function _cmppState(){
  try{ return JSON.parse(localStorage.getItem("cmpp_state")||"{}"); }catch(e){ return {}; }
}
function setCmppCollapsed(i, v){ var s=_cmppState(); s.collapsed=s.collapsed||{}; s.collapsed[i]=v; localStorage.setItem("cmpp_state", JSON.stringify(s)); }
function isCmppCollapsed(i){ var s=_cmppState(); return !!(s.collapsed&&s.collapsed[i]); }
function setCmppActive(v){ var s=_cmppState(); s.active=v; localStorage.setItem("cmpp_state", JSON.stringify(s)); }
function getCmppActive(){ var s=_cmppState(); return (s.active===undefined||s.active===null)?"all":s.active; }


/* ========== 求职作战：首页概览 ========== */
function renderCareerOverview(){
  var jobs = getMergedJobs();
  var counts = {pending:0, applied:0, interview:0, offer:0};
  var tierCounts = {chongci:0, wentuo:0, baodi:0};
  jobs.forEach(function(j){
    if(counts[j.status] !== undefined) counts[j.status]++;
    if(typeof j.score === "number"){
      if(j.score >= 80) tierCounts.chongci++;
      else if(j.score >= 70) tierCounts.wentuo++;
      else tierCounts.baodi++;
    }
  });
  var set = function(id, val){ var el = document.getElementById(id); if(el) el.textContent = val; };
  set("jobTotalCount", jobs.length);
  set("jobChongciCount", tierCounts.chongci);
  set("jobWentuoCount", tierCounts.wentuo);
  set("jobBaodiCount", tierCounts.baodi);
  set("jobPendingCount", counts.pending);
  set("jobAppliedCount", counts.applied);
  set("jobInterviewCount", counts.interview);
  set("jobOfferCount", counts.offer);
  set("careerTotalCount", jobs.length + " 个岗位");
  // 求职日志：知识库日报 + 快速记录
  renderKbTimeline();
  var logs = (loadJobs().logs || []).slice(0, 5);
  var el = document.getElementById("careerTimeline");
  if(el){
    if(!logs.length){ el.innerHTML = '<div style="text-align:center;color:var(--muted);padding:15px;font-size:12px">暂无快速记录，点右上角➕ 添加</div>'; }
    else{
      el.innerHTML = logs.map(function(l){
        return '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="timeline-date">'+l.date+' '+l.time+' <span onclick="deleteJobLog('+l.id+')" style="cursor:pointer;color:var(--muted);margin-left:8px">🗑️</span></div><div class="timeline-text">'+esc(l.content)+'</div></div></div>';
      }).join("");
    }
  }
}

var TODO_DEFAULTS = {items:[]};
var PRIORITY_ORDER = {high:0, medium:1, low:2};
var PRIORITY_TEXT = {high:"🔴 高", medium:"🟡 中", low:"🟢 低"};
var CATEGORY_TEXT = {work:"💼 工作", study:"📖 学习", life:"🏠 生活", other:"📌 其他"};

function loadTodo(){
  try{
    var d = JSON.parse(localStorage.getItem(TODO_KEY));
    if(!d) return JSON.parse(JSON.stringify(TODO_DEFAULTS));
    for(var k in TODO_DEFAULTS){ if(d[k]===undefined) d[k]=TODO_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(TODO_DEFAULTS)); }
}
function saveTodo(data){ markLocalChange(); localStorage.setItem(TODO_KEY, JSON.stringify(data)); }

function addTodo(){
  var input = document.getElementById("todoInput");
  var title = input.value.trim();
  if(!title && !_todoPhotoId) return;
  var priority = document.getElementById("todoPriority").value;
  var category = document.getElementById("todoCategory").value;
  var dueDate = document.getElementById("todoDueDate").value || "";
  var data = loadTodo();
  data.items.push({
    id: Date.now(),
    title: title || "(图片任务)",
    priority: priority,
    category: category,
    dueDate: dueDate,
    done: false,
    photoId: _todoPhotoId,
    createdAt: new Date().toISOString().slice(0,10)
  });
  _todoPhotoId = null;
  saveTodo(data);
  input.value = "";
  document.getElementById("todoDueDate").value = "";
  renderTodo();
}

function toggleTodo(id){
  var data = loadTodo();
  var item = data.items.find(function(x){ return x.id===id; });
  if(!item) return;
  item.done = !item.done;
  saveTodo(data);
  renderTodo();
}

function deleteTodo(id){
  showConfirm("确定删除这个待办？").then(function(ok){
    if(!ok) return;
    var data = loadTodo();
    data.items = data.items.filter(function(x){ return x.id!==id; });
    saveTodo(data);
    renderTodo();
  });
}

async function editTodo(id){
  var data = loadTodo();
  var item = data.items.find(function(x){ return x.id===id; });
  if(!item) return;
  var vals = await showPrompt({
    title: "修改待办内容",
    fields: [{label:"待办内容", value:item.title, placeholder:""}]
  });
  if(!vals || !vals[0] || !vals[0].trim()) return;
  item.title = vals[0].trim();
  saveTodo(data);
  renderTodo();
}

function getDueStatus(dueDate){
  if(!dueDate) return {text:"", cls:""};
  // 兼容 date(YYYY-MM-DD) 和 datetime-local(YYYY-MM-DDTHH:MM)
  var datePart = dueDate.length > 10 ? dueDate.slice(0,10) : dueDate;
  var timePart = dueDate.length > 10 ? dueDate.slice(11,16) : "";
  var display = timePart ? datePart + " " + timePart : datePart;
  var today = new Date().toISOString().slice(0,10);
  if(datePart < today) return {text:"⚠️ 已逾期 "+display, cls:"overdue"};
  if(datePart === today) return {text: timePart ? "📅 今日 " + timePart : "📅 今日到期", cls:"today"};
  return {text:"📅 "+display, cls:""};
}

function renderTodo(){
  var data = loadTodo();
  var items = data.items;
  // 统计
  var total = items.length;
  var done = items.filter(function(i){ return i.done; }).length;
  var pending = total - done;
  var today = new Date().toISOString().slice(0,10);
  var todayDue = items.filter(function(i){ return !i.done && i.dueDate && i.dueDate.slice(0,10) === today; }).length;
  document.getElementById("todoTotal").textContent = total;
  document.getElementById("todoPending").textContent = pending;
  document.getElementById("todoDone").textContent = done;
  document.getElementById("todoToday").textContent = todayDue;
  document.getElementById("todoListCount").textContent = pending + " 项待完成";

  var list = document.getElementById("todoList");
  if(!list) return;
  if(items.length === 0){
    list.innerHTML = '<div class="todo-empty">还没有待办事项<br>在上方输入框添加第一个吧～</div>';
    return;
  }
  // 排序：未完成的按优先级+截止日期，完成的放底部
  var sorted = items.slice().sort(function(a,b){
    if(a.done !== b.done) return a.done ? 1 : -1;
    if(PRIORITY_ORDER[a.priority] !== PRIORITY_ORDER[b.priority]) return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if(a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if(a.dueDate) return -1;
    if(b.dueDate) return 1;
    return b.id - a.id;
  });

  list.innerHTML = sorted.map(function(item){
    var due = getDueStatus(item.dueDate);
    var doneCls = item.done ? " done" : "";
    var checkedCls = item.done ? " checked" : "";
    var checkIcon = item.done ? "✓" : "";
    return '<div class="todo-item'+doneCls+'">'
      +'<div class="todo-check'+checkedCls+'" onclick="toggleTodo('+item.id+')">'+checkIcon+'</div>'
      +'<div class="todo-content">'
        +'<div class="todo-text">'+(item.photoId?'📷 ':'')+esc(item.title)+'</div>'
        +'<div class="todo-meta">'
          +'<span class="todo-cat-tag '+item.category+'">'+CATEGORY_TEXT[item.category]+'</span>'
          +'<span class="todo-priority-tag">'+PRIORITY_TEXT[item.priority]+'</span>'
          +(due.text ? '<span class="todo-due '+due.cls+'">'+due.text+'</span>' : '')
          +'<span style="color:var(--muted)">创建于 '+item.createdAt+'</span>'
        +'</div>'
      +'</div>'
      +'<div class="todo-actions">'
        +'<div class="todo-action-btn" onclick="addToDailyFromTodo('+item.id+')" title="加到今日计划">📅</div>'
        +'<div class="todo-action-btn" onclick="editTodo('+item.id+')" title="编辑">✏️</div>'
        +'<div class="todo-action-btn" onclick="deleteTodo('+item.id+')" title="删除">🗑️</div>'
      +'</div>'
      +'</div>';
  }).join("");
}


/* ========== 首页统计更新 ========== */
function updateHomeStats(){
  try{
    // 存钱记账：本期消费笔数
    var moneyData = JSON.parse(localStorage.getItem("weh_money_data_v1"));
    var moneyCount = moneyData && moneyData.records ? moneyData.records.length : 0;
    var el1 = document.getElementById("homeMoneyCount");
    if(el1) el1.textContent = moneyCount;
  }catch(e){}
  try{
    // 吃饭健康：本周饮食记录数
    var healthData = JSON.parse(localStorage.getItem("weh_health_data_v1"));
    var healthCount = healthData && healthData.records ? healthData.records.length : 0;
    var el2 = document.getElementById("homeHealthCount");
    if(el2) el2.textContent = healthCount;
  }catch(e){}
  try{
    // 灵感捕捉：灵感总数
    var inspireData = JSON.parse(localStorage.getItem("weh_inspire_data_v1"));
    var inspireCount = inspireData && inspireData.records ? inspireData.records.length : 0;
    var el3 = document.getElementById("homeInspireCount");
    if(el3) el3.textContent = inspireCount;
  }catch(e){}
  try{
    // 决策顾问：拷问次数
    var decData = JSON.parse(localStorage.getItem(DECISION_LIVE_KEY));
    var decCount = decData && decData.chatHistory ? decData.chatHistory.length : 0;
    var el4 = document.getElementById("homeDecisionCount");
    if(el4) el4.textContent = decCount;
  }catch(e){}
}

/* ========== 工作汇报台模块 ========== */
var REPORT_KEY = "weh_report_data_v1";
var REPORT_DEFAULTS = {currentType:"weekly", currentAudience:"leader", history:[]};
var currentReportId = null;

function loadReport(){
  try{
    var d = JSON.parse(localStorage.getItem(REPORT_KEY));
    if(!d) return JSON.parse(JSON.stringify(REPORT_DEFAULTS));
    for(var k in REPORT_DEFAULTS){ if(d[k]===undefined) d[k]=REPORT_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(REPORT_DEFAULTS)); }
}
function saveReport(data){ markLocalChange(); localStorage.setItem(REPORT_KEY, JSON.stringify(data)); }

function selectReportType(type){
  var data = loadReport();
  data.currentType = type;
  saveReport(data);
  document.querySelectorAll(".report-option[data-type]").forEach(function(el){
    el.classList.toggle("active", el.dataset.type === type);
  });
}

function selectReportAudience(audience){
  var data = loadReport();
  data.currentAudience = audience;
  saveReport(data);
  document.querySelectorAll(".report-option[data-audience]").forEach(function(el){
    el.classList.toggle("active", el.dataset.audience === audience);
  });
}

/* ---- 工作汇报 · AI 整理层（AI 优先，模板兜底） ---- */
var _reportPending = false;

/* 内置模板：AI 不可用时的兜底，行为与改造前一致 */
function buildReportFallback(input, type, audience){
  var lines = input.split(/[\n。；;]/).map(function(l){ return l.trim(); }).filter(function(l){ return l.length > 0; });
  var highlights = [];
  if(type === "weekly"){
    highlights = lines.slice(0, 5).map(function(l, i){
      var prefix = ["✅ 完成", "🔄 进行中", "📌 重点", "💡 亮点", "⚠️ 风险"][i] || "📌";
      return prefix + "：" + (l.length > 40 ? l.slice(0,40)+"..." : l);
    });
  } else if(type === "project"){
    highlights = [
      "📊 项目进度：" + (lines[0] ? lines[0].slice(0,30) : "按计划推进中"),
      "✅ 已完成：" + (lines[1] ? lines[1].slice(0,30) : "核心功能开发"),
      "🔄 进行中：" + (lines[2] ? lines[2].slice(0,30) : "测试与优化"),
      "⚠️ 风险与问题：" + (lines[3] ? lines[3].slice(0,30) : "暂无重大风险"),
      "📅 下一步：" + (lines[4] ? lines[4].slice(0,30) : "继续按计划推进")
    ];
  } else {
    highlights = [
      "🎯 目标回顾：" + (lines[0] ? lines[0].slice(0,30) : "原定目标达成情况"),
      "✅ 做得好的：" + (lines[1] ? lines[1].slice(0,30) : "流程优化、效率提升"),
      "❌ 不足与教训：" + (lines[2] ? lines[2].slice(0,30) : "沟通不及时、预估偏差"),
      "💡 改进措施：" + (lines[3] ? lines[3].slice(0,30) : "建立同步机制、优化预估方法"),
      "📌 下次重点：" + (lines[4] ? lines[4].slice(0,30) : "落实改进措施")
    ];
  }
  var questions = [];
  if(audience === "leader"){
    questions = [
      {q: "这个事情的优先级是什么？跟其他任务比怎么排？", a: "建议回答：目前优先级是P0，因为直接影响下周上线；其他任务已协调顺延，不影响整体节奏。"},
      {q: "遇到的这个问题，你打算怎么解决？需要什么支持？", a: "建议回答：已初步定位原因，计划本周内出解决方案；需要XX部门配合提供数据，已在协调中。"},
      {q: "下一步的时间节点能保证吗？风险点在哪里？", a: "建议回答：按目前进度可以保证；主要风险在XX环节，已准备Plan B，最坏情况延迟1天，不影响最终交付。"}
    ];
  } else if(audience === "client"){
    questions = [
      {q: "目前的进度是否符合合同约定？会不会延期？", a: "建议回答：目前进度符合预期，关键节点均按时完成；整体不会延期，后续会每周同步进度。"},
      {q: "这个方案的效果怎么衡量？有没有数据支撑？", a: "建议回答：效果通过XX指标衡量，上线后会提供数据周报；目前已有小范围测试数据，效果符合预期。"},
      {q: "后续维护和支持怎么安排？", a: "建议回答：上线后提供3个月免费维护，之后按年度服务合同执行；有专属对接人，响应时间不超过4小时。"}
    ];
  } else {
    questions = [
      {q: "这个项目的核心创新点是什么？", a: "建议回答：核心创新在于XX方法的应用，相比传统方案效率提升30%；已有初步实验数据验证。"},
      {q: "参考文献和理论依据是什么？", a: "建议回答：主要参考XX等人2023年的研究，以及XX理论框架；文献清单已整理在附录中。"},
      {q: "下一步的研究计划是什么？", a: "建议回答：下一步计划扩大样本量做验证，同时探索XX方向的延伸应用；预计3个月内出阶段性成果。"}
    ];
  }
  var typeText = {weekly:"周报", project:"项目进展", review:"复盘总结"}[type] || "汇报";
  var opening = lines.length
    ? (typeText + "主要同步：" + (lines[0].length > 30 ? lines[0].slice(0,30) + "…" : lines[0]))
    : "";
  return { opening: opening, highlights: highlights, questions: questions, pitfalls: [] };
}

function buildReportMessages(input, type, audience){
  var cfg = loadAIConfig();
  var typeText = {weekly:"周报", project:"项目进展", review:"复盘总结"}[type] || "汇报";
  var audienceText = {leader:"直系领导", client:"甲方", teacher:"老师"}[audience] || "对方";
  var sys = "你是一个中文工作汇报助手，帮用户把他口语化的碎碎念整理成给「" + audienceText + "」看的" + typeText + "。"
          + "要求：忠于原文、不编造事实；用词具体、不空泛、不说套话；动词开头、要点前置。全部用中文。";
  if(audience === "leader") sys += "面向领导：突出进展、风险、需要的支持，口径简洁不绕弯。";
  else if(audience === "client") sys += "面向甲方：突出交付进度、效果与承诺，语气稳妥，不暴露内部问题细节。";
  else sys += "面向老师：突出目标、方法、结果与依据，保留必要的严谨表述。";
  if(cfg.persona) sys += "\n\n【关于服务对象】" + cfg.persona;
  var user = "我的碎碎念（未整理）：\n" + input + "\n\n"
    + "请只输出一个 JSON 对象（不要 markdown 代码块、不要任何解释文字），字段如下：\n"
    + "{\"opening\":\"一句话开场白，不超过50字，可以直接照着念\","
    + "\"highlights\":[\"✅ 已完成……\",\"🔄 进行中……\",\"📌 重点……\"],"
    + "\"questions\":[{\"q\":\"对方可能追问的问题\",\"a\":\"建议怎么回答\"}],"
    + "\"pitfalls\":[\"这里说得含糊、容易被追着问的点\"]}\n"
    + "要求：highlights 3~5 条，每条以合适的 emoji 前缀开头（如 ✅ 已完成 / 🔄 进行中 / ⚠️ 风险 / 📅 下一步）；"
    + "questions 恰好 3 条；pitfalls 1~3 条，确实没有就返回空数组 []。\n"
    + "注意：各字段里只写内容本身，不要复述本条要求，不要出现「字数」「JSON」「字段」「opening」「highlights」这些字样。";
  return [{ role: "system", content: sys }, { role: "user", content: user }];
}

function parseReportAI(txt){
  var o = parseAIJSON(txt);
  if(!o) return null;
  function arr(x){
    return Object.prototype.toString.call(x) === "[object Array]"
      ? x.filter(function(v){ return v !== null && v !== undefined && String(v).trim(); })
         .map(function(v){ return String(v).trim(); })
      : [];
  }
  var hs = arr(o.highlights);
  var ps = arr(o.pitfalls);
  var qs = [];
  if(Object.prototype.toString.call(o.questions) === "[object Array]"){
    o.questions.forEach(function(q){
      if(!q) return;
      if(typeof q === "string"){
        if(q.trim()) qs.push({ q: q.trim(), a: "（AI 未给出建议回答）" });
        return;
      }
      var qq = _aiStr(q.q || q.question), aa = _aiStr(q.a || q.answer);
      if(qq) qs.push({ q: qq, a: aa || "（AI 未给出建议回答）" });
    });
  }
  if(!hs.length || !qs.length) return null;
  function clean(x){ return _stripAIMeta(x); }
  function keep(x){ return !!x; }
  return {
    opening: clean(_aiStr(o.opening)),
    highlights: hs.slice(0, 5).map(clean).filter(keep),
    questions: qs.slice(0, 3).map(function(x){ return { q: clean(x.q), a: clean(x.a) || "（AI 未给出建议回答）" }; }),
    pitfalls: ps.slice(0, 3).map(clean).filter(keep)
  };
}

function generateReportAI(input, type, audience){
  var cfg = loadAIConfig();
  if(!(cfg.key && cfg.base && cfg.model)){ return Promise.reject(new Error("未配置 AI")); }
  return aiChat(cfg, buildReportMessages(input, type, audience), 45).then(function(res){
    var r = parseReportAI(res.content);
    if(!r){ throw new Error("AI 返回的内容无法解析"); }
    r.source = "ai";
    r.model = cfg.model;
    r.at = Date.now();
    if(res.reasoning) r.reasoning = res.reasoning.slice(0, 4000);
    return r;
  });
}

function renderReportLoading(){
  var box = document.getElementById("reportResult");
  var title = document.getElementById("reportResultTitle");
  var exportBtn = document.getElementById("reportExportBtn");
  if(!box) return;
  if(title) title.textContent = "AI 正在整理这份汇报…";
  if(exportBtn) exportBtn.style.display = "none";
  box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:60px 20px;font-size:13px;line-height:1.8">'
    + '正在读你的碎碎念、提炼要点、预判对方会问什么…<br>通常 5~15 秒，稍等一下下</div>';
}

function generateReport(){
  var start = Date.now();
  var input = document.getElementById("reportInput").value.trim();
  if(!input && !_reportPhotoId){
    toast("请先输入内容或添加照片");
    return;
  }
  if(_reportPending){ toast("上一份还在生成中，稍等一下下"); return; }
  var data = loadReport();
  var type = data.currentType;
  var audience = data.currentAudience;
  var typeText = {weekly:"周报", project:"项目进展", review:"复盘总结"}[type];
  var audienceText = {leader:"直系领导", client:"甲方", teacher:"老师"}[audience];
  var btn = document.getElementById("reportGenerateBtn");
  var fb = buildReportFallback(input, type, audience);

  function finish(built, isAI){
    var result = {
      type: type, audience: audience, typeText: typeText, audienceText: audienceText,
      input: input,
      opening: built.opening || "",
      highlights: built.highlights || [],
      questions: built.questions || [],
      pitfalls: built.pitfalls || [],
      source: isAI ? "ai" : "template",
      model: built.model || "",
      reasoning: built.reasoning || "",
      createdAt: new Date().toISOString().slice(0,16).replace("T", " ")
    };
    var reportId = Date.now();
    var d = loadReport();
    d.history.unshift({
      id: reportId, type: type, audience: audience, typeText: typeText, audienceText: audienceText,
      input: input, opening: result.opening, highlights: result.highlights,
      questions: result.questions, pitfalls: result.pitfalls,
      source: result.source, model: result.model, createdAt: result.createdAt
    });
    if(d.history.length > 20) d.history = d.history.slice(0, 20);
    saveReport(d);
    currentReportId = reportId;
    logAction("工作汇报", "生成汇报", input, typeText + " / " + audienceText, Date.now()-start, "success");
    renderReportResult(result);
    renderReportHistory();
  }

  if(!aiReady()){
    finish(fb, false);
    toast("未配置 AI，已用内置模板生成（去 设置 → 🤖 AI 延伸 里填 Key）");
    return;
  }
  _reportPending = true;
  if(btn){ btn.disabled = true; btn.textContent = "AI 正在整理…"; }
  renderReportLoading();
  generateReportAI(input, type, audience).then(function(r){
    _reportPending = false;
    if(btn){ btn.disabled = false; btn.textContent = "✨ 生成精简汇报"; }
    finish(r, true);
  }).catch(function(e){
    _reportPending = false;
    if(btn){ btn.disabled = false; btn.textContent = "✨ 生成精简汇报"; }
    finish(fb, false);
    toast("AI 生成失败（已用内置模板）：" + e.message);
    logAction("工作汇报", "生成汇报", input, "失败：" + e.message, Date.now()-start, "fail");
  });
}

function renderReportResult(result){
  var box = document.getElementById("reportResult");
  var title = document.getElementById("reportResultTitle");
  var exportBtn = document.getElementById("reportExportBtn");
  if(!box) return;
  if(title) title.textContent = result.typeText + " · 汇报对象：" + result.audienceText + " · " + result.createdAt;
  if(exportBtn) exportBtn.style.display = "inline-block";
  var reportNewBtn = document.getElementById("reportNewBtn");
  if(reportNewBtn) reportNewBtn.style.display = "inline-block";

  var highlightsHtml = (result.highlights || []).map(function(h){ return "<li>" + esc(h) + "</li>"; }).join("");
  var questionsHtml = (result.questions || []).map(function(q){
    return '<div class="report-question"><div class="report-question-q">❓ ' + esc(q.q) + '</div><div class="report-question-a">💡 ' + esc(q.a) + '</div></div>';
  }).join("");
  var pitfallsHtml = (result.pitfalls || []).map(function(p){ return "<li>" + esc(p) + "</li>"; }).join("");

  var html = '';
  if(result.opening){
    html += '<div class="report-section"><div class="report-section-title">🎬 一句话开场</div>'
          + '<div class="report-section-content" style="font-weight:600">' + esc(result.opening) + '</div></div>';
  }
  html += '<div class="report-section"><div class="report-section-title">📝 精简汇报（' + result.typeText + '）</div>'
        + '<div class="report-section-content"><ul>' + highlightsHtml + '</ul></div></div>'
        + '<div class="report-section"><div class="report-section-title">🎯 预判' + result.audienceText + '会追问的'
        + ((result.questions || []).length || 3) + '个问题</div><div>' + questionsHtml + '</div></div>';
  if(pitfallsHtml){
    html += '<div class="report-section"><div class="report-section-title">⚠️ 可能被追问的坑</div>'
          + '<div class="report-section-content"><ul>' + pitfallsHtml + '</ul></div></div>';
  }
  if(result.reasoning){
    html += '<details class="d-think" style="margin:0 16px 12px"><summary>💭 思考过程（点开看）</summary>'
          + '<div class="d-think-body">' + esc(result.reasoning) + '</div></details>';
  }
  html += '<div class="report-section"><div class="report-section-title">💡 原始碎碎念</div>'
        + '<div class="report-section-content" style="color:var(--muted);font-size:12px">' + esc(result.input).replace(/\n/g, "<br>") + '</div></div>'
        + (result.source === "ai"
            ? '<div class="ai-src">🤖 由 ' + esc(result.model || "AI") + ' 生成 · 改完碎碎念可以再点一次生成</div>'
            : (result.source === "template"
                ? '<div class="ai-src">内置模板生成（未接入 AI，去 设置 → 🤖 AI 延伸 里填 Key）</div>'
                : ''));
  box.innerHTML = html;
}

/* 仅清当前结果视图，不动历史（历史保留，符合生成类保留历史原则） */
function clearReportResult(){
  currentReportId = null;
  var box = document.getElementById("reportResult");
  var title = document.getElementById("reportResultTitle");
  var exportBtn = document.getElementById("reportExportBtn");
  var newBtn = document.getElementById("reportNewBtn");
  if(title) title.textContent = "在左边填写后点生成";
  if(exportBtn) exportBtn.style.display = "none";
  if(newBtn) newBtn.style.display = "none";
  if(box) box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:60px 20px;font-size:13px;line-height:1.8">'
    + '选择汇报类型和对象<br>'
    + '在左边输入碎碎念（做了什么、遇到什么问题、下一步计划）<br>'
    + '点"✨ 生成精简汇报"<br>'
    + '<span style="color:var(--pink-deep);font-weight:700">AI会参考工作SOP的模板，把"做了一大堆"翻译成"做出了什么"</span></div>';
}

function renderReportHistory(){
  var data = loadReport();
  var box = document.getElementById("reportHistory");
  var count = document.getElementById("reportHistoryCount");
  if(count) count.textContent = data.history.length + " 份";
  if(!box) return;
  if(data.history.length === 0){
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px;font-size:12px">还没有历史汇报</div>';
    return;
  }
  box.innerHTML = data.history.map(function(r){
    var activeCls = r.id === currentReportId ? " active" : "";
    return '<div class="report-history-item'+activeCls+'" onclick="loadReportHistory('+r.id+')">'
      +'<div style="display:flex;justify-content:space-between;align-items:flex-start">'
      +'<div style="flex:1">'
      +'<div class="report-history-title">'+r.typeText+' · '+r.audienceText+'</div>'
      +'<div class="report-history-meta">'+r.createdAt+' · '+(r.input.length>20?r.input.slice(0,20)+"...":r.input)+'</div>'
      +'</div>'
      +'<div class="report-delete-btn" onclick="event.stopPropagation();deleteReport('+r.id+')" title="删除">🗑️</div>'
      +'</div>'
      +'</div>';
  }).join("");
}

function loadReportHistory(id){
  var data = loadReport();
  var r = data.history.find(function(x){ return x.id===id; });
  if(!r) return;
  currentReportId = id;
  renderReportResult(r);
  renderReportHistory();
}

function exportReport(){
  if(!currentReportId){
    toast("请先生成或选择一份汇报");
    return;
  }
  var data = loadReport();
  var r = data.history.find(function(x){ return x.id===currentReportId; });
  if(!r) return;

  var md = "---\n";
  md += "title: " + r.typeText + " - " + r.createdAt.slice(0,10) + "\n";
  md += "type: " + r.type + "\n";
  md += "audience: " + r.audience + "\n";
  md += "date: " + r.createdAt.slice(0,10) + "\n";
  md += "tags: [工作汇报, " + r.typeText + "]\n";
  md += "---\n\n";
  md += "# " + r.typeText + "（汇报对象：" + r.audienceText + "）\n\n";
  md += "> 生成时间：" + r.createdAt + "\n\n";
  if(r.opening){ md += "## 🎬 一句话开场\n\n" + r.opening + "\n\n"; }
  md += "## 📝 精简汇报\n\n";
  r.highlights.forEach(function(h){ md += "- " + h + "\n"; });
  md += "\n";
  md += "## 🎯 预判追问\n\n";
  r.questions.forEach(function(q, i){
    md += "### " + (i+1) + ". " + q.q + "\n\n";
    md += "**建议回答**：" + q.a + "\n\n";
  });
  if(r.pitfalls && r.pitfalls.length){
    md += "## ⚠️ 可能被追问的坑\n\n";
    r.pitfalls.forEach(function(p){ md += "- " + p + "\n"; });
    md += "\n";
  }
  md += "## 💡 原始碎碎念\n\n";
  md += r.input + "\n\n";
  md += "---\n";
  md += "*由 Weh Atelier 工作汇报台生成 · 参考工作SOP知识库模板*\n";

  var filename = "汇报-" + r.typeText + "-" + r.createdAt.slice(0,10) + ".md";
  var blob = new Blob([md], {type: "text/markdown;charset=utf-8"});
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}


function deleteReport(id){
  showConfirm("确定删除这份汇报？").then(function(ok){
    if(!ok) return;
    var data = loadReport();
    data.history = data.history.filter(function(x){ return x.id!==id; });
    saveReport(data);
    if(currentReportId === id){
      currentReportId = null;
      document.getElementById("reportResultTitle").textContent = "在左边填写后点生成";
      document.getElementById("reportExportBtn").style.display = "none";
      document.getElementById("reportResult").innerHTML = '<div style="text-align:center;color:var(--muted);padding:60px 20px;font-size:13px;line-height:1.8">选择汇报类型和对象<br>在左边输入碎碎念（做了什么、遇到什么问题、下一步计划）<br>点"✨ 生成精简汇报"<br><span style="color:var(--pink-deep);font-weight:700">AI会参考工作SOP的模板，把"做了一大堆"翻译成"做出了什么"</span></div>';
    }
    renderReportHistory();
  });
}



/* ========== 日计划台模块 ========== */
var DAILY_KEY = "weh_daily_data_v1";
var DAILY_DEFAULTS = {date:"", tasks:[], review:""};
var DAILY_PRIORITY = {high:{text:"🔴 高", color:"#e05050"}, medium:{text:"🟡 中", color:"#ffa94d"}, low:{text:"🟢 低", color:"#72b05e"}};

function loadDaily(){
  try{
    var d = JSON.parse(localStorage.getItem(DAILY_KEY));
    var today = new Date().toISOString().slice(0,10);
    if(!d || d.date !== today){
      // 新的一天，重置
      return JSON.parse(JSON.stringify(DAILY_DEFAULTS));
    }
    for(var k in DAILY_DEFAULTS){ if(d[k]===undefined) d[k]=DAILY_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(DAILY_DEFAULTS)); }
}
function saveDaily(data){ markLocalChange();
  data.date = new Date().toISOString().slice(0,10);
  localStorage.setItem(DAILY_KEY, JSON.stringify(data));
}

function addDailyTask(){
  var input = document.getElementById("dailyInput");
  var title = input.value.trim();
  if(!title && !_dailyPhotoId) return;
  var priority = document.getElementById("dailyPriority").value;
  var duration = parseInt(document.getElementById("dailyDuration").value);
  var data = loadDaily();
  data.tasks.push({
    id: Date.now(),
    title: title || "(图片任务)",
    priority: priority,
    duration: duration,
    done: false,
    photoId: _dailyPhotoId
  });
  _dailyPhotoId = null;
  saveDaily(data);
  input.value = "";
  renderDaily();
}

function toggleDailyTask(id){
  var data = loadDaily();
  var task = data.tasks.find(function(t){ return t.id===id; });
  if(!task) return;
  task.done = !task.done;
  saveDaily(data);
  renderDaily();
}

function deleteDailyTask(id){
  var data = loadDaily();
  data.tasks = data.tasks.filter(function(t){ return t.id!==id; });
  saveDaily(data);
  renderDaily();
}

function saveDailyReview(){
  var review = document.getElementById("dailyReview").value;
  var data = loadDaily();
  data.review = review;
  saveDaily(data);
}

function renderDaily(){
  var data = loadDaily();
  var today = new Date();
  var weekdays = ["周日","周一","周二","周三","周四","周五","周六"];
  document.getElementById("dailyDateNum").textContent = today.getDate();
  document.getElementById("dailyWeekday").textContent = weekdays[today.getDay()];
  document.getElementById("dailyMonth").textContent = (today.getMonth()+1) + "月";

  // 进度
  var total = data.tasks.length;
  var done = data.tasks.filter(function(t){ return t.done; }).length;
  document.getElementById("dailyProgressText").textContent = done + "/" + total;
  var percent = total > 0 ? Math.round(done/total*100) : 0;
  document.getElementById("dailyProgressFill").style.width = percent + "%";

  // 任务列表
  document.getElementById("dailyTaskCount").textContent = total + " 项";
  var list = document.getElementById("dailyTaskList");
  if(total === 0){
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:24px;font-size:12px">还没有任务，在上方添加第一个吧～</div>';
  } else {
    // 按优先级排序
    var sorted = data.tasks.slice().sort(function(a,b){
      var order = {high:0, medium:1, low:2};
      if(order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
      return a.id - b.id;
    });
    list.innerHTML = sorted.map(function(t){
      var doneCls = t.done ? " done" : "";
      var checkedCls = t.done ? " checked" : "";
      var p = DAILY_PRIORITY[t.priority];
      return '<div class="daily-task-item'+doneCls+'">'
        +'<div class="daily-task-check'+checkedCls+'" onclick="toggleDailyTask('+t.id+')">'+(t.done?"✓":"")+'</div>'
        +'<div class="daily-task-content">'
          +'<div class="daily-task-text">'+esc(t.title)+'</div>'
          +'<div class="daily-task-meta"><span>'+p.text+'</span><span>⏱️ '+t.duration+'分钟</span></div>'
        +'</div>'
        +'<div class="daily-task-delete" onclick="deleteDailyTask('+t.id+')">🗑️</div>'
        +'</div>';
    }).join("");
  }

  // 时间轴
  var timeline = document.getElementById("dailyTimeline");
  var pendingTasks = data.tasks.filter(function(t){ return !t.done; });
  if(pendingTasks.length === 0){
    timeline.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px;font-size:12px">今日任务全部完成啦！🎉</div>';
  } else {
    var startHour = 9; // 从9点开始
    var currentMin = startHour * 60;
    timeline.innerHTML = pendingTasks.map(function(t){
      var startH = Math.floor(currentMin/60);
      var startM = currentMin % 60;
      var endMin = currentMin + t.duration;
      var endH = Math.floor(endMin/60);
      var endM = endMin % 60;
      var timeStr = (startH<10?"0":"")+startH+":"+(startM<10?"0":"")+startM+" - "+(endH<10?"0":"")+endH+":"+(endM<10?"0":"")+endM;
      currentMin = endMin;
      var p = DAILY_PRIORITY[t.priority];
      return '<div class="daily-time-block" style="border-left-color:'+p.color+'">'
        +'<span class="daily-time-range">'+timeStr+'</span>'
        +'<span class="daily-time-title">'+esc(t.title)+'</span>'
        +'<span class="daily-time-duration">'+t.duration+'分钟</span>'
        +'</div>';
    }).join("");
  }

  // AI说真话
  var truthBox = document.getElementById("dailyTruth");
  if(total === 0){
    truthBox.innerHTML = '<div style="text-align:center;color:var(--muted);padding:12px;font-size:13px">添加任务后AI会给你实话实说～</div>';
  } else {
    var totalMin = data.tasks.reduce(function(sum,t){ return sum + t.duration; }, 0);
    var totalHour = (totalMin/60).toFixed(1);
    var truth = "";
    if(total > 8){
      truth = '<div class="truth-label">⚠️ 排太多了</div>你今天排了 '+total+' 件事，预计需要 '+totalHour+' 小时，明显做不完。建议砍掉 '+Math.ceil(total*0.3)+' 件低优先级的，先保证高优先级的完成质量。';
    } else if(totalHour > 8){
      truth = '<div class="truth-label">⏰ 时间太紧</div>全部任务预计需要 '+totalHour+' 小时，超过了正常工作时长。建议把一些任务移到明天，或者降低预期。';
    } else if(done === total && total > 0){
      truth = '<div class="truth-label">🎉 全部完成</div>今天 '+total+' 件任务全部完成，效率很高！记得复盘一下哪些做得好，哪些可以改进。';
    } else if(done > 0){
      truth = '<div class="truth-label">💪 继续加油</div>已完成 '+done+'/'+total+' 件，进度 '+percent+'%。保持节奏，高优先级的先做完。';
    } else {
      truth = '<div class="truth-label">🚀 开始吧</div>今天有 '+total+' 件任务，预计 '+totalHour+' 小时。先从高优先级的开始，一件一件来。';
    }
    truthBox.innerHTML = truth;
  }

  // 复盘
  document.getElementById("dailyReview").value = data.review || "";
}


function addToDailyFromTodo(todoId){
  var todoData = JSON.parse(localStorage.getItem("weh_todo_data_v1"));
  if(!todoData || !todoData.items) return;
  var todo = todoData.items.find(function(t){ return t.id===todoId; });
  if(!todo) return;
  if(todo.done){
    toast("该任务已完成，无需加到今日计划");
    return;
  }
  var dailyData = loadDaily();
  // 检查是否已经加过
  var exists = dailyData.tasks.some(function(t){ return t.title === todo.title; });
  if(exists){
    toast("该任务已在今日计划中");
    return;
  }
  dailyData.tasks.push({
    id: Date.now(),
    title: todo.title,
    priority: todo.priority,
    duration: 30,
    done: false
  });
  saveDaily(dailyData);
  toast("已加到今日计划：" + todo.title);
  if(document.getElementById("dailyInput")){
    renderDaily();
  }
}

function addInspireToTodo(inspireId){
  var inspireData = loadInspire();
  var r = inspireData.records.find(function(x){ return x.id===inspireId; });
  if(!r) return;
  var todoData = JSON.parse(localStorage.getItem("weh_todo_data_v1"));
  if(!todoData) todoData = {items:[]};
  var exists = todoData.items.some(function(t){ return t.title === r.content; });
  if(exists){
    toast("该灵感已在待办清单中");
    return;
  }
  todoData.items.push({
    id: Date.now(),
    title: r.content,
    priority: "medium",
    category: "other",
    dueDate: "",
    done: false,
    createdAt: new Date().toISOString().slice(0,10)
  });
  localStorage.setItem("weh_todo_data_v1", JSON.stringify(todoData));
  toast("已转到待办清单：" + (r.content.length>20?r.content.slice(0,20)+"...":r.content));
}

function addInspireToDaily(inspireId){
  var inspireData = loadInspire();
  var r = inspireData.records.find(function(x){ return x.id===inspireId; });
  if(!r) return;
  var dailyData = loadDaily();
  var exists = dailyData.tasks.some(function(t){ return t.title === r.content; });
  if(exists){
    toast("该灵感已在今日计划中");
    return;
  }
  dailyData.tasks.push({
    id: Date.now(),
    title: r.content,
    priority: "medium",
    duration: 30,
    done: false
  });
  saveDaily(dailyData);
  toast("已加到今日计划：" + (r.content.length>20?r.content.slice(0,20)+"...":r.content));
  if(document.getElementById("dailyInput")){
    renderDaily();
  }
}

function initDaily(){
  renderDaily();
}
function initReport(){
  var data = loadReport();
  // 恢复选中状态
  document.querySelectorAll(".report-option[data-type]").forEach(function(el){
    el.classList.toggle("active", el.dataset.type === data.currentType);
  });
  document.querySelectorAll(".report-option[data-audience]").forEach(function(el){
    el.classList.toggle("active", el.dataset.audience === data.currentAudience);
  });
  renderReportHistory();
}

/* ========== 设置页 ========== */
var SETTINGS_KEY = "weh_settings_v1";
var SETTINGS_DEFAULTS = {theme:"pink", glassOpacity:75, veilOpacity:50, blurRadius:18, fontSize:"medium", preferences:{}};
var ENG_SCENE_KEY = 'weh_eng_scene_v1';
var ENG_SCENE_CHATS_KEY = 'weh_eng_scene_chats_v1';
var ENG_LONG_KEY = 'weh_eng_long_v1';
var ENG_SCENE_SYS = {
  negotiation: '你是海外供应商的资深销售，正在和中国采购（用户）谈一批货的交期、报价和付款条款。用英语回复，语气专业但可让步。每次只说一两句，推动谈判。不要替用户说话。',
  email: '用户会给你一段中文或英文的邮件草稿或场景，请你：1) 用专业商务英语重写或补全这封邮件；2) 用中文简短说明你改了什么、为什么。',
  interview: '你是一家外企的供应链面试官，用英语向用户提问，围绕他的供应链实习与项目经历。每次问一个问题，等用户回答后再继续。不要替用户回答。'
};
var DATA_KEYS = {
  money: "weh_money_data_v1",
  health: "weh_health_data_v1",
  inspire: "weh_inspire_data_v1",
  decision: "weh_decision_data_v1",
  report: "weh_report_data_v1",
  daily: "weh_daily_data_v1",
  todo: "weh_todo_data_v1",
  job: "weh_job_data_v1",
  company: "weh_company_data_v1",
  library: "weh_library_data_v1",
  manifest: "weh_manifest_data_v1",
  selflog: SELFLOG_KEY,
  engScene: ENG_SCENE_KEY,
  engLong: ENG_LONG_KEY,
  workplace: "weh_workplace_data_v1",
  draw: "weh_draw_v1"
};

function loadSettings(){
  try{
    var s = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if(!s) return JSON.parse(JSON.stringify(SETTINGS_DEFAULTS));
    for(var k in SETTINGS_DEFAULTS){ if(s[k]===undefined) s[k]=SETTINGS_DEFAULTS[k]; }
    return s;
  }catch(e){ return JSON.parse(JSON.stringify(SETTINGS_DEFAULTS)); }
}
function saveSettings(s){ markLocalChange(); localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }

function switchSettingsTab(tab){
  document.querySelectorAll(".settings-nav-item").forEach(function(el){
    el.classList.toggle("active", el.dataset.tab === tab);
  });
  document.querySelectorAll(".settings-tab").forEach(function(el){
    el.classList.toggle("active", el.id === "settings-"+tab);
  });
}

function setTheme(theme){
  var s = loadSettings();
  s.theme = theme;
  saveSettings(s);
  document.querySelectorAll(".theme-dot").forEach(function(el){
    el.classList.toggle("active", el.classList.contains("theme-"+theme));
  });
  // 应用主题色（通过CSS变量）
  var colors = {
    pink: {primary:"#db7093", secondary:"#b48ed9"},
    blue: {primary:"#74b9ff", secondary:"#a29bfe"},
    green: {primary:"#00b894", secondary:"#81ecec"},
    orange: {primary:"#ffa502", secondary:"#ff6348"},
    rose: {primary:"#c9835f", secondary:"#e3b7a8"},
    crimson: {primary:"#a8203f", secondary:"#d8567a"},
    ink: {primary:"#3a3a44", secondary:"#8d8798"}
  };
  var c = colors[theme] || colors.pink;
  document.documentElement.style.setProperty("--pink-deep", c.primary);
  document.documentElement.style.setProperty("--purple", c.secondary);
  // 同时设置渐变相关变量，让左侧栏、按钮等也跟着主题色变化
  document.documentElement.style.setProperty("--grad-from", c.primary);
  document.documentElement.style.setProperty("--grad-to", c.secondary);
  // hex转rgb，设置阴影
  var r = parseInt(c.primary.slice(1,3),16);
  var g = parseInt(c.primary.slice(3,5),16);
  var b = parseInt(c.primary.slice(5,7),16);
  document.documentElement.style.setProperty("--grad-shadow", "rgba("+r+","+g+","+b+",0.3)");
  // 同时设置pink/lav系列变量，让hover等效果也跟着变
  document.documentElement.style.setProperty("--pink", c.primary);
  document.documentElement.style.setProperty("--lav", c.secondary);
}

function setGlassOpacity(value){
  var s = loadSettings();
  s.glassOpacity = parseInt(value);
  saveSettings(s); markLocalChange();
  document.getElementById("glassOpacityValue").textContent = value + "%";
  // 应用透明度
  document.documentElement.style.setProperty("--glass-opacity", value/100);
}

function setVeilOpacity(value){
  var s = loadSettings();
  s.veilOpacity = parseInt(value);
  saveSettings(s); markLocalChange();
  document.getElementById("veilOpacityValue").textContent = value + "%";
  var base = value / 100;
  document.documentElement.style.setProperty("--veil-alpha", base);
  // 直接用全局色相变量重新设置遮罩，不需要重新加载背景图
  var H = currentHueH || 0;
  var topAlpha = (base * 0.7).toFixed(2);
  var botAlpha = base.toFixed(2);
  document.documentElement.style.setProperty("--veil-top", "hsla("+Math.round(H)+",50%,97%,"+topAlpha+")");
  document.documentElement.style.setProperty("--veil-bot", "hsla("+Math.round(H)+",50%,97%,"+botAlpha+")");
}

function setBlurRadius(value){
  var s = loadSettings();
  s.blurRadius = parseInt(value);
  saveSettings(s); markLocalChange();
  document.getElementById("blurRadiusValue").textContent = value + "px";
  document.documentElement.style.setProperty("--blur-radius", value + "px");
}

function setFontSize(size){
  var s = loadSettings();
  s.fontSize = size;
  saveSettings(s); markLocalChange();
  var sizes = {small:"13px", medium:"14px", large:"15px"};
  document.documentElement.style.fontSize = sizes[size] || "14px";
}


/* ========== 🤖 AI 延伸（大模型接入） ========== */
var AI_CONFIG_KEY = "weh_ai_config_v1";
var AI_PERSONA_DEFAULT = "我是文雪，供应链 / 物流方向，正在准备求职。平时用碎片化的方式记录灵感，关注求职、学习、知识管理与个人成长。";
/* thinking:true = 该服务商用「请求参数」切换思考模式（目前只有 DeepSeek 这类）；
   其他家一般靠模型名区分（如带 thinking / reasoner 字样的型号），所以开关只对有 thinking 标记的家生效 */
var AI_PROVIDERS = {
  deepseek:    { name: "DeepSeek",        base: "https://api.deepseek.com/v1",                       model: "deepseek-flash",      thinking: true,
                 models: ["deepseek-flash", "deepseek-v4-pro", "deepseek-chat", "deepseek-reasoner"],
                 hint: "推荐 deepseek-flash（V4.1-Flash，便宜快）；deepseek-v4-pro 更强更贵；deepseek-chat / deepseek-reasoner 是将停用的旧名。这家的模型列表接口不允许浏览器跨域，请从内置候选里选或直接手填。" },
  zhipu:       { name: "智谱 GLM",        base: "https://open.bigmodel.cn/api/paas/v4",               model: "glm-5.3-flash", thinking: true,
                 models: ["glm-5.3-flash", "glm-5.3-flashx", "glm-5.3", "glm-5.2", "glm-5.1", "glm-5", "glm-4.7", "glm-4.6", "glm-4.5"],
                 hint: "点「拉取可用模型」能拿到你账号可用的全部模型名。推荐 glm-5.3-flash：原生多模态（能看图）+ 自带深度思考 + 最便宜。" },
  moonshot:    { name: "Kimi / Moonshot", base: "https://api.moonshot.cn/v1",                        model: "moonshot-v1-8k",
                 models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
                 hint: "点「拉取可用模型」能拿到你账号可用的全部模型名。" },
  dashscope:   { name: "通义千问",         base: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-plus",
                 models: ["qwen-plus", "qwen-turbo", "qwen-max"],
                 hint: "这家的模型列表接口不允许浏览器跨域，请从内置候选里选或直接手填（带思考的型号如 qwq-plus）。" },
  siliconflow: { name: "硅基流动",         base: "https://api.siliconflow.cn/v1",                     model: "Qwen/Qwen2.5-7B-Instruct",
                 models: ["Qwen/Qwen2.5-7B-Instruct", "deepseek-ai/DeepSeek-V3"],
                 hint: "点「拉取可用模型」能拿到你账号可用的全部模型名。" },
  openrouter:  { name: "OpenRouter",      base: "https://openrouter.ai/api/v1",                      model: "openai/gpt-4o-mini",
                 models: ["openai/gpt-4o-mini", "openai/gpt-4o"],
                 hint: "点「拉取可用模型」能列出全站模型（这一家不填 Key 也能列）。" },
  custom:      { name: "自定义",           base: "",                                                  model: "",                    models: [],
                 hint: "自己填接口地址与模型名。" }
};
var AI_CONFIG_DEFAULTS = { provider: "deepseek", base: "https://api.deepseek.com/v1", key: "", model: "deepseek-flash", persona: "", thinking: false, effort: "high" };
/* 官方合法取值只有 low / high / max（传 medium 会被映射成 low），默认 high；
   注意 DeepSeek 思考模式「默认就是开着的」，所以不勾选时我们要显式发 disabled，否则会悄悄变慢变贵 */
var AI_EFFORTS = ["low", "high", "max"];
var AI_EFFORT_TEXT = { low: "省", high: "高", max: "最高" };
var AI_OLD_MODELS = ["deepseek-chat", "deepseek-reasoner", "deepseek-v4-flash"];
var _aiExtPendingId = null;
var _aiFailCache = {};
var _aiModelIds = [];   // 上次「拉取可用模型」拿到的模型名列表

function loadAIConfig(){
  try{
    var c = JSON.parse(localStorage.getItem(AI_CONFIG_KEY));
    if(!c || typeof c !== "object") c = {};
    for(var k in AI_CONFIG_DEFAULTS){ if(c[k] === undefined) c[k] = AI_CONFIG_DEFAULTS[k]; }
    c.thinking = !!c.thinking;
    if(AI_EFFORTS.indexOf(c.effort) < 0) c.effort = "high";   // 兼容早期写入的非法取值
    if(!c.persona) c.persona = AI_PERSONA_DEFAULT;
    /* 每个服务商分别记住自己的 Key（keys 映射），切换服务商时不用重填 */
    if(!c.keys || typeof c.keys !== "object" || Array.isArray(c.keys)) c.keys = {};
    if(c.key && !c.keys[c.provider]) c.keys[c.provider] = c.key;   // 迁移旧配置：现有 Key 归到当前服务商
    c.key = c.keys[c.provider] || "";
    return c;
  }catch(e){
    var d = JSON.parse(JSON.stringify(AI_CONFIG_DEFAULTS));
    d.persona = AI_PERSONA_DEFAULT;
    d.keys = {};
    return d;
  }
}
/* 注意：AI 配置刻意不进云同步（Key 不落到 Gist），也不调 markLocalChange，避免白跑一次上传 */
function saveAIConfig(c){ localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(c)); }
function aiReady(){ var c = loadAIConfig(); return !!(c.key && c.base && c.model); }

function readAIInputs(){
  var c = loadAIConfig();
  var p = document.getElementById("aiProvider"), b = document.getElementById("aiBase");
  var k = document.getElementById("aiKey"), m = document.getElementById("aiModel");
  var pe = document.getElementById("aiPersona");
  var cb = document.getElementById("aiThinking"), ef = document.getElementById("aiEffort");
  if(p) c.provider = p.value;
  if(b) c.base = b.value.trim();
  if(k) c.key = k.value.trim();
  if(m) c.model = m.value.trim();
  if(pe) c.persona = pe.value.trim();
  if(cb) c.thinking = !!cb.checked;
  if(ef) c.effort = ef.value;
  if(!c.keys || typeof c.keys !== "object" || Array.isArray(c.keys)) c.keys = {};
  if(c.provider) c.keys[c.provider] = c.key;   // 当前 Key 记到它所属的服务商名下
  return c;
}
function aiInit(){
  var c = loadAIConfig();
  var p = document.getElementById("aiProvider"), b = document.getElementById("aiBase");
  var k = document.getElementById("aiKey"), m = document.getElementById("aiModel");
  var pe = document.getElementById("aiPersona");
  var cb = document.getElementById("aiThinking"), ef = document.getElementById("aiEffort");
  if(p) p.value = c.provider || "deepseek";
  if(b) b.value = c.base || "";
  if(k) k.value = c.key || "";
  if(m) m.value = c.model || "";
  if(pe) pe.value = c.persona || AI_PERSONA_DEFAULT;
  if(cb) cb.checked = !!c.thinking;
  if(ef) ef.value = c.effort || "high";
  renderModelOptions(c.provider || "deepseek");
  updateAIModelHint(c.provider || "deepseek");
  applyThinkAvailability(c.provider || "deepseek");
  renderAIStatus();
}
function renderAIStatus(){
  var el = document.getElementById("aiStatus");
  if(!el) return;
  var c = loadAIConfig();
  if(!c.key){
    el.textContent = "未配置 Key —— 灵感延伸暂用内置模板";
    el.style.color = "var(--muted)";
    return;
  }
  var pv = AI_PROVIDERS[c.provider];
  var txt = "已配置 · " + ((pv && pv.name) || "自定义") + " · " + c.model;
  if(c.thinking && pv && pv.thinking){ txt += " · 🧠 深度思考（" + (AI_EFFORT_TEXT[c.effort] || "标准") + "）"; }
  var _warn = "";
  if(c.provider === "deepseek" && AI_OLD_MODELS.indexOf(c.model) >= 0){
    _warn = "　⚠️ 这个模型名即将停用，建议改成 deepseek-flash";
  }else if(c.provider === "zhipu" && String(c.model).indexOf("glm-4-flash") === 0){
    _warn = "　⚠️ 这个模型名可能已下线，建议点「拉取可用模型」改选 glm-5.3-flash";
  }
  if(_warn){ txt += _warn; el.style.color = "#c62828"; }
  else{ el.style.color = "#2e7d32"; }
  el.textContent = txt;
}
function saveAISettings(silent){
  var c = readAIInputs();
  saveAIConfig(c);
  renderAIStatus();
  if(!silent){
    toast(c.key ? "已保存 AI 配置" : "已保存（未填 Key，暂时用内置模板）");
  }
}
function onAIProviderChange(){
  var p = document.getElementById("aiProvider");
  var key = p ? p.value : "custom";
  var kEl = document.getElementById("aiKey");
  var prev = loadAIConfig();
  if(!prev.keys || typeof prev.keys !== "object" || Array.isArray(prev.keys)) prev.keys = {};
  /* ① 切换前：把输入框里的 Key 记到「旧服务商」名下 */
  if(kEl && prev.provider && prev.provider !== key){ prev.keys[prev.provider] = (kEl.value || "").trim(); }
  saveAIConfig(prev);
  /* ② 切换后：把「新服务商」记过的 Key 填回输入框（没记过就清空，避免串用别家的 Key） */
  if(kEl){ kEl.value = (prev.keys[key] !== undefined) ? prev.keys[key] : ""; }
  var pv = AI_PROVIDERS[key];
  if(pv && key !== "custom"){
    var b = document.getElementById("aiBase"), m = document.getElementById("aiModel");
    if(b) b.value = pv.base;
    if(m) m.value = pv.model;
  }
  renderModelOptions(key);
  updateAIModelHint(key);
  applyThinkAvailability(key);
  saveAISettings(true);
}

/* 把该服务商的内置候选模型填进 datalist（输入框仍可手填任意模型名） */
function renderModelOptions(provider){
  var pv = AI_PROVIDERS[provider];
  _applyModelList((pv && pv.models) ? pv.models : []);
  _aiModelIds = [];
  _renderModelChips();
}
function _applyModelList(ids){
  var dl = document.getElementById("aiModelOptions");
  if(!dl) return;
  dl.innerHTML = (ids || []).map(function(x){ return '<option value="' + esc(x) + '"></option>'; }).join("");
}
/* 把拉取到的模型名平铺成一排可点按钮，当前选中的高亮（datalist 会按输入框现值过滤，不易发现） */
function _renderModelChips(){
  var box = document.getElementById("aiModelChips");
  if(!box) return;
  box.innerHTML = "";
  var cur = loadAIConfig().model || "";
  _aiModelIds.forEach(function(name){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (name === cur ? " active" : "");
    b.textContent = name;
    b.onclick = function(){ aiPickModel(name); };
    box.appendChild(b);
  });
}
function aiPickModel(name){
  var m = document.getElementById("aiModel");
  if(m) m.value = name;
  saveAISettings(true);
  _renderModelChips();
}
function updateAIModelHint(provider){
  var el = document.getElementById("aiModelHint");
  if(!el) return;
  var pv = AI_PROVIDERS[provider];
  el.textContent = (pv && pv.hint) || "";
}
/* 思考模式开关只对该服务商可用时才亮起；不支持的家靠换模型名 */
function applyThinkAvailability(provider){
  var pv = AI_PROVIDERS[provider] || {};
  var on = !!pv.thinking;
  var cb = document.getElementById("aiThinking"), ef = document.getElementById("aiEffort");
  var tip = document.getElementById("aiThinkHint");
  if(cb){ cb.disabled = !on; if(!on) cb.checked = false; }
  if(ef){ ef.disabled = !on; }
  if(tip){
    tip.textContent = on
      ? "不勾选时我们会对模型明确关闭思考（更快更省）；勾选后模型先推理再回答，更准但更慢更贵，超时会自动放宽到 120 秒。"
      : "该服务商不支持这个开关 —— 想用思考型模型，直接把模型名换成带思考字样的型号即可。";
  }
}

/* 拉取该账号可用的模型列表（OpenAI 兼容的 GET /models） */
function fetchModelList(){
  var c = readAIInputs();
  if(!c.base){ toast("请先填接口地址"); return; }
  var btn = document.getElementById("aiFetchBtn");
  if(btn){ btn.disabled = true; btn.textContent = "拉取中…"; }
  var url = _trimSlash(c.base) + "/models";
  return fetch(url, { headers: { "Authorization": "Bearer " + (c.key || "") } }).then(function(r){
    return r.text().then(function(t){
      var j = null;
      try{ j = JSON.parse(t); }catch(e){}
      if(!r.ok){
        if(r.status === 401){ throw new Error("需要有效的 Key（401）"); }
        throw new Error("HTTP " + r.status);
      }
      var arr = (j && j.data) || [];
      var ids = [];
      for(var i = 0; i < arr.length; i++){
        var it = arr[i];
        var id = (typeof it === "string") ? it : (it && it.id);
        if(id) ids.push(String(id));
      }
      ids.sort();
      if(!ids.length) throw new Error("返回里没有模型列表");
      _applyModelList(ids);
      _aiModelIds = ids.slice();
      _renderModelChips();
      toast("已拉取 " + ids.length + " 个模型，点下方按钮选一个即可");
    });
  }).catch(function(e){
    toast("拉取失败：" + e.message + "（这家可能不允许浏览器直连，请用内置候选或手填）");
  }).then(function(){
    if(btn){ btn.disabled = false; btn.textContent = "🔄 拉取可用模型"; }
  });
}

function _trimSlash(s){
  s = String(s || "").trim();
  while(s.length && s.charAt(s.length - 1) === "/"){ s = s.slice(0, -1); }
  return s;
}

/* 思考模式的型号级差异（各家官方文档已核对）：
   智谱 GLM-5.3 系的思考「强制常开」，发 thinking:{type:"disabled"} 会直接报错（400）；
   智谱从 GLM-5.2 起才认 reasoning_effort（更早的型号只认 thinking 开关）。
   未登记的服务商（DeepSeek 等）保持原行为，不受影响。 */
var AI_THINK_LOCKED = { zhipu: ["glm-5.3"] };
var AI_EFFORT_ONLY = { zhipu: ["glm-5.2", "glm-5.3"] };
function _aiModelHas(model, list){
  var m = String(model || "").toLowerCase();
  for(var i = 0; i < (list || []).length; i++){ if(m.indexOf(list[i]) >= 0) return true; }
  return false;
}
function _aiThinkLocked(provider, model){ return _aiModelHas(model, AI_THINK_LOCKED[provider]); }
function _aiEffortOK(provider, model){
  if(!AI_EFFORT_ONLY[provider]) return true;   // 没登记的服务商沿用原行为
  return _aiModelHas(model, AI_EFFORT_ONLY[provider]);
}
/* 统一的对话调用：兼容 OpenAI 格式的 /chat/completions
   返回 { content, reasoning }；开启深度思考时自动放宽超时与输出额度 */
function aiChat(cfg, messages, timeoutSec, options){
  var url = _trimSlash(cfg.base) + "/chat/completions";
  /* 智谱网关的 WAF 对「不带尾斜杠」的 /chat/completions 不返回跨域预检头（2026-10 实测），
     浏览器会直接 Failed to fetch；换成带尾斜杠的 /chat/completions/ 就正常。仅智谱需要 */
  if(/bigmodel\.cn|api\.z\.ai/.test(url)) url += "/";
  var pv = AI_PROVIDERS[cfg.provider] || {};
  var supportThink = !!pv.thinking;                  // 该服务商是否支持「参数切思考」
  var thinkOn = !!(supportThink && cfg.thinking);
  /* 该型号思考关不掉（如智谱 glm-5.3 系）：不勾选也不发 disabled（会报错），且按「思考仍开」放宽额度与超时 */
  var forceThink = supportThink && !thinkOn && _aiThinkLocked(cfg.provider, cfg.model);
  var thinkEff = thinkOn || forceThink;
  var payload = { model: cfg.model, messages: messages, temperature: 0.85, max_tokens: thinkEff ? 4096 : 800 };
  /* 联网参数各厂商写法不同（已核对官方文档）：
     通义 enable_search / 智谱 tools.web_search / OpenRouter 模型名 :online 后缀
     DeepSeek、硅基流动无内置联网 —— 加了反而会报错，故不加 */
  if(options && options.search){
    var _sp = (cfg && cfg.provider) || "";
    if(_sp === "dashscope"){ payload.enable_search = true; }
    else if(_sp === "zhipu"){ payload.tools = [{ type: "web_search", web_search: { enable: true } }]; }
    else if(_sp === "openrouter"){ if(!/:online$/.test(payload.model)){ payload.model = payload.model + ":online"; } }
  }
  if(supportThink){
    /* 必须显式声明：DeepSeek 的思考模式默认开启，不写 disabled 就等于一直在思考。
       但思考关不掉的型号不能发 disabled —— 干脆不发，走服务端默认（开） */
    if(!forceThink) payload.thinking = { type: thinkOn ? "enabled" : "disabled" };
    if(thinkEff && _aiEffortOK(cfg.provider, cfg.model)){ payload.reasoning_effort = (AI_EFFORTS.indexOf(cfg.effort) >= 0) ? cfg.effort : "high"; }
  }
  var secs = timeoutSec || 45;
  if(thinkEff) secs = Math.max(secs, 120);           // 思考模式慢很多，超时下限 120s
  var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  var timer = setTimeout(function(){ if(ctl){ try{ ctl.abort(); }catch(e){} } }, secs * 1000);
  function done(){ clearTimeout(timer); }
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.key },
    body: JSON.stringify(payload),
    signal: ctl ? ctl.signal : undefined
  }).then(function(r){
    return r.text().then(function(t){
      var j = null;
      try{ j = JSON.parse(t); }catch(e){}
      if(!r.ok){
        var msg = (j && j.error && (j.error.message || j.error.code)) || ("HTTP " + r.status);
        if(r.status === 401){ msg = "Key 无效或已过期（401）"; }
        else if(r.status === 402){ msg = "余额不足（402）"; }
        else if(r.status === 404){ msg = "接口地址或模型名不对（404）"; }
        else if(r.status === 429){ msg = "调用太频繁被限流（429）"; }
        throw new Error(msg);
      }
      var msgObj = j && j.choices && j.choices[0] && j.choices[0].message;
      var txt = msgObj && msgObj.content;
      var think = msgObj && msgObj.reasoning_content;
      if(!txt){ throw new Error("返回内容为空"); }
      return { content: txt, reasoning: think ? String(think) : "" };
    });
  }).then(function(v){ done(); return v; }, function(e){
    done();
    if(e && (e.name === "AbortError" || String(e.message).indexOf("abort") >= 0)){ throw new Error("超时未响应"); }
    if(e && e.message === "Failed to fetch"){ throw new Error("请求发不出去：跨域被拦或网络不通（该服务商可能不支持浏览器直连）"); }
    throw e;
  });
}

/* 容错解析：模型常把 JSON 包在 ``` 里，或前后带解释文字 */
function parseExtJSON(txt){
  if(!txt) return null;
  var s = String(txt).trim();
  s = s.replace(/^```[a-zA-Z]*/, "").replace(/```$/, "").trim();
  var i = s.indexOf("{"), j = s.lastIndexOf("}");
  if(i >= 0 && j > i){ s = s.slice(i, j + 1); }
  var o = null;
  try{ o = JSON.parse(s); }catch(e){ return null; }
  if(!o || typeof o !== "object") return null;
  function arr(x){
    return Object.prototype.toString.call(x) === "[object Array]"
      ? x.filter(function(v){ return v !== null && v !== undefined && String(v).trim(); })
         .map(function(v){ return String(v).trim(); })
      : [];
  }
  var q = arr(o.questions), d = arr(o.directions);
  var jd = o.judgment ? String(o.judgment).trim() : "";
  var rl = o.related ? String(o.related).trim() : "";
  if(!q.length || !d.length || !jd) return null;
  return { questions: q.slice(0, 3), directions: d.slice(0, 3), judgment: jd,
           related: rl || "（AI 未给出关联提示）" };
}

function buildExtMessages(content, persona){
  var sys = "你是一个灵感延伸助手，服务对象是一位中文用户。你的任务不是附和，而是帮他看清一个想法："
          + "追问关键问题、指出可延伸的方向、判断值不值得做、提示可能关联。"
          + "要求：具体、不空泛、不说套话，直接给结论，不要客套；全部用中文；每个条目不超过 40 字。"
          + (persona ? ("\n\n【关于服务对象】" + persona) : "");
  var user = "我的灵感：" + content + "\n\n"
           + "请只输出一个 JSON 对象（不要 markdown 代码块、不要任何解释文字），字段如下：\n"
           + '{"questions":["追问1","追问2","追问3"],"directions":["方向1","方向2","方向3"],'
           + '"judgment":"值不值得做的一句话判断","related":"可能关联的一句话提示"}';
  return [{ role: "system", content: sys }, { role: "user", content: user }];
}

/* 调真 AI 生成延伸；未配置 Key / 调用失败会抛出错误，由调用方兜底 */
function generateInspireExtensionAI(content){
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ return Promise.reject(new Error("未配置 AI")); }
  return aiChat(c, buildExtMessages(content, c.persona), 45).then(function(res){
    var ext = parseExtJSON(res.content);
    if(!ext){ throw new Error("AI 返回的内容无法解析成 JSON"); }
    ext.original = content;
    ext.source = "ai";
    ext.model = c.model;
    ext.at = Date.now();
    if(res.reasoning) ext.reasoning = res.reasoning.slice(0, 4000);   // 思考过程截断，防数据膨胀
    return ext;
  });
}

function testAIConnection(){
  var c = readAIInputs();
  if(!c.key){ toast("请先填写 API Key"); return; }
  if(!c.base || !c.model){ toast("请填写接口地址与模型名"); return; }
  saveAIConfig(c);
  renderAIStatus();
  var btn = document.getElementById("aiTestBtn");
  var el = document.getElementById("aiStatus");
  if(btn){ btn.disabled = true; btn.textContent = "测试中…"; }
  if(el){ el.textContent = "正在测试连接…"; el.style.color = "var(--muted)"; }
  aiChat(c, [{ role: "user", content: "只回复两个字：正常" }], 20).then(function(res){
    var head = String(res.content || "").replace(/\s+/g, "").slice(0, 12) || "（无正文）";
    toast("✅ 连接正常（" + c.model + "）：" + head);
    if(el){ el.textContent = "✅ 连接正常 · " + c.model; el.style.color = "#2e7d32"; }
  }).catch(function(e){
    toast("❌ 连接失败：" + e.message);
    if(el){ el.textContent = "❌ 连接失败：" + e.message; el.style.color = "#c62828"; }
  }).then(function(){
    if(btn){ btn.disabled = false; btn.textContent = "🔍 测试连接"; }
  });
}

/* ========== Gist 云同步 ========== */
var SYNC_CONFIG_KEY = "weh_sync_config_v1";
var SYNC_META_KEY = "weh_sync_meta_v1";
var SYNC_FILE = "weh-atelier-data.json";
var _syncUploadTimer = null;

function loadSyncConfig(){
  try{ var c = JSON.parse(localStorage.getItem(SYNC_CONFIG_KEY)); return c && typeof c==="object" ? c : {}; }catch(e){ return {}; }
}
function loadSyncMeta(){
  try{ var m = JSON.parse(localStorage.getItem(SYNC_META_KEY)); return m && typeof m==="object" ? m : {}; }catch(e){ return {}; }
}
function saveSyncMeta(m){ localStorage.setItem(SYNC_META_KEY, JSON.stringify(m)); }

function readSyncInputs(){
  var c = loadSyncConfig();
  var t = document.getElementById("syncToken");
  var g = document.getElementById("syncGistId");
  var a = document.getElementById("syncAuto");
  if(t) c.token = t.value.trim();
  if(g) c.gistId = g.value.trim();
  if(a) c.auto = !!a.checked;
  return c;
}

function fmtSyncTime(ts){
  var d = new Date(ts);
  function p(n){ return (n<10?"0":"")+n; }
  return (d.getMonth()+1)+"-"+p(d.getDate())+" "+p(d.getHours())+":"+p(d.getMinutes());
}

function renderSyncStatus(){
  var c = loadSyncConfig();
  var el = document.getElementById("syncStatus");
  if(!el) return;
  if(!c.token){ el.textContent = "未配置"; el.style.color = "var(--muted)"; return; }
  if(!c.gistId){ el.textContent = "已填 Token，点『上传』即保存并连接 Gist"; el.style.color = "var(--muted)"; return; }
  var parts = ["已连接 Gist " + c.gistId.slice(0,8) + "…"];
  if(c.lastSync){ parts.push("上次同步 " + fmtSyncTime(c.lastSync)); }
  el.textContent = parts.join(" · ");
  el.style.color = c.auto ? "#2e7d32" : "var(--muted)";
}

function saveSyncConfig(){
  var c = readSyncInputs();
  localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(c));
  renderSyncStatus();
  if(c.auto && c.token && c.gistId){ toast("自动同步已开启"); }
}

function markLocalChange(){
  var m = loadSyncMeta();
  m.lastLocalChange = Date.now();
  saveSyncMeta(m);
  var c = loadSyncConfig();
  if(c.auto && c.token && c.gistId){
    if(_syncUploadTimer) clearTimeout(_syncUploadTimer);
    _syncUploadTimer = setTimeout(function(){ syncNow("upload", true); }, 3000);
  }
}

function collectAllData(){
  var data = {};
  for(var key in DATA_KEYS){
    try{
      var val = localStorage.getItem(DATA_KEYS[key]);
      if(val) data[key] = JSON.parse(val);
    }catch(e){}
  }
  data.settings = loadSettings();
  data.syncTime = Date.now();
  return data;
}

function writeAllData(data){
  for(var key in DATA_KEYS){
    if(data[key] !== undefined){ localStorage.setItem(DATA_KEYS[key], JSON.stringify(data[key])); }
  }
  if(data.settings){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.settings)); }
}

/* ---------- 合并工具：按记录 id 求并集 + 基准清单判定删除 ---------- */
var SYNC_LIST_FIELDS = {
  money: ["records"], health: ["records"], inspire: ["records"], todo: ["items"],
  report: ["history"], daily: ["tasks"], job: ["jobs", "logs"], company: ["companies"],
  decision: ["history"],
  library: ["books"],
  /* 显化台：只列真·数组字段（按 id 求并集）。对象字段（cheque / freq / freqDone）不能走列表合并，
     否则 _mergeListById 会对 object 调 forEach 抛 TypeError，导致整次同步失败。 */
  manifest: ["goals", "script", "diary", "gratitude", "translator", "rehearsal", "evidence", "freqCustom"],
  selflog: ["entries", "recipes"],
  engScene: ["cards"],
  engLong: ["vocab", "quotes", "notes", "journals"],
  /* 职场学院：全是按 id 合并的数组字段（daily 是对象，刻意不列进来，保持本机） */
  workplace: ["cards", "plan", "streakDays", "history"],
  draw: ["history"]
};
/* 对象/映射型字段：按键级并集合并 */
var SYNC_MAP_FIELDS = { manifest: ["freq", "freqDone"], draw: ["cards", "used"] };
var SYNC_FORCE_LOCAL = { daily: { date: true } };
var SYNC_BASE_KEY = "weh_sync_base_v1";
var _syncMergeRemoved = 0;

function _recKey(it){
  return (it && it.id !== undefined && it.id !== null) ? String(it.id) : null;
}

/* 基准清单只存本机、不上传：记录「上次同步成功时各列表有哪些 id」，用来判断谁删掉了哪条 */
function loadSyncBase(){
  try{
    var b = JSON.parse(localStorage.getItem(SYNC_BASE_KEY));
    return b && typeof b === "object" ? b : null;
  }catch(e){ return null; }
}
function saveSyncBase(data){
  var b = {}, key, f;
  for(key in SYNC_LIST_FIELDS){
    var mod = data ? data[key] : null;
    if(!mod) continue;
    var m = {};
    SYNC_LIST_FIELDS[key].forEach(function(field){
      var ids = [];
      if(!Array.isArray(mod[field])){ m[field] = ids; return; }
      mod[field].forEach(function(it){ var k = _recKey(it); if(k !== null) ids.push(k); });
      m[field] = ids;
    });
    b[key] = m;
  }
  try{ localStorage.setItem(SYNC_BASE_KEY, JSON.stringify(b)); }catch(e){}
}
function clearSyncBase(){ try{ localStorage.removeItem(SYNC_BASE_KEY); }catch(e){} }

/* 并集合并；传入基准 id 清单时，「基准里有、某一侧没有」判定为该侧删过，结果中一并剔除 */
function _mergeListById(localArr, remoteArr, baseIds, localWins){
  /* 守卫：非数组（历史数据里 cheque/freq 曾是对象）不按 id 合并，直接按赢家取整块 */
  var _la = Array.isArray(localArr), _ra = Array.isArray(remoteArr);
  if(!_la || !_ra){
    if(_la) return localArr;
    if(_ra) return remoteArr;
    return localWins ? localArr : remoteArr;
  }
  var localIds = {}, remoteIds = {}, counted = {}, k;
  (localArr || []).forEach(function(it){ k = _recKey(it); if(k !== null) localIds[k] = true; });
  (remoteArr || []).forEach(function(it){ k = _recKey(it); if(k !== null) remoteIds[k] = true; });
  var deleted = {};
  if(baseIds && baseIds.length){
    baseIds.forEach(function(id){
      if(!localIds[id] || !remoteIds[id]) deleted[id] = true;
    });
  }
  function _drop(id){
    if(!counted[id]){ counted[id] = true; _syncMergeRemoved++; }
  }
  var out = [], seen = {}, byKey = {};
  if(localWins){
    /* 上传：本机优先，保留本地记录，仅「入库标记 kb」按时间取新 */
    (localArr || []).forEach(function(it){
      k = _recKey(it);
      if(k !== null){
        if(deleted[k]){ _drop(k); return; }
        seen[k] = true;
        byKey[k] = it;
      }
      out.push(it);
    });
    (remoteArr || []).forEach(function(it){
      k = _recKey(it);
      if(k === null){ out.push(it); return; }
      if(deleted[k]){ _drop(k); return; }
      if(!seen[k]){ seen[k] = true; out.push(it); return; }
      var kept = byKey[k];
      if(!kept || !it.kb) return;
      if(!kept.kb || (it.kb.at || 0) > (kept.kb.at || 0)){ kept.kb = it.kb; }
    });
  } else {
    /* 下载：云端优先，用另一设备的记录覆盖本地旧值；
       若本地有「入库标记 kb」而云端没有，则保留本地 kb */
    (remoteArr || []).forEach(function(it){
      k = _recKey(it);
      if(k !== null){
        if(deleted[k]){ _drop(k); return; }
        seen[k] = true;
        byKey[k] = it;
      }
      out.push(it);
    });
    (localArr || []).forEach(function(it){
      k = _recKey(it);
      if(k === null){ out.push(it); return; }
      if(deleted[k]){ _drop(k); return; }
      if(!seen[k]){ seen[k] = true; out.push(it); return; }
      var kept = byKey[k];
      if(kept && it.kb && !kept.kb){ kept.kb = it.kb; }
    });
  }
  return out;
}
function _mergeModule(localMod, remoteMod, listFields, forceLocal, localWins, baseMod, mapFields){
  if(localMod === undefined) return remoteMod;
  if(remoteMod === undefined) return localMod;
  var out = {}, k;
  var winner = localWins ? localMod : remoteMod;
  var loser = localWins ? remoteMod : localMod;
  for(k in loser){ out[k] = loser[k]; }
  for(k in winner){ out[k] = winner[k]; }
  if(forceLocal){ for(k in forceLocal){ if(localMod[k] !== undefined) out[k] = localMod[k]; } }
  (listFields || []).forEach(function(f){
    out[f] = _mergeListById(localMod[f], remoteMod[f], baseMod ? baseMod[f] : null, localWins);
  });
  (mapFields || []).forEach(function(f){
    if(localMod[f] === undefined && remoteMod[f] === undefined) return;
    out[f] = _mergeMap(localMod[f], remoteMod[f], localWins);
  });
  return out;
}
function _mergeSettings(localS, remoteS, localWins){
  var l = localS || {}, r = remoteS || {};
  var winner = localWins ? l : r, loser = localWins ? r : l;
  var out = {}, k;
  for(k in loser){ out[k] = loser[k]; }
  for(k in winner){ out[k] = winner[k]; }
  out.preferences = Object.assign({}, loser.preferences || {}, winner.preferences || {});
  /* 显示类偏好只属于本机：云端合并时始终保留本地值，避免刷新后被云端旧值覆盖（滑块回退 bug） */
  ["theme","glassOpacity","veilOpacity","blurRadius","fontSize"].forEach(function(f){
    if(l[f] !== undefined) out[f] = l[f];
  });
  return out;
}
/* 键级并集合并（如岗位状态覆盖层）：两边不同的键都保留，仅同键冲突时按赢家 */
function _mergeMap(localMap, remoteMap, localWins){
  var l = localMap || {}, r = remoteMap || {};
  var winner = localWins ? l : r, loser = localWins ? r : l;
  var out = {}, k;
  for(k in loser){ out[k] = loser[k]; }
  for(k in winner){ out[k] = winner[k]; }
  return out;
}
function mergeAllData(remote, localWins){
  var local = collectAllData();
  var base = loadSyncBase();
  var out = {}, key;
  _syncMergeRemoved = 0;
  for(key in DATA_KEYS){
    var lm = local[key], rm = remote ? remote[key] : undefined;
    if(lm === undefined && rm === undefined) continue;
    out[key] = _mergeModule(lm, rm, SYNC_LIST_FIELDS[key], SYNC_FORCE_LOCAL[key], localWins, base ? base[key] : null, SYNC_MAP_FIELDS[key]);
  }
  out.settings = _mergeSettings(local.settings, remote ? remote.settings : null, localWins);
  return out;
}
/* 同步结果文案：新增/删除条数都报出来，不再静默 */
function syncResultText(prefix, merged, added){
  var parts = [prefix];
  if(added > 0) parts.push("新增 " + added + " 条");
  if(_syncMergeRemoved > 0) parts.push("删除 " + _syncMergeRemoved + " 条");
  parts.push("共 " + _totalRecords(merged) + " 条");
  return parts.join(" · ");
}
function _totalRecords(data){
  var n = 0;
  if(!data) return 0;
  for(var key in SYNC_LIST_FIELDS){
    var fields = SYNC_LIST_FIELDS[key], mod = data[key];
    if(!mod) continue;
    fields.forEach(function(f){ if(mod[f] && mod[f].length) n += mod[f].length; });
  }
  return n;
}
function fetchRemoteData(c){
  if(!c.gistId) return Promise.resolve(null);
  return fetch("https://api.github.com/gists/" + c.gistId, {
    headers: { "Authorization": "Bearer " + c.token, "Accept": "application/vnd.github+json" }
  }).then(function(r){ return r.json().then(function(j){ return {ok: r.ok, j: j}; }); })
  .then(function(res){
    if(!res.ok){ throw new Error((res.j && res.j.message) || "HTTP 错误"); }
    var f = res.j && res.j.files && res.j.files[SYNC_FILE];
    if(!f || !f.content) return null;
    return JSON.parse(f.content);
  });
}
function _applySyncMeta(field){
  var m = loadSyncMeta();
  m[field] = Date.now();
  m.lastLocalChange = 0;
  saveSyncMeta(m);
  var c2 = loadSyncConfig();
  c2.lastSync = Date.now();
  localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(c2));
}
function _refreshAfterSync(){
  try{ if(typeof renderHome === "function") renderHome();
  renderCareerOverview(); }catch(e){}
  try{ if(typeof renderMoney === "function") renderMoney(); }catch(e){}
  try{ if(typeof renderHealth === "function") renderHealth(); }catch(e){}
  try{ if(typeof renderSelfLog === "function") renderSelfLog(); }catch(e){}
  try{ if(typeof renderInspire === "function") renderInspire(); }catch(e){}
  try{ if(typeof renderTodo === "function") renderTodo(); }catch(e){}
  try{ if(typeof renderDaily === "function") renderDaily(); }catch(e){}
  try{ if(typeof renderJobs === "function") renderJobs(); }catch(e){}
  try{ if(typeof renderCompanies === "function") renderCompanies(); }catch(e){}
  try{ if(typeof renderBooks === "function") renderBooks(); }catch(e){}
  try{ if(typeof renderWp === "function") renderWp(); }catch(e){}
  try{ if(typeof drawRenderAll === "function") drawRenderAll(); }catch(e){}
}

function syncNow(action, silent){
  var c = readSyncInputs();
  localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(c));
  if(!c.token){ toast("请先填写 GitHub Token"); switchSettingsTab("sync"); return; }
  var btn = document.getElementById("syncBtn-" + action);
  if(btn){ btn.disabled = true; btn.textContent = "同步中…"; }
  var p = action === "upload" ? syncUpload(c, !!silent) : syncDownload(c, !!silent);
  if(p && p.then){ p.then(function(){
    if(btn){ btn.disabled = false; btn.textContent = action === "upload" ? "☁️ 上传" : "📥 下载"; }
    renderSyncStatus();
  }); }
}

function syncUpload(c, silent){
  var localBefore = collectAllData();
  function doPush(remote){
    var merged = mergeAllData(remote, true);
    merged.syncTime = Date.now();
    var body = { files: {} };
    body.files[SYNC_FILE] = { content: JSON.stringify(merged, null, 2) };
    var url, method;
    if(c.gistId){ url = "https://api.github.com/gists/" + c.gistId; method = "PATCH"; }
    else { url = "https://api.github.com/gists"; method = "POST"; body.description = "Weh Atelier 数据同步"; body.public = false; }
    return fetch(url, {
      method: method,
      headers: { "Authorization": "Bearer " + c.token, "Accept": "application/vnd.github+json" },
      body: JSON.stringify(body)
    }).then(function(r){ return r.json().then(function(j){ return {ok: r.ok, j: j}; }); })
    .then(function(res){
      if(!res.ok){ throw new Error((res.j && res.j.message) || ("HTTP " + (res.j && res.j.status || ""))); }
      if(!c.gistId && res.j && res.j.id){
        c.gistId = res.j.id;
        localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(c));
        var g = document.getElementById("syncGistId");
        if(g) g.value = c.gistId;
      }
      writeAllData(merged);
      saveSyncBase(merged);
      _applySyncMeta("lastUpload");
      var added = _totalRecords(merged) - _totalRecords(localBefore);
      if(!silent){ toast(syncResultText("已合并并上传", merged, added)); }
      return true;
    }).catch(function(e){
      toast("上传失败：" + e.message);
      console.error(e);
      return false;
    });
  }
  return fetchRemoteData(c).then(function(remote){ return doPush(remote); })
    .catch(function(e){
      toast("上传前读取云端失败，已取消（避免覆盖对方记录）：" + e.message);
      console.error(e);
      return false;
    });
}

function syncDownload(c, silent){
  if(!c.gistId){ if(!silent) toast("还没有 Gist，先点“保存并连接”"); return Promise.resolve(false); }
  var localBefore = collectAllData();
  return fetchRemoteData(c).then(function(remote){
    if(remote === null){ throw new Error("云端还没有数据文件"); }
    var merged = mergeAllData(remote, false);
    writeAllData(merged);
    saveSyncBase(merged);
    _applySyncMeta("lastDownload");
    _refreshAfterSync();
    var added = _totalRecords(merged) - _totalRecords(localBefore);
    if(!silent){ toast(syncResultText("已从云端合并", merged, added)); }
    return true;
  }).catch(function(e){
    if(!silent){ toast("下载失败：" + e.message); }
    console.error(e);
    return false;
  });
}

function findExistingGist(token){
  return fetch("https://api.github.com/user/gists", {
    headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json" }
  }).then(function(r){ return r.json().then(function(j){ return {ok: r.ok, j: j}; }); })
  .then(function(res){
    if(!res.ok || !Array.isArray(res.j)) return null;
    for(var i = 0; i < res.j.length; i++){
      if(res.j[i].files && res.j[i].files[SYNC_FILE]){ return res.j[i].id; }
    }
    return null;
  }).catch(function(){ return null; });
}

function syncConnect(){
  var c = readSyncInputs();
  if(!c.token){ toast("请先填写 Token"); switchSettingsTab("sync"); return; }
  localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(c));
  renderSyncStatus();
  if(c.gistId){ syncNow("download", false); return; }
  // 没有 Gist ID：先查找已有的 Weh Atelier 同步 Gist，找到则复用，避免多设备数据分叉
  toast("正在查找已有的同步 Gist…");
  findExistingGist(c.token).then(function(id){
    if(id){
      c.gistId = id;
      localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(c));
      var g = document.getElementById("syncGistId");
      if(g) g.value = id;
      toast("已连接已有的 Gist：" + id.slice(0,8) + "…");
      syncNow("download", false);
    } else {
      syncNow("upload", false);
    }
  });
}

function syncInit(){
  var c = loadSyncConfig();
  var t = document.getElementById("syncToken");
  var g = document.getElementById("syncGistId");
  var a = document.getElementById("syncAuto");
  if(t) t.value = c.token || "";
  if(g) g.value = c.gistId || "";
  if(a) a.checked = !!c.auto;
  renderSyncStatus();
  if(c.auto && c.token && c.gistId){
    setTimeout(function(){ syncDownload(c, true); }, 1500);
  }
}

function exportAllData(){
  var data = {};
  for(var key in DATA_KEYS){
    try{
      var val = localStorage.getItem(DATA_KEYS[key]);
      if(val) data[key] = JSON.parse(val);
    }catch(e){}
  }
  data.settings = loadSettings();
  data.exportTime = new Date().toISOString();
  var blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "weh-atelier-backup-" + new Date().toISOString().slice(0,10) + ".json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast("数据已导出");
}

function importAllData(event){
  var file = event.target.files[0];
  if(!file) return;
  showConfirm("导入数据会覆盖当前所有数据，确定继续？").then(function(ok){
    if(!ok) return;
    var reader = new FileReader();
    reader.onload = function(e){
      try{
        var data = JSON.parse(e.target.result);
        for(var key in DATA_KEYS){
          if(data[key]){
            localStorage.setItem(DATA_KEYS[key], JSON.stringify(data[key]));
          }
        }
        if(data.settings){
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.settings));
        }
        clearSyncBase(); // 整份导入属「整段替换」，不作为删除判定依据，避免同步时误删另一台设备的数据
        markLocalChange();
  toast("数据导入成功，页面即将刷新");
        setTimeout(function(){ location.reload(); }, 1000);
      }catch(err){
        toast("导入失败：文件格式错误");
      }
    };
    reader.readAsText(file);
  });
}

function clearModuleData(){
  var module = document.getElementById("clearModuleSelect").value;
  if(!module){
    toast("请先选择要清空的模块");
    return;
  }
  var moduleNames = {money:"存钱记账", health:"吃饭健康", inspire:"灵感捕捉", decision:"决策顾问", report:"工作汇报台", daily:"日计划台", todo:"Weh Tasks"};
  showConfirm("确定清空「" + (moduleNames[module]||module) + "」的所有数据？此操作不可恢复！").then(function(ok){
    if(!ok) return;
    localStorage.removeItem(DATA_KEYS[module]);
    if(module === "decision") localStorage.removeItem(DECISION_LIVE_KEY);
    clearSyncBase(); // 清空模块属「整段清掉」，不作为删除判定依据，避免同步时误删另一台设备的数据
    markLocalChange();
  toast("已清空，页面即将刷新");
    setTimeout(function(){ location.reload(); }, 1000);
  });
}

function resetAllData(){
  showConfirm("确定重置全部数据？所有模块的数据和设置都会被清空，此操作不可恢复！").then(function(ok){
    if(!ok) return;
    showConfirm("再次确认：真的要重置全部数据吗？").then(function(ok2){
      if(!ok2) return;
      for(var key in DATA_KEYS){
        localStorage.removeItem(DATA_KEYS[key]);
      }
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem(DECISION_LIVE_KEY);
      localStorage.removeItem(SELFLOG_KEY);
      clearSyncBase(); // 重置全部属「整段清掉」，不作为删除判定依据，避免同步时误删另一台设备的数据
      markLocalChange();
  toast("已重置全部数据，页面即将刷新");
      setTimeout(function(){ location.reload(); }, 1000);
    });
  });
}

function syncPrefToSettings(key, value){
  try{
    var s = loadSettings();
    if(!s.preferences) s.preferences = {};
    s.preferences[key] = value;
    saveSettings(s);
  }catch(e){}
}

function applyPrefsToModules(silent, markChange){
  if(markChange === undefined) markChange = true;
  var s = loadSettings();
  var p = s.preferences || {};
  try{
    var money = loadMoney();
    var changed = false;
    if(p.moneyBudget !== undefined && !isNaN(p.moneyBudget) && money.budget !== p.moneyBudget){ money.budget = p.moneyBudget; changed = true; }
    if(p.moneySave !== undefined && !isNaN(p.moneySave) && money.fixedSave !== p.moneySave){ money.fixedSave = p.moneySave; changed = true; }
    if(p.moneyCycle !== undefined && !isNaN(p.moneyCycle) && money.cycleStart !== p.moneyCycle){ money.cycleStart = p.moneyCycle; changed = true; }
    if(changed){
      if(markChange) saveMoney(money);
      else localStorage.setItem(MONEY_KEY, JSON.stringify(money));
      if(typeof renderMoney === "function") renderMoney();
    }
  }catch(e){}
  try{
    var health = loadHealth();
    var hc = false;
    if(p.healthBudget !== undefined && !isNaN(p.healthBudget) && health.drinkBudget !== p.healthBudget){ health.drinkBudget = p.healthBudget; hc = true; }
    if(p.healthGoal !== undefined && !isNaN(p.healthGoal) && health.drinkGoal !== p.healthGoal){ health.drinkGoal = p.healthGoal; hc = true; }
    if(hc){
      if(markChange) saveHealth(health);
      else localStorage.setItem(HEALTH_KEY, JSON.stringify(health));
      if(typeof renderHealth === "function") renderHealth();
    }
  }catch(e){}
  if(typeof renderDaily === "function") renderDaily();
}

function savePreference(){
  var s = loadSettings();
  s.preferences.moneyBudget = parseInt(document.getElementById("prefMoneyBudget").value) || 3000;
  s.preferences.moneySave = parseInt(document.getElementById("prefMoneySave").value) || 600;
  s.preferences.moneyCycle = parseInt(document.getElementById("prefMoneyCycle").value) || 20;
  s.preferences.healthBudget = parseInt(document.getElementById("prefHealthBudget").value) || 100;
  s.preferences.healthGoal = parseInt(document.getElementById("prefHealthGoal").value) || 7;
  s.preferences.dailyStart = parseInt(document.getElementById("prefDailyStart").value) || 9;
  s.preferences.waterReminder = !!(document.getElementById("prefWaterReminder") && document.getElementById("prefWaterReminder").checked);
  s.preferences.waterInterval = parseInt(document.getElementById("prefWaterInterval").value) || 120;
  saveSettings(s);
  applyPrefsToModules();
  toast("偏好已保存并同步到模块");
}

function loadPreference(){
  var s = loadSettings();
  var p = s.preferences || {};
  if(document.getElementById("prefMoneyBudget")) document.getElementById("prefMoneyBudget").value = p.moneyBudget || 3000;
  if(document.getElementById("prefMoneySave")) document.getElementById("prefMoneySave").value = p.moneySave || 600;
  if(document.getElementById("prefMoneyCycle")) document.getElementById("prefMoneyCycle").value = p.moneyCycle || 20;
  if(document.getElementById("prefHealthBudget")) document.getElementById("prefHealthBudget").value = p.healthBudget || 100;
  if(document.getElementById("prefHealthGoal")) document.getElementById("prefHealthGoal").value = p.healthGoal || 7;
  if(document.getElementById("prefDailyStart")) document.getElementById("prefDailyStart").value = p.dailyStart || 9;
  if(document.getElementById("glassOpacity")) document.getElementById("glassOpacity").value = (s.glassOpacity==null?75:s.glassOpacity);
  if(document.getElementById("glassOpacityValue")) document.getElementById("glassOpacityValue").textContent = (s.glassOpacity==null?75:s.glassOpacity) + "%";
  if(document.getElementById("blurRadius")) document.getElementById("blurRadius").value = (s.blurRadius==null?18:s.blurRadius);
  if(document.getElementById("blurRadiusValue")) document.getElementById("blurRadiusValue").textContent = (s.blurRadius==null?18:s.blurRadius) + "px";
  document.documentElement.style.setProperty("--blur-radius", (s.blurRadius==null?18:s.blurRadius) + "px");
  if(document.getElementById("veilOpacity")) document.getElementById("veilOpacity").value = (s.veilOpacity==null?50:s.veilOpacity);
  if(document.getElementById("veilOpacityValue")) document.getElementById("veilOpacityValue").textContent = (s.veilOpacity==null?50:s.veilOpacity) + "%";
  var veilBase = (s.veilOpacity==null?50:s.veilOpacity) / 100;
  document.documentElement.style.setProperty("--veil-alpha", veilBase);
  // 如果applyThemeByHue已经运行过（currentHueH有值），直接设置遮罩
  if(currentHueH > 0){
    document.documentElement.style.setProperty("--veil-top", "hsla("+Math.round(currentHueH)+",50%,97%,"+(veilBase*0.7).toFixed(2)+")");
    document.documentElement.style.setProperty("--veil-bot", "hsla("+Math.round(currentHueH)+",50%,97%,"+veilBase.toFixed(2)+")");
  }
  if(document.getElementById("fontSize")) document.getElementById("fontSize").value = s.fontSize || "medium";
  // 应用已保存的设置
  if(s.theme && s.theme !== "pink") setTheme(s.theme);
  if(s.glassOpacity!=null) document.documentElement.style.setProperty("--glass-opacity", s.glassOpacity/100);
  if(s.fontSize && s.fontSize !== "medium"){
    var sizes = {small:"13px", medium:"14px", large:"15px"};
    document.documentElement.style.fontSize = sizes[s.fontSize] || "14px";
  }
  if(document.getElementById("prefWaterReminder")) document.getElementById("prefWaterReminder").checked = !!(p && p.waterReminder);
  if(document.getElementById("prefWaterInterval")) document.getElementById("prefWaterInterval").value = (p && p.waterInterval) || 120;
  setupWaterReminder();
}

function initSettings(){
  applyCardTheme(savedCardTheme);
  loadPreference();
  applyPrefsToModules(true, false);
  syncInit();
  aiInit();
}

/* ---------- 全局搜索 ---------- */
function plainText(html){
  var d = document.createElement("div"); d.innerHTML = html || ""; return (d.textContent||"").replace(/\s+/g," ").trim();
}
var GSEARCH_IDX = null, gsList = [];
function buildSearchIndex(){
  var idx = [];
  // 求职岗位
  JOBS.forEach(function(j){
    idx.push({type:"求职", icon:"🐾", title: j.company+" · "+j.pos, sub: (j.city+" ｜ "+j.statusTxt+" ｜ 评分"+j.score),
      keys: (j.company+j.pos+j.city).toLowerCase(),
      open: function(){ closeModal(); go("jobs"); openJob(encodeURIComponent(jobKey(j))); }});
  });
  // 简历
  var allRes = (RESUMES.general||[]).slice();
  (RESUMES.custom||[]).forEach(function(cg){ allRes = allRes.concat(cg.items); });
  allRes.forEach(function(r){
    idx.push({type:"简历", icon:"📄", title: r.name, sub: r.desc||"", keys: (r.name+(r.desc||"")).toLowerCase(),
      open: function(){ closeModal(); go("resume"); }});
  });
  // 公司池
  COMPS.forEach(function(g){ g.groups.forEach(function(c){
    (c.name||"").split(/[、，,]/).forEach(function(nm){ nm=nm.trim(); if(!nm) return;
      idx.push({type:"公司", icon:"🐈", title: nm, sub: g.title+" ｜ "+c.cat, keys: (nm+g.title+c.cat).toLowerCase(),
        open: function(){ closeModal(); go("companies"); }});
    });
  });});
  // 知识库笔记
  KBS.forEach(function(k){
    (k.groups||[{title:"", notes:k.notes||[]}]).forEach(function(g){
      (function walk(ns){ ns.forEach(function(n){
        if(n.children){ walk(n.children); }
        else {
          var txt = plainText(n.html);
          idx.push({type:"知识库", icon:n.icon||"📚", title:n.title, sub: txt.slice(0,60), keys: (n.title+" "+txt).toLowerCase(),
            open: function(){ closeModal(); go("knowledge"); }});
        }
      }); })(g.notes||[]);
    });
  });
  // 记账记录
  try{
    var moneyData = JSON.parse(localStorage.getItem("weh_money_data_v1"));
    if(moneyData && moneyData.records){
      moneyData.records.forEach(function(r){
        idx.push({type:"记账", icon:"💰", title: r.category+" ¥"+r.amount, sub: (r.date+(r.time?" "+r.time:"")+(r.note?" · "+r.note:"")),
          keys: (r.category+(r.note||"")).toLowerCase(),
          open: function(){ closeModal(); go("money"); }});
      });
    }
  }catch(e){}
  // 饮食记录
  try{
    var healthData = JSON.parse(localStorage.getItem("weh_health_data_v1"));
    if(healthData && healthData.records){
      healthData.records.forEach(function(r){
        var typeName = r.type==="drink" ? "饮品" : "饮食";
        idx.push({type:"饮食", icon:"🍱", title: r.category+" ¥"+r.amount, sub: (typeName+" ｜ "+r.date+(r.time?" "+r.time:"")+(r.note?" · "+r.note:"")),
          keys: (r.category+(r.note||"")).toLowerCase(),
          open: function(){ closeModal(); go("health"); }});
      });
    }
  }catch(e){}
  // 灵感记录
  try{
    var inspireData = JSON.parse(localStorage.getItem("weh_inspire_data_v1"));
    if(inspireData && inspireData.records){
      inspireData.records.forEach(function(r){
        idx.push({type:"灵感", icon:"💡", title: (r.content||"").slice(0,30), sub: (r.date||"")+(r.tag?" · "+r.tag:""),
          keys: (r.content||"").toLowerCase(),
          open: function(){ closeModal(); go("inspiration"); }});
      });
    }
  }catch(e){}
  // 待办任务
  try{
    var todoData = JSON.parse(localStorage.getItem("weh_todo_data_v1"));
    if(todoData && todoData.items){
      todoData.items.forEach(function(r){
        idx.push({type:"任务", icon:"✅", title: r.title, sub: (r.done?"已完成":"待完成")+(r.dueDate?" · 截止"+r.dueDate:"")+(r.category?" · "+r.category:""),
          keys: (r.title+(r.category||"")).toLowerCase(),
          open: function(){ closeModal(); go("todo"); }});
      });
    }
  }catch(e){}
  // 日计划
  try{
    var dailyData = JSON.parse(localStorage.getItem("weh_daily_data_v1"));
    if(dailyData && dailyData.tasks){
      dailyData.tasks.forEach(function(r){
        var pText = {high:"🔴高", medium:"🟡中", low:"🟢低"}[r.priority] || r.priority;
        idx.push({type:"计划", icon:"📅", title: r.title, sub: (pText+" ｜ "+r.duration+"分钟"+(r.done?" ｜ 已完成":"")),
          keys: r.title.toLowerCase(),
          open: function(){ closeModal(); go("daily"); }});
      });
    }
  }catch(e){}
  // 工作汇报
  try{
    var reportData = JSON.parse(localStorage.getItem("weh_report_data_v1"));
    if(reportData && reportData.history){
      reportData.history.forEach(function(r){
        idx.push({type:"汇报", icon:"📝", title: (r.typeText||"")+" · "+(r.audienceText||""), sub: (r.createdAt||"")+" ｜ "+(r.input||"").slice(0,30),
          keys: ((r.input||"")+(r.typeText||"")).toLowerCase(),
          open: function(){ closeModal(); go("report"); }});
      });
    }
  }catch(e){}
  return idx;
}
function openGlobalSearch(){
  GSEARCH_IDX = buildSearchIndex();
  setModal('<h2>✨ 全域搜索</h2><div class="m-sub">搜记账 / 饮食 / 灵感 / 任务 / 求职 / 知识库，工作台所有内容一键直达</div>'
    + '<div class="search" style="margin-bottom:14px"><span>🔍</span><input id="gsInput" placeholder="输入关键词，如：奶茶 / 面试 / 灵感 / 供应链 / 比亚迪…" autofocus></div>'
    + '<div id="gsResults"></div>');
  var inp = document.getElementById("gsInput");
  function doSearch(){
    var q = (inp.value||"").toLowerCase();
    gsList = q ? GSEARCH_IDX.filter(function(x){ return x.keys.indexOf(q) >= 0; }) : [];
    var html = gsList.slice(0,30).map(function(x,i){
      return '<div class="note-item" onclick="gsOpen('+i+')"><span class="ni-ic">'+x.icon+'</span><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13.5px">'+esc(x.title)+'</div><div style="font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(x.sub)+'</div></div><span style="font-size:11px;color:var(--pink-deep);background:var(--pink-soft);padding:2px 8px;border-radius:20px;flex-shrink:0">'+x.type+'</span></div>';
    }).join("");
    document.getElementById("gsResults").innerHTML = q ? (html || '<div style="text-align:center;color:var(--muted);padding:28px 20px;line-height:1.8">🐾 没有找到相关内容<br><span style="font-size:12px">换个关键词试试，或检查拼写～</span></div>') : '<div style="text-align:center;color:var(--muted);padding:28px 20px;line-height:1.8">🔍 输入关键词开始搜索<br><span style="font-size:12px">支持搜索：记账 / 饮食 / 灵感 / 任务 / 求职 / 知识库等所有模块</span></div>';
  }
  inp.addEventListener("input", doSearch);
  inp.addEventListener("keydown", function(e){ if(e.key==="Enter") doSearch(); });
  setTimeout(function(){ inp.focus(); }, 100);
  doSearch();
}
function gsOpen(i){
  var x = gsList[i];
  if(x && x.open) x.open();
}

/* ---------- 头像 & 背景 ---------- */
var BG_IMGS = IMGS.bg||{}, AV_IMGS = IMGS.av||{};
var savedBg = Object.keys(BG_IMGS)[0]||"img4", savedAv = Object.keys(AV_IMGS)[0]||"img1";
try{ savedBg = localStorage.getItem("atelier_bg")||localStorage.getItem("scm_bg") || Object.keys(BG_IMGS)[0] || "img4"; savedAv = localStorage.getItem("atelier_av")||localStorage.getItem("scm_av") || Object.keys(AV_IMGS)[0] || "img1"; }catch(e){}
/* ===== 🎨 根据预计算主色相应用主题（颜色在 build_site.py 构建时提取，无CORS问题） ===== */
function hsl(h,s,l){return "hsl("+Math.round(h)+","+Math.round(s*100)+"%,"+Math.round(l*100)+"%)";}
function hsla(h,s,l,a){return "hsla("+Math.round(h)+","+Math.round(s*100)+"%,"+Math.round(l*100)+"%,"+a+")";}
var currentHueH = 0, currentHueH2 = 38;
function applyThemeByHue(H,H2){
  if(H==null) return;
  if(H2==null) H2=(H+38)%360;
  currentHueH = H; currentHueH2 = H2;
  var root=document.documentElement.style;
  root.setProperty("--pink",hsl(H,0.66,0.66));
  root.setProperty("--pink-deep",hsl(H,0.62,0.55));
  root.setProperty("--pink-soft",hsl(H,0.62,0.93));
  root.setProperty("--lav",hsl(H2,0.6,0.7));
  root.setProperty("--purple",hsl(H2,0.6,0.7));
  root.setProperty("--lav-soft",hsl(H2,0.55,0.94));
  root.setProperty("--grad-from",hsl(H,0.72,0.7));
  root.setProperty("--grad-to",hsl(H2,0.68,0.72));
  root.setProperty("--grad-shadow",hsla(H,0.7,0.6,0.35));
  root.setProperty("--grad-ring",hsl(H,0.6,0.88));
  root.setProperty("--line",hsl(H,0.5,0.88));
  root.setProperty("--shadow","0 8px 24px "+hsla(H,0.65,0.55,0.14));
  root.setProperty("--shadow-sm","0 4px 14px "+hsla(H,0.65,0.55,0.1));
  root.setProperty("--text",hsl(H,0.28,0.34));
  root.setProperty("--muted",hsl(H,0.18,0.58));
  // 卡片/侧栏：半透明毛玻璃，透出背景图
  root.setProperty("--card-bg","hsla("+Math.round(H)+",40%,99%,var(--glass-opacity))");
  root.setProperty("--topbar-bg","hsla("+Math.round(H)+",45%,98%,var(--glass-opacity))");
  root.setProperty("--nav-bg","hsla("+Math.round(H)+",45%,99%,var(--glass-opacity))");
  // 整体柔光层（很淡，让背景图透出来），透明度由--veil-alpha控制
  var veilAlpha = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--veil-alpha")) || 0.5;
  root.setProperty("--veil-top","hsla("+Math.round(H)+",50%,97%,"+(veilAlpha*0.7).toFixed(2)+")");
  root.setProperty("--veil-bot","hsla("+Math.round(H)+",50%,97%,"+veilAlpha.toFixed(2)+")");
  // 4个统计卡：全部基于主色/辅助色的深浅，最和谐不跳色
  root.setProperty("--stat1a",hsla(H,0.68,0.91,0.6));   root.setProperty("--stat1b",hsla(H,0.68,0.84,0.6));
  root.setProperty("--stat2a",hsla(H,0.5,0.94,0.6));    root.setProperty("--stat2b",hsla(H,0.5,0.88,0.6));
  root.setProperty("--stat3a",hsla(H2,0.62,0.92,0.6));  root.setProperty("--stat3b",hsla(H2,0.62,0.85,0.6));
  root.setProperty("--stat4a",hsla(H2,0.45,0.95,0.6));  root.setProperty("--stat4b",hsla(H2,0.45,0.89,0.6));
  console.log("🎨 主题已跟随背景图，主色相:",Math.round(H),"辅助:",Math.round(H2));
}
function applyBg(){
  var url=BG_IMGS[savedBg];
  document.documentElement.style.setProperty("--bg-img", "url('"+url+"')");
  var mobiles=(IMGS&&IMGS.bgMobile)||{};
  var m=mobiles[savedBg]||url;  // 没配竖屏图就用横屏图cover自适应
  document.documentElement.style.setProperty("--bg-img-mobile", "url('"+m+"')");
  var themes=(IMGS&&IMGS.theme)||{};
  var th=themes[savedBg];
  if(th) applyThemeByHue(th.h, th.h2);
}
function applyAv(){ var a=document.getElementById("avatarImg"); if(a) a.src = AV_IMGS[savedAv]; }
function pickHtml(type, imgs, cur){
  var h = '<div class="pick-grid">';
  Object.keys(imgs).forEach(function(k){
    h += '<div class="pick-item '+(type==="Av"?"av":"")+(k===cur?" active":"")+'" onclick="set'+type+'(\''+k+'\')">'
       + '<img src="'+imgs[k]+'" alt=""><div class="pn">图'+(String(k).replace(/\D/g,"")||"")+'</div></div>';
  });
  return h + '</div>';
}
var CARD_THEMES = [
  {key:"pink", name:"樱花粉", bg:"rgba(255,227,238,.8)", border:"#ffd0e2", color:"#c2185b"},
  {key:"purple", name:"香芋紫", bg:"rgba(237,230,255,.8)", border:"#d4c4ff", color:"#6a1b9a"},
  {key:"blue", name:"海盐蓝", bg:"rgba(227,242,255,.8)", border:"#c4e0ff", color:"#1565c0"},
  {key:"green", name:"薄荷绿", bg:"rgba(227,255,238,.8)", border:"#c4ffd4", color:"#2e7d32"},
  {key:"white", name:"云朵白", bg:"rgba(255,255,255,.6)", border:"rgba(255,255,255,.8)", color:"#4a4a4a"}
];
var savedCardTheme = "pink";
try{ savedCardTheme = localStorage.getItem("atelier_card_theme") || "pink"; }catch(e){}
function applyCardTheme(k){
  var t = CARD_THEMES.find(function(x){ return x.key===k; }) || CARD_THEMES[0];
  var r = document.documentElement.style;
  r.setProperty("--quick-bg", t.bg);
  r.setProperty("--quick-border", t.border);
  r.setProperty("--quick-color", t.color);
}
function setCardTheme(k){
  savedCardTheme = k;
  try{ localStorage.setItem("atelier_card_theme", k); }catch(e){}
  applyCardTheme(k); openPersonalize();
}
function cardThemePickHtml(cur){
  var h = '<div class="pick-grid">';
  CARD_THEMES.forEach(function(t){
    h += '<div class="pick-item '+(t.key===cur?" active":"")+'" onclick="setCardTheme(\''+t.key+'\')">'
      + '<div style="width:100%;height:60px;border-radius:12px;background:'+t.bg+';border:1px solid '+t.border+';display:flex;align-items:center;justify-content:center;color:'+t.color+';font-weight:700;font-size:12px">'+t.name+'</div>'
      + '<div class="pn">'+t.name+'</div></div>';
  });
  return h+'</div>';
}
function openPersonalize(){
  setModal('<h2>🐱 换个风格</h2><div class="m-sub">点下面的图片，实时换背景和头像，你的选择会被记住；换左上角Logo请直接点它</div>'
    + '<div class="pick-sec"><div class="m-sec">🖼️ 背景图</div><div class="pick-hint">选一张做整站背景（会自动提取主色调）</div>'+pickHtml("Bg", BG_IMGS, savedBg)+'</div>'
    + '<div class="pick-sec"><div class="m-sec">😺 小头像</div><div class="pick-hint">右上角头像，点它随时能换</div>'+pickHtml("Av", AV_IMGS, savedAv)+'</div>'
    + '<div class="pick-sec"><div class="m-sec">🎨 卡片配色</div><div class="pick-hint">首页内层按钮的颜色</div>'+cardThemePickHtml(savedCardTheme)+'</div>');
}
function setBg(k){ savedBg=k; try{localStorage.setItem("atelier_bg",k);}catch(e){} applyBg(); openPersonalize(); }
function setAv(k){ savedAv=k; try{localStorage.setItem("atelier_av",k);}catch(e){} applyAv(); openPersonalize(); }

/* ---------- 应用图标可选 ---------- */
var APP_ICONS = (SITE_DATA && SITE_DATA.appIcons) || [];
var savedIcon = "star";
try{ savedIcon = localStorage.getItem("atelier_icon") || "star"; }catch(e){}
function findIcon(k){ for(var i=0;i<APP_ICONS.length;i++){ if(APP_ICONS[i].key===k) return APP_ICONS[i]; } return APP_ICONS[0]; }
function iconPickHtml(cur, type){
  var h='<div class="pick-grid">';
  APP_ICONS.forEach(function(it){
    var isPhoto=!it.emoji;
    if(type==="symbol"&&isPhoto) return;
    if(type==="photo"&&!isPhoto) return;
    h+='<div class="pick-item '+(it.key===cur?" active":"")+'" onclick="setIcon(\''+it.key+'\')">'
      +'<img src="'+it.i192+'" alt=""><div class="pn">'+it.name+'</div></div>';
  });
  return h+'</div>';
}
function openIconPicker(){
  setModal('<h2>🎨 选择应用图标</h2><div class="m-sub">点选即可更换左上角Logo、浏览器标签图标；手机桌面需重新"添加到主屏幕"</div>'
    +'<div class="pick-sec"><div class="m-sec">✨ 符号图标</div>'+iconPickHtml(savedIcon,"symbol")+'</div>'
    +'<div class="pick-sec"><div class="m-sec">📷 照片图标</div>'+iconPickHtml(savedIcon,"photo")+'</div>');
}
function applyManifest(icon){
  try{
    var mani={name:"Weh Atelier",short_name:"Atelier",description:"Weh Atelier · 文雪的AI个人工作室",
      start_url:"./",scope:"./",display:"standalone",orientation:"portrait",
      background_color:"#fff7fa",theme_color:"#ffd0e2",
      icons:[{src:icon.i192,sizes:"192x192",type:"image/png"},{src:icon.i512,sizes:"512x512",type:"image/png"}]};
    var url=URL.createObjectURL(new Blob([JSON.stringify(mani)],{type:"application/manifest+json"}));
    var link=document.querySelector('link[rel="manifest"]');
    if(link) link.href=url;
  }catch(e){ console.log("manifest切换失败:",e.message); }
}
function applyIcon(){
  var it=findIcon(savedIcon); if(!it) return;
  var fav=document.querySelector('link[rel="icon"]');
  if(fav) fav.href=it.i192;
  var at=document.querySelector('link[rel="apple-touch-icon"]');
  if(!at){ at=document.createElement("link"); at.rel="apple-touch-icon"; document.head.appendChild(at); }
  at.href=it.i192;
  var lg=document.getElementById("logoIcon");
  if(lg){
    if(it.emoji){ lg.innerHTML=it.emoji; lg.classList.remove("photo"); }
    else { lg.innerHTML='<img src="'+it.i192+'" alt="">'; lg.classList.add("photo"); }
  }
  applyManifest(it);
}
function setIcon(k){
  savedIcon=k;
  try{ localStorage.setItem("atelier_icon",k); }catch(e){}
  applyIcon(); openIconPicker();
}

/* ---------- 页面切换 ---------- */
var TITLES = {
  home:"🏠 首页总览", money:"💰 存钱记账", health:"🍱 吃饭健康",
  inspiration:"💡 灵感捕捉", decision:"🎯 决策顾问", report:"📝 工作汇报台",
  baichuan:"📚 灵犀智库", career:"💼 SCM Career", cet6:"🌍 英语成长台", sop:"🛠️ 工作SOP",
  daily:"📅 日计划台", todo:"✅ 待办清单", settings:"⚙️ 设置", library:"📖 读书学习台", manifest:"🌟 显化成长台",
  workplace:"🎓 职场学院",
  jobs:"🐾 岗位看板", companies:"🐈 目标公司池", timeline:"😺 每日日报",
  resume:"📄 简历库", knowledge:"📚 知识库",
  selflog:"💗 身心小记"
};
var _currentView="home";
function go(view){
  _currentView=view;
  var newModule = document.getElementById("module-"+view);
  var oldView = document.getElementById("view-"+view);
  if(newModule || oldView){
    document.querySelectorAll(".view").forEach(function(v){ v.classList.remove("active"); });
    if(newModule) newModule.classList.add("active");
    else if(oldView) oldView.classList.add("active");
  }
  document.querySelectorAll(".nav-item,.bn-item").forEach(function(n){
    var attr = n.getAttribute("data-module") || n.getAttribute("data-go");
    n.classList.toggle("active", attr===view);
  });
  var titleEl = document.getElementById("pageTitle");
  if(titleEl) titleEl.textContent = TITLES[view] || view;
  // 底栏显示控制（SCM Career / CET-6 / 灵犀库 / 工作SOP）
  document.body.classList.toggle("career-active", view==="career");
  document.body.classList.toggle("cet6-active", view==="cet6");
  document.body.classList.toggle("baichuan-active", view==="baichuan");
  document.body.classList.toggle("sop-active", view==="sop");
  document.body.classList.toggle("workplace-active", view==="workplace");
  updateBackBtn();
  window.scrollTo({top:0});
  if(view === "library"){ try{ renderBooks(); }catch(e){} }
  if(view === "selflog"){ try{ renderSelfLog(); }catch(e){} }
  if(view === "workplace"){ try{ renderWp(); }catch(e){} }
}
function updateBackBtn(){
  var backBtn = document.getElementById("backBtn");
  if(!backBtn) return;
  var _mobile = window.matchMedia && window.matchMedia("(max-width:820px)").matches;
  backBtn.style.display = (_currentView==="home" || !_mobile) ? "none" : "flex";
}
// 横竖屏切换 / 窗口尺寸变化后重算返回键（修复：横屏进子模块后转竖屏返回键不显示）
window.addEventListener("resize", updateBackBtn);
window.addEventListener("orientationchange", function(){ setTimeout(updateBackBtn, 250); });
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-module],[data-go]");
  if(t){
    var module = t.getAttribute("data-module");
    var page = t.getAttribute("data-go");
    go(module || page);
  }
});
document.addEventListener("keydown", function(e){ if(e.key==="Escape") closeModal(); });

/* ---------- 漂浮小元素 ---------- */
(function(){
  var emojis=["🐱","🐾","🐈","🧶","🐟","😺","🌸"];
  function spawn(){
    var s=document.createElement("span");
    s.textContent=emojis[Math.floor(Math.random()*emojis.length)];
    s.style.left=(Math.random()*96)+"vw";
    s.style.fontSize=(12+Math.random()*15)+"px";
    s.style.animationDuration=(7+Math.random()*7)+"s";
    document.getElementById("floats").appendChild(s);
    setTimeout(function(){s.remove()},16000);
  }
  spawn();spawn();
  setInterval(spawn,1500);
})();

var MAN_KEY = "weh_manifest_data_v1";
var MAN_DEFAULTS = {goals:[], script:[], sealed:false, sealedAt:"", cheque:null, gratitude:[], rehearsal:[], evidence:[], translator:[], freq:{}, freqDone:{}, freqCustom:[], diary:[], migEv:false};
var currentGoalId = null;
var FREQ_DEFAULTS = [
  {key:"cheque", em:"🏦", name:"开未来支票", sub:"30秒 · 重复到账"},
  {key:"gratitude", em:"📖", name:"读感恩日记", sub:"读出声音，让耳朵听见"},
  {key:"rehearsal", em:"🌙", name:"每日排练", sub:"5分钟 · 睡前过剧本"}
];
/* ==================== 🎓 职场学院 ==================== */
/* 定位：以岗定学 · 每日一学 · 沉淀成体系
   注意：WP_KEY 的字面量必须与 DATA_KEYS.workplace 一致（两处分开写，改一处要改两处） */
var WP_KEY = "weh_workplace_data_v1";
var WP_FIELDS = ["专业技能", "工具软件", "行业认知", "职场软技能", "黑话术语"];
var WP_SHOW_N = 10;
var wpSub = "daily";
var wpFilter = "all";
var wpQuery = "";
var wpExpanded = false;

function wpDefaults(){
  return { cards: [], daily: { day: "", ids: [], topic: "" }, plan: [], streakDays: [], history: [] };
}
function loadWp(){
  var def = wpDefaults();
  try{
    var d = JSON.parse(localStorage.getItem(WP_KEY));
    if(!d || typeof d !== "object") return def;
    for(var k in def){ if(d[k] === undefined) d[k] = def[k]; }
    ["cards", "plan", "streakDays", "history"].forEach(function(f){ if(!Array.isArray(d[f])) d[f] = []; });
    if(!d.daily || typeof d.daily !== "object") d.daily = { day: "", ids: [], topic: "" };
    if(!Array.isArray(d.daily.ids)) d.daily.ids = [];
    return d;
  }catch(e){ return def; }
}
function saveWp(d){
  try{ localStorage.setItem(WP_KEY, JSON.stringify(d)); }catch(e){}
  try{ markLocalChange(); }catch(e){}
}
function _wpPad(n){ return (n < 10 ? "0" : "") + n; }
function wpToday(){
  var t = new Date();
  return t.getFullYear() + "-" + _wpPad(t.getMonth() + 1) + "-" + _wpPad(t.getDate());
}
function _wpUid(){ return "wp" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }

/* 领域归一：AI 给的中文/英文关键词 → 五个标准领域之一 */
function _wpNormField(f){
  f = _aiStr(f);
  if(WP_FIELDS.indexOf(f) >= 0) return f;
  if(/excel|ppt|word|power[\s-]*bi|tableau|sql|python|软件|工具|系统操作/i.test(f)) return "工具软件";
  if(/黑话|行话|术语|缩写|简称/i.test(f)) return "黑话术语";
  if(/沟通|汇报|表达|协作|向上|管理|情商|会议|同事|领导|职场|人际/i.test(f)) return "职场软技能";
  if(/行业|市场|公司|商业模式|趋势|业务|赛道/i.test(f)) return "行业认知";
  if(/sap|erp|mrp|wms|tms|供应链|计划|采购|物流|仓储|生产|库存|排产|需求/i.test(f)) return "专业技能";
  return "专业技能";
}

/* ---- 联网支持度（依据各厂商官方文档确认，写法互不相同）----
   通义 dashscope → 顶层 enable_search:true
   智谱 zhipu     → tools:[{type:"web_search", web_search:{enable:true}}]
   OpenRouter     → 模型名追加 ":online" 后缀
   DeepSeek / 硅基流动 / 自定义 → 无内置联网，只能靠模型自身知识
   （Kimi 的 $web_search 需要多轮 tool_calls 循环且官方已标记退役，暂不接入） */
function aiWebSupport(cfg){
  var p = (cfg && cfg.provider) || "";
  return (p === "dashscope" || p === "zhipu" || p === "openrouter");
}
function aiWebHint(cfg){
  var p = (cfg && cfg.provider) || "";
  var nm = (AI_PROVIDERS[p] || {}).name || "当前模型";
  return "「" + nm + "」没有内置联网，只能靠模型已有知识，可能不含最新信息。想联网请在设置页换成 通义千问 / 智谱 GLM / OpenRouter。";
}

/* ---------- 每日一学 ---------- */
function wpCardFromAI(o){
  if(!o || typeof o !== "object") return null;
  var term = _stripAIMeta(_aiStr(o.term || o.title));
  var point = _stripAIMeta(_aiStr(o.point || o.content || o.desc));
  var howto = _stripAIMeta(_aiStr(o.howto || o.use || o.usage));
  var ask = _stripAIMeta(_aiStr(o.ask || o.question));
  var source = _stripAIMeta(_aiStr(o.source || o.from));
  if(!term && !point) return null;
  if(!term) term = point.slice(0, 14);
  return {
    id: _wpUid(),
    term: term.slice(0, 40),
    point: point,
    howto: howto,
    ask: ask,
    source: source || "模型知识·未联网核实",
    field: _wpNormField(o.field),
    date: wpToday()
  };
}
function wpDailyCardObjs(d){
  d = d || loadWp();
  var map = {};
  (d.cards || []).forEach(function(c){ map[c.id] = c; });
  var ids = (d.daily && Array.isArray(d.daily.ids)) ? d.daily.ids : [];
  return ids.map(function(id){ return map[id]; }).filter(Boolean);
}
function wpGenDaily(useSearch){
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast("请先在设置页配置 AI"); return; }
  var canWeb = aiWebSupport(c);
  var wantWeb = !!useSearch && canWeb;
  var topicEl = document.getElementById("wpDailyTopic");
  var topic = topicEl ? String(topicEl.value || "").trim() : "";
  var d = loadWp();
  var today = wpToday();
  var have = (d.cards || []).map(function(x){ return x.term; }).slice(-20);
  var tipEl = document.getElementById("wpDailyTip");
  function tip(t){ if(tipEl) tipEl.textContent = t || ""; }

  var sys = "你是职场知识教练，服务一位 2027 届供应链管理专业、目标岗位为供应链计划/采购/物流/数据分析的学生。输出必须是合法 JSON。";
  var user = "请给出「今天的一条职场知识」。"
    + (topic ? ("主题：" + topic + "。") : "主题自由发挥，优先挑她目标岗位真正会用到的。")
    + (have.length ? ("\n她已经学过的（不要重复）：" + have.join("、") + "。") : "")
    + "\n要求：只挑一个具体可用的知识点，不要泛泛的鸡汤；结合实际工作场景来讲。"
    + (wantWeb ? "优先采用你能联网查证到的行业事实或方法。" : "")
    + "\n只输出 JSON，不要解释文字，不要复述本条要求，不要出现「字数」「JSON」「字段」等字样。"
    + "\n格式：{\"field\":\"领域\",\"term\":\"知识点标题\",\"point\":\"它是什么\",\"howto\":\"实际工作里怎么用\",\"ask\":\"一个可以继续追问的问题\",\"source\":\"来源或出处，不确定就写 模型知识·未联网核实\"}"
    + "\nfield 只能从这几个里选：" + WP_FIELDS.join("、") + "。";

  tip(wantWeb ? "AI 联网生成中…（可能要十几秒）" : (useSearch ? "当前模型不支持联网，改为离线生成…" : "AI 生成中…"));
  aiChat(c, [{ role: "system", content: sys }, { role: "user", content: user }], 90, wantWeb ? { search: true } : undefined)
    .then(function(res){
      var card = wpCardFromAI(parseAIJSON(res.content));
      if(!card){ tip(""); toast("AI 没给出有效内容，再试一次"); return; }
      if(d.daily.day !== today){ d.daily = { day: today, ids: [], topic: "" }; }
      d.cards.push(card);
      d.daily.ids.push(card.id);
      d.daily.topic = topic;
      var hasDay = false;
      (d.streakDays || []).forEach(function(x){ if((x.day || x.id) === today) hasDay = true; });
      if(!hasDay) d.streakDays.push({ id: today, day: today });
      var h = null;
      for(var i = 0; i < d.history.length; i++){ if(d.history[i].id === today){ h = d.history[i]; break; } }
      if(!h){ h = { id: today, day: today, n: 0, fields: [] }; d.history.push(h); }
      h.n = (h.n || 0) + 1;
      if((h.fields || []).indexOf(card.field) < 0){ h.fields = h.fields || []; h.fields.push(card.field); }
      saveWp(d);
      tip("");
      toast("✅ 已收进卡库");
      renderWp();
    })
    .catch(function(err){ tip(""); toast("AI 出错：" + ((err && err.message) || "")); });
}
function wpCardHtml(c){
  return '<div class="wp-card">'
    + '<div class="wp-card-top"><span class="wp-term">' + esc(c.term) + '</span>'
    + '<span class="wp-field-tag">' + esc(c.field) + '</span></div>'
    + (c.point ? '<div class="wp-card-line"><span class="wp-lab">是什么</span>' + esc(c.point) + '</div>' : '')
    + (c.howto ? '<div class="wp-card-line"><span class="wp-lab">怎么用</span>' + esc(c.howto) + '</div>' : '')
    + (c.ask ? '<div class="wp-card-line wp-ask"><span class="wp-lab">想想</span>' + esc(c.ask) + '</div>' : '')
    + '<div class="wp-card-src">' + esc(c.source) + '</div>'
    + '</div>';
}
function renderWpDaily(d){
  d = d || loadWp();
  var st = wpStreak(d);
  var stat = document.getElementById("wpDailyStat");
  if(stat){
    stat.innerHTML = '<span class="wp-sum-text">🔥 连续 <b>' + st.cur + '</b> 天 · 累计学习 <b>' + st.total
      + '</b> 天 · 卡库 <b>' + (d.cards || []).length + '</b> 条</span>';
  }
  var c = loadAIConfig();
  var canWeb = aiWebSupport(c);
  var btn = document.getElementById("wpWebBtn");
  if(btn){ btn.disabled = !canWeb; btn.title = canWeb ? "让 AI 先联网检索再生成" : aiWebHint(c); }
  var hint = document.getElementById("wpWebHint");
  if(hint){ hint.textContent = canWeb ? "" : aiWebHint(c); }
  var body = document.getElementById("wpDailyBody");
  if(!body) return;
  var arr = wpDailyCardObjs(d);
  if(!arr.length){
    body.innerHTML = '<div class="wp-empty">今天还没学。点「✨ 生成一条」，或者在上面填个主题（比如「SAP 的 MRP 逻辑」）让 AI 定向讲。</div>';
    return;
  }
  var label = (d.daily.day === wpToday()) ? "今天学到的" : ((d.daily.day || "") + " 学到的");
  body.innerHTML = '<div class="wp-daily-title">' + esc(label) + ' · 共 ' + arr.length + ' 条</div>'
    + arr.map(wpCardHtml).join("");
}

/* ---------- 知识卡库 ---------- */
function wpListItems(d){
  d = d || loadWp();
  var q = (wpQuery || "").trim().toLowerCase();
  return (d.cards || []).filter(function(c){
    if(wpFilter !== "all" && c.field !== wpFilter) return false;
    if(q){
      var hay = ((c.term || "") + " " + (c.point || "") + " " + (c.howto || "") + " " + (c.ask || "") + " " + (c.source || "")).toLowerCase();
      if(hay.indexOf(q) < 0) return false;
    }
    return true;
  });
}
function renderWpCardListBar(d){
  var bar = document.getElementById("wpCardListBar");
  if(!bar) return;
  d = d || loadWp();
  var chips = '<button class="chip' + (wpFilter === "all" ? ' active' : '') + '" onclick="wpSetField(\'all\')">全部 ' + (d.cards || []).length + '</button>';
  chips += WP_FIELDS.map(function(f){
    var n = (d.cards || []).filter(function(x){ return x.field === f; }).length;
    if(!n) return "";
    return '<button class="chip' + (wpFilter === f ? ' active' : '') + '" onclick="wpSetField(\'' + f + '\')">' + f + ' ' + n + '</button>';
  }).join("");
  bar.innerHTML = '<div class="wp-list-bar"><div class="wp-filter-bar">' + chips + '</div>'
    + '<input id="wpSearch" class="wp-list-search" placeholder="🔍 搜知识点…" value="' + esc(wpQuery) + '" oninput="wpSetQuery(this.value)"></div>';
}
function renderWpCardList(d){
  var list = document.getElementById("wpCardList");
  if(!list) return;
  d = d || loadWp();
  var arr = wpListItems(d);
  if(!arr.length){
    list.innerHTML = '<div class="wp-empty">' + ((d.cards || []).length ? "没有匹配的知识点。" : "卡库还是空的，去「📖 每日一学」生成第一条。") + '</div>';
    return;
  }
  var ordered = arr.slice().reverse();
  var shown = wpExpanded ? ordered : ordered.slice(0, WP_SHOW_N);
  var html = shown.map(function(c){
    var ops = '<select class="wp-field-sel" onchange="wpMoveField(\'' + c.id + '\', this.value)">'
      + WP_FIELDS.map(function(f){ return '<option value="' + f + '"' + (f === c.field ? ' selected' : '') + '>' + f + '</option>'; }).join("")
      + '</select>'
      + '<button class="btn ghost sm" onclick="wpDeleteCard(\'' + c.id + '\')">🗑️</button>';
    return '<div class="wp-row">'
      + '<div class="wp-row-info"><div class="wp-row-term">' + esc(c.term) + ' <span class="wp-field-tag">' + esc(c.field) + '</span></div>'
      + (c.point ? '<div class="wp-row-sub">' + esc(c.point) + '</div>' : '')
      + '<div class="wp-row-sub">' + esc(c.date || "") + ' · ' + esc(c.source || "") + '</div></div>'
      + '<div class="wp-row-ops">' + ops + '</div></div>';
  }).join("");
  if(ordered.length > WP_SHOW_N){
    html += '<button class="wp-more" onclick="wpExpand()">' + (wpExpanded ? "收起 ↑" : ("展开全部 " + ordered.length + " 条 ↓")) + '</button>';
  }
  list.innerHTML = html;
}
function wpSetQuery(v){ wpQuery = v || ""; renderWpCardList(); }
function wpSetField(f){ wpFilter = f || "all"; wpExpanded = false; renderWpCardListBar(); renderWpCardList(); }
function wpExpand(){ wpExpanded = !wpExpanded; renderWpCardList(); }
function wpDeleteCard(id){
  var d = loadWp();
  d.cards = (d.cards || []).filter(function(c){ return c.id !== id; });
  saveWp(d);
  renderWp();
}
function wpMoveField(id, f){
  var d = loadWp();
  (d.cards || []).forEach(function(c){ if(c.id === id) c.field = _wpNormField(f); });
  saveWp(d);
  renderWp();
}

/* ---------- 学习记录 ---------- */
function wpStreak(d){
  d = d || loadWp();
  var days = (d.streakDays || []).map(function(x){ return x.day || x.id; }).filter(Boolean).sort();
  var set = {};
  days.forEach(function(x){ set[x] = 1; });
  function ds(off){
    var t = new Date();
    t.setDate(t.getDate() + off);
    return t.getFullYear() + "-" + _wpPad(t.getMonth() + 1) + "-" + _wpPad(t.getDate());
  }
  var cur = 0, i = 0;
  if(set[ds(0)]){ while(set[ds(-i)]){ cur++; i++; } }
  else if(set[ds(-1)]){ i = 1; while(set[ds(-i)]){ cur++; i++; } }
  var best = 0, run = 0, prev = null;
  days.forEach(function(x){
    if(prev){
      var a = new Date(prev + "T00:00:00"), b = new Date(x + "T00:00:00");
      run = ((b - a) === 86400000) ? (run + 1) : 1;
    } else { run = 1; }
    if(run > best) best = run;
    prev = x;
  });
  return { cur: cur, best: best, total: days.length };
}
function renderWpRecord(d){
  var box = document.getElementById("wpRecordBody");
  if(!box) return;
  d = d || loadWp();
  var st = wpStreak(d);
  var cards = d.cards || [];
  var byField = {};
  cards.forEach(function(c){ byField[c.field] = (byField[c.field] || 0) + 1; });
  var total = cards.length || 1;
  var bars = WP_FIELDS.map(function(f){
    var n = byField[f] || 0;
    var pct = Math.round(n * 100 / total);
    return '<div class="wp-bar-row"><span class="wp-bar-lab">' + f + '</span>'
      + '<span class="wp-bar"><i style="width:' + pct + '%"></i></span>'
      + '<span class="wp-bar-num">' + n + '</span></div>';
  }).join("");
  var hist = (d.history || []).slice().reverse();
  box.innerHTML = '<div class="stat-grid">'
    + '<div class="stat-card p1"><div class="em">🔥</div><div class="lab">连续天数</div><div class="num">' + st.cur + '</div></div>'
    + '<div class="stat-card p2"><div class="em">🏅</div><div class="lab">最长连续</div><div class="num">' + st.best + '</div></div>'
    + '<div class="stat-card p3"><div class="em">📚</div><div class="lab">知识点</div><div class="num">' + cards.length + '</div></div>'
    + '<div class="stat-card p4"><div class="em">📅</div><div class="lab">学习天数</div><div class="num">' + st.total + '</div></div>'
    + '</div>'
    + '<div class="card-head" style="margin-top:14px">📊 领域分布</div>' + bars
    + '<div class="card-head" style="margin-top:16px">🗓️ 学习历史</div>'
    + (hist.length
        ? hist.slice(0, 30).map(function(h){
            return '<div class="wp-hist-row"><span class="wp-hist-day">' + esc(h.day || h.id) + '</span>'
              + '<span class="wp-hist-meta">' + (h.n || 0) + ' 条 · ' + esc((h.fields || []).join(" / ")) + '</span></div>';
          }).join("")
        : '<div class="wp-empty">还没有学习记录。</div>');
}

/* ---------- 路由与总渲染 ---------- */
function renderWp(){
  var d = loadWp();
  renderWpDaily(d);
  renderWpCardListBar(d);
  renderWpCardList(d);
  renderWpRecord(d);
}
function switchWpSub(sub){
  wpSub = sub || "daily";
  document.querySelectorAll("#wpTabBar .sub-tab").forEach(function(t){
    t.classList.toggle("active", t.getAttribute("data-wpsub") === wpSub);
  });
  document.querySelectorAll("#module-workplace .wp-sub").forEach(function(el){
    el.style.display = (el.id === "wp-sub-" + wpSub) ? "" : "none";
  });
  renderWp();
}
function initWpSubTabs(){
  var tabs = document.querySelectorAll("#wpTabBar .sub-tab");
  if(!tabs.length) return;
  tabs.forEach(function(t){
    t.addEventListener("click", function(){ switchWpSub(this.getAttribute("data-wpsub")); });
  });
  switchWpSub(wpSub);
}

/* ---------- 初始化 ---------- */
(function(){
  var upd = document.getElementById("syncText");
  if(upd && D.updated) upd.textContent = "自动同步 · " + D.updated;
  // 求职相关渲染（只有页面上有对应元素时才执行）
  try{
    var hasCareer = document.getElementById("kbGrid") || document.getElementById("statJobs");
    if(hasCareer){
      flattenKb(); renderKb();
    }
    if(document.getElementById("bcKbGrid")){
      flattenKb(); renderBcKb();
      // 初始化灵犀库底栏子模块
      initBaichuanSubTabs();
    }
    if(document.getElementById("cet6KbGrid")){
      flattenKb(); renderGenericKb("cet6KbGrid", CET6KBS, {_total:"cet6KbCount","词汇":"cet6WordCount","错题":"cet6ErrorCount","学习资料":"cet6MatCount"});
      // 初始化六级底栏子模块
      initCet6SubTabs();
    }
    if(document.getElementById("sopKbGrid")){
      flattenKb(); renderGenericKb("sopKbGrid", SOPKBS, {_total:"sopKbCount","工作流程":"sopFlowCount","岗位知识":"sopKnowCount","错题":"sopErrorCount"});
      // 初始化工作SOP底栏子模块
      initSopSubTabs();
    }
    if(document.getElementById("wpDailyBody")){
      initWpSubTabs();
    }
    if(document.getElementById("moneyRemain")){
      renderMoney();
    }
    if(document.getElementById("healthSpent")){
      renderHealth();
    }
    if(document.getElementById("selflogForm")){
      renderSelfLog();
    }
    if(document.getElementById("decChatMessages")){
      initDecision();
    }
    if(document.getElementById("inspireList")){
      renderInspire();
    }
    if(document.getElementById("bookList")){
      renderBooks();
    }
    if(document.getElementById("goalList")){
      renderManifest();
    }
    if(document.getElementById("todoList")){
      renderTodo();
    }
    updateHomeStats();
    if(document.getElementById("reportInput")){
      initReport();
    }
    if(document.getElementById("dailyInput")){
      initDaily();
    }
    if(document.getElementById("settings-profile")){
      initSettings();
    }
    initVoiceInput();
    // 更新统计数字
    function countAllNotes(notes){
      var count = 0;
      (notes||[]).forEach(function(n){
        count += n.children ? countAllNotes(n.children) : 1;
      });
      return count;
    }
    var kbTotal = 0;
    KBS.forEach(function(k){
      (k.groups||[{notes:k.notes||[]}]).forEach(function(g){
        kbTotal += countAllNotes(g.notes);
      });
    });
    if(document.getElementById("kbCount")) document.getElementById("kbCount").textContent = kbTotal;
      if(document.getElementById("jobCount")) document.getElementById("jobCount").textContent = (JOBS||[]).length;
      var resTotal = (RESUMES.general||[]).length;
      (RESUMES.custom||[]).forEach(function(c){ resTotal += (c.items||[]).length; });
      if(document.getElementById("resumeCount")) document.getElementById("resumeCount").textContent = resTotal;
      var compTotal = 0;
      (COMPS||[]).forEach(function(g){ (g.groups||[]).forEach(function(c){ compTotal += ((c.name||"").split(/[、，,]/).filter(function(x){return x.trim()}).length); }); });
      if(document.getElementById("companyCount")) document.getElementById("companyCount").textContent = compTotal;
      // 初始化底栏子模块
      initCareerSubTabs();
      // 渲染概览页（求职统计+知识库日报+快速记录）
      try{ renderCareerOverview(); renderKbTimeline(); }catch(e){}
      // 旧版求职首页的渲染
      if(document.getElementById("statJobs")){
        renderHome(); renderJobs(); renderCompanies(); renderTimeline(); renderResumes();
      }
  }catch(e){ console.log("求职模块渲染跳过:", e.message); }
})();
// 初始化期间若前面模块渲染抛错会跳过读书台，这里兜底补一次渲染
if(document.getElementById("bookList")){ try{ renderBooks(); }catch(e){} }


/* ===== SCM Career 底栏子模块导航 ===== */
function initCareerSubTabs(){
  var tabs = document.querySelectorAll('#module-career .sub-tab');
  if(!tabs.length) return;
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      var sub = this.getAttribute('data-sub');
      switchCareerSub(sub);
      try{ renderKbTimeline(); }catch(e){}
});
  });
  // 渲染各子模块内容
  renderCareerResumes();
  renderCareerKbCategory();
}

function switchCareerSub(sub){
  // 切换tab激活状态
  document.querySelectorAll('#module-career .sub-tab').forEach(function(t){
    t.classList.toggle('active', t.getAttribute('data-sub') === sub);
  });
  // 切换内容显示
  document.querySelectorAll('#module-career .career-sub').forEach(function(el){
    el.style.display = (el.id === 'career-sub-' + sub) ? '' : 'none';
  });
  if(sub === 'overview'){ try{ renderCareerOverview(); renderKbTimeline(); }catch(e){} }
  if(sub === 'jobs'){ try{ renderJobs(); }catch(e){} }
  if(sub === 'companies'){ try{ renderCompanies(); }catch(e){} }
}

function careerListItem(icon, title, sub, badge, onclick){
  return '<div class="career-list-item" onclick="'+onclick+'">'
    + '<div class="career-list-icon">'+icon+'</div>'
    + '<div class="career-list-info">'
    + '<div class="career-list-title">'+esc(title)+'</div>'
    + (sub ? '<div class="career-list-sub">'+esc(sub)+'</div>' : '')
    + '</div>'
    + (badge ? '<div class="career-list-badge">'+esc(badge)+'</div>' : '')
    + '</div>';
}

function renderCareerResumes(){
  // 先初始化RESUME_LIST（openResume依赖它）
  RESUME_LIST = [];
  (RESUMES.general||[]).forEach(function(r){ r._i = RESUME_LIST.length; RESUME_LIST.push(r); });
  (RESUMES.custom||[]).forEach(function(cg){ (cg.items||[]).forEach(function(r){ r._i = RESUME_LIST.length; RESUME_LIST.push(r); }); });
  // 通用简历
  var genEl = document.getElementById('careerResumesGeneral');
  if(genEl){
    if(!RESUMES.general || !RESUMES.general.length){
      genEl.innerHTML = '<div class="career-list-empty">📄 还没有通用简历模板</div>';
    } else {
      genEl.innerHTML = RESUMES.general.map(function(r, i){
        return careerListItem('📄', r.name, r.desc, '', 'openResume('+i+')');
      }).join('');
    }
  }
  // 定制简历
  var cusEl = document.getElementById('careerResumesCustom');
  var cusCountEl = document.getElementById('careerResumesCustomCount');
  if(cusEl){
    var allCustom = [];
    (RESUMES.custom||[]).forEach(function(cg){
      (cg.items||[]).forEach(function(r){
        allCustom.push({r:r, company:cg.company});
      });
    });
    if(cusCountEl) cusCountEl.textContent = allCustom.length ? allCustom.length + ' 份' : '';
    if(!allCustom.length){
      cusEl.innerHTML = '<div class="career-list-empty">🎯 还没有定制简历，针对目标岗位生成吧～</div>';
    } else {
      cusEl.innerHTML = allCustom.map(function(item, i){
        var r = item.r;
        var idx = RESUMES.general.length + i;
        return careerListItem('🎯', r.name, '💙 ' + item.company + ' · ' + (r.desc||''), '', 'openResume('+idx+')');
      }).join('');
    }
  }
}

function renderCareerKbCategory(){
  // 从KBS中找到对应分类并渲染
  var categories = {
    'careerInterviewList': '03_笔面试题库',
    'careerReviewList': '04_实战复盘',
    'careerSupplyChainList': '05_供应链知识库',
    'careerCertList': '06_证书与附件',
    'careerPersonalList': '08_个人资料库'
  };
  // 递归收集所有note，文件夹显示为分组标题，文件显示并可点击
  function collectNotes(ns, depth){
    var result = [];
    (ns||[]).forEach(function(n){
      if(n.children){
        result.push({note: n, depth: depth, isFolder: true});
        result = result.concat(collectNotes(n.children, depth + 1));
      } else {
        result.push({note: n, depth: depth, isFolder: false});
      }
    });
    return result;
  }
  Object.keys(categories).forEach(function(elId){
    var el = document.getElementById(elId);
    if(!el) return;
    var catName = categories[elId];
    var kb = (KBS||[]).find(function(k){ return k.name && k.name.indexOf(catName) >= 0; });
    if(!kb || !kb.groups || !kb.groups.length){
      el.innerHTML = '<div class="career-list-empty">📂 这个分类还没有内容</div>';
      return;
    }
    var allNotes = [];
    kb.groups.forEach(function(g){
      allNotes = allNotes.concat(collectNotes(g.notes, 0));
    });
    if(!allNotes.length){
      el.innerHTML = '<div class="career-list-empty">📂 这个分类还没有内容</div>';
      return;
    }
    el.innerHTML = allNotes.map(function(item){
      var n = item.note;
      var indent = item.depth > 0 ? 'style="padding-left:' + (item.depth * 16) + 'px;"' : '';
      if(item.isFolder){
        return '<div class="career-list-folder" ' + indent + '>' + (n.icon || '📂') + ' ' + esc(n.title) + '</div>';
      }
      var idx = KB_FLAT.indexOf(n);
      var onclick = idx >= 0 ? 'openKbNote('+idx+')' : '';
      return '<div ' + indent + '>' + careerListItem(n.icon || '📄', n.title, '', '', onclick) + '</div>';
    }).join('');
  });
}


/* ===== CET-6 六级底栏子模块导航 ===== */
var CET6_INNER_CUR = 'overview';

function initCet6SubTabs(){
  var tabs = document.querySelectorAll('#cet6BottomBar .sub-tab');
  if(!tabs.length) return;
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      switchCet6Sub(this.getAttribute('data-sub'));
    });
  });
  // 二级导航：六级学习内部小节
  document.querySelectorAll('#cet6InnerBar .cet6-inner-tab').forEach(function(t){
    t.addEventListener('click', function(){ switchCet6Inner(this.getAttribute('data-inner')); });
  });
  // 渲染各子模块内容
  renderCet6Category();
  // 初始化概览子模块（倒计时 + 打卡 + 进度）
  initCet6Overview();
  document.querySelectorAll('#engLongTabs .cet6-inner-tab').forEach(function(t){
    t.addEventListener('click', function(){ engLongSwitch(this.getAttribute('data-sub')); });
  });
}

// 一级导航：六级学习 / 场景实战 / 长期积累
function switchCet6Sub(sub){
  document.querySelectorAll('#cet6BottomBar .sub-tab').forEach(function(t){
    t.classList.toggle('active', t.getAttribute('data-sub') === sub);
  });
  var inner = document.getElementById('cet6InnerBar');
  var inCet6 = (sub === 'cet6');
  if(inner) inner.style.display = inCet6 ? '' : 'none';
  var target = inCet6 ? ('cet6-sub-' + CET6_INNER_CUR) : ('cet6-sub-' + sub);
  document.querySelectorAll('#module-cet6 .cet6-sub').forEach(function(el){
    el.style.display = (el.id === target) ? '' : 'none';
  });
  if(sub === 'scene'){ renderEngScene(); }
  if(sub === 'long'){ renderEngLong(); }
  if(sub === 'game'){ renderEngGame(); }
}

// 二级导航：六级学习内部小节切换
function switchCet6Inner(x){
  CET6_INNER_CUR = x;
  document.querySelectorAll('#cet6InnerBar .cet6-inner-tab').forEach(function(t){
    t.classList.toggle('active', t.getAttribute('data-inner') === x);
  });
  switchCet6Sub('cet6');
}

function renderCet6Category(){
  // 从CET6KBS中找到对应分类并渲染
  var categories = {
    'cet6WordsList': '01-词汇',
    'cet6ListeningList': '02-听力',
    'cet6ReadingList': '03-阅读',
    'cet6WritingList': '04-写作',
    'cet6TranslationList': '05-翻译',
    'cet6ErrorsList': '06-错题本',
    'cet6MaterialsList': '07-学习资料'
  };
  var countMap = {
    'cet6WordsList': 'cet6WordsCount',
    'cet6ListeningList': 'cet6ListeningCount',
    'cet6ReadingList': 'cet6ReadingCount',
    'cet6WritingList': 'cet6WritingCount',
    'cet6TranslationList': 'cet6TranslationCount',
    'cet6ErrorsList': 'cet6ErrorsCount',
    'cet6MaterialsList': 'cet6MaterialsCount'
  };
  Object.keys(categories).forEach(function(elId){
    var el = document.getElementById(elId);
    if(!el) return;
    var catName = categories[elId];
    var kb = (CET6KBS||[]).find(function(k){ return k.name && k.name.indexOf(catName) >= 0; });
    var countEl = document.getElementById(countMap[elId]);
    if(!kb || !kb.groups || !kb.groups.length){
      el.innerHTML = '<div class="career-list-empty">📂 这个分类还没有内容，去知识库添加吧～</div>';
      if(countEl) countEl.textContent = '';
      return;
    }
    var allNotes = [];
    kb.groups.forEach(function(g){
      (g.notes||[]).forEach(function(n){ allNotes.push(n); });
    });
    if(countEl) countEl.textContent = allNotes.length + ' 篇';
    if(!allNotes.length){
      el.innerHTML = '<div class="career-list-empty">📂 这个分类还没有内容</div>';
      return;
    }
    // 找到在KB_FLAT中的索引
    el.innerHTML = allNotes.map(function(n){
      var idx = KB_FLAT.indexOf(n);
      var onclick = idx >= 0 ? 'openKbNote('+idx+')' : '';
      var sub = n.date ? '📅 ' + n.date : '';
      return careerListItem(n.icon || '📄', n.title, sub, '', onclick);
    }).join('');
  });
}


/* ===== 六级模块 - 概览子模块增强功能 ===== */

// 考试日期
var CET6_EXAM_DATE = new Date('2026-12-12');

// 初始化六级概览（倒计时 + 打卡 + 进度）
function initCet6Overview(){
  updateCet6Countdown();
  loadCet6CheckinData();
  renderCet6WeekCalendar();
  updateCet6TrainingProgress();
  // 初始化词汇模块
  renderCet6Vocab();
  renderCet6ReviewList();
  updateCet6VocabStats();
  // 初始化错题模块
  renderCet6Errors();
  renderCet6ErrorReviewList();
  renderCet6ErrorTagsDist();
  updateCet6ErrorStats();
  // 初始化听力模块
  renderCet6Listen();
  updateCet6ListenStats();
  // 初始化阅读模块
  renderCet6Read();
  updateCet6ReadStats();
  // 初始化写译模块
  renderCet6Write();
  updateCet6WriteStats();
}

// 更新倒计时
function updateCet6Countdown(){
  var now = new Date();
  var diff = Math.ceil((CET6_EXAM_DATE - now) / (1000 * 60 * 60 * 24));
  var el = document.getElementById('cet6Countdown');
  if(el) el.textContent = diff > 0 ? diff : 0;
  var aiEl = document.getElementById('cet6AiDays');
  if(aiEl) aiEl.textContent = diff > 0 ? diff : 0;
}

// 打卡数据存储 key: cet6_checkin_YYYY-MM-DD, value: {words:bool, listening:bool, reading:bool, writing:bool, review:bool}
function getCet6CheckinKey(date){
  var d = date || new Date();
  return 'cet6_checkin_' + d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}

function getCet6CheckinData(date){
  var key = getCet6CheckinKey(date);
  try{
    var data = localStorage.getItem(key);
    return data ? JSON.parse(data) : {words:false, listening:false, reading:false, writing:false, review:false};
  }catch(e){
    return {words:false, listening:false, reading:false, writing:false, review:false};
  }
}

function saveCet6CheckinData(date, data){ markLocalChange();
  var key = getCet6CheckinKey(date);
  localStorage.setItem(key, JSON.stringify(data));
}

// 切换任务完成状态
function toggleCet6Task(task){
  var today = new Date();
  var data = getCet6CheckinData(today);
  data[task] = !data[task];
  saveCet6CheckinData(today, data);
  loadCet6CheckinData();
  renderCet6WeekCalendar();
}

// 加载今日打卡数据并渲染
function loadCet6CheckinData(){
  var today = new Date();
  var data = getCet6CheckinData(today);
  var tasks = ['words', 'listening', 'reading', 'writing', 'review'];
  var doneCount = 0;
  tasks.forEach(function(task){
    var item = document.querySelector('.cet6-task-item[data-task="'+task+'"]');
    if(item){
      if(data[task]){
        item.classList.add('done');
        doneCount++;
      }else{
        item.classList.remove('done');
      }
    }
  });
  var progressEl = document.getElementById('cet6TodayProgress');
  if(progressEl) progressEl.textContent = doneCount + '/5';
  // 更新本周打卡和连续打卡
  updateCet6WeekAndStreak();
}

// 渲染本周打卡日历
function renderCet6WeekCalendar(){
  var today = new Date();
  var dayOfWeek = today.getDay(); // 0=周日, 1=周一
  // 计算本周一的日期
  var monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  // 渲染每一天
  for(var i = 0; i < 7; i++){
    var date = new Date(monday);
    date.setDate(monday.getDate() + i);
    var dayNum = date.getDay(); // 0=周日
    var dayEl = document.querySelector('.cet6-week-day[data-day="'+dayNum+'"]');
    if(dayEl){
      // 检查这一天是否打卡（5项全完成才算打卡）
      var data = getCet6CheckinData(date);
      var allDone = data.words && data.listening && data.reading && data.writing && data.review;
      if(allDone){
        dayEl.classList.add('checked');
      }else{
        dayEl.classList.remove('checked');
      }
      // 标记今天
      if(date.toDateString() === today.toDateString()){
        dayEl.classList.add('today');
      }else{
        dayEl.classList.remove('today');
      }
    }
  }
}

// 更新本周打卡天数和连续打卡天数
function updateCet6WeekAndStreak(){
  var today = new Date();
  var dayOfWeek = today.getDay();
  var monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  // 计算本周打卡天数
  var weekCount = 0;
  for(var i = 0; i < 7; i++){
    var date = new Date(monday);
    date.setDate(monday.getDate() + i);
    if(date > today) break; // 未来的不算
    var data = getCet6CheckinData(date);
    if(data.words && data.listening && data.reading && data.writing && data.review){
      weekCount++;
    }
  }
  var weekEl = document.getElementById('cet6WeekCheckin');
  if(weekEl) weekEl.textContent = weekCount;
  // 计算连续打卡天数（从今天往前数）
  var streak = 0;
  var checkDate = new Date(today);
  while(true){
    var data = getCet6CheckinData(checkDate);
    if(data.words && data.listening && data.reading && data.writing && data.review){
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }else{
      break;
    }
  }
  var streakEl = document.getElementById('cet6Streak');
  if(streakEl) streakEl.textContent = streak;
}

// 更新分项训练进度（从知识库笔记数量估算）
function updateCet6TrainingProgress(){
  // 听力：从02-听力分类的笔记数估算
  var listeningKb = (CET6KBS||[]).find(function(k){ return k.name && k.name.indexOf('02-听力') >= 0; });
  var listeningCount = 0;
  if(listeningKb && listeningKb.groups){
    listeningKb.groups.forEach(function(g){ listeningCount += (g.notes||[]).length; });
  }
  updateCet6Progress('cet6Listening', listeningCount, 40);
  // 阅读：从03-阅读分类
  var readingKb = (CET6KBS||[]).find(function(k){ return k.name && k.name.indexOf('03-阅读') >= 0; });
  var readingCount = 0;
  if(readingKb && readingKb.groups){
    readingKb.groups.forEach(function(g){ readingCount += (g.notes||[]).length; });
  }
  updateCet6Progress('cet6Reading', readingCount, 80);
  // 写作：从04-写作分类
  var writingKb = (CET6KBS||[]).find(function(k){ return k.name && k.name.indexOf('04-写作') >= 0; });
  var writingCount = 0;
  if(writingKb && writingKb.groups){
    writingKb.groups.forEach(function(g){ writingCount += (g.notes||[]).length; });
  }
  updateCet6Progress('cet6Writing', writingCount, 30);
  // 翻译：从05-翻译分类
  var translationKb = (CET6KBS||[]).find(function(k){ return k.name && k.name.indexOf('05-翻译') >= 0; });
  var translationCount = 0;
  if(translationKb && translationKb.groups){
    translationKb.groups.forEach(function(g){ translationCount += (g.notes||[]).length; });
  }
  updateCet6Progress('cet6Translation', translationCount, 60);
}

function updateCet6Progress(prefix, done, total){
  var doneEl = document.getElementById(prefix + 'Done');
  var progressEl = document.getElementById(prefix + 'Progress');
  if(doneEl) doneEl.textContent = done;
  if(progressEl) progressEl.style.width = Math.min(100, (done / total * 100)) + '%';
}


/* ===== 六级模块 - 词汇管理功能 ===== */

// 单词数据存储 key: cet6_vocab_words, value: [{id, word, phonetic, meaning, example, addedDate, mastered, reviewDate, reviewCount}]
var CET6_VOCAB_KEY = 'cet6_vocab_words';
var cet6VocabFilter = 'all';
var cet6VocabSearchTerm = '';

// 艾宾浩斯记忆曲线复习间隔（天）
var REVIEW_INTERVALS = [1, 2, 4, 7, 15, 30];

function getCet6VocabWords(){
  try{
    var data = localStorage.getItem(CET6_VOCAB_KEY);
    return data ? JSON.parse(data) : [];
  }catch(e){
    return [];
  }
}

function saveCet6VocabWords(words){ markLocalChange();
  localStorage.setItem(CET6_VOCAB_KEY, JSON.stringify(words));
}

// 显示添加单词弹窗
function showCet6AddWordModal(){
  var modal = document.getElementById('cet6AddWordModal');
  if(modal) modal.style.display = 'flex';
  // 清空表单
  document.getElementById('cet6NewWord').value = '';
  document.getElementById('cet6NewPhonetic').value = '';
  document.getElementById('cet6NewMeaning').value = '';
  document.getElementById('cet6NewExample').value = '';
  setTimeout(function(){ document.getElementById('cet6NewWord').focus(); }, 100);
}

function hideCet6AddWordModal(event){
  if(event && event.target !== event.currentTarget) return;
  var modal = document.getElementById('cet6AddWordModal');
  if(modal) modal.style.display = 'none';
}

// 添加单词
function addCet6Word(){
  var word = document.getElementById('cet6NewWord').value.trim();
  var phonetic = document.getElementById('cet6NewPhonetic').value.trim();
  var meaning = document.getElementById('cet6NewMeaning').value.trim();
  var example = document.getElementById('cet6NewExample').value.trim();
  if(!word || !meaning){
    toast('请填写单词和释义');
    return;
  }
  var words = getCet6VocabWords();
  var now = new Date();
  var newWord = {
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    word: word,
    phonetic: phonetic,
    meaning: meaning,
    example: example,
    addedDate: now.toISOString(),
    mastered: false,
    reviewDate: now.toISOString(),
    reviewCount: 0
  };
  words.unshift(newWord);
  saveCet6VocabWords(words);
  hideCet6AddWordModal();
  renderCet6Vocab();
  updateCet6VocabStats();
}

// 删除单词
function deleteCet6Word(id){
  showConfirm('确定要删除这个单词吗？').then(function(ok){
    if(!ok) return;
    var words = getCet6VocabWords();
    words = words.filter(function(w){ return w.id !== id; });
    saveCet6VocabWords(words);
    renderCet6Vocab();
    updateCet6VocabStats();
  });
}

// 切换掌握状态
function toggleCet6WordMastered(id){
  var words = getCet6VocabWords();
  var word = words.find(function(w){ return w.id === id; });
  if(word){
    word.mastered = !word.mastered;
    if(word.mastered){
      word.reviewCount = REVIEW_INTERVALS.length;
    }else{
      word.reviewCount = 0;
      word.reviewDate = new Date().toISOString();
    }
    saveCet6VocabWords(words);
    renderCet6Vocab();
    updateCet6VocabStats();
  }
}

// 复习单词（认识/不认识）
function reviewCet6Word(id, know){
  var words = getCet6VocabWords();
  var word = words.find(function(w){ return w.id === id; });
  if(word){
    if(know){
      word.reviewCount = Math.min(word.reviewCount + 1, REVIEW_INTERVALS.length);
      if(word.reviewCount >= REVIEW_INTERVALS.length){
        word.mastered = true;
      }else{
        var nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + REVIEW_INTERVALS[word.reviewCount]);
        word.reviewDate = nextReview.toISOString();
      }
    }else{
      word.reviewCount = 0;
      word.reviewDate = new Date().toISOString();
    }
    saveCet6VocabWords(words);
    renderCet6Vocab();
    renderCet6ReviewList();
    updateCet6VocabStats();
  }
}

// 获取今日待复习单词
function getCet6ReviewWords(){
  var words = getCet6VocabWords();
  var now = new Date();
  return words.filter(function(w){
    if(w.mastered) return false;
    var reviewDate = new Date(w.reviewDate);
    return reviewDate <= now;
  });
}

// 渲染待复习列表
function renderCet6ReviewList(){
  var reviewWords = getCet6ReviewWords();
  var card = document.getElementById('cet6ReviewCard');
  var list = document.getElementById('cet6ReviewList');
  var count = document.getElementById('cet6ReviewCount');
  if(!card || !list) return;
  if(reviewWords.length === 0){
    card.style.display = 'none';
    return;
  }
  card.style.display = '';
  if(count) count.textContent = reviewWords.length + ' 个';
  list.innerHTML = reviewWords.slice(0, 10).map(function(w){
    return '<div class="cet6-review-item">' +
      '<div class="cet6-review-word">' + escapeHtml(w.word) + '</div>' +
      (w.phonetic ? '<div class="cet6-review-phonetic">' + escapeHtml(w.phonetic) + '</div>' : '') +
      '<div class="cet6-review-meaning">' + escapeHtml(w.meaning) + '</div>' +
      '<div class="cet6-review-actions">' +
      '<button class="cet6-review-btn know" onclick="reviewCet6Word(\'' + w.id + '\', true)">认识</button>' +
      '<button class="cet6-review-btn dont-know" onclick="reviewCet6Word(\'' + w.id + '\', false)">不认识</button>' +
      '</div></div>';
  }).join('');
}

// 筛选单词
function filterCet6Vocab(filter){
  cet6VocabFilter = filter;
  document.querySelectorAll('.cet6-filter-btn').forEach(function(btn){
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
  });
  renderCet6Vocab();
}

// 搜索单词
function searchCet6Vocab(){
  var input = document.getElementById('cet6VocabSearch');
  cet6VocabSearchTerm = input ? input.value.trim().toLowerCase() : '';
  renderCet6Vocab();
}

// 渲染单词列表
function renderCet6Vocab(){
  var list = document.getElementById('cet6VocabList');
  if(!list) return;
  var words = getCet6VocabWords();
  // 筛选
  if(cet6VocabFilter === 'mastered'){
    words = words.filter(function(w){ return w.mastered; });
  }else if(cet6VocabFilter === 'unmastered'){
    words = words.filter(function(w){ return !w.mastered; });
  }
  // 搜索
  if(cet6VocabSearchTerm){
    words = words.filter(function(w){
      return w.word.toLowerCase().indexOf(cet6VocabSearchTerm) >= 0 ||
             w.meaning.toLowerCase().indexOf(cet6VocabSearchTerm) >= 0;
    });
  }
  if(words.length === 0){
    list.innerHTML = '<div class="cet6-vocab-empty">📖 没有找到匹配的单词</div>';
    return;
  }
  list.innerHTML = words.map(function(w){
    return '<div class="cet6-vocab-item' + (w.mastered ? ' mastered' : '') + '">' +
      '<div class="cet6-vocab-word">' + escapeHtml(w.word) + '</div>' +
      (w.phonetic ? '<div class="cet6-vocab-phonetic">' + escapeHtml(w.phonetic) + '</div>' : '') +
      '<div style="flex:1;min-width:0">' +
      '<div class="cet6-vocab-meaning">' + escapeHtml(w.meaning) + '</div>' +
      (w.example ? '<div class="cet6-vocab-example">' + escapeHtml(w.example) + '</div>' : '') +
      '</div>' +
      '<div class="cet6-vocab-actions">' +
      '<button class="cet6-vocab-action-btn mastered-btn" title="' + (w.mastered ? '取消掌握' : '标记掌握') + '" onclick="toggleCet6WordMastered(\'' + w.id + '\')">' + (w.mastered ? '✅' : '⬜') + '</button>' +
      '<button class="cet6-vocab-action-btn delete-btn" title="删除" onclick="deleteCet6Word(\'' + w.id + '\')">🗑️</button>' +
      '</div></div>';
  }).join('');
}

// 更新词汇统计
function updateCet6VocabStats(){
  var words = getCet6VocabWords();
  var total = words.length;
  var mastered = words.filter(function(w){ return w.mastered; }).length;
  var reviewWords = getCet6ReviewWords();
  var review = reviewWords.length;
  // 今日新增
  var today = new Date();
  var todayStr = today.toDateString();
  var todayCount = words.filter(function(w){
    return new Date(w.addedDate).toDateString() === todayStr;
  }).length;
  // 更新统计卡片
  var totalEl = document.getElementById('cet6VocabTotal');
  if(totalEl) totalEl.textContent = total;
  var masteredEl = document.getElementById('cet6VocabMastered');
  if(masteredEl) masteredEl.textContent = mastered;
  var reviewEl = document.getElementById('cet6VocabReview');
  if(reviewEl) reviewEl.textContent = review;
  var todayEl = document.getElementById('cet6VocabToday');
  if(todayEl) todayEl.textContent = todayCount;
  // 更新今日进度
  var todayCountEl = document.getElementById('cet6VocabTodayCount');
  if(todayCountEl) todayCountEl.textContent = todayCount;
  var progressEl = document.getElementById('cet6VocabTodayProgress');
  if(progressEl) progressEl.style.width = Math.min(100, (todayCount / 100 * 100)) + '%';
  // 更新概览的生词统计
  var wordTotalEl = document.getElementById('cet6WordTotal');
  if(wordTotalEl) wordTotalEl.textContent = total;
  var wordMasteredEl = document.getElementById('cet6WordMastered');
  if(wordMasteredEl) wordMasteredEl.textContent = mastered;
}

// HTML转义
function escapeHtml(text){
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}


/* ===== 六级模块 - 错题管理功能 ===== */

var CET6_ERROR_KEY = 'cet6_error_questions';
var cet6ErrorFilter = 'all';
var cet6ErrorSearchTerm = '';
var cet6SelectedErrorTag = '';

function getCet6Errors(){
  try{
    var data = localStorage.getItem(CET6_ERROR_KEY);
    return data ? JSON.parse(data) : [];
  }catch(e){
    return [];
  }
}

function saveCet6Errors(errors){ markLocalChange();
  localStorage.setItem(CET6_ERROR_KEY, JSON.stringify(errors));
}

// 显示添加错题弹窗
function showCet6AddErrorModal(){
  var modal = document.getElementById('cet6AddErrorModal');
  if(modal) modal.style.display = 'flex';
  cet6SelectedErrorTag = '';
  document.querySelectorAll('.cet6-error-tag-option').forEach(function(el){
    el.classList.remove('selected');
  });
  document.getElementById('cet6ErrorType').value = '听力';
  document.getElementById('cet6ErrorQuestion').value = '';
  document.getElementById('cet6ErrorAnswer').value = '';
  document.getElementById('cet6ErrorAnalysis').value = '';
  document.getElementById('cet6ErrorSource').value = '';
  setTimeout(function(){ document.getElementById('cet6ErrorQuestion').focus(); }, 100);
}

function hideCet6AddErrorModal(event){
  if(event && event.target !== event.currentTarget) return;
  var modal = document.getElementById('cet6AddErrorModal');
  if(modal) modal.style.display = 'none';
}

// 选择错因标签
function selectCet6ErrorTag(tag){
  cet6SelectedErrorTag = tag;
  document.querySelectorAll('.cet6-error-tag-option').forEach(function(el){
    el.classList.toggle('selected', el.getAttribute('data-tag') === tag);
  });
}

// 添加错题
function addCet6Error(){
  var type = document.getElementById('cet6ErrorType').value;
  var question = document.getElementById('cet6ErrorQuestion').value.trim();
  var answer = document.getElementById('cet6ErrorAnswer').value.trim();
  var analysis = document.getElementById('cet6ErrorAnalysis').value.trim();
  var source = document.getElementById('cet6ErrorSource').value.trim();
  if(!cet6SelectedErrorTag){
    toast('请选择错因标签');
    return;
  }
  if(!question){
    toast('请填写题目内容');
    return;
  }
  var errors = getCet6Errors();
  var now = new Date();
  var newError = {
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    type: type,
    tag: cet6SelectedErrorTag,
    question: question,
    answer: answer,
    analysis: analysis,
    source: source,
    addedDate: now.toISOString(),
    mastered: false,
    reviewDate: now.toISOString(),
    reviewCount: 0
  };
  errors.unshift(newError);
  saveCet6Errors(errors);
  hideCet6AddErrorModal();
  renderCet6Errors();
  renderCet6ErrorReviewList();
  renderCet6ErrorTagsDist();
  updateCet6ErrorStats();
}

// 删除错题
function deleteCet6Error(id){
  showConfirm('确定要删除这道错题吗？').then(function(ok){
    if(!ok) return;
    var errors = getCet6Errors();
    errors = errors.filter(function(e){ return e.id !== id; });
    saveCet6Errors(errors);
    renderCet6Errors();
    renderCet6ErrorReviewList();
    renderCet6ErrorTagsDist();
    updateCet6ErrorStats();
  });
}

// 切换掌握状态
function toggleCet6ErrorMastered(id){
  var errors = getCet6Errors();
  var error = errors.find(function(e){ return e.id === id; });
  if(error){
    error.mastered = !error.mastered;
    if(error.mastered){
      error.reviewCount = REVIEW_INTERVALS.length;
    }else{
      error.reviewCount = 0;
      error.reviewDate = new Date().toISOString();
    }
    saveCet6Errors(errors);
    renderCet6Errors();
    renderCet6ErrorReviewList();
    updateCet6ErrorStats();
  }
}

// 复习错题
function reviewCet6Error(id, know){
  var errors = getCet6Errors();
  var error = errors.find(function(e){ return e.id === id; });
  if(error){
    if(know){
      error.reviewCount = Math.min(error.reviewCount + 1, REVIEW_INTERVALS.length);
      if(error.reviewCount >= REVIEW_INTERVALS.length){
        error.mastered = true;
      }else{
        var nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + REVIEW_INTERVALS[error.reviewCount]);
        error.reviewDate = nextReview.toISOString();
      }
    }else{
      error.reviewCount = 0;
      error.reviewDate = new Date().toISOString();
    }
    saveCet6Errors(errors);
    renderCet6Errors();
    renderCet6ErrorReviewList();
    updateCet6ErrorStats();
  }
}

// 获取待复习错题
function getCet6ErrorReviewWords(){
  var errors = getCet6Errors();
  var now = new Date();
  return errors.filter(function(e){
    if(e.mastered) return false;
    var reviewDate = new Date(e.reviewDate);
    return reviewDate <= now;
  });
}

// 渲染待复习列表
function renderCet6ErrorReviewList(){
  var reviewErrors = getCet6ErrorReviewWords();
  var card = document.getElementById('cet6ErrorReviewCard');
  var list = document.getElementById('cet6ErrorReviewList');
  var count = document.getElementById('cet6ErrorReviewCount');
  if(!card || !list) return;
  if(reviewErrors.length === 0){
    card.style.display = 'none';
    return;
  }
  card.style.display = '';
  if(count) count.textContent = reviewErrors.length + ' 道';
  list.innerHTML = reviewErrors.slice(0, 5).map(function(e){
    return '<div class="cet6-error-review-item">' +
      '<div class="cet6-error-review-header">' +
      '<span class="cet6-error-tag-badge ' + e.tag + '">' + e.tag + '</span>' +
      '<span class="cet6-error-type-badge">' + e.type + '</span>' +
      '</div>' +
      '<div class="cet6-error-review-question">' + escapeHtml(e.question.substring(0, 100)) + (e.question.length > 100 ? '...' : '') + '</div>' +
      (e.answer ? '<div class="cet6-error-review-answer">答案：' + escapeHtml(e.answer) + '</div>' : '') +
      '<div class="cet6-error-review-actions">' +
      '<button class="cet6-review-btn know" onclick="reviewCet6Error(\'' + e.id + '\', true)">掌握了</button>' +
      '<button class="cet6-review-btn dont-know" onclick="reviewCet6Error(\'' + e.id + '\', false)">还不会</button>' +
      '</div></div>';
  }).join('');
}

// 渲染错因分布
function renderCet6ErrorTagsDist(){
  var errors = getCet6Errors();
  var tags = ['词汇', '定位', '理解', '逻辑', '粗心', '其他'];
  var dist = document.getElementById('cet6ErrorTagsDist');
  if(!dist) return;
  var total = errors.length;
  dist.innerHTML = tags.map(function(tag){
    var count = errors.filter(function(e){ return e.tag === tag; }).length;
    if(count === 0) return '';
    var cls = tag === '词汇' ? 'vocab' : tag;
    return '<span class="cet6-error-tag-dist ' + cls + '">' + tag + ' ' + count + '</span>';
  }).join('');
}

// 筛选错题
function filterCet6Errors(filter){
  cet6ErrorFilter = filter;
  document.querySelectorAll('#cet6ErrorFilters .cet6-filter-btn').forEach(function(btn){
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
  });
  renderCet6Errors();
}

// 搜索错题
function searchCet6Errors(){
  var input = document.getElementById('cet6ErrorSearch');
  cet6ErrorSearchTerm = input ? input.value.trim().toLowerCase() : '';
  renderCet6Errors();
}

// 渲染错题列表
function renderCet6Errors(){
  var list = document.getElementById('cet6ErrorList');
  if(!list) return;
  var errors = getCet6Errors();
  // 筛选
  if(cet6ErrorFilter !== 'all'){
    errors = errors.filter(function(e){ return e.tag === cet6ErrorFilter; });
  }
  // 搜索
  if(cet6ErrorSearchTerm){
    errors = errors.filter(function(e){
      return e.question.toLowerCase().indexOf(cet6ErrorSearchTerm) >= 0 ||
             e.answer.toLowerCase().indexOf(cet6ErrorSearchTerm) >= 0 ||
             e.analysis.toLowerCase().indexOf(cet6ErrorSearchTerm) >= 0;
    });
  }
  if(errors.length === 0){
    list.innerHTML = '<div class="cet6-vocab-empty">📝 没有找到匹配的错题</div>';
    return;
  }
  list.innerHTML = errors.map(function(e){
    return '<div class="cet6-error-item' + (e.mastered ? ' mastered' : '') + '" data-tag="' + e.tag + '">' +
      '<div class="cet6-error-header">' +
      '<div class="cet6-error-meta">' +
      '<span class="cet6-error-type-badge">' + e.type + '</span>' +
      '<span class="cet6-error-tag-badge ' + e.tag + '">' + e.tag + '</span>' +
      (e.source ? '<span class="cet6-error-source">📌 ' + escapeHtml(e.source) + '</span>' : '') +
      '</div>' +
      '<div class="cet6-error-actions">' +
      '<button class="cet6-vocab-action-btn mastered-btn" title="' + (e.mastered ? '取消掌握' : '标记掌握') + '" onclick="toggleCet6ErrorMastered(\'' + e.id + '\')">' + (e.mastered ? '✅' : '⬜') + '</button>' +
      '<button class="cet6-vocab-action-btn delete-btn" title="删除" onclick="deleteCet6Error(\'' + e.id + '\')">🗑️</button>' +
      '</div></div>' +
      '<div class="cet6-error-question">' + escapeHtml(e.question) + '</div>' +
      (e.answer ? '<div class="cet6-error-answer">✅ 答案：' + escapeHtml(e.answer) + '</div>' : '') +
      (e.analysis ? '<div class="cet6-error-analysis">💡 ' + escapeHtml(e.analysis) + '</div>' : '') +
      '</div>';
  }).join('');
}

// 更新错题统计
function updateCet6ErrorStats(){
  var errors = getCet6Errors();
  var total = errors.length;
  var mastered = errors.filter(function(e){ return e.mastered; }).length;
  var reviewErrors = getCet6ErrorReviewWords();
  var review = reviewErrors.length;
  // 今日新增
  var today = new Date();
  var todayStr = today.toDateString();
  var todayCount = errors.filter(function(e){
    return new Date(e.addedDate).toDateString() === todayStr;
  }).length;
  // 更新统计卡片
  var totalEl = document.getElementById('cet6ErrorTotal');
  if(totalEl) totalEl.textContent = total;
  var reviewEl = document.getElementById('cet6ErrorReview');
  if(reviewEl) reviewEl.textContent = review;
  var masteredEl = document.getElementById('cet6ErrorMastered');
  if(masteredEl) masteredEl.textContent = mastered;
  var todayEl = document.getElementById('cet6ErrorToday');
  if(todayEl) todayEl.textContent = todayCount;
  // 更新概览 + 错题子页的错题统计（两处 id 不同，都要写）
  var errorTotalSubEl = document.getElementById('cet6ErrorTotalSub');
  if(errorTotalSubEl) errorTotalSubEl.textContent = total;
  var errorPendingEl = document.getElementById('cet6ErrorPending');
  if(errorPendingEl) errorPendingEl.textContent = review;
}


/* ===== 六级模块 - 听力管理功能 ===== */

var CET6_LISTEN_KEY = 'cet6_listen_records';
var cet6ListenFilter = 'all';
var cet6ListenSearchTerm = '';

var LISTEN_TYPE_NAMES = {
  conversation: '长对话',
  passage: '听力篇章',
  lecture: '讲座/报道',
  dictation: '听写填空',
  full: '全套听力'
};

function getCet6ListenRecords(){
  try{
    var data = localStorage.getItem(CET6_LISTEN_KEY);
    return data ? JSON.parse(data) : [];
  }catch(e){
    return [];
  }
}

function saveCet6ListenRecords(records){ markLocalChange();
  localStorage.setItem(CET6_LISTEN_KEY, JSON.stringify(records));
}

// 显示添加听力记录弹窗
function showCet6AddListenModal(){
  var modal = document.getElementById('cet6AddListenModal');
  if(modal) modal.style.display = 'flex';
  document.getElementById('cet6ListenName').value = '';
  document.getElementById('cet6ListenType').value = 'conversation';
  document.getElementById('cet6ListenCorrect').value = '';
  document.getElementById('cet6ListenTotalQ').value = '';
  document.getElementById('cet6ListenDuration').value = '';
  document.getElementById('cet6ListenNote').value = '';
  // 默认日期为今天
  var today = new Date();
  var dateStr = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');
  document.getElementById('cet6ListenDate').value = dateStr;
  setTimeout(function(){ document.getElementById('cet6ListenName').focus(); }, 100);
}

function hideCet6AddListenModal(event){
  if(event && event.target !== event.currentTarget) return;
  var modal = document.getElementById('cet6AddListenModal');
  if(modal) modal.style.display = 'none';
}

// 添加听力记录
function addCet6Listen(){
  var name = document.getElementById('cet6ListenName').value.trim();
  var type = document.getElementById('cet6ListenType').value;
  var correct = parseInt(document.getElementById('cet6ListenCorrect').value) || 0;
  var totalQ = parseInt(document.getElementById('cet6ListenTotalQ').value) || 0;
  var duration = parseInt(document.getElementById('cet6ListenDuration').value) || 0;
  var date = document.getElementById('cet6ListenDate').value;
  var note = document.getElementById('cet6ListenNote').value.trim();
  if(!name){
    toast('请填写套题名称');
    return;
  }
  var records = getCet6ListenRecords();
  var newRecord = {
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    name: name,
    type: type,
    correct: correct,
    total: totalQ,
    duration: duration,
    date: date || new Date().toISOString().split('T')[0],
    note: note,
    addedDate: new Date().toISOString()
  };
  records.unshift(newRecord);
  saveCet6ListenRecords(records);
  hideCet6AddListenModal();
  renderCet6Listen();
  updateCet6ListenStats();
}

// 删除听力记录
function deleteCet6Listen(id){
  showConfirm('确定要删除这条听力记录吗？').then(function(ok){
    if(!ok) return;
    var records = getCet6ListenRecords();
    records = records.filter(function(r){ return r.id !== id; });
    saveCet6ListenRecords(records);
    renderCet6Listen();
    updateCet6ListenStats();
  });
}

// 筛选听力记录
function filterCet6Listen(filter){
  cet6ListenFilter = filter;
  document.querySelectorAll('#cet6ListenFilters .cet6-filter-btn').forEach(function(btn){
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
  });
  renderCet6Listen();
}

// 搜索听力记录
function searchCet6Listen(){
  var input = document.getElementById('cet6ListenSearch');
  cet6ListenSearchTerm = input ? input.value.trim().toLowerCase() : '';
  renderCet6Listen();
}

// 渲染听力记录列表
function renderCet6Listen(){
  var list = document.getElementById('cet6ListenList');
  if(!list) return;
  var records = getCet6ListenRecords();
  // 筛选
  if(cet6ListenFilter !== 'all'){
    records = records.filter(function(r){ return r.type === cet6ListenFilter; });
  }
  // 搜索
  if(cet6ListenSearchTerm){
    records = records.filter(function(r){
      return r.name.toLowerCase().indexOf(cet6ListenSearchTerm) >= 0 ||
             r.note.toLowerCase().indexOf(cet6ListenSearchTerm) >= 0;
    });
  }
  if(records.length === 0){
    list.innerHTML = '<div class="cet6-vocab-empty">🎧 没有找到匹配的听力记录</div>';
    return;
  }
  list.innerHTML = records.map(function(r){
    var accuracy = r.total > 0 ? Math.round(r.correct / r.total * 100) : 0;
    var accuracyClass = accuracy >= 70 ? 'cet6-listen-accuracy-high' : (accuracy >= 50 ? 'cet6-listen-accuracy-mid' : 'cet6-listen-accuracy-low');
    var typeName = LISTEN_TYPE_NAMES[r.type] || r.type;
    return '<div class="cet6-listen-item" data-type="' + r.type + '">' +
      '<div class="cet6-listen-header">' +
      '<div class="cet6-listen-meta">' +
      '<span class="cet6-listen-type-badge ' + r.type + '">' + typeName + '</span>' +
      '<span class="cet6-listen-date">📅 ' + r.date + '</span>' +
      '</div>' +
      '<div class="cet6-listen-actions">' +
      '<button class="cet6-vocab-action-btn delete-btn" title="删除" onclick="deleteCet6Listen(\'' + r.id + '\')">🗑️</button>' +
      '</div></div>' +
      '<div class="cet6-listen-name">' + escapeHtml(r.name) + '</div>' +
      '<div class="cet6-listen-stats">' +
      '<div class="cet6-listen-stat">正确率：<strong class="' + accuracyClass + '">' + accuracy + '%</strong>（' + r.correct + '/' + r.total + '）</div>' +
      (r.duration > 0 ? '<div class="cet6-listen-stat">用时：<strong>' + r.duration + '分钟</strong></div>' : '') +
      '</div>' +
      (r.note ? '<div class="cet6-listen-note">💡 ' + escapeHtml(r.note) + '</div>' : '') +
      '</div>';
  }).join('');
}

// 更新听力统计
function updateCet6ListenStats(){
  var records = getCet6ListenRecords();
  var total = records.length;
  var done = records.filter(function(r){ return r.total > 0 && r.correct >= 0; }).length;
  // 平均正确率
  var totalAccuracy = 0;
  var countWithAccuracy = 0;
  records.forEach(function(r){
    if(r.total > 0){
      totalAccuracy += r.correct / r.total * 100;
      countWithAccuracy++;
    }
  });
  var avgAccuracy = countWithAccuracy > 0 ? Math.round(totalAccuracy / countWithAccuracy) : 0;
  // 今日新增
  var today = new Date();
  var todayStr = today.toDateString();
  var todayCount = records.filter(function(r){
    return new Date(r.addedDate).toDateString() === todayStr;
  }).length;
  // 更新统计卡片
  var totalEl = document.getElementById('cet6ListenTotal');
  if(totalEl) totalEl.textContent = total;
  var doneEl = document.getElementById('cet6ListenDone');
  if(doneEl) doneEl.textContent = done;
  var accuracyEl = document.getElementById('cet6ListenAccuracy');
  if(accuracyEl) accuracyEl.textContent = avgAccuracy + '%';
  var todayEl = document.getElementById('cet6ListenToday');
  if(todayEl) todayEl.textContent = todayCount;
  // 更新进度
  var progressCountEl = document.getElementById('cet6ListenProgressCount');
  if(progressCountEl) progressCountEl.textContent = total;
  var progressEl = document.getElementById('cet6ListenProgress');
  if(progressEl) progressEl.style.width = Math.min(100, (total / 40 * 100)) + '%';
}


/* ===== 六级模块 - 阅读管理功能 ===== */

var CET6_READ_KEY = 'cet6_read_records';
var cet6ReadFilter = 'all';
var cet6ReadSearchTerm = '';

var READ_TYPE_NAMES = {
  detail: '仔细阅读',
  match: '段落匹配',
  cloze: '选词填空',
  full: '全套阅读'
};

function getCet6ReadRecords(){
  try{
    var data = localStorage.getItem(CET6_READ_KEY);
    return data ? JSON.parse(data) : [];
  }catch(e){
    return [];
  }
}

function saveCet6ReadRecords(records){ markLocalChange();
  localStorage.setItem(CET6_READ_KEY, JSON.stringify(records));
}

// 显示添加阅读记录弹窗
function showCet6AddReadModal(){
  var modal = document.getElementById('cet6AddReadModal');
  if(modal) modal.style.display = 'flex';
  document.getElementById('cet6ReadName').value = '';
  document.getElementById('cet6ReadType').value = 'detail';
  document.getElementById('cet6ReadCorrect').value = '';
  document.getElementById('cet6ReadTotalQ').value = '';
  document.getElementById('cet6ReadDuration').value = '';
  document.getElementById('cet6ReadNote').value = '';
  // 默认日期为今天
  var today = new Date();
  var dateStr = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');
  document.getElementById('cet6ReadDate').value = dateStr;
  setTimeout(function(){ document.getElementById('cet6ReadName').focus(); }, 100);
}

function hideCet6AddReadModal(event){
  if(event && event.target !== event.currentTarget) return;
  var modal = document.getElementById('cet6AddReadModal');
  if(modal) modal.style.display = 'none';
}

// 添加阅读记录
function addCet6Read(){
  var name = document.getElementById('cet6ReadName').value.trim();
  var type = document.getElementById('cet6ReadType').value;
  var correct = parseInt(document.getElementById('cet6ReadCorrect').value) || 0;
  var totalQ = parseInt(document.getElementById('cet6ReadTotalQ').value) || 0;
  var duration = parseInt(document.getElementById('cet6ReadDuration').value) || 0;
  var date = document.getElementById('cet6ReadDate').value;
  var note = document.getElementById('cet6ReadNote').value.trim();
  if(!name){
    toast('请填写文章/套题名称');
    return;
  }
  var records = getCet6ReadRecords();
  var newRecord = {
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    name: name,
    type: type,
    correct: correct,
    total: totalQ,
    duration: duration,
    date: date || new Date().toISOString().split('T')[0],
    note: note,
    addedDate: new Date().toISOString()
  };
  records.unshift(newRecord);
  saveCet6ReadRecords(records);
  hideCet6AddReadModal();
  renderCet6Read();
  updateCet6ReadStats();
}

// 删除阅读记录
function deleteCet6Read(id){
  showConfirm('确定要删除这条阅读记录吗？').then(function(ok){
    if(!ok) return;
    var records = getCet6ReadRecords();
    records = records.filter(function(r){ return r.id !== id; });
    saveCet6ReadRecords(records);
    renderCet6Read();
    updateCet6ReadStats();
  });
}

// 筛选阅读记录
function filterCet6Read(filter){
  cet6ReadFilter = filter;
  document.querySelectorAll('#cet6ReadFilters .cet6-filter-btn').forEach(function(btn){
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
  });
  renderCet6Read();
}

// 搜索阅读记录
function searchCet6Read(){
  var input = document.getElementById('cet6ReadSearch');
  cet6ReadSearchTerm = input ? input.value.trim().toLowerCase() : '';
  renderCet6Read();
}

// 渲染阅读记录列表
function renderCet6Read(){
  var list = document.getElementById('cet6ReadList');
  if(!list) return;
  var records = getCet6ReadRecords();
  // 筛选
  if(cet6ReadFilter !== 'all'){
    records = records.filter(function(r){ return r.type === cet6ReadFilter; });
  }
  // 搜索
  if(cet6ReadSearchTerm){
    records = records.filter(function(r){
      return r.name.toLowerCase().indexOf(cet6ReadSearchTerm) >= 0 ||
             r.note.toLowerCase().indexOf(cet6ReadSearchTerm) >= 0;
    });
  }
  if(records.length === 0){
    list.innerHTML = '<div class="cet6-vocab-empty">📖 没有找到匹配的阅读记录</div>';
    return;
  }
  list.innerHTML = records.map(function(r){
    var accuracy = r.total > 0 ? Math.round(r.correct / r.total * 100) : 0;
    var accuracyClass = accuracy >= 70 ? 'cet6-listen-accuracy-high' : (accuracy >= 50 ? 'cet6-listen-accuracy-mid' : 'cet6-listen-accuracy-low');
    var typeName = READ_TYPE_NAMES[r.type] || r.type;
    return '<div class="cet6-read-item" data-type="' + r.type + '">' +
      '<div class="cet6-read-header">' +
      '<div class="cet6-read-meta">' +
      '<span class="cet6-read-type-badge ' + r.type + '">' + typeName + '</span>' +
      '<span class="cet6-read-date">📅 ' + r.date + '</span>' +
      '</div>' +
      '<div class="cet6-read-actions">' +
      '<button class="cet6-vocab-action-btn delete-btn" title="删除" onclick="deleteCet6Read(\'' + r.id + '\')">🗑️</button>' +
      '</div></div>' +
      '<div class="cet6-read-name">' + escapeHtml(r.name) + '</div>' +
      '<div class="cet6-read-stats">' +
      '<div class="cet6-read-stat">正确率：<strong class="' + accuracyClass + '">' + accuracy + '%</strong>（' + r.correct + '/' + r.total + '）</div>' +
      (r.duration > 0 ? '<div class="cet6-read-stat">用时：<strong>' + r.duration + '分钟</strong></div>' : '') +
      '</div>' +
      (r.note ? '<div class="cet6-read-note">💡 ' + escapeHtml(r.note) + '</div>' : '') +
      '</div>';
  }).join('');
}

// 更新阅读统计
function updateCet6ReadStats(){
  var records = getCet6ReadRecords();
  var total = records.length;
  var done = records.filter(function(r){ return r.total > 0 && r.correct >= 0; }).length;
  // 平均正确率
  var totalAccuracy = 0;
  var countWithAccuracy = 0;
  records.forEach(function(r){
    if(r.total > 0){
      totalAccuracy += r.correct / r.total * 100;
      countWithAccuracy++;
    }
  });
  var avgAccuracy = countWithAccuracy > 0 ? Math.round(totalAccuracy / countWithAccuracy) : 0;
  // 今日新增
  var today = new Date();
  var todayStr = today.toDateString();
  var todayCount = records.filter(function(r){
    return new Date(r.addedDate).toDateString() === todayStr;
  }).length;
  // 更新统计卡片
  var totalEl = document.getElementById('cet6ReadTotal');
  if(totalEl) totalEl.textContent = total;
  var doneEl = document.getElementById('cet6ReadDone');
  if(doneEl) doneEl.textContent = done;
  var accuracyEl = document.getElementById('cet6ReadAccuracy');
  if(accuracyEl) accuracyEl.textContent = avgAccuracy + '%';
  var todayEl = document.getElementById('cet6ReadToday');
  if(todayEl) todayEl.textContent = todayCount;
  // 更新进度
  var progressCountEl = document.getElementById('cet6ReadProgressCount');
  if(progressCountEl) progressCountEl.textContent = total;
  var progressEl = document.getElementById('cet6ReadProgress');
  if(progressEl) progressEl.style.width = Math.min(100, (total / 80 * 100)) + '%';
}


/* ===== 六级模块 - 写译管理功能 ===== */

var CET6_WRITE_KEY = 'cet6_write_records';
var cet6WriteFilter = 'all';
var cet6WriteSearchTerm = '';

var WRITE_TYPE_NAMES = {
  writing: '写作',
  translation: '翻译'
};

function getCet6WriteRecords(){
  try{
    var data = localStorage.getItem(CET6_WRITE_KEY);
    return data ? JSON.parse(data) : [];
  }catch(e){
    return [];
  }
}

function saveCet6WriteRecords(records){ markLocalChange();
  localStorage.setItem(CET6_WRITE_KEY, JSON.stringify(records));
}

// 显示添加写译记录弹窗
function showCet6AddWriteModal(){
  var modal = document.getElementById('cet6AddWriteModal');
  if(modal) modal.style.display = 'flex';
  document.getElementById('cet6WriteTopic').value = '';
  document.getElementById('cet6WriteType').value = 'writing';
  document.getElementById('cet6WriteScoreInput').value = '';
  document.getElementById('cet6WriteDuration').value = '';
  document.getElementById('cet6WriteNote').value = '';
  // 默认日期为今天
  var today = new Date();
  var dateStr = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');
  document.getElementById('cet6WriteDate').value = dateStr;
  setTimeout(function(){ document.getElementById('cet6WriteTopic').focus(); }, 100);
}

function hideCet6AddWriteModal(event){
  if(event && event.target !== event.currentTarget) return;
  var modal = document.getElementById('cet6AddWriteModal');
  if(modal) modal.style.display = 'none';
}

// 添加写译记录
function addCet6Write(){
  var topic = document.getElementById('cet6WriteTopic').value.trim();
  var type = document.getElementById('cet6WriteType').value;
  var score = parseFloat(document.getElementById('cet6WriteScoreInput').value) || 0;
  var duration = parseInt(document.getElementById('cet6WriteDuration').value) || 0;
  var date = document.getElementById('cet6WriteDate').value;
  var note = document.getElementById('cet6WriteNote').value.trim();
  if(!topic){
    toast('请填写题目/主题');
    return;
  }
  var records = getCet6WriteRecords();
  var newRecord = {
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    topic: topic,
    type: type,
    score: score,
    duration: duration,
    date: date || new Date().toISOString().split('T')[0],
    note: note,
    addedDate: new Date().toISOString()
  };
  records.unshift(newRecord);
  saveCet6WriteRecords(records);
  hideCet6AddWriteModal();
  renderCet6Write();
  updateCet6WriteStats();
}

// 删除写译记录
function deleteCet6Write(id){
  showConfirm('确定要删除这条写译记录吗？').then(function(ok){
    if(!ok) return;
    var records = getCet6WriteRecords();
    records = records.filter(function(r){ return r.id !== id; });
    saveCet6WriteRecords(records);
    renderCet6Write();
    updateCet6WriteStats();
  });
}

// 筛选写译记录
function filterCet6Write(filter){
  cet6WriteFilter = filter;
  document.querySelectorAll('#cet6WriteFilters .cet6-filter-btn').forEach(function(btn){
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
  });
  renderCet6Write();
}

// 搜索写译记录
function searchCet6Write(){
  var input = document.getElementById('cet6WriteSearch');
  cet6WriteSearchTerm = input ? input.value.trim().toLowerCase() : '';
  renderCet6Write();
}

// 渲染写译记录列表
function renderCet6Write(){
  var list = document.getElementById('cet6WriteList');
  if(!list) return;
  var records = getCet6WriteRecords();
  // 筛选
  if(cet6WriteFilter !== 'all'){
    records = records.filter(function(r){ return r.type === cet6WriteFilter; });
  }
  // 搜索
  if(cet6WriteSearchTerm){
    records = records.filter(function(r){
      return r.topic.toLowerCase().indexOf(cet6WriteSearchTerm) >= 0 ||
             r.note.toLowerCase().indexOf(cet6WriteSearchTerm) >= 0;
    });
  }
  if(records.length === 0){
    list.innerHTML = '<div class="cet6-vocab-empty">✍️ 没有找到匹配的写译记录</div>';
    return;
  }
  list.innerHTML = records.map(function(r){
    var scoreClass = r.score >= 12 ? 'cet6-write-score-high' : (r.score >= 9 ? 'cet6-write-score-mid' : 'cet6-write-score-low');
    var typeName = WRITE_TYPE_NAMES[r.type] || r.type;
    return '<div class="cet6-write-item" data-type="' + r.type + '">' +
      '<div class="cet6-write-header">' +
      '<div class="cet6-write-meta">' +
      '<span class="cet6-write-type-badge ' + r.type + '">' + typeName + '</span>' +
      '<span class="cet6-write-date">📅 ' + r.date + '</span>' +
      '</div>' +
      '<div class="cet6-write-actions">' +
      '<button class="cet6-vocab-action-btn delete-btn" title="删除" onclick="deleteCet6Write(\'' + r.id + '\')">🗑️</button>' +
      '</div></div>' +
      '<div class="cet6-write-topic">' + escapeHtml(r.topic) + '</div>' +
      '<div class="cet6-write-stats">' +
      (r.score > 0 ? '<div class="cet6-write-stat">得分：<strong class="' + scoreClass + '">' + r.score + '/15</strong></div>' : '') +
      (r.duration > 0 ? '<div class="cet6-write-stat">用时：<strong>' + r.duration + '分钟</strong></div>' : '') +
      '</div>' +
      (r.note ? '<div class="cet6-write-note">💡 ' + escapeHtml(r.note) + '</div>' : '') +
      '</div>';
  }).join('');
}

// 更新写译统计
function updateCet6WriteStats(){
  var records = getCet6WriteRecords();
  var total = records.length;
  var done = records.filter(function(r){ return r.score > 0; }).length;
  // 平均得分
  var totalScore = 0;
  var countWithScore = 0;
  records.forEach(function(r){
    if(r.score > 0){
      totalScore += r.score;
      countWithScore++;
    }
  });
  var avgScore = countWithScore > 0 ? (totalScore / countWithScore).toFixed(1) : 0;
  // 今日新增
  var today = new Date();
  var todayStr = today.toDateString();
  var todayCount = records.filter(function(r){
    return new Date(r.addedDate).toDateString() === todayStr;
  }).length;
  // 更新统计卡片
  var totalEl = document.getElementById('cet6WriteTotal');
  if(totalEl) totalEl.textContent = total;
  var doneEl = document.getElementById('cet6WriteDone');
  if(doneEl) doneEl.textContent = done;
  var scoreEl = document.getElementById('cet6WriteScore');
  if(scoreEl) scoreEl.textContent = avgScore;
  var todayEl = document.getElementById('cet6WriteToday');
  if(todayEl) todayEl.textContent = todayCount;
  // 更新进度
  var progressCountEl = document.getElementById('cet6WriteProgressCount');
  if(progressCountEl) progressCountEl.textContent = total;
  var progressEl = document.getElementById('cet6WriteProgress');
  if(progressEl) progressEl.style.width = Math.min(100, (total / 30 * 100)) + '%';
}


/* ===== 六级模块 - 资料搜索功能 ===== */

function searchCet6Materials(){
  var input = document.getElementById('cet6MaterialsSearch');
  var searchTerm = input ? input.value.trim().toLowerCase() : '';
  var list = document.getElementById('cet6MaterialsList');
  if(!list) return;
  var items = list.querySelectorAll('.career-item, .m-item');
  items.forEach(function(item){
    var text = item.textContent.toLowerCase();
    if(searchTerm === '' || text.indexOf(searchTerm) >= 0){
      item.style.display = '';
    }else{
      item.style.display = 'none';
    }
  });
}


/* ===== 🃏 回炉抽卡（灵犀智库第 6 个子 tab） =====
   数据源：docs/pool.json（构建时扫描六大主题桶的原始笔记节选）
   状态：localStorage · weh_draw_v1（网页不回写知识库）
   机制：分层无放回 + 周期内主题不重复 + 桶空重洗 + 跨周期允许重逢 */
var DRAW_KEY = "weh_draw_v1";
var DRAW_POOL = null;          // {buckets:[{bucket,icon,notes:[{id,title,path,excerpt,len}]}]}
var DRAW_CUR = null;           // 当前抽中的 {bucket,icon,note}
var DRAW_BADGES = [
  {id:"first", em:"🌱", name:"第一炉", desc:"抽下第一张卡"},
  {id:"cycle", em:"🔄", name:"一轮圆满", desc:"完成一个 6 主题周期"},
  {id:"streak7", em:"🔥", name:"七日不断", desc:"连续 7 天抽卡"},
  {id:"digested10", em:"✅", name:"消化十题", desc:"标记 10 张卡已消化"},
  {id:"allbuckets", em:"🌈", name:"六桶齐全", desc:"六个主题都抽过"},
  {id:"total50", em:"🏆", name:"回炉大师", desc:"累计抽卡 50 张"}
];
var DRAW_TITLES = ["见习回炉师","回炉学徒","回炉工匠","回炉讲师","回炉大师","回炉宗师"];
/* 每日一言：按日期取模轮换，让每次打开有一点点不同的温度 */
var DRAW_QUOTES = [
  "有些笔记，值得再遇见一次。",
  "旧笔记里藏着当时的自己。",
  "不用天天抽，想起来就抽一张。",
  "知识不怕忘，怕的是再也不想起。",
  "今天抽到的，也许正是现在需要的。",
  "每一次重逢，都会多看懂一点。",
  "写给未来的自己，也写给现在的你。"
];

function drawLoad(){
  try{
    var d = JSON.parse(localStorage.getItem(DRAW_KEY));
    if(d && typeof d === "object") return d;
  }catch(e){}
  return {used:{}, cycle:1, cyclePicks:[], total:0, digested:0, days:[], badges:[], history:[], cards:{}};
}
function drawSave(d){ markLocalChange(); localStorage.setItem(DRAW_KEY, JSON.stringify(d)); }
function drawToday(){ return todayStr(); }
var DRAW_INTERVALS = [7, 15];            // 重逢第 1/2 次之后的间隔
var DRAW_FIRST_INTERVALS = {1:1, 3:3, 7:7}; // 首次评级：没看懂/有点模糊/会了
var DRAW_UNDO = null;                   // 仅保留最近一次抽取的快照
var DRAW_FULL = null;                   // pool_full.json 全文缓存
var DRAW_ALBUM_LIMIT = 60;              // 卡册「加载更多」当前显示条数
function drawAddDays(ds, n){ var d=new Date(ds+"T00:00:00"); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function drawDiffDays(a, b){ if(!a) return 0; return Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000); }
function drawIsDue(d, n){ var c=d.cards && d.cards[n.id]; return !!(c && c.digested && c.due && c.due <= drawToday()); }

function drawSnap(d){
  return JSON.parse(JSON.stringify({used:d.used||{}, history:d.history||[], total:d.total||0,
    cycle:d.cycle||1, cyclePicks:(d.cyclePicks||[]).slice(), days:(d.days||[]).slice(),
    digested:d.digested||0, badges:(d.badges||[]).slice(), cards:d.cards||{}}));
}
function drawUndo(){
  if(!DRAW_UNDO){ toast("没有可撤回的抽取"); return; }
  var d=drawLoad(), s=DRAW_UNDO.snap;
  d.used=s.used; d.history=s.history; d.total=s.total; d.cycle=s.cycle;
  d.cyclePicks=s.cyclePicks; d.days=s.days; d.digested=s.digested; d.badges=s.badges; d.cards=s.cards;
  drawSave(d); DRAW_UNDO=null; DRAW_CUR=null;
  var box=document.getElementById("drawCardBox"); if(box) box.style.display="none";
  var rc=document.getElementById("drawRecallPanel"); if(rc) rc.style.display="none";
  var raw=document.getElementById("drawRaw"); if(raw){ raw.style.display="none"; raw.textContent=""; }
  var tip=document.getElementById("drawTip"); if(tip) tip.textContent="↩️ 已撤回这次抽取，计数与徽章一并还原";
  drawSetThoughtBox(false);
  drawRenderAll();
}
function drawSwap(){
  if(!DRAW_UNDO){ toast("没有可更换的卡"); return; }
  var bi=DRAW_UNDO.bi, nid=(DRAW_CUR && DRAW_CUR.note) ? DRAW_CUR.note.id : null;
  drawUndo();
  if(nid) drawPick(bi, nid);
}
function drawMdInline(s){
  s=esc(s);
  return s.replace(/`([^`]+)`/g,"<code>$1</code>")
          .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
          .replace(/(^|[^*])\*([^*]+)\*/g,"$1<em>$2</em>");
}
function drawMdToHtml(md){
  var lines=String(md||"").split(/\r?\n/), out=[], i=0, para=[];
  function flush(){ if(para.length){ out.push("<p>"+drawMdInline(para.join(" "))+"</p>"); para=[]; } }
  while(i<lines.length){
    var ln=lines[i];
    if(/^```/.test(ln)){
      flush(); var code=[]; i++;
      while(i<lines.length && !/^```/.test(lines[i])){ code.push(lines[i]); i++; } i++;
      out.push("<pre><code>"+esc(code.join("\n"))+"</code></pre>"); continue;
    }
    if(/^\s*\|.*\|\s*$/.test(ln) && i+1<lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i+1])){
      flush();
      var head=ln.split("|").slice(1,-1).map(function(x){return x.trim();});
      var rows=[], j=i+2;
      while(j<lines.length && /^\s*\|.*\|\s*$/.test(lines[j])){
        rows.push(lines[j].split("|").slice(1,-1).map(function(x){return x.trim();})); j++;
      }
      out.push("<table><thead><tr>"+head.map(function(x){return "<th>"+drawMdInline(x)+"</th>";}).join("")
        +"</tr></thead><tbody>"+rows.map(function(r){return "<tr>"+r.map(function(x){return "<td>"+drawMdInline(x)+"</td>";}).join("")+"</tr>";}).join("")+"</tbody></table>");
      i=j; continue;
    }
    if(/^\s*$/.test(ln)){ flush(); i++; continue; }
    var h=ln.match(/^(#{1,6})\s+(.*)$/);
    if(h){ flush(); var lv=Math.min(6,h[1].length+1); out.push("<h"+lv+">"+drawMdInline(h[2])+"</h"+lv+">"); i++; continue; }
    if(/^\s*(---+|\*\*\*+)\s*$/.test(ln)){ flush(); out.push("<hr>"); i++; continue; }
    if(/^\s*>\s?/.test(ln)){
      flush(); var q=[];
      while(i<lines.length && /^\s*>\s?/.test(lines[i])){ q.push(lines[i].replace(/^\s*>\s?/,"")); i++; }
      out.push("<blockquote>"+q.map(drawMdInline).join("<br>")+"</blockquote>"); continue;
    }
    if(/^\s*[-*+]\s+/.test(ln) || /^\s*\d+\.\s+/.test(ln)){
      flush(); var ordered=/^\s*\d+\.\s+/.test(ln), items=[];
      while(i<lines.length && (/^\s*[-*+]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))){
        items.push(lines[i].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"")); i++;
      }
      var tag=ordered?"ol":"ul";
      out.push("<"+tag+">"+items.map(function(x){return "<li>"+drawMdInline(x)+"</li>";}).join("")+"</"+tag+">"); continue;
    }
    para.push(ln); i++;
  }
  flush(); return out.join("");
}
function drawOpenReader(){
  if(!DRAW_CUR || !DRAW_CUR.note){ toast("请先抽一张卡"); return; }
  var id=DRAW_CUR.note.id;
  var rd=document.getElementById("drawReader"); if(!rd) return;
  var body=document.getElementById("drawReaderBody");
  var title=document.getElementById("drawReaderTitle"); if(title) title.textContent=DRAW_CUR.note.title;
  var tip=document.getElementById("drawReaderTip"); if(tip) tip.textContent="";
  if(body) body.innerHTML="<div class=\"draw-reader-loading\">正在加载全文…</div>";
  rd.style.display="flex";
  function show(txt){ if(body){ body.innerHTML=drawMdToHtml(txt || "（全文为空）"); body.scrollTop=0; } }
  if(DRAW_FULL && DRAW_FULL[id]){ show(DRAW_FULL[id]); return; }
  fetch("pool_full.json").then(function(r){ if(!r.ok) throw new Error("pool_full.json "+r.status); return r.json(); })
    .then(function(j){ DRAW_FULL=j.notes||{}; show(DRAW_FULL[id] || DRAW_CUR.note.excerpt || "（全文未收录）"); })
    .catch(function(){ show(DRAW_CUR.note.excerpt || ""); if(tip) tip.textContent="全文加载失败，当前显示节选"; });
}
function drawCloseReader(){ var rd=document.getElementById("drawReader"); if(rd) rd.style.display="none"; }
function drawReaderFont(delta){
  var b=document.getElementById("drawReaderBody"); if(!b) return;
  var n=parseInt(b.style.fontSize||"15",10)+delta;
  b.style.fontSize=Math.max(12,Math.min(22,n))+"px";
}
function drawInit(){
  // 统计卡入口
  var pc = document.getElementById("drawPoolCount");
  if(pc) pc.textContent = "…";
  fetch("pool.json").then(function(r){
    if(!r.ok) throw new Error("pool.json " + r.status);
    return r.json();
  }).then(function(j){
    DRAW_POOL = j;
    drawRenderAll();
  }).catch(function(){
    var tip = document.getElementById("drawTip");
    if(tip) tip.textContent = "抽卡池加载失败：请用本地服务打开站点（不要直接双击 index.html）";
  });
}

function drawRenderAll(){
  if(!DRAW_POOL) return;
  var d = drawLoad();
  var all = 0;
  (DRAW_POOL.buckets||[]).forEach(function(b){ all += (b.notes||[]).length; });
  var pc = document.getElementById("drawPoolCount"); if(pc) pc.textContent = all;
  var pc2 = document.getElementById("drawPoolCount2"); if(pc2) pc2.textContent = all;
  // 成长
  var xp = d.total*5 + d.digested*15 + (d.days||[]).length*2;
  var lv = Math.min(DRAW_TITLES.length, Math.floor(xp/100)+1);
  var le = document.getElementById("drawLevel"); if(le) le.textContent = "Lv." + lv;
  var ti = document.getElementById("drawTitle"); if(ti) ti.textContent = DRAW_TITLES[lv-1];
  var st = document.getElementById("drawStreak"); if(st) st.textContent = drawStreak(d);
  var tt = document.getElementById("drawTotal"); if(tt) tt.textContent = d.total;
  var cy = document.getElementById("drawCycleNum"); if(cy) cy.textContent = (d.cyclePicks||[]).length + "/6";
  var dots = document.getElementById("drawCycleDots");
  if(dots){ var cn=(d.cyclePicks||[]).length; dots.textContent="●".repeat(Math.min(6,cn))+"○".repeat(Math.max(0,6-cn)); }
  var pc = document.getElementById("drawPoolCount2"); if(pc) pc.textContent = drawPoolLeft();
  var tc = document.getElementById("drawThoughtCount"); if(tc) tc.textContent = drawThoughtCount(d);
  var dq = document.getElementById("drawDailyQuote");
  if(dq){ var seed=drawToday().split("-"); dq.textContent="「"+DRAW_QUOTES[(parseInt(seed[0],10)+parseInt(seed[1],10)+parseInt(seed[2],10))%DRAW_QUOTES.length]+"」"; }
  var sel=document.getElementById("drawStyle"); if(sel) sel.value=d.style||"口语";
  drawRenderBuckets();
  drawRenderAlbum();
  drawRenderThoughtBook(d);
  drawRenderBadges();
}

/* 卡池剩余：本周期未抽过的笔记数（与盲抽口径一致） */
function drawPoolLeft(){
  if(!DRAW_POOL || !DRAW_POOL.buckets) return 0;
  var d=drawLoad(), n=0;
  DRAW_POOL.buckets.forEach(function(b){ (b.notes||[]).forEach(function(x){ if(!d.used || !d.used[x.id]) n++; }); });
  return n;
}
/* 我的想法条数：cards[id].note 非空 */
function drawThoughtCount(d){
  var n=0, cards=(d&&d.cards)||{};
  for(var k in cards){ if(cards[k] && String(cards[k].note||"").trim()) n++; }
  return n;
}
function drawStreak(d){
  var days = (d.days||[]).slice().sort();
  if(!days.length) return 0;
  var one = 24*3600*1000;
  var last = new Date(days[days.length-1]+"T00:00:00").getTime();
  var today = new Date(drawToday()+"T00:00:00").getTime();
  if(today - last > one) return 0;   // 昨天没抽，断签
  var n = 1;
  for(var i=days.length-2;i>=0;i--){
    var cur = new Date(days[i]+"T00:00:00").getTime();
    if(last - cur === one){ n++; last = cur; } else break;
  }
  return n;
}

function drawRenderBuckets(){
  var box = document.getElementById("drawManualBuckets"); if(!box || !DRAW_POOL) return;
  var d = drawLoad();
  box.innerHTML = (DRAW_POOL.buckets||[]).map(function(b, i){
    var usedN = (b.notes||[]).filter(function(n){ return d.used && d.used[n.id]; }).length;
    var dueN = (b.notes||[]).filter(function(n){ return drawIsDue(d, n); }).length;
    var total = (b.notes||[]).length;
    var left = Math.max(0, total - usedN) + dueN;
    return '<div class="draw-bucket" onclick="drawPick(' + i + ')">'
      + '<div class="db-ico">' + (b.icon||"🃏") + '</div>'
      + '<div class="db-name">' + esc(b.bucket) + '</div>'
      + '<div class="db-count">可抽 <b>' + left + '</b> 张</div>'
      + '</div>';
  }).join("");
}

function drawPick(bi, excludeId, blind){
  if(!DRAW_POOL) return;
  var b = DRAW_POOL.buckets[bi]; if(!b || !(b.notes||[]).length) return;
  var d = drawLoad();
  DRAW_UNDO = {bi:bi, snap:drawSnap(d)};
  d.used = d.used || {};
  var avail = b.notes.filter(function(n){ return (n.id!==excludeId) && (!d.used[n.id] || drawIsDue(d, n)); });
  var reshuffled = false;
  if(!avail.length){                       // 桶空：本周期重新洗牌，允许重逢
    b.notes.forEach(function(n){ delete d.used[n.id]; });
    avail = b.notes.slice();
    reshuffled = true;
  }
  var pickPool = avail;
  if(blind){                          // 后台暗中加权：久未见面的卡多一次机会，前台不显示
    var weighted=[];
    avail.forEach(function(n){
      weighted.push(n);
      var m=d.cards[n.id];
      var last=m && (m.lastReviewAt || m.digestedAt);
      if(last && drawDiffDays(last, drawToday())>=7) weighted.push(n);
    });
    pickPool=weighted;
  }
  var note = pickPool[Math.floor(Math.random()*pickPool.length)];
  var revisit = drawIsDue(d, note);
  var cardMeta = d.cards[note.id];
  var revisitInfo = null;
  if(revisit && cardMeta){
    var daysAgo = drawDiffDays(cardMeta.digestedAt || cardMeta.at, drawToday());
    var st = (cardMeta.reviewStage||0) + 1;
    cardMeta.reviewStage = st;
    cardMeta.lastReviewAt = drawToday();
    cardMeta.due = (st-1) < DRAW_INTERVALS.length ? drawAddDays(drawToday(), DRAW_INTERVALS[st-1]) : null;
    revisitInfo = {stage: st, daysAgo: daysAgo, graduated: !cardMeta.due};
  }
  d.used[note.id] = true;
  d.total = (d.total||0)+1;
  d.cyclePicks = d.cyclePicks || [];
  d.cyclePicks.push(note.id);
  if(d.cyclePicks.length >= 6){ d.cycle = (d.cycle||1)+1; d.cyclePicks = []; }
  var today = drawToday();
  d.days = d.days || [];
  if(d.days.indexOf(today) < 0) d.days.push(today);
  d.history = d.history || [];
  if(!d.cards) d.cards = {};
  if(!d.cards[note.id]) d.cards[note.id] = {bucket:b.bucket, at:today};
  d.history.unshift({id:note.id+"@"+Date.now(), noteId:note.id, title:note.title, bucket:b.bucket, at:today, digested:!!(d.cards[note.id].digested), revisit: revisitInfo?revisitInfo.stage:0});
  // 徽章
  var gained = [];
  function grant(id){ if((d.badges||[]).indexOf(id)<0){ d.badges=d.badges||[]; d.badges.push(id); gained.push(id); } }
  if(d.total>=1) grant("first");
  if((d.cycle||1)>=2) grant("cycle");
  if(drawStreak(d)>=7) grant("streak7");
  if((d.digested||0)>=10) grant("digested10");
  if(d.history.length && new Set(d.history.map(function(x){return x.bucket;})).size>=6) grant("allbuckets");
  if(d.total>=50) grant("total50");
  drawSave(d);
  drawCloseManual();

  DRAW_CUR = {bucket:b.bucket, icon:b.icon, note:note, revisit:revisitInfo};
  var box = document.getElementById("drawCardBox"); if(box) box.style.display = "";
  var delBtn = document.getElementById("drawDelCardBtn"); if(delBtn) delBtn.style.display="none";
  var bt = document.getElementById("drawCardBucket"); if(bt) bt.textContent = (b.icon||"") + " " + b.bucket + (reshuffled ? " · 本桶已抽完，重新洗牌续上" : "");
  var gen = d.cards[note.id].gen;
  var badgeTip = (gained.length ? "🎉 解锁徽章：" + gained.map(function(id){ var g=DRAW_BADGES.find(function(x){return x.id===id;}); return g?g.em+g.name:id; }).join("、") : "");
  drawPresent(gen, note, revisitInfo, badgeTip);
}

function drawPresent(gen, note, revisit, badgeTip){
  DRAW_CUR = DRAW_CUR || {};
  DRAW_CUR.pending = {gen: gen, note: note, revisit: revisit};
  var box = document.getElementById("drawCardBox"); if(box) box.style.display = "";
  var bt = document.getElementById("drawCardBucket"); if(bt) bt.textContent = (DRAW_CUR.icon||"") + " " + (DRAW_CUR.bucket||"") + (revisit ? " · 以前抽到过 · "+revisit.daysAgo+" 天前" : "");
  var raw = document.getElementById("drawRaw"); if(raw){ raw.style.display="none"; raw.textContent = note.excerpt; }
  var card = document.getElementById("drawCard"); if(card){ card.innerHTML = ""; card.style.display="none"; }
  var rc = document.getElementById("drawRecallPanel"); if(rc) rc.style.display="";
  var rt = document.getElementById("drawRecallText"); if(rt){ rt.value=""; }
  drawSetThoughtBox(false);
  var gb = document.getElementById("drawGenBtn"); if(gb) gb.textContent = gen ? "🔄 重新生成" : "✨ AI 生成引导卡";
  var sb = document.getElementById("drawShowBtn"); if(sb) sb.style.display = gen ? "" : "none";
  var tip = document.getElementById("drawTip");
  if(tip) tip.textContent = badgeTip || (revisit ? "🕰 这张 "+revisit.daysAgo+" 天前见过，先自己想一遍，再看对照" : "✍️ 先写下你的回想，再看 AI 的回炉对照");
  var sel=document.getElementById("drawStyle"); if(sel) sel.value=drawLoad().style||"口语";
  drawRenderAll();
  box && box.scrollIntoView({behavior:"smooth", block:"nearest"});
}
function drawRecallCommit(force){
  var d = drawLoad();
  if(!DRAW_CUR || !DRAW_CUR.note){ toast("请先抽一张卡"); return; }
  /* 卡册/想法本打开旧卡会覆盖 DRAW_CUR 且不带 pending：按当前卡现场重建，避免按钮静默失效 */
  if(!DRAW_CUR.pending) DRAW_CUR.pending = {gen:(d.cards[DRAW_CUR.note.id]||{}).gen, note:DRAW_CUR.note, revisit:null};
  var pend = DRAW_CUR.pending;
  var rt = document.getElementById("drawRecallText");
  var txt = rt ? rt.value.trim() : "";
  if(!txt && !force){ var tip=document.getElementById("drawTip"); if(tip) tip.textContent="✍️ 哪怕写一句也行——先自己想，再看对照效果最好"; if(rt) rt.focus(); return; }
  if(!d.cards[pend.note.id]) d.cards[pend.note.id] = {bucket:DRAW_CUR.bucket, at:drawToday()};
  if(txt) d.cards[pend.note.id].myRecall = txt;
  DRAW_UNDO = null;
  drawSave(d);
  var card = document.getElementById("drawCard");
  if(card){
    card.innerHTML = drawRecallHTML(txt) + drawDueHTML(pend.note) + (pend.gen ? drawCardHTML(pend.gen, pend.note) : drawPlaceholder(pend.note));
    card.style.display="";
  }
  var rc = document.getElementById("drawRecallPanel"); if(rc) rc.style.display="none";
  drawSetThoughtBox(true, (d.cards[pend.note.id]||{}).note||"");
  var tip = document.getElementById("drawTip"); if(tip) tip.textContent = pend.gen ? "✅ 先想过了，再对照下面 AI 的回炉" : "📜 原文在下面，可点「看原文节选」自己回炉";
  return true;
}
function drawRecallHTML(txt){
  return '<div class="draw-myrecall"><div class="dmr-label">✍️ 我的回想</div><div class="dmr-text">' + esc(txt || "（这次没写，直接看了对照）") + '</div></div>';
}
function drawDueHTML(note){
  var meta=(drawLoad().cards||{})[note.id]||{};
  if(!meta.digested) return "";
  var last=meta.lastReviewAt || meta.digestedAt;
  var days=last ? drawDiffDays(last, drawToday()) : 0;
  return '<div class="draw-due">🕰 '+(days>0 ? ("上次见面是 "+days+" 天前") : "今天刚见过")+'</div>';
}
function drawPlaceholder(note){
  return '<div class="draw-placeholder"><div class="dp-emo">📜</div><div class="dp-title">' + esc(note.title) + '</div><div class="dp-desc">这张卡还没生成引导。点上面「✨ AI 生成引导卡」，把它回炉成四段式卡片 + 一道自测题。</div></div>';
}
function drawCardHTML(gen, note){
  gen = gen || {};
  var g = {summary:gen.summary||gen.recall||"", relevance:gen.relevance||gen.now||"",
           action:gen.action||gen.thought||"", caveat:gen.caveat||gen.link||""};
  var q = gen.quiz ? String(gen.quiz) : "";
  var a = gen.answer ? String(gen.answer) : "";
  return '<div class="draw-note-title">📖 '+esc(note.title)+'</div>'
    + (gen.oneLine ? '<div class="draw-oneline"><span>一句话</span>'+esc(gen.oneLine)+'</div>' : '')
    + '<div class="draw-four">'
    + drawSeg("这篇说了啥", g.summary)
    + drawSeg("跟我现在有什么关系", g.relevance)
    + drawSeg("我能怎么用", g.action)
    + drawSeg("有没有前提或坑", g.caveat)
    + '</div>'
    + (q ? '<div class="draw-quiz"><div class="dq-q">❓ 自测题：'+esc(q)+'</div>'
        + '<button class="btn-ghost" onclick="drawShowAnswer()">👀 看参考</button>'
        + '<div class="dq-a" id="drawAnswer" style="display:none">'+drawMdToHtml(a)+'</div></div>' : '')
    + '<div class="draw-rate"><span>这张：</span>'
    + '<button class="btn-ghost" onclick="drawRate(1)">😵 没看懂</button>'
    + '<button class="btn-ghost" onclick="drawRate(3)">🤔 有点模糊</button>'
    + '<button class="btn-primary" onclick="drawRate(7)">😌 会了</button></div>';
}

function drawSeg(label, text){
  return '<div class="draw-seg"><div class="ds-label">' + esc(label) + '</div><div class="ds-text">' + esc(text || "（AI 未返回内容）").replace(/\n/g,"<br>") + '</div></div>';
}

function drawShowAnswer(){
  var a = document.getElementById("drawAnswer"); if(a) a.style.display = "";
}
function drawRate(level){
  if(!DRAW_CUR || !DRAW_CUR.note) return;
  if(!DRAW_FIRST_INTERVALS[level]) level=3;
  var d=drawLoad(), id=DRAW_CUR.note.id;
  if(!d.cards[id]) d.cards[id]={bucket:DRAW_CUR.bucket, at:drawToday()};
  var c=d.cards[id], first=!c.digested;
  c.digested=true; c.result=level; c.digestedAt=c.digestedAt||drawToday();
  c.reviewStage=0; c.due=drawAddDays(drawToday(), DRAW_FIRST_INTERVALS[level]);
  if(first) d.digested=(d.digested||0)+1;
  (d.history||[]).forEach(function(x){ if((x.noteId||x.id)===id){ x.digested=true; x.result=level; } });
  if((d.digested||0)>=10 && (d.badges||[]).indexOf("digested10")<0) d.badges.push("digested10");
  DRAW_UNDO=null;
  drawSave(d); drawRenderAll();
  var label={1:"没看懂",3:"有点模糊",7:"会了"}[level];
  var tip=document.getElementById("drawTip"); if(tip) tip.textContent="✅ 记下了「"+label+"」";
  var pend=DRAW_CUR.pending;
  if(pend){
    var rt=document.getElementById("drawRecallText");
    var mine=(rt && rt.value.trim()) || c.myRecall || "";
    var card=document.getElementById("drawCard");
    if(card){
      card.innerHTML=drawRecallHTML(mine)+drawDueHTML(pend.note)+(pend.gen ? drawCardHTML(pend.gen, pend.note) : drawPlaceholder(pend.note));
      card.style.display="";
    }
    drawSetThoughtBox(true, c.note||"");
  }
}
function drawDigest(){ drawRate(3); }   // 兼容旧入口

function drawReveal(){ drawOpenReader(); }
function drawBlindPick(){
  if(!DRAW_POOL || !DRAW_POOL.buckets) return;
  var d=drawLoad();
  var buckets=DRAW_POOL.buckets;
  // 优先本周期尚未抽过的桶，保持主题均衡；桶内由 drawPick 暗中加权
  var fresh=buckets.filter(function(b){ return (b.notes||[]).some(function(n){ return !d.used || !d.used[n.id]; }); });
  var pool=fresh.length?fresh:buckets;
  drawPick(buckets.indexOf(pool[Math.floor(Math.random()*pool.length)]), null, true);
}
function drawNext(){ drawBlindPick(); }   // 兼容旧入口

function drawSetStyle(){
  var s=document.getElementById("drawStyle"); if(!s) return;
  var d=drawLoad(); d.style=s.value; drawSave(d);
  var tip=document.getElementById("drawTip"); if(tip) tip.textContent="🎨 卡片风格已切换为「"+s.value+"」，下次生成生效";
}
function drawGenerate(){
  if(!DRAW_CUR){ toast("请先抽一张卡"); return; }
  var c=loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast("请先在设置页配置 AI"); return; }
  var note=DRAW_CUR.note, b=DRAW_CUR.bucket;
  var tip=document.getElementById("drawTip"); if(tip) tip.textContent="AI 生成中…（十几秒，别关页面）";
  var gb=document.getElementById("drawGenBtn"); if(gb){ gb.disabled=true; gb.textContent="⏳ 生成中…"; }
  var d0=drawLoad(), style=d0.style||"口语";
  var STYLE_TIPS={口语:"短句、大白话、像自己跟自己聊，不要项目符号堆砌",教练:"多用追问和反问，先不给结论，逼用户自己想清楚",严谨:"严格照原文，区分事实与推测，不确定直接写不确定"};
  var sys="你是知识回炉教练。严格按原文回炉，不编造、不夸大、不替作者下结论；风格："+(STYLE_TIPS[style]||STYLE_TIPS.口语)+"。只输出合法 JSON。";
  var user="这是知识库里的一篇旧笔记节选，请生成回炉引导卡。\n"
    +"主题："+b+"\n标题："+note.title+"\n原文节选：\n"+note.excerpt.slice(0,1600)
    +"\n\n按四段回炉，每段 1~3 句，标题要像人话：\n"
    +"1) summary（这篇说了啥）：只复述原文核心，不替作者下结论；\n"
    +"2) relevance（跟我现在有什么关系）：放到当下还成不成立、哪些前提变了；不确定就说不确定；\n"
    +"3) action（我能怎么用）：一个具体到下周能做的动作；\n"
    +"4) caveat（有没有前提或坑）：原文的条件、边界、反例或容易照搬错的地方。\n"
    +"再给 oneLine（30 字内大白话一句话版本）、quiz（开放自测题）、answer（参考答案：用 Markdown 无序列表分点展开，3~5 条，每条先给要点、再简短注明原文依据或推理理由，便于对照自己的回想）。\n"
    +"只输出 JSON，不要解释：{\"summary\":\"\",\"relevance\":\"\",\"action\":\"\",\"caveat\":\"\",\"oneLine\":\"\",\"quiz\":\"\",\"answer\":\"\"}";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 90)
    .then(function(res){
      var o=parseAIJSON(res.content);
      if(!o || !(o.summary||o.relevance||o.action||o.caveat||o.recall||o.now||o.thought||o.link)) throw new Error("empty");
      var d=drawLoad();
      d.cards[note.id]=d.cards[note.id]||{bucket:b,at:drawToday()};
      d.cards[note.id].gen={summary:String(o.summary||o.recall||""),relevance:String(o.relevance||o.now||""),action:String(o.action||o.thought||""),caveat:String(o.caveat||o.link||""),oneLine:String(o.oneLine||""),quiz:String(o.quiz||""),answer:String(o.answer||"")};
      drawSave(d);
      DRAW_UNDO=null;
      if(DRAW_CUR) DRAW_CUR.pending = {gen:d.cards[note.id].gen, note:note, revisit:DRAW_CUR.revisit};
      var card=document.getElementById("drawCard"); if(card){ card.innerHTML=""; card.style.display="none"; }
      var rc=document.getElementById("drawRecallPanel"); if(rc) rc.style.display="";
      drawSetThoughtBox(false);
      if(tip) tip.textContent="✅ 生成完成，先写下回想再看对照";
      if(gb){ gb.disabled=false; gb.textContent="🔄 重新生成"; }
    })
    .catch(function(e){
      if(gb){ gb.disabled=false; gb.textContent="✨ AI 生成引导卡"; }
      var hint = /Failed to fetch|CORS/i.test(String(e&&e.message)) ? "接口连不上（模型不支持浏览器直连？请在设置页换 DeepSeek/通义/OpenRouter）" : "AI 没给出有效内容，再试一次";
      if(tip) tip.textContent="⚠️ "+hint+"；不影响抽卡，可点「看原文节选」自己回炉";
    });
}

function drawRenderAlbum(){
  var box=document.getElementById("drawAlbum"); if(!box) return;
  var d=drawLoad(); var h=d.history||[];
  var kw=(document.getElementById("drawAlbumSearch")||{}).value || "";
  var f=(document.getElementById("drawAlbumFilter")||{}).value || "all";
  if(kw) h=h.filter(function(x){ return (String(x.title||"")+String(x.noteId||x.id||"")+String(x.bucket||"")).indexOf(kw)>=0; });
  if(f!=="all"){
    if(f==="digested") h=h.filter(function(x){ return !!x.digested; });
    else if(f==="revisit") h=h.filter(function(x){ return !!x.revisit; });
    else if(f==="noted") h=h.filter(function(x){ var m=(d.cards&&d.cards[x.noteId||x.id])||{}; return !!(m.note||x.noted); });
    else if(f.charAt(0)==="r"){ var lv=parseInt(f.slice(1),10); h=h.filter(function(x){ var m=(d.cards&&d.cards[x.noteId||x.id])||{}; return (x.result||m.result||0)===lv; }); }
    else h=h.filter(function(x){ return x.bucket===f; });
  }
  if(!h.length){
    var allEmpty=!(drawLoad().history||[]).length;
    box.innerHTML=allEmpty
      ? '<div class="das-empty"><div class="dase-art">🃏</div><div class="dase-title">卡册还是空的</div><div class="dase-sub">去抽一张，开始你的第一张回炉卡</div><button class="dase-btn" onclick="drawBlindPick()">🎲 抽一张</button></div>'
      : '<div class="das-empty"><div class="dase-art">🔎</div><div class="dase-title">这个筛选下还没有记录</div><div class="dase-sub">换个关键词，或看看全部</div><button class="dase-btn" onclick="drawClearAlbumFilter()">清除筛选</button></div>';
    return;
  }
  var RV={1:"😵 没看懂",3:"🤔 有点模糊",7:"😌 会了"};
  var shown=h.slice(0,DRAW_ALBUM_LIMIT);
  box.innerHTML=shown.map(function(x){
    var nid=x.noteId||x.id; var meta=(d.cards&&d.cards[nid])||{}; var gen=meta.gen;
    var r=x.result||meta.result; var em=r?(RV[r]||""):"📜";
    /* RV 存的是「😵 没看懂 / 🤔 有点模糊 / 😌 会了」，左侧只取前面的 emoji */
    em = String(em).split(" ")[0];
    return '<div class="draw-album-item" onclick="drawOpenCard(\''+esc(nid).replace(/\'/g,"\\\'")+'\')">'
      + '<span class="dai-em">'+em+'</span>'
      + '<span class="dai-title">'+esc(x.title)+'</span>'
      + '<span class="dai-meta">'+esc(x.bucket||"")+' · '+esc(x.at||"")+(gen?" · 已生成":"")+'</span>'
      + '<span class="dai-del" title="删掉这条记录" onclick="event.stopPropagation();drawDelHistoryEntry('+(d.history||[]).indexOf(x)+')">✕</span></div>';
  }).join("")
    + (h.length>DRAW_ALBUM_LIMIT ? '<button class="btn-ghost draw-album-more" onclick="drawAlbumMore()">📄 加载更多（还有 '+(h.length-DRAW_ALBUM_LIMIT)+' 条）</button>' : '');
}
function drawAlbumMore(){ DRAW_ALBUM_LIMIT+=60; drawRenderAlbum(); }
function drawClearAlbumFilter(){
  var q=document.getElementById("drawAlbumSearch"); if(q) q.value="";
  var f=document.getElementById("drawAlbumFilter"); if(f) f.value="all";
  drawRenderAlbum();
}
/* ===== 想法回流：把我的想法存进卡片，并可一键流入灵感库 ===== */
function drawCurrentNote(){
  if(!DRAW_CUR || !DRAW_CUR.note) return null;
  return {id:DRAW_CUR.note.id, title:DRAW_CUR.note.title, bucket:DRAW_CUR.bucket};
}
function drawSetThoughtBox(show, text){
  var box=document.getElementById("drawThoughtBox"); if(!box) return;
  box.style.display=show?"":"none";
  if(show){ var ta=document.getElementById("drawThoughtText"); if(ta && text!==undefined) ta.value=text||""; }
}
function drawSaveThought(quiet){
  var cur=drawCurrentNote(); if(!cur) return false;
  var ta=document.getElementById("drawThoughtText");
  var txt=ta?ta.value.trim():"";
  if(!txt){ if(!quiet) toast("先写点什么再存吧"); return false; }
  var d=drawLoad();
  d.cards[cur.id]=d.cards[cur.id]||{bucket:cur.bucket, at:drawToday()};
  d.cards[cur.id].note=txt;
  d.cards[cur.id].noteAt=drawToday();
  (d.history||[]).forEach(function(x){ if((x.noteId||x.id)===cur.id) x.noted=true; });
  drawSave(d); drawRenderAll(); drawRenderAlbum();
  var tip=document.getElementById("drawTip"); if(tip && !quiet) tip.textContent="💭 想法已存到这张卡";
  return true;
}
function drawThoughtToInspire(id){
  /* 传 id：从想法本直接存任意一条；不传：存当前抽到的卡 */
  if(id){
    var d0=drawLoad(), c0=(d0.cards||{})[id];
    if(!c0 || !String(c0.note||"").trim()){ toast("这条还没有想法"); return; }
    var nt=null;
    if(DRAW_POOL) (DRAW_POOL.buckets||[]).some(function(b){
      var m=(b.notes||[]).find(function(n){return n.id===id;}); if(m){nt=m;return true;} return false;
    });
    var bucket0=c0.bucket||"回炉抽卡", title0=nt?nt.title:id;
    pushThoughtToInspire(id, title0, bucket0, c0.note);
    c0.inspired=drawToday(); drawSave(d0); drawRenderAll();
    toast("已存进灵感库，可去灵感捕捉查看 / 挂 AI 延伸");
    return;
  }
  var cur=drawCurrentNote(); if(!cur) { toast("请先抽一张卡"); return; }
  if(!drawSaveThought(true)){ toast("先写点想法，再存进灵感库"); var ta=document.getElementById("drawThoughtText"); if(ta) ta.focus(); return; }
  var d=drawLoad(); var txt=(d.cards[cur.id]||{}).note||"";
  pushThoughtToInspire(cur.id, cur.title, cur.bucket, txt);
  d.cards[cur.id].inspired=drawToday(); drawSave(d); drawRenderAll();
  toast("已存进灵感库，可去灵感捕捉查看 / 挂 AI 延伸");
}
/* 想法 → 灵感捕捉：统一记录结构 */
function pushThoughtToInspire(id, title, bucket, txt, suffix){
  var ids=loadInspire();
  ids.records=ids.records||[];
  ids.records.push({
    id: Date.now()+(suffix||0),
    content: "【回炉抽卡·"+bucket+"】"+title+"\n\n"+txt,
    date: drawToday(),
    time: nowTimeStr(),
    status: "pending",
    aiExtension: null,
    photoId: null,
    source: "回炉抽卡",
    noteId: id
  });
  saveInspire(ids);
  if(typeof renderInspire==="function") renderInspire();
}


/* ===== 想法本：所有写过想法的卡，统一回看 / 编辑 / 转灵感 ===== */
function drawThoughtEntries(d){
  var cards=(d&&d.cards)||{}, out=[];
  for(var id in cards){
    var c=cards[id];
    if(!c || !String(c.note||"").trim()) continue;
    var title=id;
    if(DRAW_POOL) (DRAW_POOL.buckets||[]).some(function(b){
      var m=(b.notes||[]).find(function(n){return n.id===id;}); if(m){title=m.title;return true;} return false;
    });
    out.push({id:id, title:title, bucket:c.bucket||"", note:c.note, noteAt:c.noteAt||c.at||"", inspired:c.inspired||"", aiFollow:c.aiFollow||"", aiFollowAt:c.aiFollowAt||""});
  }
  out.sort(function(a,b){ return String(b.noteAt||"").localeCompare(String(a.noteAt||"")); });
  return out;
}
/* 想法本：工具条筛选 / 批量转灵感 / AI 追问 */
function drawThoughtClearFilter(){
  var a=document.getElementById("dtbkBucket"), b=document.getElementById("dtbkStatus");
  if(a) a.value="all"; if(b) b.value="all";
  drawRenderThoughtBook();
}
function drawThoughtVisibleIds(){
  var box=document.getElementById("drawThoughtBook"); if(!box) return [];
  return Array.prototype.slice.call(box.querySelectorAll(".dtbk-cb:checked")).map(function(x){ return x.value; });
}
function drawThoughtBatchRefresh(){
  var n=drawThoughtVisibleIds().length;
  var b=document.getElementById("dtbkBatchBtn");
  if(b) b.textContent="✨ 批量存灵感"+(n?" ("+n+")":"");
  var all=document.getElementById("dtbkAll");
  var cbs=document.getElementById("drawThoughtBook");
  if(all && cbs) all.checked=(cbs.querySelectorAll(".dtbk-cb").length>0 && n===cbs.querySelectorAll(".dtbk-cb").length);
}
function drawThoughtSelectAll(on){
  var box=document.getElementById("drawThoughtBook"); if(!box) return;
  Array.prototype.slice.call(box.querySelectorAll(".dtbk-cb")).forEach(function(x){ x.checked=!!on; });
  drawThoughtBatchRefresh();
}
function drawThoughtBatchInspire(){
  var ids=drawThoughtVisibleIds();
  if(!ids.length){ toast("先勾选几条想法"); return; }
  var d=drawLoad(), done=0;
  ids.forEach(function(id,idx){
    var c=(d.cards||{})[id]; if(!c || c.inspired) return;
    var title=id, nt=null;
    if(DRAW_POOL) (DRAW_POOL.buckets||[]).some(function(b){
      var m=(b.notes||[]).find(function(n){return n.id===id;}); if(m){nt=m;return true;} return false;
    });
    if(nt) title=nt.title;
    pushThoughtToInspire(id, title, c.bucket||"回炉抽卡", c.note, idx+1);
    c.inspired=drawToday(); done++;
  });
  if(!done){ toast("选中的几条都已经进过灵感库"); return; }
  drawSave(d); drawRenderAll();
  toast("已把 "+done+" 条想法存进灵感库");
}
/* AI 追问：把这条想法当输入，让模型帮忙往下推一步；结果随卡同步 */
function drawThoughtAI(id, btn){
  var c=loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast("请先在设置页配置 AI"); return; }
  var d=drawLoad(), meta=(d.cards||{})[id];
  if(!meta || !String(meta.note||"").trim()){ toast("这条还没有想法"); return; }
  var note=null;
  if(DRAW_POOL) (DRAW_POOL.buckets||[]).some(function(b){
    var m=(b.notes||[]).find(function(n){return n.id===id;}); if(m){note=m;return true;} return false;
  });
  var title=note?note.title:id, bucket=meta.bucket||"回炉抽卡";
  var item=(btn && btn.closest)?btn.closest(".dtbk-item"):null;
  var aiBox=item?item.querySelector(".dtbk-ai"):null;
  if(aiBox){ aiBox.style.display=""; aiBox.innerHTML='<div class="dtbk-ai-loading">🤔 AI 正在帮你想下去…</div>'; }
  if(btn){ btn.disabled=true; btn.textContent="⏳ 思考中…"; }
  var sys="你是帮人把零散想法往下推进的思考伙伴。全部用中文，语气像朋友聊天，简洁有力，不灌鸡汤、不复述对方原话。";
  var user="我读了一篇旧资料并写下了自己的想法，请帮我想下去。\n资料标题："+title+"\n主题："+bucket+"\n我的想法："+meta.note
    +"\n\n请给出三部分：\n1) 两个能真正推动我继续想的追问（不要泛泛的「你怎么看」）；\n2) 一个我可能没想到的延伸角度；\n3) 一句能马上用于行动或表达的话。\n分点、简短，别复述我的想法。";
  aiChat(c,[{role:"system",content:sys},{role:"user",content:user}],90).then(function(res){
    var txt=String((res&&res.content)||"").trim();
    if(!txt) throw new Error("empty");
    var d2=drawLoad(); if(!d2.cards[id]) return;
    d2.cards[id].aiFollow=txt; d2.cards[id].aiFollowAt=drawToday(); drawSave(d2);
    if(aiBox) aiBox.innerHTML='<div class="dtbk-ai-label">🤖 AI 追问 · '+esc(drawToday())+'</div><div class="dtbk-ai-text">'+esc(txt).replace(/\n/g,"<br>")+'</div>';
    if(btn){ btn.disabled=false; btn.textContent="🔄 再问一次"; }
    toast("追问已生成，并随这张卡保存");
  }).catch(function(e){
    if(aiBox) aiBox.innerHTML='<div class="dtbk-ai-err">AI 没连上：'+esc(String((e&&e.message)||e).slice(0,80))+'</div>';
    if(btn){ btn.disabled=false; btn.textContent="🤔 AI 追问"; }
  });
}
function drawRenderThoughtBook(d){
  var box=document.getElementById("drawThoughtBook"); if(!box) return;
  var full=drawThoughtEntries(d||drawLoad());
  /* 主题下拉由数据生成，保留当前选择 */
  var bs={}; full.forEach(function(e){ if(e.bucket) bs[e.bucket]=1; });
  var sel=document.getElementById("dtbkBucket");
  if(sel){
    var cur=sel.value||"all";
    sel.innerHTML='<option value="all">全部主题</option>'+Object.keys(bs).sort().map(function(b){
      return '<option value="'+esc(b)+'">'+esc(b)+'</option>';
    }).join("");
    sel.value=(cur==="all"||bs[cur])?cur:"all";
  }
  var st=document.getElementById("dtbkStatus"), sv=st?st.value:"all";
  var so=document.getElementById("dtbkSort"), ov=so?so.value:"new";
  var tip=document.getElementById("drawThoughtBookTip");
  if(tip) tip.textContent="共 "+full.length+" 条 · 已进灵感 "+full.filter(function(e){return !!e.inspired;}).length+" 条";
  if(!full.length){
    box.innerHTML='<div class="dtbk-empty"><div class="dtbk-empty-art">💭</div><div class="dtbk-empty-title">还没有写下想法</div><div class="dtbk-empty-sub">抽一张卡，看完对照后顺手写一笔就好</div></div>';
    drawThoughtBatchRefresh(); return;
  }
  var list=full.filter(function(e){
    if(sv==="inspired" && !e.inspired) return false;
    if(sv==="plain" && e.inspired) return false;
    if(sel && sel.value!=="all" && e.bucket!==sel.value) return false;
    return true;
  });
  if(ov==="old") list=list.slice().reverse();
  if(!list.length){
    box.innerHTML='<div class="dtbk-empty"><div class="dtbk-empty-art">🔎</div><div class="dtbk-empty-title">这个筛选下没有想法</div><div class="dtbk-empty-sub">换个主题或状态看看</div><button class="dase-btn" onclick="drawThoughtClearFilter()">清除筛选</button></div>';
    drawThoughtBatchRefresh(); return;
  }
  box.innerHTML=list.map(function(e){
    var q=esc(e.id).replace(/'/g,"\\'");
    var short=String(e.note).length>160 ? String(e.note).slice(0,160)+"…" : e.note;
    short=esc(short).replace(/\n/g,"<br>");
    var aiHTML=e.aiFollow
      ? '<div class="dtbk-ai" style="display:"><div class="dtbk-ai-label">🤖 AI 追问 · '+esc(e.aiFollowAt)+'</div><div class="dtbk-ai-text">'+esc(e.aiFollow).replace(/\n/g,"<br>")+'</div></div>'
      : '<div class="dtbk-ai" style="display:none"></div>';
    return '<div class="dtbk-item">'
      + '<div class="dtbk-top">'
      + (e.inspired ? '<span class="dtbk-check-done" title="已进灵感">✨</span>' : '<input type="checkbox" class="dtbk-cb" value="'+esc(e.id)+'" onchange="drawThoughtBatchRefresh()" title="勾选后可批量存灵感">')
      + '<span class="dtbk-title">📄 '+esc(e.title)+'</span><span class="dtbk-bucket">'+esc(e.bucket)+'</span></div>'
      + '<div class="dtbk-note">'+short+'</div>'
      + aiHTML
      + '<div class="dtbk-ops"><button class="dtbk-btn" onclick="drawEditThought(\''+q+'\')">✏️ 编辑</button>'
      + '<button class="dtbk-btn" onclick="drawThoughtRead(\''+q+'\')">📖 看原文</button>'
      + '<button class="dtbk-btn" onclick="drawThoughtRevisit(\''+q+'\')">🔄 重新回顾</button>'
      + '<button class="dtbk-btn" onclick="drawThoughtAI(\''+q+'\',this)">'+(e.aiFollow?'🔄 再问一次':'🤔 AI 追问')+'</button>'
      + (e.inspired
          ? '<button class="dtbk-btn dtbk-btn-done" disabled>✨ 已进灵感</button>'
          : '<button class="dtbk-btn" onclick="drawThoughtToInspire(\''+q+'\')">✨ 存灵感</button>')
      + '<button class="dtbk-btn dtbk-btn-del" onclick="drawDelThought(\''+q+'\')">🗑 删想法</button></div>'
      + '<div class="dtbk-date">'+esc(e.noteAt)+(e.inspired?' · ✨已进灵感':'')+'</div>'
      + '</div>';
  }).join("");
  drawThoughtBatchRefresh();
}
function drawScrollToThoughtBook(){
  var c=document.getElementById("drawThoughtBookCard");
  if(c) c.scrollIntoView({behavior:"smooth",block:"center"});
}
/* 想法本：看原文（按 id 还原 DRAW_CUR 再开阅读器） */
function drawThoughtRead(id){
  if(!DRAW_POOL) return;
  var note=null;
  (DRAW_POOL.buckets||[]).some(function(b){
    var m=(b.notes||[]).find(function(n){return n.id===id;}); if(m){note=m;return true;} return false;
  });
  if(!note){ toast("这篇资料已不在卡池"); return; }
  var meta=(drawLoad().cards||{})[id]||{};
  DRAW_CUR={bucket:meta.bucket||"回炉抽卡", icon:"📖", note:note, pending:{gen:meta.gen, note:note, revisit:null}};
  drawOpenReader();
}
/* 想法本：重新回顾（复用卡册打开流程，回到这张卡的回想+对照+想法） */
function drawThoughtRevisit(id){
  drawOpenCard(id);
}
function drawEditThought(id){
  drawOpenCard(id);
}
function drawDelThought(id){
  if(!confirm("删掉这条想法？卡片本身和回想会保留。")) return;
  var d=drawLoad(), c=(d.cards||{})[id]; if(!c) return;
  delete c.note; delete c.noteAt; delete c.inspired; delete c.aiFollow; delete c.aiFollowAt;
  (d.history||[]).forEach(function(x){ if((x.noteId||x.id)===id) x.noted=false; });
  drawSave(d); drawRenderAll();
  if(DRAW_CUR && DRAW_CUR.note && DRAW_CUR.note.id===id) drawSetThoughtBox(false);
  toast("已删掉这条想法");
}
function drawOpenCard(id){
  if(!DRAW_POOL) return;
  var d=drawLoad(); var meta=d.cards[id]; if(!meta) return;
  var note=null;
  for(var i=0;i<DRAW_POOL.buckets.length;i++){
    note=(DRAW_POOL.buckets[i].notes||[]).find(function(n){return n.id===id;});
    if(note) break;
  }
  if(!note) return;
  DRAW_CUR={bucket:meta.bucket, icon:"🃏", note:note, pending:{gen:meta.gen, note:note, revisit:null}};
  var box=document.getElementById("drawCardBox"); if(box) box.style.display="";
  var card=document.getElementById("drawCard");
  if(card) card.innerHTML = drawRecallHTML(meta.myRecall) + drawDueHTML(note) + (meta.gen ? drawCardHTML(meta.gen,note)
    : '<div class="draw-placeholder"><div class="dp-emo">📜</div><div class="dp-title">'+esc(note.title)+'</div><div class="dp-desc">这张卡未生成引导，可点「AI 生成引导卡」或看原文节选。</div></div>');
  var raw=document.getElementById("drawRaw"); if(raw){ raw.style.display="none"; raw.textContent=note.excerpt; }
  var bt=document.getElementById("drawCardBucket"); if(bt) bt.textContent="🗂️ 卡册 · "+meta.bucket;
  var dd=document.getElementById("drawDelCardBtn"); if(dd) dd.style.display="";
  drawSetThoughtBox(true, meta.note||"");
  box && box.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function drawToggleManual(){
  var m=document.getElementById("drawManualBox"); if(!m) return;
  var open=m.style.display==="none";
  m.style.display=open?"":"none";
  var l=document.getElementById("drawManualLink"); if(l) l.textContent=open?"收起主题选择":"想自己挑主题？";
}
function drawCloseManual(){
  var m=document.getElementById("drawManualBox"); if(m) m.style.display="none";
  var l=document.getElementById("drawManualLink"); if(l) l.textContent="想自己挑主题？";
}
function drawDelHistoryEntry(idx){
  if(!(idx>=0)) return;
  var d=drawLoad(); if(!d.history || !d.history[idx]) return;
  d.history.splice(idx,1);
  drawSave(d); drawRenderAll(); toast("已删掉这条记录");
}
function drawDeleteCard(){
  if(!DRAW_CUR || !DRAW_CUR.note) return;
  var id=DRAW_CUR.note.id, name=DRAW_CUR.note.title;
  if(!confirm("彻底删除「"+name+"」？这张卡的所有记录、回想和引导都会清掉。")) return;
  var d=drawLoad();
  var had=!!(d.cards && d.cards[id] && d.cards[id].digested);
  if(d.cards) delete d.cards[id];
  if(d.used) delete d.used[id];
  d.history=(d.history||[]).filter(function(x){ return (x.noteId||x.id)!==id; });
  if(had && (d.digested||0)>0) d.digested=d.digested-1;
  drawSave(d);
  DRAW_UNDO=null; DRAW_CUR=null;
  var box=document.getElementById("drawCardBox"); if(box) box.style.display="none";
  drawSetThoughtBox(false);
  drawRenderAll(); toast("已彻底删除这张卡");
}
function drawResetAll(){
  if(!confirm("重置全部抽卡数据？卡册记录、徽章、回想、引导与进度都会清空，并覆盖云端同步数据。此操作不可撤销。")) return;
  var prev=drawLoad();
  var empty={used:{},cycle:1,cyclePicks:[],total:0,digested:0,days:[],badges:[],history:[],cards:{},style:prev.style||"口语"};
  /* cards/used 是键级并集(map)：仅写空对象删不掉云端旧键，用 null 墓碑让上传/下载都覆盖为空 */
  Object.keys(prev.used||{}).forEach(function(k){ empty.used[k]=null; });
  Object.keys(prev.cards||{}).forEach(function(k){ empty.cards[k]=null; });
  localStorage.setItem(DRAW_KEY, JSON.stringify(empty));
  DRAW_UNDO=null; DRAW_CUR=null; DRAW_ALBUM_LIMIT=60;
  ["drawCardBox","drawRecallPanel","drawRaw","drawReader"].forEach(function(id){
    var e=document.getElementById(id); if(e) e.style.display="none";
  });
  var del=document.getElementById("drawDelCardBtn"); if(del) del.style.display="none";
  drawRenderAll();
  markLocalChange();   /* 3 秒后自动上传：history 按基准判删、cards/used 被墓碑覆盖 */
  toast("🧹 已重置抽卡数据");
}
function drawRenderBadges(){
  var box=document.getElementById("drawBadgeWall"); if(!box) return;
  var d=drawLoad(); var got=d.badges||[];
  box.innerHTML=DRAW_BADGES.map(function(g){
    var on=got.indexOf(g.id)>=0;
    return '<div class="draw-badge'+(on?' got':'')+'" title="'+esc(g.desc)+'"><span>'+g.em+'</span><div>'+esc(g.name)+'</div><small>'+esc(g.desc)+'</small></div>';
  }).join("");
}

/* ===== 灵犀智库底栏子模块导航 ===== */
function initBaichuanSubTabs(){
  var tabs = document.querySelectorAll('#module-baichuan .sub-tab');
  if(!tabs.length) return;
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      var sub = this.getAttribute('data-sub');
      switchBaichuanSub(sub);
      if(sub === 'draw') drawRenderAll();
    });
  });
  // 渲染所有分类
  renderWikiCategory("wikiAreasGrid", WIKI_AREAS, ["wikiAreasCount","wikiAreasJobCount","wikiAreasCareerCount","wikiAreasEngCount"]);
  renderWikiCategory("wikiConceptsGrid", WIKI_CONCEPTS, ["wikiConceptsModelCount","wikiConceptsCodeCount"]);
  renderWikiCategory("wikiResourcesGrid", WIKI_RESOURCES, ["wikiResEcoCount","wikiResAiCount"]);
  renderWikiCategory("dailySysGrid", DAILY_SYS, ["sysDailyCount","sysWeeklyCount","sysRulesCount"]);
  drawInit();
}

function switchBaichuanSub(sub){
  document.querySelectorAll('#module-baichuan .sub-tab').forEach(function(t){
    t.classList.toggle('active', t.getAttribute('data-sub') === sub);
  });
  document.querySelectorAll('#module-baichuan .baichuan-sub').forEach(function(el){
    el.style.display = (el.id === 'baichuan-sub-' + sub) ? '' : 'none';
  });
}




/* ===== 工作SOP底栏子模块导航 ===== */
function initSopSubTabs(){
  var tabs = document.querySelectorAll('#module-sop .sub-tab');
  if(!tabs.length) return;
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      var sub = this.getAttribute('data-sub');
      switchSopSub(sub);
    });
  });
  // 渲染各子模块内容
  renderSopCategory();
}

function switchSopSub(sub){
  // 切换tab激活状态
  document.querySelectorAll('#module-sop .sub-tab').forEach(function(t){
    t.classList.toggle('active', t.getAttribute('data-sub') === sub);
  });
  // 切换内容显示
  document.querySelectorAll('#module-sop .sop-sub').forEach(function(el){
    el.style.display = (el.id === 'sop-sub-' + sub) ? '' : 'none';
  });
}

function renderSopCategory(){
  // 从SOPKBS中找到对应分类并渲染
  var categories = {
    'sopFlowList': '03_日常工作流程',
    'sopKnowList': '05_岗位知识',
    'sopErrorList': '07_错题本',
    'sopHandoverList': '01_交接文件',
    'sopToolsList': '02_网栈工具',
    'sopTermsList': '04_行业术语',
    'sopProjectsList': '06_项目成果',
    'sopAssetsList': '08_素材库'
  };
  var countMap = {
    'sopFlowList': 'sopFlowListCount',
    'sopKnowList': 'sopKnowListCount',
    'sopErrorList': 'sopErrorListCount',
    'sopHandoverList': 'sopHandoverCount',
    'sopToolsList': 'sopToolsCount',
    'sopTermsList': 'sopTermsCount',
    'sopProjectsList': 'sopProjectsCount',
    'sopAssetsList': 'sopAssetsCount'
  };
  Object.keys(categories).forEach(function(elId){
    var el = document.getElementById(elId);
    if(!el) return;
    var catName = categories[elId];
    var kb = (SOPKBS||[]).find(function(k){ return k.name && k.name.indexOf(catName) >= 0; });
    var countEl = document.getElementById(countMap[elId]);
    if(!kb || !kb.groups || !kb.groups.length){
      el.innerHTML = '<div class="career-list-empty">📂 这个分类还没有内容，去知识库添加吧～</div>';
      if(countEl) countEl.textContent = '';
      return;
    }
    var allNotes = [];
    kb.groups.forEach(function(g){
      (g.notes||[]).forEach(function(n){ allNotes.push(n); });
    });
    if(countEl) countEl.textContent = allNotes.length + ' 篇';
    if(!allNotes.length){
      el.innerHTML = '<div class="career-list-empty">📂 这个分类还没有内容</div>';
      return;
    }
    // 找到在KB_FLAT中的索引
    el.innerHTML = allNotes.map(function(n){
      var idx = KB_FLAT.indexOf(n);
      var onclick = idx >= 0 ? 'openKbNote('+idx+')' : '';
      var sub = n.date ? '📅 ' + n.date : '';
      return careerListItem(n.icon || '📄', n.title, sub, '', onclick);
    }).join('');
  });
}

  applyBg(); applyAv(); applyIcon();


/* ========== 读书学习台模块 ========== */
/* ========== 读书学习台模块 ========== */
var LIB_KEY = "weh_library_data_v1";
var LIB_DEFAULTS = {books:[], streak:{date:"", count:0}};
var currentBookId = null;
var currentReadTab = "chars";
var READ_TABS = {chars:["👥 人物关系","aiChars"], plot:["📌 全书重点","aiPlot"], points:["📖 讲了什么","aiPoints"]};
var currentAuthorName = "";
var libCatFilter = "全部";
var libSearchFilter = "";

function loadBooks(){
  if(typeof LIB_DEFAULTS === "undefined"){ LIB_DEFAULTS = {books:[], streak:{date:"", count:0}}; }
  try{
    var d = JSON.parse(localStorage.getItem(LIB_KEY));
    if(Array.isArray(d)){ d = {books:d, streak:{date:"",count:0}}; try{ localStorage.setItem(LIB_KEY, JSON.stringify(d)); }catch(_e0){} }
    else if(d && !Array.isArray(d.books)){
      var _found=null; for(var _kk in d){ if(Array.isArray(d[_kk]) && d[_kk].length && d[_kk][0] && typeof d[_kk][0]==="object"){ _found=d[_kk]; break; } }
      if(_found){ d.books=_found; try{ localStorage.setItem(LIB_KEY, JSON.stringify(d)); }catch(_e1){} }
    }
    if(!d) return JSON.parse(JSON.stringify(LIB_DEFAULTS));
    for(var k in LIB_DEFAULTS){ if(d[k]===undefined) d[k]=LIB_DEFAULTS[k]; }
    return d;
  }catch(e){ return JSON.parse(JSON.stringify(LIB_DEFAULTS)); }
}
function saveBooks(data){ markLocalChange(); localStorage.setItem(LIB_KEY, JSON.stringify(data)); }

function yesterdayStr(){ var x=new Date(); x.setDate(x.getDate()-1); return x.getFullYear()+"-"+(x.getMonth()+1)+"-"+x.getDate(); }
function bumpLibStreak(){
  var d = loadBooks();
  var t = todayStr();
  if(d.streak.date === t){ /* same day, no change */ }
  else if(d.streak.date === yesterdayStr()){ d.streak.count = (d.streak.count||0)+1; d.streak.date = t; }
  else { d.streak.count = 1; d.streak.date = t; }
  saveBooks(d);
}

function renderLibStats(){
  var d = loadBooks();
  var reading = d.books.filter(function(b){return (b.status||"")==="在读";}).length;
  var hours = d.books.reduce(function(s,b){return s + (parseFloat(b.hours)||0);},0);
  var quotes = d.books.reduce(function(s,b){return s + (b.quotes?b.quotes.length:0);},0);
  setText("libReading", reading);
  setText("libHours", hours);
  setText("libQuotes", quotes);
  setText("libStreak", d.streak.count||0);
}

function renderLibCats(){
  var box = document.getElementById("libCats");
  if(!box) return;
  var d = loadBooks();
  var cats = ["全部"];
  d.books.forEach(function(b){ if(b.category && cats.indexOf(b.category)<0) cats.push(b.category); });
  box.innerHTML = cats.map(function(c){
    var on = (c===libCatFilter) ? " active" : "";
    return '<span class="lib-cat-pill'+on+'" data-act="lib-cat" data-cat="'+esc(c)+'">'+(c==="全部"?"📂 全部":esc(c))+'</span>';
  }).join("");
}

function bookPct(b){
  if(b.partsTotal && b.partsTotal>0) return Math.max(0,Math.min(100, Math.round((b.partsRead||0)/b.partsTotal*100)));
  return Math.max(0, Math.min(100, parseInt(b.progress||0,10)));
}

/* 知识库在线书 ↔ 个人书架：自动登记 + 阅读进度回写 */
var __readerKbBookId = null;
function _kbEnsureShelfBook(dir, title){
  var d = loadBooks();
  var hit = d.books.find(function(b){ return (b.kbDir && b.kbDir===dir) || (b.title && b.title===title); });
  if(!hit){
    hit = { id: Date.now(), title: title||"在线电子书", author:"", category:"知识库", type:"书", status:"在读",
            hours:0, partsRead:0, partsTotal:0, progress:0, startDate:todayStr(), endDate:"", expect:0, score:0,
            note:"来自知识库书架", aiChars:null, aiPlot:null, aiPoints:null, deepThink:[], quotes:[], kbDir:dir };
    d.books.push(hit);
    saveBooks(d);
    bumpLibStreak();
  } else if(!hit.kbDir){
    hit.kbDir = dir;
    saveBooks(d);
  }
  currentBookId = hit.id;
  renderBooks();
  renderBookPicker();
  return hit;
}
function _kbSaveProgress(p){
  if(!__readerKbBookId) return;
  var d = loadBooks();
  var b = d.books.find(function(x){ return x.id===__readerKbBookId; });
  if(!b) return;
  p = Math.max(0, Math.min(100, Math.round(p||0)));
  if(p <= (parseInt(b.progress||0,10)||0)) return;
  b.progress = p;
  if((b.status||"")!=="在读") b.status = "在读";
  saveBooks(d);
  renderBooks();
}
/* 知识库书架：从 SITE_DATA.books 渲染，点书名直接在线阅读 */
function renderKbShelf(){
  var card=document.getElementById("kbBookCard"), shelf=document.getElementById("kbBookShelf");
  if(!card||!shelf) return;
  var books=(D && D.books)||[];
  if(!books.length){ card.style.display="none"; return; }
  card.style.display="";
  var d = loadBooks();
  shelf.innerHTML=books.map(function(b){
    var dir=esc(b.dir||""), title=esc(b.title||"未命名");
    var hit = d.books.find(function(x){ return (x.kbDir && x.kbDir===(b.dir||"")) || x.title===(b.title||""); });
    var pct = hit ? bookPct(hit) : 0;
    return '<div class="kb-book" data-act="open-online-book" data-dir="'+dir+'" data-title="'+title+'">'
      +'<div class="kb-ico">📖</div>'
      +'<div class="kb-title">'+title+'</div>'
      +'<div class="kb-open">'+(pct>0 ? ("已读 "+pct+"%") : "点击阅读 ›")+'</div>'
      +'</div>';
  }).join("");
}
function renderBooks(){
  renderKbShelf();
  var bs = document.getElementById("libTopSearch");
  libSearchFilter = bs ? (bs.value||"") : "";
  var d = loadBooks();
  renderLibStats();
  renderLibCats();
  renderBookPicker();
  var list = document.getElementById("bookList");
  var count = document.getElementById("bookCount");
  if(count) count.textContent = d.books.length + " 本";
  if(!list) return;
  if(d.books.length === 0){
    list.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:26px 16px;font-size:13px">书架还空着<br>点下方「＋ 添加一本书」，开始沉淀你的阅读～</div>';
    return;
  }
  var kw = (libSearchFilter||"").trim().toLowerCase();
  var arr = d.books.filter(function(b){
    if(libCatFilter!=="全部" && (b.category||"")!==libCatFilter) return false;
    if(kw && ((b.title||"").toLowerCase().indexOf(kw)<0 && (b.author||"").toLowerCase().indexOf(kw)<0)) return false;
    return true;
  });
  if(arr.length===0){
    list.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:20px;font-size:13px">没有匹配的书 🔍</div>';
    return;
  }
  arr.sort(function(a,b){ return (b.id||0)-(a.id||0); });
  var C = 2*Math.PI*19;
  list.innerHTML = arr.map(function(b){
    var pct = bookPct(b);
    var activeCls = b.id===currentBookId ? " active" : "";
    var off = C*(1-pct/100);
    var ring = '<svg width="54" height="54" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(0,0,0,.07)" stroke-width="4"/><circle cx="23" cy="23" r="19" fill="none" stroke="#c0559a" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+off+'" transform="rotate(-90 23 23)"/></svg>';
    var sub = b.partsTotal ? ("在读 · 第"+(b.partsRead||0)+"/"+b.partsTotal+"部分") : (b.status||"想读");
    return '<div class="lib-book'+activeCls+'" data-act="openBook" data-id="'+b.id+'">'
      +'<div style="position:relative;width:54px;height:54px">'+ring+'<div class="lb-pct" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">'+pct+'%</div></div>'
      +'<div class="lb-title">'+esc(b.title||"未命名")+'</div>'
      +'<div class="lb-sub">'+esc(sub)+'</div>'
      +'<div class="lb-go">✏️ 记进度</div>'
      +'</div>';
  }).join("");
}

function renderBookPicker(){
  var sel = document.getElementById("bookPicker");
  if(!sel) return;
  var d = loadBooks();
  var opts = '<option value="">— 选一本在读的书 —</option>';
  d.books.slice().sort(function(a,b){ return (b.id||0)-(a.id||0); }).forEach(function(b){
    opts += '<option value="'+b.id+'"'+(b.id===currentBookId?" selected":"")+'>'+esc(b.title||"未命名")+'</option>';
  });
  sel.innerHTML = opts;
}

function showBookEditor(id){
  var ed = document.getElementById("bookEditor");
  var title = document.getElementById("bookEditorTitle");
  if(ed) ed.style.display = "block";
  if(title) title.textContent = id ? "编辑这本书" : "添加一本书";
  var d = loadBooks();
  var b = id ? d.books.find(function(x){return x.id===id;}) : null;
  document.getElementById("bookTitle").value    = b ? (b.title||"") : "";
  document.getElementById("bookAuthor").value   = b ? (b.author||"") : "";
  document.getElementById("bookCategory").value = b ? (b.category||"") : "";
  document.getElementById("bookType").value     = b ? (b.type||"书") : "书";
  document.getElementById("bookStatus").value   = b ? (b.status||"想读") : "想读";
  document.getElementById("bookHours").value    = b ? (b.hours||"") : "";
  document.getElementById("bookPartsRead").value= b ? (b.partsRead||"") : "";
  document.getElementById("bookPartsTotal").value=b ? (b.partsTotal||"") : "";
  document.getElementById("bookExpect").value   = b ? (b.expect||"") : "";
  document.getElementById("bookScore").value    = b ? (b.score||"") : "";
  document.getElementById("bookStart").value    = b ? (b.startDate||"") : "";
  document.getElementById("bookEnd").value      = b ? (b.endDate||"") : "";
  document.getElementById("bookNote").value     = b ? (b.note||"") : "";
  currentBookId = id || null;
}
function hideBookEditor(){ var ed=document.getElementById("bookEditor"); if(ed) ed.style.display="none"; currentBookId=null; }

function saveBook(){
  var title = (document.getElementById("bookTitle").value||"").trim();
  if(!title){ toast("请填写书名"); return; }
  var d = loadBooks();
  var id = currentBookId;
  var rec;
  if(id){
    rec = d.books.find(function(x){return x.id===id;});
    if(!rec){ rec = {id:id}; d.books.push(rec); }
  } else {
    rec = {id: Date.now()};
    d.books.push(rec);
  }
  rec.title = title;
  rec.author = (document.getElementById("bookAuthor").value||"").trim();
  rec.category = (document.getElementById("bookCategory").value||"").trim();
  rec.type = document.getElementById("bookType").value;
  rec.status = document.getElementById("bookStatus").value;
  rec.hours = parseFloat(document.getElementById("bookHours").value||"0")||0;
  rec.partsRead = parseInt(document.getElementById("bookPartsRead").value||"0",10)||0;
  rec.partsTotal = parseInt(document.getElementById("bookPartsTotal").value||"0",10)||0;
  rec.expect = parseInt(document.getElementById("bookExpect").value||"0",10)||0;
  rec.score = parseInt(document.getElementById("bookScore").value||"0",10)||0;
  rec.startDate = document.getElementById("bookStart").value;
  rec.endDate = document.getElementById("bookEnd").value;
  rec.note = (document.getElementById("bookNote").value||"").trim();
  rec.progress = bookPct(rec);
  if(!id){ rec.aiChars=null; rec.aiPlot=null; rec.aiPoints=null; rec.deepThink=[]; rec.quotes=[]; }
  saveBooks(d);
  bumpLibStreak();
  hideBookEditor();
  renderBooks();
  toast(id ? "已更新" : "已添加");
}

/* ---------- 按主题搜书：模糊意图 → 真实API优先 + AI 兜底 ---------- */
function topicClear(){
  var inp = document.getElementById("bookTopicInput");
  var box = document.getElementById("bookTopicResults");
  var hint = document.getElementById("bookTopicHint");
  if(inp) inp.value = "";
  if(box) box.innerHTML = "";
  if(hint) hint.textContent = "";
  toast("已清除搜索结果");
}

function topicSearch(){
  var q = (document.getElementById("bookTopicInput").value||"").trim();
  if(!q){ toast("请输入想看的主题或意图"); return; }
  var hint = document.getElementById("bookTopicHint");
  var box = document.getElementById("bookTopicResults");
  if(box) box.innerHTML = "";
  if(hint) hint.textContent = "🔍 搜索中…";
  fetchOpenLibrary(q).then(function(res){
    var tag = res.viaProxy ? "（经代理）" : "";
    if(hint) hint.textContent = "来自 Open Library 的真实书单"+tag+"（共 "+res.list.length+" 本）";
    renderTopicResults(res.list);
  }).catch(function(){
    if(hint) hint.textContent = "联网搜索不可用，改用 AI 推荐…";
    return aiTopicSearch(q).then(function(list){
      if(hint) hint.textContent = "AI 推荐（共 "+list.length+" 本，点选加入）";
      renderTopicResults(list);
    }).catch(function(err){
      if(hint) hint.textContent = "搜索失败：" + (err && err.message ? err.message : "请检查网络或 AI 配置");
    });
  });
}
function fetchOpenLibrary(q){
  var base = "https://openlibrary.org/search.json?q=" + encodeURIComponent(q) + "&limit=12&fields=title,author_name,first_publish_year,cover_i,key";
  var eps = [
    {url: base, via: false},
    {url: "https://api.allorigins.win/raw?url=" + encodeURIComponent(base), via: true},
    {url: "https://corsproxy.io/?url=" + encodeURIComponent(base), via: true},
    {url: "https://api.codetabs.com/v1/proxy/?quest=" + encodeURIComponent(base), via: true}
  ];
  function tryOne(i){
    if(i >= eps.length) return Promise.reject(new Error("Open Library 全部来源不可用"));
    var ep = eps[i];
    var ctrl = (typeof AbortController!=="undefined") ? new AbortController() : null;
    var to = ctrl ? setTimeout(function(){ ctrl.abort(); }, 8000) : null;
    return fetch(ep.url, {signal: ctrl?ctrl.signal:undefined}).then(function(r){
      if(to) clearTimeout(to);
      if(!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function(d){
      var docs = (d && d.docs) || [];
      var list = docs.map(function(x){
        return {
          title: x.title || "",
          author: (x.author_name && x.author_name[0]) || "",
          year: x.first_publish_year || "",
          cover: x.cover_i ? ("https://covers.openlibrary.org/b/id/"+x.cover_i+"-M.jpg") : "",
          source: "ol"
        };
      }).filter(function(x){ return x.title; }).slice(0, 12);
      if(!list.length) throw new Error("空结果");
      return {list: list, viaProxy: ep.via};
    }).catch(function(){ return tryOne(i+1); });
  }
  return tryOne(0);
}
function aiTopicSearch(q){
  var cfg = loadAIConfig();
  if(!cfg || !cfg.key){ return Promise.reject(new Error("未配置 AI（设置页「🤖 AI 延伸」）")); }
  var sys = "你是阅读推荐助手。用户可能用模糊意图描述想看的书（如主题、情绪、领域），而非具体书名。请推荐 8-10 本真实存在的、最经典或最具代表性的书。只返回 JSON 数组，每个元素：{\"title\":书名,\"author\":作者,\"year\":出版年(可选,不确定留空),\"why\":一句话推荐理由}。不要编造不存在的书；只输出 JSON 数组，不要解释文字。";
  var user = "我想看关于「"+q+"」的书，请推荐。";
  return aiChat(cfg, [{role:"system",content:sys},{role:"user",content:user}], 25).then(function(res){
    var arr = parseAIArray(res.content || "");
    if(!arr || !arr.length) throw new Error("AI 未返回有效书单");
    return arr.map(function(x){
      return { title: x.title||"", author: x.author||"", year: x.year||"", why: x.why||"", cover:"", source:"ai" };
    }).filter(function(x){ return x.title; });
  });
}
function renderTopicResults(list){
  var box = document.getElementById("bookTopicResults");
  if(!box) return;
  if(!list || !list.length){ box.innerHTML = '<div style="font-size:12.5px;color:var(--muted)">没有找到匹配的书 🔍</div>'; return; }
  box.innerHTML = list.map(function(b){
    var cover = b.cover ? '<img src="'+esc(b.cover)+'" alt="" onerror="this.style.display=\'none\'">'
                        : '<div class="tc-noimg">📖</div>';
    var sub = (b.author ? esc(b.author) : "") + (b.year ? " · "+esc(String(b.year)) : "") + (b.why ? "<br>"+esc(b.why) : "");
    return '<div class="topic-card">'+cover
      + '<div class="tc-title">'+esc(b.title)+'</div>'
      + '<div class="tc-sub">'+sub+'</div>'
      + '<button class="tc-add" data-act="topic-add" data-title="'+esc(b.title)+'" data-author="'+esc(b.author||"")+'" data-year="'+esc(String(b.year||""))+'">＋ 加入书架</button>'
      + '</div>';
  }).join("");
}
function topicAddBook(el){
  var title = (el.getAttribute("data-title")||"").trim();
  if(!title){ toast("缺少书名"); return; }
  var d = loadBooks();
  if(d.books.some(function(b){ return (b.title||"").trim() === title; })){ toast("书架上已有《"+title+"》"); return; }
  d.books.push({
    id: Date.now(), title: title, author: (el.getAttribute("data-author")||"").trim(),
    category: "", type: "书", status: "想读", hours:0, partsRead:0, partsTotal:0, expect:0, score:0,
    startDate:"", endDate:"", note:"", aiChars:null, aiPlot:null, aiPoints:null, deepThink:[], quotes:[], progress:0
  });
  saveBooks(d);
  bumpLibStreak();
  renderBooks();
  toast("已加入《"+title+"》");
}

/* ---------- 智能添加：书名 / ISBN / 图书链接 → AI 识别 ---------- */
/* 容错解析：只要数组（容忍 ``` 围栏、前后解释文字，以及 {"books":[...]} 这类外层包装） */
function parseAIArray(txt){
  if(!txt) return null;
  var s = String(txt).trim().replace(/^```[a-zA-Z]*/, "").replace(/```$/, "").trim();
  var i = s.indexOf("["), j = s.lastIndexOf("]");
  if(i >= 0 && j > i){ s = s.slice(i, j + 1); }
  var a = null;
  try{ a = JSON.parse(s); }catch(e){ return null; }
  if(Object.prototype.toString.call(a) === "[object Array]") return a;
  if(a && typeof a === "object"){
    for(var k in a){ if(Object.prototype.toString.call(a[k]) === "[object Array]") return a[k]; }
  }
  return null;
}

function smartInputLines(){
  var el = document.getElementById("bookSmartInput");
  var raw = (el && el.value) || "";
  return raw.split(/\r?\n/).map(function(x){ return x.trim(); }).filter(function(x){ return x; });
}
function smartHint(t, color){
  var h = document.getElementById("bookSmartHint");
  if(!h) return;
  h.textContent = t || "";
  h.style.color = color || "var(--muted)";
}
function normBookType(t){
  var s = String(t || "").trim();
  if(/课|课程/.test(s)) return "课";
  if(/文章|网文|公众号|博客|帖/.test(s)) return "文章";
  return "书";
}

/* 链接：尽力抓网页标题（多数书站无 CORS 头，失败就忽略，交给 AI 推断） */
function fetchPageTitle(url){
  return new Promise(function(resolve){
    var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timer = setTimeout(function(){ if(ctl){ try{ ctl.abort(); }catch(e){} } }, 8000);
    fetch(url, { signal: ctl ? ctl.signal : undefined }).then(function(r){ return r.text(); })
      .then(function(html){
        clearTimeout(timer);
        var m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html || "");
        resolve(m ? m[1].replace(/\s+/g, " ").trim().slice(0, 120) : "");
      }).catch(function(){ clearTimeout(timer); resolve(""); });
  });
}

var BOOK_SMART_SYS = "你是图书信息识别助手，服务对象是一位中文用户。用户给你的每一行文本可能是：书名、ISBN（10 位或 13 位数字）、或图书页面链接（豆瓣 / 微信读书 / 京东等），也可能带一句简介。"
  + "请识别出图书信息。信息不确定时按你的知识合理补全，拿不准的字段就留空，不要编造不存在的细节，也不要写解释。";

function buildSmartMessages(lines, batch, urlTitles){
  var extra = "";
  if(urlTitles && urlTitles.length){
    extra = "\n【链接抓到的网页标题（有噪音，仅供参考）】\n" + urlTitles.map(function(t, i){ return (i + 1) + ". " + t; }).join("\n");
  }
  var body2 = lines.map(function(x, i){ return (batch ? (i + 1) + ". " : "") + x; }).join("\n");
  var schema = batch
    ? "只输出一个 JSON 数组，条数与输入行数**完全一致**："
      + '[{"title":"书名","author":"作者","category":"分类","type":"书|课|文章"}]'
      + "\n识别不出的行，title 填原文、其余字段填空字符串。"
    : "只输出一个 JSON 对象："
      + '{"title":"书名","author":"作者","category":"分类（如 俄国文学 / 心理成长）","type":"书|课|文章","partsTotal":总部分数(整数,不确定填0),"expect":期待值1-5的整数,"note":"一句话简介，不超过 40 字"}';
  var user = "要识别的文本：\n" + body2 + extra + "\n\n" + schema
    + "\n注意：不要输出解释文字、不要 markdown 代码块、不要出现「JSON」「字段」这些字样。";
  return [{ role: "system", content: BOOK_SMART_SYS }, { role: "user", content: user }];
}

function aiBookLookup(lines, batch){
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ return Promise.reject(new Error("请先在设置里配置 AI")); }
  var urls = lines.filter(function(x){ return /^https?:\/\//i.test(x); }).slice(0, 5);
  var pre = urls.length ? Promise.all(urls.map(fetchPageTitle)) : Promise.resolve([]);
  return pre.then(function(titles){
    var good = (titles || []).filter(function(t){ return t; });
    return aiChat(c, buildSmartMessages(lines, batch, good), 50);
  }).then(function(res){
    if(batch){
      var a = parseAIArray(res.content);
      if(!a || !a.length){ throw new Error("AI 返回无法解析成列表"); }
      return a;
    }
    var o = parseAIJSON(res.content);
    if(!o){ throw new Error("AI 返回无法解析成 JSON"); }
    return o;
  });
}

/* 单本：识别后填入表单，用户核对再保存 */
function smartFillBook(){
  var lines = smartInputLines();
  if(!lines.length){ toast("先输入书名 / ISBN / 链接"); return; }
  if(lines.length > 1){ smartBatchImport(); return; }
  smartHint("识别中…");
  aiBookLookup(lines, false).then(function(o){
    showBookEditor();
    if(o.title) document.getElementById("bookTitle").value = String(o.title).trim();
    if(o.author) document.getElementById("bookAuthor").value = String(o.author).trim();
    if(o.category) document.getElementById("bookCategory").value = String(o.category).trim();
    var selT = document.getElementById("bookType");
    if(selT && o.type) selT.value = normBookType(o.type);
    var pt = parseInt(o.partsTotal, 10) || 0;
    if(pt > 0) document.getElementById("bookPartsTotal").value = pt;
    var ex = parseInt(o.expect, 10) || 0;
    if(ex > 0) document.getElementById("bookExpect").value = Math.min(Math.max(ex, 1), 5);
    var noteEl = document.getElementById("bookNote");
    if(noteEl && !String(noteEl.value || "").trim() && o.note) noteEl.value = String(o.note).trim();
    var t = document.getElementById("bookSmartInput"); if(t) t.value = "";
    smartHint("✅ 已填入，核对后点「💾 保存」", "#2e7d32");
    toast("✨ 已识别，对一下再保存");
  }).catch(function(err){ smartHint("失败：" + (err.message || ""), "#e74c3c"); });
}

/* 批量：一次建多条「想读」，同名自动跳过 */
function smartBatchImport(){
  var lines = smartInputLines();
  if(!lines.length){ toast("先输入书名 / ISBN / 链接，一行一本"); return; }
  if(lines.length === 1){ smartFillBook(); return; }
  if(lines.length > 60){ toast("一次最多 60 本"); return; }
  smartHint("正在识别 " + lines.length + " 本…");
  aiBookLookup(lines, true).then(function(arr){
    var d = loadBooks();
    var have = {};
    d.books.forEach(function(b){ have[String(b.title || "").trim()] = 1; });
    var added = 0, skipped = 0, base = Date.now();
    arr.slice(0, lines.length).forEach(function(o, i){
      var title = String((o && (o.title || o.name)) || "").trim();
      if(!title || have[title]){ skipped++; return; }
      have[title] = 1;
      var rec = {
        id: base + i, title: title,
        author: String(o.author || "").trim(),
        category: String(o.category || "").trim(),
        type: normBookType(o.type),
        status: "想读", hours: 0, partsRead: 0, partsTotal: 0,
        expect: 0, score: 0, startDate: "", endDate: "", note: "",
        aiChars: null, aiPlot: null, aiPoints: null, deepThink: [], quotes: []
      };
      rec.progress = bookPct(rec);
      d.books.push(rec);
      added++;
    });
    saveBooks(d);
    bumpLibStreak();
    renderBooks(); renderLibStats(); renderBookPicker();
    var t = document.getElementById("bookSmartInput"); if(t) t.value = "";
    smartHint("✅ 已导入 " + added + " 本" + (skipped ? ("，跳过 " + skipped + " 本（重名或识别为空）") : ""), "#2e7d32");
    toast("📚 已导入 " + added + " 本");
  }).catch(function(err){ smartHint("失败：" + (err.message || ""), "#e74c3c"); });
}

function openBook(id){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===id;});
  if(!b) return;
  currentBookId = id;
  renderBooks();
  var ob = document.getElementById("bkOnlineBtn"); if(ob) ob.style.display = b.kbDir ? "" : "none";
  var det = document.getElementById("bookDetail");
  var dt = document.getElementById("bookDetailTitle");
  if(det) det.style.display = "block";
  if(dt) dt.textContent = "《"+(b.title||"未命名")+"》"+(b.status||"");
  renderBookDigest();
  renderBookRead();
  renderDeepThink();
  renderQuotes();
}

function bookAction(kind){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b) return;
  if(kind==="reading"){ b.status="在读"; if(bookPct(b)<1){ if(b.partsTotal>0) b.partsRead=1; else b.progress=1; } toast("标记为在读"); }
  else if(kind==="finished"){ b.status="读完"; if(b.partsTotal>0){ b.partsRead=b.partsTotal; } else b.progress=100; toast("标记读完，恭喜！"); }
  else if(kind==="reread"){ b.status="重读"; toast("标记重读"); }
  b.progress = bookPct(b);
  saveBooks(d);
  bumpLibStreak();
  renderBooks();
  var dt = document.getElementById("bookDetailTitle");
  if(dt) dt.textContent = "《"+(b.title||"未命名")+"》"+(b.status||"");
}

function renderBookDigest(){
  var box = document.getElementById("bookDigest");
  if(!box) return;
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ box.innerHTML=""; return; }
  var summ = [];
  [["人物关系",b.aiChars],["全书重点",b.aiPlot],["讲了什么",b.aiPoints]].forEach(function(p){
    if(p[1]&&p[1].summary) summ.push("<b>"+p[0]+"：</b>"+esc(p[1].summary));
  });
  box.innerHTML = summ.length ? ('<div style="font-size:13px;line-height:1.8">'+summ.join("<br>")+'</div>') : '<div style="color:var(--muted);font-size:13px;padding:10px">还没有 AI 精读<br>点下方「AI 精读（三选一）」生成人物关系 / 全书重点 / 讲清这本书</div>';
}

function aiReadOption(type){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  if(!READ_TABS[type]) type = "chars";
  currentReadTab = type;
  syncReadTabUI();
  if(b[READ_TABS[type][1]]){ renderBookRead(); return; }
  genReadOption(type);
}
function syncReadTabUI(){
  document.querySelectorAll("#module-library .bk-opt").forEach(function(x){
    x.classList.toggle("on", x.getAttribute("data-opt")===currentReadTab);
  });
}
function genReadOption(type){
  if(!READ_TABS[type]) type = "chars";
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  currentReadTab = type;
  syncReadTabUI();
  var box = document.getElementById("bookReadOut");
  if(box) box.innerHTML = '<div style="color:var(--muted);padding:10px">AI 精读中…</div>';
  var label = type==="chars"?"一口气理清全书人物关系":type==="plot"?"一口气提炼全书重点":"一口气讲清这本书讲了什么";
  var sys = "你是读书复盘助手，中文输出。要求：先给一句不超过 40 字的高亮结论；再给 3-5 条要点，每条含一个最贴切的 emoji 图标、一个不超过 12 字的小标题、一句不超过 50 字的说明。禁止糊成一大段。";
  var user = "书名：《"+(b.title||"未命名")+"》\n作者："+(b.author||"未知")+"\n类型："+(b.type||"书")+"\n我的备注："+(b.note||"无")+"\n\n任务："+label+"\n只输出一个JSON：{\"summary\":\"一句结论\",\"items\":[{\"icon\":\"emoji\",\"title\":\"小标题\",\"desc\":\"一句说明\"}]}";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 45).then(function(res){
    var o = parseAIJSON(res.content);
    if(!o){ throw new Error("AI 返回无法解析成 JSON"); }
    if(!Array.isArray(o.items)) o.items = o.items ? [o.items] : [];
    b[READ_TABS[type][1]] = o;
    saveBooks(d); bumpLibStreak(); renderBookDigest(); renderBookRead();
    toast("✨ 精读完成");
  }).catch(function(err){
    if(box) box.innerHTML = '<div style="color:#e74c3c;font-size:13px;padding:10px">精读失败：'+esc(err.message||"")+'（未配置AI或网络不通时可手动记笔记）</div>';
  });
}
function regenReadOption(){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  genReadOption(READ_TABS[currentReadTab] ? currentReadTab : "chars");
}
function clearReadOption(){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  var f = (READ_TABS[currentReadTab]||READ_TABS.chars)[1];
  if(!b[f]){ toast("这一页还没有内容"); return; }
  b[f] = null;
  saveBooks(d); renderBookDigest(); renderBookRead();
  toast("已清除本页");
}
function renderBookRead(){
  var box = document.getElementById("bookReadOut");
  if(!box) return;
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ box.innerHTML=""; return; }
  if(!READ_TABS[currentReadTab]) currentReadTab = "chars";
  syncReadTabUI();
  var meta = READ_TABS[currentReadTab];
  var o = b[meta[1]];
  var shortName = meta[0].replace(/^\S+\s*/, "");
  var tools = '<div class="bk-read-tools">'
    + '<button class="inspire-action-btn" data-act="read-regen">🔄 换一批</button>'
    + '<button class="inspire-action-btn" data-act="read-clear">🗑️ 清除本页</button>'
    + '</div>';
  if(!o){
    box.innerHTML = '<div style="color:var(--muted);font-size:13px;padding:8px 0">这一页还没内容：点上面「'+shortName+'」那个按钮，AI 马上生成 👆</div>';
    return;
  }
  var parts = [tools, '<div class="bk-sec">'+meta[0]+'</div>'];
  if(o.summary) parts.push('<div class="bk-quote"><span class="bq-tag">💡 一句话版</span>'+esc(o.summary)+'</div>');
  if(o.items && o.items.length){
    parts.push(o.items.map(function(it,i){
      if(typeof it === "string") return '<div class="bk-item"><div class="bi-ico">'+(i+1)+'</div><div><div class="bi-d">'+esc(it)+'</div></div></div>';
      return '<div class="bk-item"><div class="bi-ico">'+esc(it.icon||String(i+1))+'</div><div><div class="bi-t">'+esc(it.title||"")+'</div><div class="bi-d">'+esc(it.desc||"")+'</div></div></div>';
    }).join(""));
  }
  box.innerHTML = parts.join("");
}
function sendDeepThink(){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  var inp = document.getElementById("deepThinkInput");
  var text = (inp.value||"").trim();
  if(!text){ toast("写点想法再发"); return; }
  if(!b.deepThink) b.deepThink = [];
  b.deepThink.push({role:"user", text:text});
  inp.value="";
  renderDeepThink();
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ toast("未配置AI，想法已记录"); saveBooks(d); return; }
  var hist = b.deepThink.map(function(m){ return {role:m.role, content:m.text}; });
  var sys = "你是深度陪读伙伴，和读者就《"+(b.title||"未命名")+"》持续对话。读者作答后，你顺着他的回答提出更尖锐的下一个追问（不超过50字），像和自己对练。不要长篇大论，只输出追问本身。";
  aiChat(c, [{role:"system",content:sys}].concat(hist), 40).then(function(res){
    b.deepThink.push({role:"ai", text:res.content.trim()});
    saveBooks(d); bumpLibStreak(); renderDeepThink();
  }).catch(function(err){
    b.deepThink.push({role:"ai", text:"（追问失败："+(err.message||"")+"）"});
    saveBooks(d); renderDeepThink();
  });
}
function renderDeepThink(){
  var box = document.getElementById("deepThinkBox");
  if(!box) return;
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b || !b.deepThink || !b.deepThink.length){ box.innerHTML = '<div style="color:var(--muted);font-size:13px">答过才算读懂。先随便写点想法，AI 会接着追问你。</div>'; return; }
  box.innerHTML = b.deepThink.map(function(m){
    if(m.role==="user") return '<div style="margin:6px 0;padding:8px 10px;background:#fff;border-radius:8px"><b>🙋 我：</b>'+esc(m.text)+'</div>';
    return '<div style="margin:6px 0;padding:8px 10px;background:rgba(180,142,217,.12);border-radius:8px"><b>🤖 AI：</b>'+esc(m.text)+'</div>';
  }).join("");
  box.scrollTop = box.scrollHeight;
}

function aiQuotes(){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var wall = document.getElementById("quoteWall");
  if(wall) wall.innerHTML = '<div style="color:var(--muted);padding:10px">AI 挑金句中…</div>';
  var sys = "你是金句猎人。从《"+(b.title||"未命名")+"》中挑出 3-5 句值得摘抄的话，附作者/出处。只输出JSON：{\"quotes\":[{\"text\":\"原句\",\"source\":\"出处\"}]}";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:"挑金句"}], 40).then(function(res){
    var o = parseAIJSON(res.content);
    if(!o || !o.quotes){ throw new Error("无法解析"); }
    if(!Array.isArray(o.quotes)) o.quotes = [o.quotes];
    o.quotes = o.quotes.filter(function(q){ return q && (q.text || q.quote); })
                       .map(function(q){ return { text:String(q.text || q.quote || "").trim(),
                                                  source:String(q.source || q.from || "").trim() }; });
    if(!o.quotes.length){ throw new Error("无法解析"); }
    b.quotes = (b.quotes||[]).concat(o.quotes);
    saveBooks(d); bumpLibStreak(); renderLibStats(); renderQuotes();
    toast("✨ 已收入金句墙");
  }).catch(function(err){
    if(wall) wall.innerHTML = '<div style="color:#e74c3c;font-size:13px;padding:10px">失败：'+esc(err.message||"")+'</div>';
  });
}
function renderQuotes(){
  var wall = document.getElementById("quoteWall");
  if(!wall) return;
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b || !b.quotes || !b.quotes.length){ wall.innerHTML = '<div style="grid-column:1/-1;color:var(--muted);font-size:12.5px;padding:6px 0">点右上角「✨ 换一批」，让 AI 从这本书里挑几句值得记的话</div>'; return; }
  wall.innerHTML = b.quotes.map(function(q,i){
    return '<div class="quote-card"><div class="qc-mark">\u201c</div><div class="qc-t">'+esc(q.text||"")+'</div><div class="qc-s"><span>\u2014 '+esc(q.source||"")+'</span><button class="inspire-action-btn" style="font-size:11px;padding:1px 8px;margin-left:auto" data-act="copy-quote" data-i="'+i+'">复制</button></div></div>';
  }).join("");
}
function copyQuote(i){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b||!b.quotes||!b.quotes[i]) return;
  copyText(b.quotes[i].text);
  toast("已复制");
}
function copyText(t){
  try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t); return; } }catch(e){}
  try{ var ta=document.createElement("textarea"); ta.value=t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); }catch(e){}
}

function searchAuthor(){
  var inp = document.getElementById("authorSearch");
  var name = (inp.value||"").trim();
  if(!name){ toast("输入作家名"); return; }
  var panel = document.getElementById("authorPanel");
  if(panel) panel.innerHTML = '<div style="color:var(--muted);padding:10px">扒档案中…</div>';
  var cache = loadAuthorCache();
  if(cache[name]){ renderAuthor(cache[name]); return; }
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){
    if(panel) panel.innerHTML = '<div style="color:#e74c3c;font-size:13px;padding:10px">请先在设置配置 AI 才能扒作家底细</div>';
    return;
  }
  var sys = "你是文学八卦小报主编。给一位作家做『吃瓜式』档案，幽默但有依据。输出JSON：{\"name\":\"\",\"enName\":\"英文名\",\"years\":\"生卒年 例 1821-1881\",\"avatar\":\"一个最贴切的 emoji\",\"zodiac\":\"星座\",\"mbti\":\"MBTI猜测\",\"mbtiReason\":\"一句话理由\",\"hiddenSkill\":\"隐藏技能\",\"timeline\":[{\"year\":\"年份/时期\",\"text\":\"奇闻/翻车/成就\"}],\"relations\":[{\"name\":\"相关作家\",\"type\":\"like|hate|reconcile|mentor\",\"note\":\"两人恩怨一句话\"}],\"booklist\":[{\"title\":\"代表作\",\"stars\":4,\"reason\":\"推荐理由一句\"}]}";
  var user = "作家："+name+"\n给出完整吃瓜档案，时间线至少4条，关系至少3个，书单至少3本。";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 50).then(function(res){
    var o = parseAIJSON(res.content);
    if(!o){ throw new Error("无法解析"); }
    o.name = name;
    if(!Array.isArray(o.timeline)) o.timeline = [];
    if(!Array.isArray(o.relations)) o.relations = [];
    if(!Array.isArray(o.booklist)) o.booklist = [];
    cache[name] = o; saveAuthorCache(cache);
    renderAuthor(o);
  }).catch(function(err){
    if(panel) panel.innerHTML = '<div style="color:#e74c3c;font-size:13px;padding:10px">扒取失败：'+esc(err.message||"")+'</div>';
  });
}
function loadAuthorCache(){ try{ return JSON.parse(localStorage.getItem("weh_lib_authors_v1")||"{}"); }catch(e){ return {}; } }
function saveAuthorCache(c){ localStorage.setItem("weh_lib_authors_v1", JSON.stringify(c)); }
function chip(t){ return '<span style="font-size:12px;padding:3px 10px;background:rgba(180,142,217,.15);border-radius:20px">'+esc(t)+'</span>'; }
function renderAuthor(a){
  currentAuthorName = a.name||"";
  var panel = document.getElementById("authorPanel");
  if(!panel) return;
  var tl = (a.timeline||[]).map(function(t){
    return '<div class="au-tl-item"><div class="au-tl-y">'+esc(t.year||"")+'</div><div class="au-tl-t">'+esc(t.text||"")+'</div></div>';
  }).join("");
  var meta = '<div class="au-chips">'
    + chip("🔮 "+(a.zodiac||"未知星座"))
    + chip("🧠 MBTI 预测: "+(a.mbti||"?")+(a.mbtiReason?("（"+a.mbtiReason+"）"):""))
    + chip("🎯 隐藏技能: "+(a.hiddenSkill||"无"))
    + '</div>';
  var head = '<div class="au-head"><div class="au-avatar">'+esc(a.avatar||"✍️")+'</div><div>'
    + '<div class="au-name">'+esc(a.name||"")+'</div>'
    + '<div class="au-en">'+esc(a.enName||"")+(a.years?(' · '+esc(a.years)):'')+'</div>'
    + '</div></div>';
  var svg = renderAuthorGraph(a);
  var legend = '<div class="au-legend">🔴 喜欢 ｜ 🟣 亦师亦友 ｜ 🟠 讨厌 ｜ 🟢 和解</div>';
  var relNote = '<div id="authorRelNote" class="au-relnote"></div>';
  var bl = (a.booklist||[]).map(function(bk){
    var st = (bk.stars||0); var stars = "★★★★★".slice(0,st) + "☆☆☆☆☆".slice(0,5-st);
    return '<div class="au-book"><div class="au-bk-l"><b>'+esc(bk.title||"")+'</b> <span style="color:#f1c40f">'+stars+'</span></div><div class="au-bk-r">'+esc(bk.reason||"")+'</div></div>';
  }).join("");
  panel.innerHTML = head + meta
    + '<div class="au-sec">📜 时间线</div><div class="au-tl">' + tl + '</div>'
    + '<div class="au-sec">🕸 文坛爱恨情仇图 <small>点节点看恩怨</small></div>' + svg + legend + relNote
    + '<div class="au-sec">⚔️ 恩怨书单 · 顺着关系图往下读</div>' + bl;
}
function relLabel(t){ return t==="like"?"❤️ 喜欢":t==="hate"?"💥 撕过":t==="reconcile"?"🕊 和解":"🤝 亦师亦友"; }
function renderAuthorGraph(a){
  var rel = a.relations||[];
  if(!rel.length) return '<div style="color:var(--muted);font-size:13px">暂无关系数据</div>';
  var cx=300, cy=160, r=122, n=rel.length;
  var parts = ['<svg viewBox="0 0 600 320" width="100%" style="max-width:600px">'];
  parts.push('<circle cx="'+cx+'" cy="'+cy+'" r="40" fill="#8f6fd0"/><text x="'+cx+'" y="'+(cy+5)+'" text-anchor="middle" fill="#fff" font-size="12" style="pointer-events:none">'+esc(a.name||"")+'</text>');
  rel.forEach(function(rl,i){
    var ang = (Math.PI*2/n)*i - Math.PI/2;
    var x = cx + Math.cos(ang)*r, y = cy + Math.sin(ang)*r;
    var color = rl.type==="like"?"#e8446b":rl.type==="hate"?"#f39c12":rl.type==="reconcile"?"#2ecc71":"#8f6fd0";
    var dash = rl.type==="like"?"":rl.type==="hate"?"stroke-dasharray=\"6 5\"":rl.type==="reconcile"?"stroke-dasharray=\"2 6\"":"";
    parts.push('<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="'+color+'" stroke-width="1.8" '+dash+' opacity=".85"/>');
    parts.push('<circle cx="'+x+'" cy="'+y+'" r="28" fill="#fff" stroke="'+color+'" stroke-width="1.8" data-rel="'+esc(rl.name)+'" style="cursor:pointer"/>');
    parts.push('<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="11" fill="#5a4652" style="pointer-events:none">'+esc(rl.name)+'</text>');
    var lx = cx + Math.cos(ang)*r*0.6, ly = cy + Math.sin(ang)*r*0.6;
    parts.push('<text x="'+lx+'" y="'+ly+'" text-anchor="middle" font-size="9.5" fill="'+color+'" style="pointer-events:none">'+esc(relLabel(rl.type))+'</text>');
  });
  parts.push('</svg>');
  return parts.join("");
}
function showRelNote(name){
  var cache = loadAuthorCache();
  var a = cache[currentAuthorName];
  var box = document.getElementById("authorRelNote");
  if(!a || !box) return;
  var rl = (a.relations||[]).find(function(r){return r.name===name;});
  box.innerHTML = rl ? ("<b>"+esc(a.name)+" × "+esc(name)+"：</b>"+esc(rl.note||"")) : "";
}

function deleteCurrentBook(){
  if(!currentBookId) return;
  showConfirm("确定删除这本书？").then(function(ok){
    if(!ok) return;
    var d = loadBooks();
    d.books = d.books.filter(function(x){return x.id!==currentBookId;});
    saveBooks(d);
    currentBookId = null;
    var det = document.getElementById("bookDetail");
    if(det) det.style.display="none";
    renderBooks();
    toast("已删除");
  });
}

function exportBookMD(){
  var d = loadBooks();
  var b = d.books.find(function(x){return x.id===currentBookId;});
  if(!b){ toast("请先选一本书"); return; }
  var md = "# 《"+(b.title||"未命名")+"》读书复盘\n\n";
  md += "- 作者："+(b.author||"未知")+"\n- 类型："+(b.type||"书")+"\n- 分类："+(b.category||"-")+"\n- 状态："+(b.status||"")+"\n";
  if(b.partsTotal) md += "- 进度：第"+(b.partsRead||0)+"/"+b.partsTotal+"部分（"+bookPct(b)+"%）\n"; else md += "- 进度："+bookPct(b)+"%\n";
  md += "- 阅读时长："+(b.hours||0)+"h ｜ 期待值："+(b.expect||"-")+" ｜ 打分："+(b.score||"-")+"\n";
  if(b.startDate) md += "- 开始："+b.startDate+"\n";
  if(b.endDate) md += "- 结束："+b.endDate+"\n";
  if(b.note) md += "\n## 我的备注\n"+b.note+"\n";
  [["人物关系","aiChars"],["全书重点","aiPlot"],["讲了什么","aiPoints"]].forEach(function(p){
    var o = b[p[1]];
    if(o){ md += "\n## AI "+p[0]+"\n"; if(o.summary) md += "> "+o.summary+"\n"; if(o.items&&o.items.length){ md += o.items.map(function(t){return "- "+t;}).join("\n")+"\n"; } }
  });
  if(b.quotes&&b.quotes.length){ md += "\n## 金句墙\n"+b.quotes.map(function(q){return "- "+(q.text||"")+" — "+(q.source||"");}).join("\n")+"\n"; }
  if(b.deepThink&&b.deepThink.length){ md += "\n## 深度思考对话\n"+b.deepThink.map(function(m){return (m.role==="user"?"**我**：":"**AI**：")+m.text;}).join("\n")+"\n"; }
  md += "\n*由 Weh Atelier 读书学习台导出 · "+new Date().toISOString().slice(0,10)+"*\n";
  downloadMD("《"+(b.title||"未命名")+"》读书复盘.md", md);
}

document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var n = e.target.closest("[data-rel]");
  if(n){ showRelNote(n.getAttribute("data-rel")); return; }
  var el = e.target.closest("[data-act]");
  if(!el) return;
  var act = el.getAttribute("data-act");
  if(act==="addBook") showBookEditor();
  else if(act==="saveBook") saveBook();
  else if(act==="smart-fill") smartFillBook();
  else if(act==="smart-batch") smartBatchImport();
  else if(act==="topic-search") topicSearch();
  else if(act==="topic-clear") topicClear();
  else if(act==="topic-add") topicAddBook(el);
  else if(act==="hideBookEditor") hideBookEditor();
  else if(act==="openBook") openBook(+el.getAttribute("data-id")); else if(act==="open-local-book"){ openLocalBookPicker(); }
  else if(act==="open-online-book"){ openOnlineBook(el.getAttribute("data-dir"), el.getAttribute("data-title")); }
  else if(act==="open-kb-book"){
    var dk=loadBooks(), bk=dk.books.find(function(x){return x.id===currentBookId;});
    if(bk && bk.kbDir){ __readerKbBookId=bk.id; openOnlineBook(bk.kbDir,bk.title); } else toast("这本书没有在线书源");
  }
  else if(act==="lib-cat"){ libCatFilter = el.getAttribute("data-cat"); renderBooks(); }
  else if(act==="read-opt") aiReadOption(el.getAttribute("data-opt"));
  else if(act==="read-regen") regenReadOption();
  else if(act==="read-clear") clearReadOption();
  else if(act==="send-deep") sendDeepThink();
  else if(act==="copy-quote") copyQuote(+el.getAttribute("data-i"));
  else if(act==="bk-reading") bookAction("reading");
  else if(act==="bk-finished") bookAction("finished");
  else if(act==="bk-reread") bookAction("reread");
  else if(act==="bk-quotes") aiQuotes();
  else if(act==="bk-export") exportBookMD();
  else if(act==="bk-delete") deleteCurrentBook();
  else if(act==="searchAuthor") searchAuthor();
});

document.addEventListener("change", function(e){
  if(e.target && e.target.id === "bookPicker"){
    var v = parseInt(e.target.value, 10);
    if(v) openBook(v);
  }
});

/* ========== 显化成长台模块 ========== */

function _manBlank(){
  var d = {};
  for(var k in MAN_DEFAULTS){
    d[k] = (MAN_DEFAULTS[k] && typeof MAN_DEFAULTS[k] === "object") ? JSON.parse(JSON.stringify(MAN_DEFAULTS[k])) : MAN_DEFAULTS[k];
  }
  return d;
}

function loadManifest(){
  if(typeof MAN_DEFAULTS === "undefined"){
    MAN_DEFAULTS = {goals:[], script:[], sealed:false, sealedAt:"", cheque:null, gratitude:[], rehearsal:[], evidence:[], translator:[], freq:{}, freqDone:{}, freqCustom:[], diary:[], migEv:false};
  }
  var d = null;
  try{ d = JSON.parse(localStorage.getItem(MAN_KEY)); }catch(e){ d = null; }
  if(!d || typeof d !== "object") return _manBlank();
  for(var k in MAN_DEFAULTS){
    if(d[k] === undefined){
      d[k] = (MAN_DEFAULTS[k] && typeof MAN_DEFAULTS[k] === "object") ? JSON.parse(JSON.stringify(MAN_DEFAULTS[k])) : MAN_DEFAULTS[k];
    }
  }
  /* 一次性迁移：老版「今日感想 / 日记」→ 证据墙 */
  if(!d.migEv && (d.diary || []).length){
    var conv = d.diary.filter(function(x){ return x && x.text; })
      .map(function(x){ return {id:"ev-" + x.date, date:x.date, text:x.text, sub:""}; });
    d.evidence = (d.evidence || []).concat(conv);
    d.migEv = true;
    try{ localStorage.setItem(MAN_KEY, JSON.stringify(d)); }catch(e2){}
  }
  return d;
}
function saveManifest(data){ markLocalChange(); localStorage.setItem(MAN_KEY, JSON.stringify(data)); }

function todayStr(){
  var n = new Date();
  return n.getFullYear() + "-" + String(n.getMonth()+1).padStart(2,"0") + "-" + String(n.getDate()).padStart(2,"0");
}
function mYMD(dt){
  return dt.getFullYear() + "-" + String(dt.getMonth()+1).padStart(2,"0") + "-" + String(dt.getDate()).padStart(2,"0");
}
function mWD(dt){ return ["星期日","星期一","星期二","星期三","星期四","星期五","星期六"][dt.getDay()]; }
function mShort(s){ s = String(s || ""); return s.length >= 10 ? s.slice(5) : s; }
function mMoney(n){
  n = Math.round(parseFloat(n) || 0);
  return n.toLocaleString("en-US");
}
function mNextYear(t){
  var p = String(t || todayStr()).split("-");
  return (parseInt(p[0],10) + 1) + "-" + p[1] + "-" + p[2];
}
/* 阿拉伯数字 → 中文大写金额（肆万柒仟叁佰元整） */
function mCN(n){
  n = Math.round(Math.abs(parseFloat(n) || 0));
  if(!n) return "零元整";
  var DG = "零壹贰叁肆伍陆柒捌玖", POS = ["","拾","佰","仟"], UNIT = ["","万","亿","万亿"];
  function grp(g){
    var pos = 0, parts = [], zero = false;
    while(g > 0){
      var dg = g % 10;
      if(dg === 0){ if(parts.length) zero = true; }
      else {
        if(zero){ parts.push("零"); zero = false; }
        parts.push(DG.charAt(dg) + POS[pos]);
      }
      pos++; g = Math.floor(g / 10);
    }
    return parts.reverse().join("");
  }
  var groups = [], num = n;
  while(num > 0){ groups.push(num % 10000); num = Math.floor(num / 10000); }
  var s = "";
  for(var gi = groups.length - 1; gi >= 0; gi--){
    var g4 = groups[gi];
    if(g4 === 0){
      var higher = false;
      for(var h = gi - 1; h >= 0; h--){ if(groups[h] > 0){ higher = true; break; } }
      if(s && higher && s.charAt(s.length - 1) !== "零") s += "零";
      continue;
    }
    if(s && s.charAt(s.length - 1) !== "零" && g4 < 1000) s += "零";
    s += grp(g4) + UNIT[gi];
  }
  s = s.replace(/零+/g, "零").replace(/零$/, "");
  return s + "元整";
}
function setText(id, v){ var el = document.getElementById(id); if(el) el.textContent = v; }

/* 按关键词给剧本条目配 emoji */
function mEmoji(t){
  var s = String(t || "");
  if(/潜水|旅行|三亚|旅游|出国|海岛|海边|机票|环游/.test(s)) return "🏊";
  if(/房|家|装修|搬家|公寓|小屋/.test(s)) return "🏠";
  if(/钱|款|收入|奖金|年框|合作费|赚|薪|万|元/.test(s)) return "💰";
  if(/妈妈|爸爸|家人|父母|爱人|孩子|陪|带/.test(s)) return "🎁";
  if(/电脑|手机|相机|车|Mac|设备|装备|镜头/.test(s)) return "💻";
  if(/播客|视频|写作|出版|书|专辑|作品|公号|小红书|演讲/.test(s)) return "🎙";
  if(/跑|健身|瘦|健康|身体|马拉松|瑜伽/.test(s)) return "🏃";
  if(/学|考|证|英语|留学|读研|MBA/.test(s)) return "📚";
  if(/自信|平静|自由|勇敢|松弛|心态/.test(s)) return "🌿";
  return "🎬";
}
/* 高亮「」引文与 ¥ 金额 */
function mHl(s){
  s = esc(String(s || ""));
  s = s.replace(/「([^」]{1,40})」/g, '<em class="hl-q">「$1」</em>');
  s = s.replace(/¥\s?([0-9][0-9,\.]*)/g, '<em class="hl-num">¥$1</em>');
  return s;
}
/* 连续显化打卡天数：按有打卡记录的连续日期回溯 */
function mManSum(data){
  var freq = data.freq || {}, streak = 0, cur = new Date();
  while(freq[mYMD(cur)]){ streak++; cur.setDate(cur.getDate() - 1); }
  return streak;
}

function renderManifest(){
  var data = loadManifest();
  var streak = mManSum(data);
  setText("streakDays", streak);
  setText("freqStreak", streak);
  setText("chequeCount", (data.cheque && data.cheque.stamps) ? data.cheque.stamps.length : 0);
  setText("scriptCount", (data.script || []).length);
  setText("goalCount", (data.goals || []).length + " 条");
  renderGoals(data);
  renderCheque(data);
  renderChequeChart(data);
  renderScript(data);
  renderGratitude(data);
  renderEvidence(data);
  renderRehearsal(data, streak || 1);
  renderTranslator(data);
  renderFreq(data);
  renderMicroReview(data);
}

/* ---------- 我的目标（保留：进度 / 达成 / 放弃） ---------- */
function renderGoals(data){
  var list = document.getElementById("goalList");
  if(!list) return;
  if(data.goals.length === 0){
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:18px;font-size:13px">还没有目标<br>点右上角「＋ 添加目标」，记得写具体</div>';
    return;
  }
  var sorted = data.goals.slice().sort(function(a,b){ return (b.id||0)-(a.id||0); });
  list.innerHTML = sorted.map(function(g){
    var pct = Math.max(0, Math.min(100, parseInt(g.progress||0,10)));
    var st = g.status || "active";
    var statusText = {active:"进行中", done:"达成", drop:"已放弃"}[st] || "进行中";
    var statusColor = st==="done" ? "#2e7d32" : (st==="drop" ? "#999" : "var(--pink-deep)");
    return '<div class="inspire-item" style="'+(st==="done"?"opacity:.7":"")+'">'
      +'<div class="inspire-item-text">'+esc(g.text||"未命名目标")+(g.due?' <span style="color:var(--muted);font-size:12px">截止'+esc(g.due)+'</span>':'')+'</div>'
      +'<div style="height:6px;background:rgba(0,0,0,.08);border-radius:4px;margin:6px 0 4px;overflow:hidden"><div style="width:'+pct+'%;height:100%;background:linear-gradient(90deg,var(--pink-deep),#b48ed9)"></div></div>'
      +'<div class="inspire-item-meta"><span style="color:'+statusColor+'">'+statusText+' · '+pct+'%</span>'
      +'<span><button class="inspire-action-btn" style="font-size:12px;padding:2px 8px" onclick="bumpGoal('+g.id+')">+10%</button> '
      +'<button class="inspire-action-btn" style="font-size:12px;padding:2px 8px" onclick="markGoalDone('+g.id+')">达成</button> '
      +'<button class="inspire-action-btn" style="font-size:12px;padding:2px 8px" onclick="markGoalDrop('+g.id+')">放弃</button> '
      +'<button class="inspire-action-btn" style="font-size:12px;padding:2px 8px" onclick="editGoal('+g.id+')">改</button> '
      +'<button class="inspire-action-btn" style="font-size:12px;padding:2px 8px" onclick="deleteGoal('+g.id+')">删</button></span></div>'
      +'</div>';
  }).join("");
}

function showGoalEditor(id){
  var ed = document.getElementById("goalEditor");
  var title = document.getElementById("goalEditorTitle");
  if(ed) ed.style.display = "block";
  if(title) title.textContent = id ? "编辑目标" : "添加目标";
  var data = loadManifest();
  var g = id ? data.goals.find(function(x){ return x.id===id; }) : null;
  document.getElementById("goalText").value = g ? (g.text||"") : "";
  document.getElementById("goalDue").value = g ? (g.due||"") : "";
  document.getElementById("goalProgress").value = g ? (g.progress||0) : 0;
  document.getElementById("goalNote").value = g ? (g.note||"") : "";
  currentGoalId = id || null;
}
function hideGoalEditor(){ var ed=document.getElementById("goalEditor"); if(ed) ed.style.display="none"; currentGoalId=null; }

function saveGoal(){
  var text = (document.getElementById("goalText").value||"").trim();
  if(!text){ toast("请填写目标"); return; }
  var data = loadManifest();
  var id = currentGoalId;
  var rec;
  if(id){ rec = data.goals.find(function(x){ return x.id===id; }); if(!rec){ rec={id:id}; data.goals.push(rec); } }
  else { rec={id:Date.now()}; data.goals.push(rec); }
  rec.text = text;
  rec.due = document.getElementById("goalDue").value;
  rec.progress = Math.max(0, Math.min(100, parseInt(document.getElementById("goalProgress").value||"0",10)||0));
  rec.note = (document.getElementById("goalNote").value||"").trim();
  if(!id) rec.status = "active";
  saveManifest(data);
  hideGoalEditor();
  renderManifest();
  toast(id ? "已更新" : "目标已添加");
}
function editGoal(id){ showGoalEditor(id); }
function deleteGoal(id){
  showConfirm("确定删除这个目标？").then(function(ok){
    if(!ok) return;
    var data = loadManifest();
    data.goals = data.goals.filter(function(x){ return x.id!==id; });
    saveManifest(data);
    renderManifest();
    toast("已删除");
  });
}
function bumpGoal(id){
  var data = loadManifest();
  var g = data.goals.find(function(x){ return x.id===id; });
  if(!g) return;
  g.progress = Math.min(100, (parseInt(g.progress||0,10)||0) + 10);
  if(g.progress >= 100) g.status = "done";
  saveManifest(data);
  renderManifest();
}
function markGoalDone(id){ setGoalStatus(id, "done"); }
function markGoalDrop(id){ setGoalStatus(id, "drop"); }
function setGoalStatus(id, st){
  var data = loadManifest();
  var g = data.goals.find(function(x){ return x.id===id; });
  if(!g) return;
  g.status = st;
  if(st==="done") g.progress = 100;
  saveManifest(data);
  renderManifest();
  toast(st==="done" ? "目标达成！" : "已标记放弃");
}

/* ---------- 未来支票（仿真支票 + 重复的力量折线图） ---------- */
function renderCheque(data){
  var box = document.getElementById("chequeBox");
  if(!box) return;
  var c = data.cheque;
  var t = todayStr();
  var stamps = (c && c.stamps) ? c.stamps.slice() : [];
  var signedToday = stamps.indexOf(t) >= 0;
  var last = stamps.length ? stamps[stamps.length-1] : "";
  if(!c){
    box.innerHTML = '<div class="chq-empty">'
      + '<div class="chq-empty-em">🏦</div>'
      + '<div class="chq-empty-t">还没开出第一张未来支票</div>'
      + '<div class="chq-empty-s">写下一个「有零有整」的金额，每天签一次名——重复本身就是信心。</div>'
      + '<button class="mod-btn-primary" onclick="showChequeEditor()">🏦 开一张未来支票</button>'
      + '</div>';
    return;
  }
  var due = c.due || mNextYear(t);
  var no = c.no || ("No." + t.replace(/-/g,"").slice(2));
  box.innerHTML = '<div class="chq">'
    + '<div class="chq-top">'
    +   '<div class="chq-bank"><b>宇宙未来银行</b><span>UNIVERSE FUTURE BANK · 无上限额度</span></div>'
    +   '<div class="chq-meta"><span>票据号 ' + esc(no) + '</span><span>兑现日期 ' + esc(due) + '</span></div>'
    + '</div>'
    + '<div class="chq-rows">'
    +   '<div class="chq-field"><label>PAY TO 收款人</label><div class="chq-val" onclick="showChequeEditor()">' + esc(c.payee || "一年后的我自己") + '</div></div>'
    +   '<div class="chq-field"><label>用途</label><div class="chq-val">' + esc(c.purpose || "写给未来的我") + '</div></div>'
    +   '<div class="chq-field"><label>AMOUNT 金额（点我修改）</label><div class="chq-amt" onclick="showChequeEditor()">' + mMoney(c.amount) + '</div></div>'
    +   '<div class="chq-field"><label>大写金额</label><div class="chq-val">' + esc(mCN(c.amount)) + '</div></div>'
    + '</div>'
    + '<div class="chq-sign">'
    +   '<div class="chq-sig-l"><label>AUTHORIZED SIGNATURE 签名</label>'
    +     '<div class="chq-sig">' + (last ? '<span class="chq-sig-name">' + esc(c.signName || c.payee || "我") + '</span>' : '<span class="chq-sig-hint">还没有签过名</span>') + '</div>'
    +   '</div>'
    +   (last ? '<div class="chq-seal"><b>宇宙已盖章</b><span>MANIFESTED</span><i>' + esc(last) + '</i></div>' : '')
    + '</div>'
    + '<div class="chq-tip">💡 金额一定要有零有整——大脑不信整数，信细节</div>'
    + '<div class="chq-actions">'
    +   '<button class="mod-btn-primary" onclick="signCheque()">' + (signedToday ? '✅ 今日已盖章' : '✍️ 签下今日这张') + '</button>'
    +   '<button class="mod-btn-ghost" onclick="showChequeEditor()">✏️ 改支票</button>'
    +   '<span class="chq-count">已签名 <b>' + stamps.length + '</b> 次</span>'
    + '</div></div>';
}

function renderChequeChart(data){
  var box = document.getElementById("chequeChart");
  if(!box) return;
  var freq = data.freq || {};
  var N = 21, total = 0, pts = [], today = new Date();
  for(var i = N-1; i >= 0; i--){
    var d = new Date(today); d.setDate(today.getDate() - i);
    total += (freq[mYMD(d)] || 0);
    pts.push(total);
  }
  var max = Math.max(1, pts[pts.length-1] || 1);
  var W = 280, H = 108, PX = 8, PY = 12;
  var stepX = (W - PX*2) / (N - 1);
  function ax(i){ return PX + i*stepX; }
  function ay(v){ return H - PY - (v/max) * (H - PY*2); }
  var line = pts.map(function(v,i){ return (i ? "L" : "M") + ax(i).toFixed(1) + " " + ay(v).toFixed(1); }).join(" ");
  var area = line + " L" + ax(N-1).toFixed(1) + " " + (H-PY) + " L" + ax(0).toFixed(1) + " " + (H-PY) + " Z";
  box.innerHTML = '<div class="chq-chart-top"><span>近 3 周确定感</span><b>连续开票 ' + mManSum(data) + ' 天</b></div>'
    + '<svg class="chq-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">'
    +   '<defs><linearGradient id="chqGrad" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e84393" stop-opacity=".26"/>'
    +     '<stop offset="100%" stop-color="#e84393" stop-opacity="0"/>'
    +   '</linearGradient></defs>'
    +   '<path d="' + area + '" fill="url(#chqGrad)"/>'
    +   '<path d="' + line + '" fill="none" stroke="#e84393" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    +   '<circle cx="' + ax(N-1).toFixed(1) + '" cy="' + ay(pts[N-1]).toFixed(1) + '" r="3.6" fill="#fff" stroke="#e84393" stroke-width="2"/>'
    + '</svg>'
    + '<div class="chq-chart-x"><span>Day 1</span><span>Day ' + N + '</span></div>'
    + '<div class="chq-chart-hint">' + (total ? '每一次打卡，都在这条线上留下一格' : '今天先签一张支票，这条线就开始往上爬') + '</div>';
}

function showChequeEditor(){
  var data = loadManifest();
  var c = data.cheque || {amount:47300, payee:"一年后的我自己", due:mNextYear(todayStr()), purpose:"写给未来的我", stamps:[]};
  var amt = document.getElementById("chequeAmount");
  var pay = document.getElementById("chequePayee");
  var due = document.getElementById("chequeDue");
  var pur = document.getElementById("chequePurpose");
  var no  = document.getElementById("chequeNo");
  if(amt) amt.value = c.amount || "";
  if(pay) pay.value = c.payee || "";
  if(due) due.value = c.due || mNextYear(todayStr());
  if(pur) pur.value = c.purpose || "写给未来的我";
  if(no)  no.value  = c.no || "";
  var ed = document.getElementById("chequeEditor");
  if(ed) ed.style.display = "block";
}
function hideChequeEditor(){ var ed=document.getElementById("chequeEditor"); if(ed) ed.style.display="none"; }
function saveCheque(){
  var amt = parseFloat(document.getElementById("chequeAmount").value||"0")||0;
  var pay = (document.getElementById("chequePayee").value||"").trim() || "一年后的我自己";
  var due = document.getElementById("chequeDue").value || mNextYear(todayStr());
  var pur = (document.getElementById("chequePurpose").value||"").trim() || "写给未来的我";
  var no  = (document.getElementById("chequeNo").value||"").trim();
  if(amt <= 0){ toast("金额要大于 0"); return; }
  var data = loadManifest();
  if(!data.cheque) data.cheque = {stamps:[]};
  var stamps = data.cheque.stamps || [];
  data.cheque = {amount:amt, payee:pay, due:due, purpose:pur, no:no, signName:data.cheque.signName||pay, stamps:stamps};
  saveManifest(data);
  hideChequeEditor();
  renderManifest();
  toast("支票已更新 🏦");
}
function signCheque(){
  var data = loadManifest();
  if(!data.cheque) data.cheque = {amount:47300, payee:"一年后的我自己", due:mNextYear(todayStr()), purpose:"写给未来的我", stamps:[]};
  if(!data.cheque.stamps) data.cheque.stamps = [];
  if(!data.cheque.signName) data.cheque.signName = data.cheque.payee || "我";
  var t = todayStr();
  if(data.cheque.stamps.indexOf(t) < 0) data.cheque.stamps.push(t);
  saveManifest(data);
  bumpFreq(t, "cheque");
  renderManifest();
  toast("今日已盖章 ✍️ 重复到账");
}

/* ---------- 人生剧本（写完 → 一键封存 → 模糊） ---------- */
function renderScript(data){
  var list = document.getElementById("scriptList");
  var badge = document.getElementById("scriptBadge");
  var addWrap = document.getElementById("scriptAddWrap");
  if(!list) return;
  var items = data.script || [];
  var sealed = !!data.sealed;
  if(badge){
    badge.textContent = sealed ? '🔒 已封存 · 宇宙排片中' : '✍️ 撰写中 · 未封存';
    badge.className = "m-badge" + (sealed ? " sealed" : "");
  }
  if(addWrap) addWrap.style.display = sealed ? "none" : "block";
  if(!items.length){
    list.innerHTML = '<div class="script-empty">剧本还是空的。写下 3～6 件「已经发生」的具体画面——别写「变有钱」，写「收到一笔 47,300 元的项目款」。</div>';
    return;
  }
  list.innerHTML = items.map(function(it){
    return '<div class="script-item' + (sealed ? " blur" : "") + '">'
      + '<span class="sc-em">' + esc(it.em || "🎬") + '</span>'
      + '<span class="sc-t">' + esc(it.text) + '</span>'
      + (sealed ? '' : '<button class="sc-x" onclick="delScriptItem(' + it.id + ')">✕</button>')
      + '</div>';
  }).join("");
  if(sealed){
    list.innerHTML += '<div class="script-sealed-box">'
      + '<div class="ssb-t">🎬 剧本已封存 · 宇宙正在排片</div>'
      + '<div class="ssb-s">解锁唯一条件：右侧每天生成感恩日记，把剧本读成「已经发生」</div>'
      + '<button class="mod-btn-ghost" onclick="unsealScript()">🔓 打开剧本（建议一年后再开）</button>'
      + '</div>';
  }
}
function addScriptItem(){
  var inp = document.getElementById("scriptInput");
  var text = ((inp && inp.value) || "").trim();
  if(!text){ toast("写一件想做成的具体的事"); return; }
  var data = loadManifest();
  if(data.sealed){ toast("剧本已封存，先打开再改"); return; }
  data.script = data.script || [];
  data.script.push({id:Date.now(), text:text, em:mEmoji(text)});
  saveManifest(data);
  if(inp) inp.value = "";
  renderManifest();
  toast("已加进剧本 🎬");
}
function delScriptItem(id){
  var data = loadManifest();
  data.script = (data.script || []).filter(function(x){ return x.id !== id; });
  saveManifest(data);
  renderManifest();
  toast("已删掉这一场戏");
}
function sealScript(){
  var data = loadManifest();
  if(!(data.script || []).length){ toast("剧本还是空的，先写几件具体的事"); return; }
  showConfirm("封存后清单会变模糊、不能再改——这是刻意设计，防止反复查看反而生疑。确定封存？").then(function(ok){
    if(!ok) return;
    var d2 = loadManifest();
    d2.sealed = true;
    d2.sealedAt = todayStr();
    saveManifest(d2);
    renderManifest();
    toast("剧本已封存 🔒 交给每天的排练");
  });
}
function unsealScript(){
  showConfirm("打开剧本意味着你会反复看到它——确认要看吗？").then(function(ok){
    if(!ok) return;
    var d = loadManifest();
    d.sealed = false;
    saveManifest(d);
    renderManifest();
    toast("已打开剧本");
  });
}

/* ---------- 今日感恩日记（AI 代笔 · 每天一次） ---------- */
function renderGratitude(data){
  var box = document.getElementById("gratitudeBox");
  var wrap = document.getElementById("gratBtnWrap");
  if(!box) return;
  var t = todayStr(), d = new Date();
  var g = (data.gratitude || []).find(function(x){ return x.date === t; });
  if(g){
    var ps = String(g.text || "").split(/\n+/).filter(function(x){ return x.trim(); });
    box.innerHTML = '<div class="grat-letter">'
      + '<div class="grat-date">📅 ' + esc(t.replace(/-/g,".")) + ' · ' + mWD(d) + ' · 天气晴</div>'
      + ps.map(function(p){ return '<p class="grat-p">' + mHl(p) + '</p>'; }).join("")
      + '<div class="grat-sign">—— 写给未来的我，也写给正在读出声的你 🔔</div>'
      + '</div>';
    if(wrap) wrap.innerHTML = '<div class="grat-done">🌙 今天的日记已生成 · 明天再来</div><button class="mod-btn-ghost" onclick="clearGratitudeToday()">清除今日</button>';
    return;
  }
  if(!data.sealed){
    box.innerHTML = '<div class="grat-lock"><span>🔒</span>剧本还没封存<div class="gl-s">先写剧本、封存，再让 AI 把未来念给你听</div></div>';
    if(wrap) wrap.innerHTML = '<button class="mod-btn-warm" style="opacity:.55;cursor:not-allowed" onclick="toast(\'先封存剧本，再生成日记\')">🌙 生成今日感恩日记</button>';
    return;
  }
  box.innerHTML = '<div class="grat-wait">AI 会从你封存的剧本里取 2～3 件事，用「已经发生的今天」的口吻，把时间、金额、别人说的话都写具体。点下面这颗按钮。</div>';
  if(wrap) wrap.innerHTML = '<button class="mod-btn-warm" onclick="aiGratitude()">🌙 生成今日感恩日记</button>';
}
function aiGratitude(){
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var data = loadManifest();
  if(!data.sealed){ toast("先封存剧本，再生成日记"); return; }
  var t = todayStr(), d = new Date();
  var items = (data.script || []).map(function(x){ return x.text; });
  var box = document.getElementById("gratitudeBox");
  if(box) box.innerHTML = '<div class="grat-wait">AI 正在取景…</div>';
  var sys = "你是「人生剧本排练员」。用户已封存一份未来剧本，你要以『已经发生的今天』的口吻写一篇第一人称排练日记。"
    + "硬性要求：① 全篇用完成式/过去时，禁止任何将来时；② 从剧本里挑 2～3 条，自然融进具体场景（地点、时间、一个感官细节、一句别人说的话）；"
    + "③ 至少出现一次带零有整的金额，写成「¥24,590」这种带千分位的格式；④ 4～6 个短段落，每段一行，段与段之间用换行分隔；"
    + "⑤ 把剧本原句用「」包起来，并加粗到自然；⑥ 不要标题、不要解释、不要 markdown 记号、不要引号包裹整段。"
    + (c.persona ? ("\n\n【关于服务对象】" + c.persona) : "");
  var user = "我封存的剧本：\n" + items.map(function(x,i){ return (i+1) + ". " + x; }).join("\n")
    + "\n\n今天是 " + t + " " + mWD(d) + "。请直接输出今天的日记正文。";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 35).then(function(res){
    var text = (res.content || "").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"").replace(/^\s+|\s+$/g,"");
    if(!text){ throw new Error("AI 返回为空"); }
    var data2 = loadManifest();
    data2.gratitude = data2.gratitude || [];
    var gg = data2.gratitude.find(function(x){ return x.date === t; });
    if(!gg){ gg = {date:t, id:t}; data2.gratitude.push(gg); }
    gg.text = text.slice(0, 1200);
    saveManifest(data2);
    bumpFreq(t, "gratitude");
    renderManifest();
    toast("今日日记已生成 🌙 大声读出来");
  }).catch(function(err){
    if(box) box.innerHTML = '<div class="grat-wait" style="color:#e74c3c">生成失败：' + esc(err.message || "") + '</div>';
  });
}

/* ---------- 证据墙（只记已经发生的好事） ---------- */
function renderEvidence(data){
  var list = document.getElementById("evidenceWall");
  if(!list) return;
  var arr = (data.evidence || []).slice().sort(function(a,b){
    return String(b.date||"").localeCompare(String(a.date||"")) || ((b.id||0) - (a.id||0));
  });
  if(!arr.length){
    list.innerHTML = '<div class="ev-empty">这里只记「已经发生的好事」。记下第一笔，让证据开始积累。</div>';
    return;
  }
  list.innerHTML = arr.map(function(e){
    return '<div class="ev-item"><span class="ev-date">' + esc(mShort(e.date)) + '</span>'
      + '<div class="ev-body"><div class="ev-t">' + esc(e.text) + '</div>'
      + (e.sub ? '<div class="ev-s">' + esc(e.sub) + '</div>' : '')
      + '</div><button class="ev-x" onclick="delEvidence(' + e.id + ')">✕</button></div>';
  }).join("");
}
function addEvidence(){
  var inp = document.getElementById("evidenceInput");
  var raw = ((inp && inp.value) || "").trim();
  if(!raw){ toast("写下刚发生的一件好事"); return; }
  var parts = raw.split(/[｜|]/);
  var data = loadManifest();
  data.evidence = data.evidence || [];
  data.evidence.unshift({id:Date.now(), date:todayStr(), text:(parts[0]||"").trim(), sub:(parts[1]||"").trim()});
  saveManifest(data);
  if(inp) inp.value = "";
  renderManifest();
  toast("已记进证据墙 🏆");
}
function delEvidence(id){
  var data = loadManifest();
  data.evidence = (data.evidence || []).filter(function(x){ return x.id !== id; });
  saveManifest(data);
  renderManifest();
  toast("已删除");
}

/* ---------- 每日排练（带感官细节的场景脚本） ---------- */
function renderRehearsal(data, dayN){
  var box = document.getElementById("rehearsalBox");
  var dayEl = document.getElementById("rehDay");
  var wrap = document.getElementById("rehBtnWrap");
  if(!box) return;
  if(dayEl) dayEl.textContent = String(dayN || 1);
  var t = todayStr();
  var r = (data.rehearsal || []).find(function(x){ return x.date === t; });
  if(r && r.text){
    box.innerHTML = '<div class="reh-title">今晚的剧本场景：' + esc(r.title || "推开那扇门") + '</div>'
      + String(r.text).split(/\n+/).filter(function(x){ return x.trim(); })
          .map(function(p){ return '<p class="reh-p">' + mHl(p) + '</p>'; }).join("");
    if(wrap) wrap.innerHTML = '<button class="mod-btn-dim" onclick="aiRehearsal()">🔁 换一个今晚的场景</button><button class="mod-btn-ghost" onclick="clearRehearsalToday()">清除今日</button>';
  } else {
    box.innerHTML = '<div class="reh-wait">' + (data.sealed
      ? '闭眼前，让 AI 按你的剧本给你造今晚的场景：有温度、有声音、有一句你会对自己说的话。'
      : '先封存剧本，再让 AI 按剧本给你造今晚的场景。') + '</div>';
    if(wrap) wrap.innerHTML = '<button class="mod-btn-dim" onclick="aiRehearsal()">🌙 生成今晚的排练场景</button>';
  }
}
function aiRehearsal(){
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var data = loadManifest();
  if(!data.sealed){ toast("先封存剧本，再生成排练场景"); return; }
  var t = todayStr();
  var items = (data.script || []).map(function(x){ return x.text; });
  var box = document.getElementById("rehearsalBox");
  if(box) box.innerHTML = '<div class="reh-wait">AI 正在写今晚的场景…</div>';
  var sys = "你是运动员式的「想象训练」教练。请按用户的剧本，写一个今晚可以闭眼预演 5 分钟的场景脚本。"
    + "硬性要求：① 第二人称「你」，现在时，像正在发生；② 必须有 3 个以上具体感官细节（温度、声音、气味、触感、光线）；③ 出现 1～2 个剧本里的具体物件或数字；"
    + "④ 3～5 个短句，一段写完，句间用中文分号或句号；⑤ 结尾一句是你会对自己说的话；⑥ 不要标题、不要解释、不要 markdown。"
    + (c.persona ? ("\n\n【关于服务对象】" + c.persona) : "");
  var user = "我的剧本：\n" + items.map(function(x,i){ return (i+1) + ". " + x; }).join("\n")
    + "\n\n今天是 " + t + "。请先输出一句场景标题（不超过 12 字），换行后再输出场景正文。";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 35).then(function(res){
    var txt = (res.content || "").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"").replace(/^\s+|\s+$/g,"");
    if(!txt){ throw new Error("AI 返回为空"); }
    var lines = txt.split(/\n+/).filter(function(x){ return x.trim(); });
    var title = lines.length > 1 ? lines[0].replace(/^[「『"]?|["』」]?$/g,"").replace(/^场景标题[:：]?/,"").slice(0,20) : "推开那扇门";
    var bodyArr = lines.length > 1 ? lines.slice(1) : lines;
    var data2 = loadManifest();
    data2.rehearsal = data2.rehearsal || [];
    var rr = data2.rehearsal.find(function(x){ return x.date === t; });
    if(!rr){ rr = {date:t, id:t}; data2.rehearsal.push(rr); }
    rr.title = title;
    rr.text = bodyArr.join("\n").slice(0, 600);
    saveManifest(data2);
    bumpFreq(t, "rehearsal");
    renderManifest();
    toast("今晚的排练场景好了 🌙");
  }).catch(function(err){
    if(box) box.innerHTML = '<div class="reh-wait" style="color:#e74c3c">生成失败：' + esc(err.message || "") + '</div>';
  });
}

/* ---------- 身份翻译器 ---------- */
function renderTranslator(data){
  var wall = document.getElementById("translatorWall");
  if(!wall) return;
  var arr = (data.translator || []).slice().reverse().slice(0, 8);
  if(!arr.length){ wall.innerHTML = '<div class="id-empty">把一句自我怀疑，翻译成笃定的身份陈述</div>'; return; }
  var clearBtn = arr.length ? '<div class="man-clear-row"><button class="inspire-action-btn" onclick="clearTranslator()">🗑️ 清空全部翻译</button></div>' : '';
  wall.innerHTML = clearBtn + arr.map(function(r){
    return '<div class="id-item"><button class="id-x" onclick="delTranslator(' + r.id + ')">✕</button><div class="id-from">' + esc(r.from || "") + '</div>'
      + '<div class="id-arrow">↓</div>'
      + '<div class="id-to">' + esc(r.to || "") + '</div></div>';
  }).join("");
}
function aiTranslate(){
  var inp = document.getElementById("translatorInput");
  var text = ((inp && inp.value) || "").trim();
  if(!text){ toast("写句话再翻译"); return; }
  var c = loadAIConfig();
  if(!(c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var wall = document.getElementById("translatorWall");
  if(wall) wall.innerHTML = '<div class="id-empty">翻译中…</div>';
  var sys = "你是身份翻译器。把用户一句带自我怀疑或负面的口头禅，改写成笃定、正向、第一人称的身份陈述（不是目标，是身份）。"
    + "例如「我想成为作家」→「我是一个每天都在写的人」。只输出改写后的这一句，不要解释、不要引号。";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:text}], 25).then(function(res){
    var to = (res.content || "").replace(/^["'「『]/,"").replace(/["'」』]$/,"").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"").replace(/^\s+|\s+$/g,"").slice(0,200);
    if(!to){ throw new Error("AI 返回为空"); }
    var data = loadManifest();
    data.translator = data.translator || [];
    data.translator.push({id:Date.now(), from:text, to:to});
    saveManifest(data);
    if(inp) inp.value = "";
    renderTranslator(data);
    toast("已转成身份陈述 ✨");
  }).catch(function(err){
    if(wall) wall.innerHTML = '<div class="id-empty" style="color:#e74c3c">失败：' + esc(err.message || "") + '</div>';
  });
}


function delTranslator(id){
  showConfirm("删除这条翻译？").then(function(ok){
    if(!ok) return;
    var data = loadManifest();
    data.translator = (data.translator || []).filter(function(x){ return x.id !== id; });
    saveManifest(data);
    renderManifest();
    toast("已删除");
  });
}
function clearTranslator(){
  showConfirm("清空全部翻译记录？").then(function(ok){
    if(!ok) return;
    var data = loadManifest();
    data.translator = [];
    saveManifest(data);
    renderManifest();
    toast("已清空");
  });
}
function clearRehearsalToday(){
  showConfirm("清除今晚的排练场景？清除后今晚可重新生成。").then(function(ok){
    if(!ok) return;
    var data = loadManifest();
    var t = todayStr();
    data.rehearsal = (data.rehearsal || []).filter(function(x){ return x.date !== t; });
    saveManifest(data);
    renderManifest();
    toast("已清除今日排练");
  });
}
function clearGratitudeToday(){
  showConfirm("清除今天的感恩日记？清除后今天可重新生成。").then(function(ok){
    if(!ok) return;
    var data = loadManifest();
    var t = todayStr();
    data.gratitude = (data.gratitude || []).filter(function(x){ return x.date !== t; });
    saveManifest(data);
    renderManifest();
    toast("已清除今日日记");
  });
}



/* ---------- 频率打卡（网格 + 最近 10 周热力图） ---------- */
function renderFreq(data){
  var grid = document.getElementById("freqGrid");
  var heat = document.getElementById("freqHeat");
  var t = todayStr();
  var doneToday = ((data.freqDone || {})[t]) || {};
  var custom = data.freqCustom || [];
  if(grid){
    var cells = FREQ_DEFAULTS.concat(custom.map(function(name){
      return {key:"c:" + name, em:"✨", name:name, sub:"工作台外完成 · 自己打勾", custom:true};
    }));
    grid.innerHTML = cells.map(function(it){
      var on = !!doneToday[it.key];
      return '<div class="freq-cell' + (on ? " on" : "") + '" onclick="toggleFreq(\'' + esc(it.key) + '\')">'
        + '<span class="fc-box">' + (on ? "✓" : "") + '</span>'
        + '<span class="fc-txt"><b>' + esc((it.em || "") + " " + it.name) + '</b><i>' + esc(it.sub) + '</i></span>'
        + (it.custom ? '<span class="fc-x" onclick="event.stopPropagation();delFreqCustom(\'' + esc(it.name) + '\')">✕</span>' : '')
        + '</div>';
    }).join("");
  }
  if(heat) heat.innerHTML = mHeat(data.freq || {}, 10);
}
function mHeat(freq, weeks){
  var today = new Date(); today.setHours(0,0,0,0);
  var end = new Date(today);
  end.setDate(end.getDate() + (6 - end.getDay()));
  var cols = [], w, d;
  for(w = weeks-1; w >= 0; w--){
    var cells = [];
    for(d = 0; d < 7; d++){
      var dt = new Date(end);
      dt.setDate(end.getDate() - w*7 - (6 - d));
      var ds = mYMD(dt);
      var v = freq[ds] || 0;
      var lv = v <= 0 ? 0 : (v <= 1 ? 1 : (v <= 2 ? 2 : (v <= 3 ? 3 : 4)));
      var cls = dt > today ? "ft" : ("fl" + lv);
      cells.push('<i class="' + cls + '" title="' + ds + '：' + v + ' 次"></i>');
    }
    cols.push('<span class="fweek">' + cells.join("") + '</span>');
  }
  return '<div class="fheat">' + cols.join("") + '</div>'
    + '<div class="fheat-lg"><span>少</span><i class="fl0"></i><i class="fl1"></i><i class="fl2"></i><i class="fl3"></i><i class="fl4"></i><span>多</span></div>';
}
function mRecomputeFreq(data){
  var t = todayStr();
  data.freq = data.freq || {};
  var n = Object.keys(((data.freqDone || {})[t]) || {}).length;
  if(n > 0) data.freq[t] = n; else delete data.freq[t];
  saveManifest(data);
}
function bumpFreq(dateStr, key){
  var data = loadManifest();
  data.freqDone = data.freqDone || {};
  data.freqDone[dateStr] = data.freqDone[dateStr] || {};
  if(key) data.freqDone[dateStr][key] = true;
  saveManifest(data);
  mRecomputeFreq(data);
}
function toggleFreq(key){
  var data = loadManifest();
  var t = todayStr();
  data.freqDone = data.freqDone || {};
  data.freqDone[t] = data.freqDone[t] || {};
  if(data.freqDone[t][key]) delete data.freqDone[t][key];
  else data.freqDone[t][key] = true;
  saveManifest(data);
  mRecomputeFreq(data);
  renderManifest();
}
function addFreqCustom(){
  var inp = document.getElementById("freqInput");
  var name = ((inp && inp.value) || "").trim();
  if(!name){ toast("先写一个想记录的行为"); return; }
  var data = loadManifest();
  data.freqCustom = data.freqCustom || [];
  if(data.freqCustom.indexOf(name) < 0) data.freqCustom.push(name);
  saveManifest(data);
  if(inp) inp.value = "";
  renderManifest();
  toast("已加入打卡项 ✨");
}
function delFreqCustom(name){
  var data = loadManifest();
  data.freqCustom = (data.freqCustom || []).filter(function(x){ return x !== name; });
  var t = todayStr();
  if(data.freqDone && data.freqDone[t]) delete data.freqDone[t]["c:" + name];
  saveManifest(data);
  mRecomputeFreq(data);
  renderManifest();
  toast("已删除这一项");
}

/* ========== 本地电子书阅读器（不持久化，选文件即读）========== */
var __readerBook=null, __readerRend=null, __readerUrl=null;
/* 阅读偏好（仅本机，不进云同步）：字号 px / 主题 light|sepia|dark */
var READER_PREFS_KEY="weh_reader_prefs_v1";
var _readerPrefs={font:18, theme:"light"};
try{ var _rp=JSON.parse(localStorage.getItem(READER_PREFS_KEY)); if(_rp) _readerPrefs={font:_rp.font||18, theme:_rp.theme||"light"}; }catch(e){}
var _readerSeeking=false;
function openLocalBookPicker(){ __readerKbBookId=null; var f=document.getElementById("readerFile"); if(f) f.click(); }
function setReaderPct(p){
  var e=document.getElementById("readerPct"); if(e) e.textContent=p+"%";
  var s=document.getElementById("readerSeek");
  if(s && !_readerSeeking){ s.value=Math.max(0,Math.min(100,p)); }
}
function _readerSavePrefs(){ try{ localStorage.setItem(READER_PREFS_KEY, JSON.stringify(_readerPrefs)); }catch(e){} }
function _readerApplyTheme(){
  if(!__readerRend || !__readerRend.themes) return;
  var th=_readerPrefs.theme;
  var cfg = th==="dark"  ? {bg:"#1a1a1a",fg:"#ddd",sel:"🌙 夜间"}
          : th==="sepia" ? {bg:"#f5ecd9",fg:"#3b2f1e",sel:"🌗 护眼"}
          :                {bg:"#ffffff",fg:"#222222",sel:"☀️ 明亮"};
  try{
    __readerRend.themes.override("background-color",cfg.bg);
    __readerRend.themes.override("color",cfg.fg);
    __readerRend.themes.fontSize(_readerPrefs.font+"px");
    var b=document.getElementById("readerThemeBtn"); if(b) b.textContent=cfg.sel;
  }catch(e){}
}
function _readerBuildToc(){
  var box=document.getElementById("readerTocList");
  if(!box) return;
  box.innerHTML="";
  var toc = (__readerBook && __readerBook.navigation && __readerBook.navigation.toc) || [];
  if(!toc.length){ box.innerHTML='<div style="padding:14px;color:var(--muted);font-size:13px">这本书没有目录</div>'; return; }
  function walk(items, depth){
    items.forEach(function(it){
      var d=document.createElement("div");
      d.className="rt-item"; d.style.paddingLeft=(12+depth*16)+"px";
      d.textContent=(depth?"└ ":"")+(it.label||"章节");
      d.addEventListener("click",function(){ if(__readerRend){ try{ __readerRend.display(it.href); }catch(e){} } document.getElementById("readerToc").style.display="none"; });
      box.appendChild(d);
      if(it.subitems && it.subitems.length) walk(it.subitems, depth+1);
    });
  }
  walk(toc,0);
}
function epubPrev(){ if(__readerRend) __readerRend.prev(); }
function epubNext(){ if(__readerRend) __readerRend.next(); }
/* 公共：把当前 __readerBook 渲染进阅读器（本地文件 / 在线解包目录共用） */
function renderReaderBook(){
  var mount=document.getElementById("readerMount");
  if(!mount || !__readerBook) return;
  if(typeof ePub!=="function"){ mount.innerHTML='<div style="padding:20px;color:#b00">阅读引擎未加载（epub.js 缺失）</div>'; return; }
  try{
    __readerRend=__readerBook.renderTo(mount,{width:"100%",height:"100%",spread:"none",flow:"paginated"});
    __readerRend.on("relocated",function(loc){
      try{
        var p=Math.round((loc.start.percentage||0)*100);
        var stored=0;
        if(__readerKbBookId){ var _bk=loadBooks().books.find(function(x){return x.id===__readerKbBookId;}); stored=_bk?(parseInt(_bk.progress||0,10)||0):0; }
        setReaderPct(Math.max(p,stored)); _kbSaveProgress(p);
        if(__readerKbBookId && loc.start.cfi) _kbSaveCfi(loc.start.cfi);
      }catch(e){}
    });
    var d=__readerRend.display();
    var restore = function(){
      _readerApplyTheme();
      _readerBuildToc();
      // 生成 locations 以支持进度条按百分比跳转（600 字一个分段）
      try{ if(__readerBook.locations && !__readerBook.locations.length()) __readerBook.locations.generate(600); }catch(e){}
      if(__readerKbBookId){
        var dd=loadBooks().books.find(function(x){return x.id===__readerKbBookId;});
        if(dd && dd.kbCfi){ try{ __readerRend.display(dd.kbCfi); }catch(e){} }
      }
    };
    if(d && typeof d.then==="function") d.then(restore).catch(restore); else restore();
  }catch(e){ mount.innerHTML='<div style="padding:20px;color:#b00">EPUB 打开失败：'+((e&&e.message)||e)+'</div>'; }
}
/* 保存精确阅读位置（CFI），与百分比分开存，避免目录章节 0% 丢位置 */
function _kbSaveCfi(cfi){
  if(!__readerKbBookId || !cfi) return;
  var d=loadBooks(), b=d.books.find(function(x){return x.id===__readerKbBookId;});
  if(!b || b.kbCfi===cfi) return;
  b.kbCfi=cfi; saveBooks(d);
}
/* 从知识库解包目录打开：epub.js 对无扩展名路径走 directory 模式，直接 fetch 静态文件 */
function openOnlineBook(dir, title){
  if(!dir){ toast("这本书没有在线书源"); return; }
  var shelfBook = _kbEnsureShelfBook(dir, title);
  __readerKbBookId = shelfBook.id;
  setReaderPct(parseInt(shelfBook.progress||0,10)||0);
  var modal=document.getElementById("bookReader"), titleEl=document.getElementById("readerTitle");
  var mount=document.getElementById("readerMount"), pdf=document.getElementById("readerPdf");
  if(!modal||!mount||!pdf) return;
  if(titleEl) titleEl.textContent="📖 "+(title||"在线电子书");
  modal.style.display="flex";
  mount.innerHTML=""; mount.style.display="block"; pdf.style.display="none"; pdf.src="";
  if(__readerUrl){ try{URL.revokeObjectURL(__readerUrl);}catch(e){} __readerUrl=null; }
  if(__readerRend){ try{__readerRend.destroy();}catch(e){} __readerRend=null; }
  __readerBook=null;
  if(typeof ePub!=="function"){ mount.innerHTML='<div style="padding:20px;color:#b00">阅读引擎未加载（epub.js 缺失）</div>'; return; }
  try{
    __readerBook=ePub(dir);
    renderReaderBook();
  }catch(e){ mount.innerHTML='<div style="padding:20px;color:#b00">EPUB 打开失败：'+((e&&e.message)||e)+'</div>'; }
}
function closeReader(){
  var modal=document.getElementById("bookReader"), mount=document.getElementById("readerMount"), pdf=document.getElementById("readerPdf");
  var toc=document.getElementById("readerToc"); if(toc) toc.style.display="none";
  if(modal) modal.style.display="none";
  if(mount) mount.innerHTML="";
  if(pdf){ pdf.src=""; pdf.style.display="none"; }
  if(__readerUrl){ try{URL.revokeObjectURL(__readerUrl);}catch(e){} __readerUrl=null; }
  if(__readerRend){ try{__readerRend.destroy();}catch(e){} __readerRend=null; }
  __readerBook=null;
}
function handleLocalBookFile(file){
  if(!file) return;
  __readerKbBookId=null;
  var name=file.name||"本地电子书", ext=(name.split(".").pop()||"").toLowerCase();
  var modal=document.getElementById("bookReader"), title=document.getElementById("readerTitle");
  var mount=document.getElementById("readerMount"), pdf=document.getElementById("readerPdf");
  if(title) title.textContent="📖 "+name;
  if(modal) modal.style.display="flex";
  mount.innerHTML=""; mount.style.display="none"; pdf.style.display="none"; pdf.src="";
  if(__readerUrl){ try{URL.revokeObjectURL(__readerUrl);}catch(e){} __readerUrl=null; }
  __readerBook=null; __readerRend=null;
  if(ext==="pdf"){
    __readerUrl=URL.createObjectURL(file); pdf.src=__readerUrl; pdf.style.display="block"; setReaderPct(0);
  } else if(ext==="epub"){
    mount.style.display="block";
    try{
      if(typeof ePub!=="function"){ mount.innerHTML='<div style="padding:20px;color:#b00">阅读引擎未加载（epub.js 缺失）</div>'; return; }
      __readerBook=ePub(file);
      renderReaderBook();
    }catch(e){ mount.innerHTML='<div style="padding:20px;color:#b00">EPUB 打开失败：'+((e&&e.message)||e)+'</div>'; }
  } else {
    mount.style.display="block";
    mount.innerHTML='<div style="padding:20px;color:#b00">只支持 .epub / .pdf 文件</div>';
  }
}
(function(){
  var f=document.getElementById("readerFile");
  if(f) f.addEventListener("change",function(){ handleLocalBookFile(this.files&&this.files[0]); this.value=""; });
  var c=document.getElementById("readerClose"); if(c) c.addEventListener("click",closeReader);
  var pv=document.getElementById("readerPrev"); if(pv) pv.addEventListener("click",epubPrev);
  var nx=document.getElementById("readerNext"); if(nx) nx.addEventListener("click",epubNext);
  var fd=document.getElementById("readerFontDown"); if(fd) fd.addEventListener("click",function(){
    _readerPrefs.font=Math.max(12,_readerPrefs.font-2); _readerSavePrefs(); _readerApplyTheme();
  });
  var fu=document.getElementById("readerFontUp"); if(fu) fu.addEventListener("click",function(){
    _readerPrefs.font=Math.min(32,_readerPrefs.font+2); _readerSavePrefs(); _readerApplyTheme();
  });
  var tb=document.getElementById("readerThemeBtn"); if(tb) tb.addEventListener("click",function(){
    var order=["light","sepia","dark"], i=order.indexOf(_readerPrefs.theme);
    _readerPrefs.theme=order[(i+1)%order.length]; _readerSavePrefs(); _readerApplyTheme();
  });
  var tgb=document.getElementById("readerTocBtn"); if(tgb) tgb.addEventListener("click",function(){
    var p=document.getElementById("readerToc"); if(!p) return;
    if(p.style.display==="none"){ _readerBuildToc(); p.style.display="block"; } else p.style.display="none";
  });
  var tgc=document.getElementById("readerTocClose"); if(tgc) tgc.addEventListener("click",function(){
    var p=document.getElementById("readerToc"); if(p) p.style.display="none";
  });
  var sk=document.getElementById("readerSeek"); if(sk){
    sk.addEventListener("mousedown",function(){ _readerSeeking=true; });
    sk.addEventListener("touchstart",function(){ _readerSeeking=true; },{passive:true});
    sk.addEventListener("change",function(){
      _readerSeeking=false;
      if(!__readerRend || !__readerBook) return;
      var pct=parseFloat(this.value)/100;
      try{
        if(__readerBook.locations && __readerBook.locations.length()) __readerRend.display(pct);
        else toast("目录加载中，稍后再试");
      }catch(e){}
    });
  }
})();


/* ========== 💗 身心小记（仅本机，不进云同步）========== */
var _slDraft = {sleep:0, energy:0, mood:0, period:"none", sleepHours:"", sleepQuality:0, exerciseType:"", exerciseMinutes:""};
function loadSelfLog(){
  try{
    var d = JSON.parse(localStorage.getItem(SELFLOG_KEY));
    if(!d) return {entries:[], recipes:[]};
    if(!d.entries) d.entries = [];
    if(!d.recipes) d.recipes = [];
    d.entries.forEach(function(x){ if(!x.id) x.id = "sl_"+x.date; });
    d.recipes.forEach(function(x,i){ if(!x.id) x.id = "r_"+Date.now()+"_"+i; });
    return d;
  }catch(e){ return {entries:[], recipes:[]}; }
}
function saveSelfLog(data){ localStorage.setItem(SELFLOG_KEY, JSON.stringify(data)); markLocalChange(); }
function slToday(){ var t=new Date(); return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"); }

/* ---------- 每日微复盘（轻量决策日志，每天一条） ---------- */
function renderMicroReview(data){
  var box = document.getElementById("microReviewList");
  if(!box) return;
  var list = (data.microReviews || []).slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); }).slice(0,7);
  if(list.length === 0){
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:14px;font-size:13px">还没有复盘<br>今天做了什么、感受如何？写两句</div>';
    return;
  }
  box.innerHTML = list.map(function(r){
    return '<div class="inspire-item">'
      + '<div class="inspire-item-text"><b>' + esc(r.date||"") + '</b>' + (r.did ? '<div>▶ ' + esc(r.did) + '</div>' : "") + (r.feel ? '<div>💭 ' + esc(r.feel) + '</div>' : "") + '</div>'
      + '<div class="inspire-item-meta"><button class="inspire-action-btn" style="font-size:12px;padding:2px 8px" onclick="delMicroReview(\'' + esc(r.id) + '\')">删</button></div>'
      + '</div>';
  }).join("");
}
function saveMicroReview(){
  var didEl = document.getElementById("microDid");
  var feelEl = document.getElementById("microFeel");
  var did = (didEl.value || "").trim();
  var feel = (feelEl.value || "").trim();
  if(!did && !feel){ toast("先写点什么～"); return; }
  var data = loadManifest();
  data.microReviews = data.microReviews || [];
  var t = todayStr();
  var id = "mr_" + t;
  var idx = -1;
  for(var i=0;i<data.microReviews.length;i++){ if(data.microReviews[i].id === id){ idx = i; break; } }
  var rec = {id:id, date:t, did:did, feel:feel};
  if(idx >= 0) data.microReviews[idx] = rec; else data.microReviews.unshift(rec);
  if(data.microReviews.length > 60) data.microReviews = data.microReviews.slice(0,60);
  saveManifest(data);
  didEl.value = ""; feelEl.value = "";
  renderManifest();
  toast(idx >= 0 ? "已更新今日复盘 ✏️" : "已保存今日复盘 📝");
}
function delMicroReview(id){
  var data = loadManifest();
  data.microReviews = (data.microReviews || []).filter(function(x){ return x.id !== id; });
  saveManifest(data);
  renderManifest();
}
function renderSelfLog(){
  var form = document.getElementById("selflogForm"); if(!form) return;
  var data = loadSelfLog();
  var t = slToday();
  var e = (data.entries||[]).find(function(x){ return x.date===t; });
  if(e){
    _slDraft = {sleep:e.sleep||0, energy:e.energy||0, mood:e.mood||0, period:e.period||"none",
      sleepHours: (e.sleepHours!=null?e.sleepHours:""), sleepQuality:e.sleepQuality||0,
      exerciseType: e.exerciseType||e.exercise||"", exerciseMinutes: (e.exerciseMinutes!=null?e.exerciseMinutes:"")};
  } else {
    _slDraft = {sleep:0, energy:0, mood:0, period:"none", sleepHours:"", sleepQuality:0, exerciseType:"", exerciseMinutes:""};
  }
  buildScore("slSleep","sleep");
  buildScore("slEnergy","energy");
  buildScore("slMood","mood");
  buildScore("slSleepQuality","sleepQuality");
  buildPeriod("slPeriod");
  document.getElementById("slSleepHours").value = _slDraft.sleepHours;
  document.getElementById("slExerciseType").value = _slDraft.exerciseType;
  document.getElementById("slExerciseMinutes").value = _slDraft.exerciseMinutes;
  document.getElementById("slNote").value = e ? (e.note||"") : "";
  renderSelfLogList();
  renderRecipes();
  renderSelfCharts();
  renderTodayInsight();
  renderSelfStreak();
  checkSelfLogAlerts();
}

/* ===== 近况：结构化渲染 + 编辑 / 删除 / 复制 / 导出 / 补记（2026-11-11） ===== */
var _slPage = 1;            /* 当前页码，每页 30 条，点「加载更多」递增 */
var _slExpanded = {};       /* 已展开全文的记录 key，列表重绘后保持展开状态 */
var _slUndo = null;         /* 删除撤销：{entry, bar, timer} */
function _slEntryKey(x){ return x.id || ("sl_" + x.date); }
function _slScore(v){ return (v==null||v===""||v===0||v==="-") ? "—" : String(v); }
function _slBadge(label, val, cls){
  if(val==null||val==="") return "";
  return '<span class="sl-badge'+(cls?(" "+cls):"")+'"><i>'+esc(label)+'</i><b>'+esc(String(val))+'</b></span>';
}
function _slBadges(x){
  var out = "";
  out += _slBadge("睡眠", _slScore(x.sleep));
  if(x.sleepHours!=null && x.sleepHours!=="") out += _slBadge("睡眠时长", x.sleepHours+"h");
  out += _slBadge("睡眠质量", _slScore(x.sleepQuality));
  out += _slBadge("精力", _slScore(x.energy));
  out += _slBadge("情绪", _slScore(x.mood));
  var exT = x.exerciseType||x.exercise||"";
  if(exT) out += _slBadge("运动", exT + ((x.exerciseMinutes!=null&&x.exerciseMinutes!=="")?(" · "+x.exerciseMinutes+"分钟"):""), "is-wide");
  var pm = {"premen":"经前","men":"经期","postmen":"经后"}[x.period];
  if(pm) out += _slBadge("生理期", pm);
  return out;
}
function _slPlain(x){
  var parts = [];
  parts.push("睡眠 "+_slScore(x.sleep));
  if(x.sleepHours!=null&&x.sleepHours!=="") parts.push("睡眠时长 "+x.sleepHours+"h");
  parts.push("睡眠质量 "+_slScore(x.sleepQuality));
  parts.push("精力 "+_slScore(x.energy));
  parts.push("情绪 "+_slScore(x.mood));
  var exT = x.exerciseType||x.exercise||"";
  if(exT) parts.push("运动 "+exT+((x.exerciseMinutes!=null&&x.exerciseMinutes!=="")?(" "+x.exerciseMinutes+"分钟"):""));
  var pm = {"premen":"经前","men":"经期","postmen":"经后"}[x.period];
  if(pm) parts.push("生理期 "+pm);
  return parts.join(" · ");
}
function _slEntryText(x){
  return x.date+"\n"+_slPlain(x)+"\n\n"+((x.note||"").trim()||"（无文字）");
}
/* 编辑/删除/补记/存灵感后：只刷新派生视图，不重建今日表单。
   否则会把用户正在填、还没保存的今日草稿一起冲掉（2026-11-11 复盘修）。
   只有当改动正好落在「今天」时，才走完整 renderSelfLog() 让今日表单同步。 */
function _slRefreshAfterMutation(dateAffected){
  if(dateAffected === slToday()){ renderSelfLog(); return; }
  renderSelfLogList();
  renderSelfCharts();
  renderTodayInsight();
  renderSelfStreak();
  checkSelfLogAlerts();
}
function renderSelfLogList(){
  var list = document.getElementById("selflogList"); if(!list) return;
  var data = loadSelfLog();
  var arr = (data.entries||[]).slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); });
  var total = arr.length;
  var fEl = document.getElementById("selflogFilter"), sEl = document.getElementById("selflogSearch");
  var f = fEl ? fEl.value : "all", q = sEl ? (sEl.value||"").trim().toLowerCase() : "";
  var shown = arr.filter(function(x){
    if(f==="note" && !(x.note||"").trim()) return false;
    if(f==="exercise" && !(x.exerciseType||x.exercise||"")) return false;
    if(q){
      var hay = (String(x.date)+" "+(x.note||"")+" "+(x.exerciseType||x.exercise||"")).toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
  var c = document.getElementById("selflogCount");
  if(c) c.textContent = total ? ((shown.length!==total) ? (shown.length+"/"+total+"条") : (total+"条")) : "";
  if(!shown.length){
    list.innerHTML = '<div class="sl-empty">'+(total?"没有符合条件的记录":"还没有记录，写下今天第一条吧～")+'</div>';
    return;
  }
  var pageSize = 30, limit = _slPage * pageSize;
  var html = shown.slice(0, limit).map(function(x){
    var id = esc(JSON.stringify(_slEntryKey(x)));
    var expanded = !!_slExpanded[_slEntryKey(x)];
    var note = (x.note||"").trim();
    var long = note.length>80 || note.indexOf("\n")>=0;
    var noteHtml = note ? esc(note) : '<span class="sl-note-empty">（无文字）</span>';
    var saved = x.savedInspire ? '<span class="sl-saved">已存灵感</span>' : '';
    return '<div class="sl-item">'
      + '<div class="sl-item-top"><span class="sl-date">'+esc(x.date)+'</span>'+saved
      + '<div class="sl-acts">'
        + '<button type="button" class="sl-act" title="编辑这条" onclick="openSelfLogEntryModal('+id+')">✏️</button>'
        + '<button type="button" class="sl-act" title="复制为文本" onclick="copySelfLogEntry('+id+')">📋</button>'
        + '<button type="button" class="sl-act" title="导出这条 MD" onclick="exportSelfLogEntry('+id+')">📥</button>'
        + '<button type="button" class="sl-act" title="存原话到灵感库" onclick="saveSelfLogToInspire('+id+')">📚</button>'
        + '<button type="button" class="sl-act danger" title="删除这条" onclick="deleteSelfLogEntry('+id+')">🗑️</button>'
      + '</div></div>'
      + '<div class="sl-badges">'+_slBadges(x)+'</div>'
      + '<div class="sl-note'+(long&&!expanded?' clamped':'')+'">'+noteHtml+'</div>'
      + (long?'<button type="button" class="sl-more" onclick="toggleSelfLogNote(this,'+id+')">'+(expanded?'收起 ↑':'展开全文 ↓')+'</button>':'')
      + '</div>';
  }).join("");
  if(shown.length>limit) html += '<button type="button" class="sl-loadmore" onclick="slLoadMore()">加载更多 ↓（还有 '+(shown.length-limit)+' 条，共 '+shown.length+' 条）</button>';
  else if(shown.length>pageSize) html += '<div class="sl-more-hint">已显示全部 '+shown.length+' 条</div>';
  list.innerHTML = html;
}
function toggleSelfLogNote(btn, key){
  var item = btn.closest(".sl-item"); if(!item) return;
  var note = item.querySelector(".sl-note"); if(!note) return;
  var clamped = note.classList.toggle("clamped");
  if(key){ if(clamped) delete _slExpanded[key]; else _slExpanded[key] = true; }
  btn.textContent = clamped ? "展开全文 ↓" : "收起 ↑";
}
function slLoadMore(){ _slPage++; renderSelfLogList(); }
function slResetPage(){ _slPage = 1; renderSelfLogList(); }
/* 删除后给 6 秒撤销窗口：数据已经落盘（云同步照常），撤销只是把这条加回去 */
function _slClearUndo(){
  if(!_slUndo) return;
  clearTimeout(_slUndo.timer);
  if(_slUndo.bar && _slUndo.bar.parentNode) _slUndo.bar.parentNode.removeChild(_slUndo.bar);
  _slUndo = null;
}
function _slShowUndo(entry){
  if(!entry) return;
  _slClearUndo();
  var bar = document.createElement("div");
  bar.className = "sl-undo";
  bar.innerHTML = '已删除 '+esc(entry.date)+' 的记录 <button type="button" onclick="undoSelfLogDelete()">↩ 撤销</button>';
  document.body.appendChild(bar);
  var rec = { entry:entry, bar:bar };
  rec.timer = setTimeout(_slClearUndo, 6000);
  _slUndo = rec;
}
function undoSelfLogDelete(){
  if(!_slUndo) return;
  var e = _slUndo.entry, clash = false;
  var data = loadSelfLog(); data.entries = data.entries||[];
  if(data.entries.some(function(x){ return x.date===e.date; })) clash = true;
  else { data.entries.push(e); saveSelfLog(data); }
  _slClearUndo();
  _slRefreshAfterMutation(e.date);
  toast(clash ? ("该日期已有新记录，未恢复（可手动补记）") : ("已恢复 "+e.date+" 的记录 ↩"));
}
function openSelfLogEntryModal(id){
  var data = loadSelfLog(), entry = null;
  if(id) entry = (data.entries||[]).find(function(x){ return _slEntryKey(x)===id; });
  if(id && !entry){ toast("找不到这条记录"); return; }
  var isNew = !entry;
  var d = entry || {date:slToday(),sleep:0,energy:0,mood:0,sleepQuality:0,sleepHours:"",period:"none",exerciseType:"",exerciseMinutes:"",note:""};
  var scoreOpts = function(v){ var s=""; for(var n=0;n<=5;n++){ s += '<option value="'+n+'"'+(String(v||0)===String(n)?' selected':'')+'>'+(n===0?'未填':n)+'</option>'; } return s; };
  var periodOpts = [["none","无"],["premen","经前"],["men","经期"],["postmen","经后"]].map(function(o){
    return '<option value="'+o[0]+'"'+((d.period||"none")===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join("");
  var html = '<div class="sl-modal"><h3>'+(isNew?'📅 补记往日':'✏️ 编辑记录')+'</h3>'
    + '<div class="sl-modal-grid">'
    + '<label>日期<input type="date" id="sleDate" class="sl-input" value="'+esc(d.date)+'" max="'+slToday()+'"></label>'
    + '<label>睡眠评分<select id="sleSleep" class="sl-input">'+scoreOpts(d.sleep)+'</select></label>'
    + '<label>睡眠时长（h）<input type="number" id="sleHours" class="sl-input" step="0.5" min="0" value="'+esc(d.sleepHours==null?'':d.sleepHours)+'"></label>'
    + '<label>睡眠质量<select id="sleQuality" class="sl-input">'+scoreOpts(d.sleepQuality)+'</select></label>'
    + '<label>精力<select id="sleEnergy" class="sl-input">'+scoreOpts(d.energy)+'</select></label>'
    + '<label>情绪<select id="sleMood" class="sl-input">'+scoreOpts(d.mood)+'</select></label>'
    + '<label>生理期<select id="slePeriod" class="sl-input">'+periodOpts+'</select></label>'
    + '<label>运动内容<input type="text" id="sleExType" class="sl-input" value="'+esc(d.exerciseType||d.exercise||"")+'" placeholder="如 芭杆运动+拉伸"></label>'
    + '<label>运动分钟<input type="number" id="sleExMin" class="sl-input" min="0" value="'+esc(d.exerciseMinutes==null?'':d.exerciseMinutes)+'"></label>'
    + '</div>'
    + '<label class="sl-modal-note">想说的话<div class="sl-note-row"><textarea id="sleNote" class="sl-textarea" rows="5">'+esc(d.note||"")+'</textarea>'
    + '<button type="button" class="voice-btn" data-target="sleNote" onclick="toggleVoice(\'sleNote\')">🎤</button></div></label>'
    + '<div class="sl-modal-btns"><button type="button" class="sl-modal-ok" onclick="submitSelfLogEntryModal('+esc(JSON.stringify(id||""))+')">💾 保存</button>'
    + (isNew?'':'<button type="button" class="sl-modal-del" onclick="deleteSelfLogFromModal('+esc(JSON.stringify(id||""))+')">🗑️ 删除这条</button>')
    + '<button type="button" class="sl-modal-cancel" onclick="closeModal()">取消</button></div></div>';
  setModal(html);
  initVoiceInput();
}
function deleteSelfLogFromModal(id){ closeModal(); deleteSelfLogEntry(id); }
function submitSelfLogEntryModal(id){
  var date = (document.getElementById("sleDate").value||"").trim();
  if(!date){ toast("选个日期吧"); return; }
  if(date > slToday()){ toast("还不能记录未来的日期哦"); return; }
  var sh = (document.getElementById("sleHours").value||"").trim();
  var em = (document.getElementById("sleExMin").value||"").trim();
  var patch = { date:date,
    sleep:parseInt(document.getElementById("sleSleep").value,10)||0,
    sleepQuality:parseInt(document.getElementById("sleQuality").value,10)||0,
    energy:parseInt(document.getElementById("sleEnergy").value,10)||0,
    mood:parseInt(document.getElementById("sleMood").value,10)||0,
    period:document.getElementById("slePeriod").value||"none",
    sleepHours: sh===""?null:parseFloat(sh),
    exerciseType:(document.getElementById("sleExType").value||"").trim(),
    exerciseMinutes: em===""?null:parseInt(em,10),
    note:(document.getElementById("sleNote").value||"").trim() };
  var data = loadSelfLog(); data.entries = data.entries||[];
  /* 目标日期已被别的记录占用：不静默覆盖、不产生同日两条，引导去编辑 */
  var clash = data.entries.find(function(x){ return x.date===date && _slEntryKey(x)!==id; });
  if(clash){
    toast(id ? ("该日期已有另一条记录，请换个日期或先删除那条") : (date+" 已有记录，请在近况里点 ✏️ 编辑那条"));
    return;
  }
  var idx = -1;
  for(var i=0;i<data.entries.length;i++){
    if(id ? (_slEntryKey(data.entries[i])===id) : (data.entries[i].date===date)){ idx=i; break; }
  }
  if(idx>=0){
    var old = data.entries[idx];
    patch.id = old.id || ("sl_"+date);
    if(old.savedInspire) patch.savedInspire = true;
    data.entries[idx] = patch;
    /* 已存灵感的记录改了日期：同步灵感库的 date 与待归档 md，避免两边对不上。
       注意「存原话」的 content 保持冻结（那是当时的原话），只改日期元数据。 */
    if(old.savedInspire && old.date !== date){
      try{
        var insp = loadInspire();
        var hit = (insp.records||[]).find(function(r){ return r.id==="selflog_"+id || r.id==="sl_"+id; });
        if(hit){
          hit.date = date;
          if(hit.kb && hit.kb.md && typeof inspireToMarkdown==="function"){
            hit.kb = { at:Date.now(), variant:hit.kb.variant||"none", md: inspireToMarkdown(hit,{withExt:false}) };
          }
          saveInspire(insp);
        }
      }catch(e){}
    }
  } else {
    patch.id = "sl_"+date;
    data.entries.push(patch);
  }
  saveSelfLog(data);
  closeModal();
  _slRefreshAfterMutation(date);
  toast(id?"已更新这条记录 ✏️":"已补记 "+date+" 📅");
}
function deleteSelfLogEntry(id){
  var target = (loadSelfLog().entries||[]).find(function(x){ return _slEntryKey(x)===id; });
  var dateAffected = target ? target.date : "";
  showConfirm("确定删除这条身心小记？删了就找不回来了。", {okText:"删除"}).then(function(ok){
    if(!ok) return;
    var data = loadSelfLog();
    data.entries = (data.entries||[]).filter(function(x){ return _slEntryKey(x)!==id; });
    saveSelfLog(data); _slRefreshAfterMutation(dateAffected);
    _slShowUndo(target);
  });
}
function copySelfLogEntry(id){
  var x = (loadSelfLog().entries||[]).find(function(e){ return _slEntryKey(e)===id; });
  if(!x) return;
  var text = _slEntryText(x);
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){ toast("已复制为文本 📋"); }, function(){ _slFallbackCopy(text); });
  } else _slFallbackCopy(text);
}
function _slFallbackCopy(text){
  try{
    var ta = document.createElement("textarea"); ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); document.execCommand("copy");
    document.body.removeChild(ta); toast("已复制为文本 📋");
  }catch(e){ toast("复制失败，请手动选择文字"); }
}
function exportSelfLogEntry(id){
  var x = (loadSelfLog().entries||[]).find(function(e){ return _slEntryKey(e)===id; });
  if(!x) return;
  _slDownloadMD(_slEntryMarkdown(x), "身心小记-"+x.date+".md");
  toast("已导出 MD 📥");
}
/* 单条结构化 Markdown：字段逐项成行，不依赖分隔符拆分（运动内容里含空格/· 都不会被切断） */
function _slEntryMarkdown(x){
  var L = ["# 身心小记 "+x.date, ""];
  L.push("- 睡眠："+_slScore(x.sleep));
  if(x.sleepHours!=null&&x.sleepHours!=="") L.push("- 睡眠时长："+x.sleepHours+"h");
  L.push("- 睡眠质量："+_slScore(x.sleepQuality));
  L.push("- 精力："+_slScore(x.energy));
  L.push("- 情绪："+_slScore(x.mood));
  var exT = x.exerciseType||x.exercise||"";
  if(exT) L.push("- 运动："+exT+((x.exerciseMinutes!=null&&x.exerciseMinutes!=="")?(" · "+x.exerciseMinutes+"分钟"):""));
  var pm = {"premen":"经前","men":"经期","postmen":"经后"}[x.period];
  if(pm) L.push("- 生理期："+pm);
  if(x.savedInspire) L.push("- 已存灵感：是");
  L.push("", "## 想说的话", "", ((x.note||"").trim()||"（无文字）"));
  return L.join("\n")+"\n";
}
function _slDownloadMD(md, filename){
  try{
    var blob = new Blob([md], {type:"text/markdown;charset=utf-8"});
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(url); }, 200);
    return true;
  }catch(e){ toast("导出失败："+e.message); return false; }
}
/* 全部导出（遵循当前筛选/搜索结果，按日期倒序） */
function exportAllSelfLog(){
  var data = loadSelfLog();
  var arr = (data.entries||[]).slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); });
  var fEl = document.getElementById("selflogFilter"), sEl = document.getElementById("selflogSearch");
  var f = fEl ? fEl.value : "all", q = sEl ? (sEl.value||"").trim().toLowerCase() : "";
  arr = arr.filter(function(x){
    if(f==="note" && !(x.note||"").trim()) return false;
    if(f==="exercise" && !(x.exerciseType||x.exercise||"")) return false;
    if(q){ var hay=(String(x.date)+" "+(x.note||"")+" "+(x.exerciseType||x.exercise||"")).toLowerCase(); if(hay.indexOf(q)<0) return false; }
    return true;
  });
  if(!arr.length){ toast("当前没有可导出的记录"); return; }
  var md = "# 身心小记 · 全部记录\n\n> 共 "+arr.length+" 条 · 导出于 "+slToday()+" · 按日期倒序\n\n"
    + arr.map(function(x){ return _slEntryMarkdown(x); }).join("\n---\n\n");
  if(_slDownloadMD(md, "身心小记-全部-"+slToday()+".md")) toast("已导出 "+arr.length+" 条记录 📥");
}

function renderRecipes(){
  var box = document.getElementById("recipeList"); if(!box) return;
  var data = loadSelfLog();
  var arr = data.recipes||[];
  if(!arr.length){ box.innerHTML = '<div class="ev-empty">还没有食谱，加上常吃的几道吧～</div>'; return; }
  var mealMap = {"早":"🌅","午":"☀️","晚":"🌙","加餐":"🍎"};
  box.innerHTML = arr.map(function(r){
    return '<div class="ev-item"><span class="ev-date">'+(mealMap[r.meal]||"")+(r.meal||"")+'</span>'
      + '<div class="ev-body"><div class="ev-t">'+esc(r.name||"未命名")+(r.ingredients?(" · "+esc(r.ingredients)):"")+'</div>'
      + (r.steps?('<div class="ev-s">'+esc(r.steps)+'</div>'):'')
      + (r.note?('<div class="ev-s" style="color:var(--muted)">备注：'+esc(r.note)+'</div>'):'')
      + '</div><button class="ev-x" title="删除" onclick="deleteRecipe('+esc(JSON.stringify(r.id))+')">✕</button></div>';
  }).join("");
}

function addRecipe(){
  var data = loadSelfLog();
  var name = (document.getElementById("rName").value||"").trim();
  if(!name){ toast("填个菜名再添加吧"); return; }
  var r = { id:"r_"+Date.now(), name:name, meal:(document.getElementById("rMeal").value||"午"),
    ingredients:(document.getElementById("rIngredients").value||"").trim(),
    steps:(document.getElementById("rSteps").value||"").trim(),
    note:(document.getElementById("rNote").value||"").trim() };
  data.recipes = data.recipes||[]; data.recipes.push(r);
  saveSelfLog(data); renderRecipes();
  document.getElementById("rName").value=""; document.getElementById("rIngredients").value="";
  document.getElementById("rSteps").value=""; document.getElementById("rNote").value="";
  toast("已添加参考食谱 🍱");
}

function deleteRecipe(id){
  var data = loadSelfLog();
  data.recipes = (data.recipes||[]).filter(function(x){ return x.id!==id; });
  saveSelfLog(data); renderRecipes();
}

function buildScore(elId, field){
  var box = document.getElementById(elId); if(!box) return;
  var cur = _slDraft[field]||0;
  box.innerHTML = [1,2,3,4,5].map(function(n){
    return '<button type="button" class="sl-btn'+(n===cur?' on':'')+'" onclick="setSelfLogScore(\''+field+'\','+n+')">'+n+'</button>';
  }).join("");
}
function setSelfLogScore(field, n){
  _slDraft[field] = n;
  buildScore({sleep:"slSleep",energy:"slEnergy",mood:"slMood",sleepQuality:"slSleepQuality"}[field], field);
}
function buildPeriod(elId){
  var box = document.getElementById(elId); if(!box) return;
  var val = _slDraft.period||"none";
  var opts = [["none","无"],["premen","经前"],["men","经期"],["postmen","经后"]];
  box.innerHTML = opts.map(function(o){
    return '<button type="button" class="sl-btn'+(o[0]===val?' on':'')+'" onclick="setSelfLogPeriod(\''+o[0]+'\')">'+o[1]+'</button>';
  }).join("");
}
function setSelfLogPeriod(v){ _slDraft.period = v; buildPeriod("slPeriod"); }
function saveSelfLogEntry(){
  var data = loadSelfLog();
  var t = slToday();
  var sh = (document.getElementById("slSleepHours").value||"").trim();
  var em = (document.getElementById("slExerciseMinutes").value||"").trim();
  var entry = { id:"sl_"+t, date:t,
    sleep:_slDraft.sleep||0, energy:_slDraft.energy||0, mood:_slDraft.mood||0,
    period:_slDraft.period||"none",
    sleepHours: sh===""?null:parseFloat(sh),
    sleepQuality:_slDraft.sleepQuality||0,
    exerciseType:(document.getElementById("slExerciseType").value||"").trim(),
    exerciseMinutes: em===""?null:parseInt(em,10),
    note:(document.getElementById("slNote").value||"").trim() };
  var arr = data.entries||[];
  var idx = -1;
  for(var i=0;i<arr.length;i++){ if(arr[i].date===t){ idx=i; break; } }
  if(idx>=0) arr[idx]=entry; else arr.push(entry);
  data.entries = arr;
  saveSelfLog(data);
  renderSelfLog();
  autoGenInsight(t, entry);
  toast("已保存今日身心小记 💗");
}
function saveSelfLogToInspire(id){
  var data = loadSelfLog();
  var entry = (data.entries||[]).find(function(x){ return x.id===id; });
  if(!entry) return;
  var text = (entry.note||"").trim();
  if(!text){ toast("这条没有写文字，没法存原话"); return; }
  if(entry.savedInspire){ toast("这条已经存过灵感啦"); return; }
  var insp = loadInspire();
  var rid = "selflog_"+id;
  /* 兼容历史数据：早期生成的是 "sl_"+id（如 sl_sl_2026-11-05 双前缀） */
  if(insp.records.some(function(r){ return r.id===rid || r.id==="sl_"+id; })){ toast("这条已经存过灵感啦"); return; }
  var rec = { id:rid, content:text, date:entry.date, time:"", status:"recorded",
    tags:["身心小记"], fromSelfLog:true,
    aiExtension:{source:"none", questions:[], directions:[], judgment:"", related:""} };
  insp.records.push(rec);
  saveInspire(insp);
  rec.kb = { at:Date.now(), variant:"none", md: inspireToMarkdown(rec, {withExt:false}) };
  saveInspire(insp);
  entry.savedInspire = true;
  saveSelfLog(data);
  _slRefreshAfterMutation(entry.date);
  toast("已存为灵感并标记入库，同步到云端后可在电脑端「拉取灵感」归档到 00-灵感库");
  kbPushToCloud();
}
function sendSelfLogChat(){
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var input = document.getElementById("selflogChatInput");
  var q = (input.value||"").trim(); if(!q) return;
  input.value = "";
  var box = document.getElementById("selflogChat");
  box.innerHTML += '<div class="m-msg user">'+esc(q)+'</div>';
  var data = loadSelfLog();
  var recent = (data.entries||[]).slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); }).slice(0,7).reverse();
  var pmap = {none:"",premen:"经前",men:"经期",postmen:"经后"};
  var ctx = recent.map(function(x){
    return x.date+": 睡"+(x.sleep||"-")+((x.sleepHours!=null&&x.sleepHours!=="")?(" "+x.sleepHours+"h"):"")+" 精"+(x.energy||"-")+" 绪"+(x.mood||"-")
      + (x.sleepQuality?(" 睡质"+x.sleepQuality):"")
      + (x.period&&x.period!=="none"?(" "+pmap[x.period]):"")
      + ((x.exerciseType||x.exercise)?(" 动:"+(x.exerciseType||x.exercise)+((x.exerciseMinutes!=null&&x.exerciseMinutes!=="")?(" "+x.exerciseMinutes+"分"):"")):"")
      + (x.note?(" 记:"+x.note):"");
  }).join("\n");
  var sys = "你是温柔的生活观察员，帮助用户通过每天的身心记录更好地认识自己。用户会给你最近几天的记录（睡眠/精力/情绪评分、生理期、运动、自由笔记），请用一句中文给出今天或近期的温和提醒或观察。注意：你不是医生，任何涉及健康的内容都要明确标注『仅作参考，非医疗建议』，不替代专业意见。不要说教，像朋友一样。";
  var user = "我最近几天的记录：\n" + (ctx||"（暂无记录）") + "\n\n我的提问：" + q;
  box.innerHTML += '<div class="m-msg ai" id="slThinking">思考中…</div>';
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 30).then(function(res){
    var el = document.getElementById("slThinking"); if(el) el.remove();
    var text = (res.content||"").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"").replace(/^\s+|\s+$/g,"");
    box.innerHTML += '<div class="m-msg ai">'+esc(text)+'</div>';
    box.scrollTop = box.scrollHeight;
  }).catch(function(err){
    var el = document.getElementById("slThinking"); if(el) el.remove();
    box.innerHTML += '<div class="m-msg ai" style="color:#e74c3c">出错了：'+esc(err.message||"")+'</div>';
  });
}

/* ========== 身心小记 · 可视化 / 洞察 / 食谱 AI 推荐 ========== */
function computeStreak(){
  var data = loadSelfLog();
  var arr = (data.entries||[]).map(function(e){ return e.date; });
  var set = {}; arr.forEach(function(x){ set[x]=1; });
  var n = 0; var dt = new Date();
  for(;;){
    var ds = dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(dt.getDate()).padStart(2,"0");
    if(set[ds]){ n++; dt.setDate(dt.getDate()-1); } else break;
  }
  return n;
}
function renderSelfStreak(){
  var el = document.getElementById("selfStreak"); if(!el) return;
  var n = computeStreak();
  el.textContent = n>0 ? ("🔥 连续 "+n+" 天") : "";
}
function _slDateSeq(days){
  var seq=[]; var today=new Date();
  for(var i=days-1;i>=0;i--){ var d2=new Date(today); d2.setDate(d2.getDate()-i);
    seq.push(d2.getFullYear()+"-"+String(d2.getMonth()+1).padStart(2,"0")+"-"+String(d2.getDate()).padStart(2,"0")); }
  return seq;
}
function drawSLLine(cvId, vals, color, maxV){
  var cv=document.getElementById(cvId); if(!cv) return;
  var dpr=window.devicePixelRatio||1;
  var w=cv.clientWidth||300, h=cv.height||96; cv.width=w*dpr; cv.height=h*dpr;
  var ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  var pad=8;
  if(!vals.length||vals.every(function(v){return v==null;})){ ctx.fillStyle="#b9aeb6"; ctx.font="12px sans-serif"; ctx.fillText("暂无数据",pad,h/2); return; }
  var n=vals.length, stepX=(w-pad*2)/Math.max(n-1,1);
  var hi=maxV||5, lo=0;
  function y(v){ return h-pad-((v-lo)/(hi-lo))*(h-pad*2); }
  ctx.strokeStyle="#ece6ef"; ctx.lineWidth=1;
  for(var g=0;g<=2;g++){ var gy=pad+(h-pad*2)*g/2; ctx.beginPath(); ctx.moveTo(pad,gy); ctx.lineTo(w-pad,gy); ctx.stroke(); }
  ctx.strokeStyle=color; ctx.lineWidth=2; ctx.beginPath(); var started=false;
  for(var i=0;i<n;i++){ var v=vals[i]; if(v==null){ started=false; continue; } var x=pad+stepX*i, yy=y(v); if(!started){ ctx.moveTo(x,yy); started=true; } else ctx.lineTo(x,yy); }
  ctx.stroke();
  ctx.fillStyle=color;
  for(var i=0;i<n;i++){ var v=vals[i]; if(v==null) continue; var x=pad+stepX*i; ctx.beginPath(); ctx.arc(x,y(v),2.6,0,Math.PI*2); ctx.fill(); }
}
function drawSLBars(cvId, vals, color){
  var cv=document.getElementById(cvId); if(!cv) return;
  var dpr=window.devicePixelRatio||1;
  var w=cv.clientWidth||300, h=cv.height||96; cv.width=w*dpr; cv.height=h*dpr;
  var ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  var pad=8;
  var nums=vals.filter(function(x){return x!=null;});
  if(!nums.length){ ctx.fillStyle="#b9aeb6"; ctx.font="12px sans-serif"; ctx.fillText("暂无数据",pad,h/2); return; }
  var maxV=Math.max.apply(null, nums.concat([10]));
  var n=vals.length, stepX=(w-pad*2)/n, bw=Math.min(14, stepX*0.6);
  ctx.fillStyle=color;
  for(var i=0;i<n;i++){ var v=vals[i]; if(v==null) continue; var bh=(v/maxV)*(h-pad*2); var x=pad+stepX*i+(stepX-bw)/2; ctx.fillRect(x, h-pad-bh, bw, bh); }
}
function drawSLPeriod(cvId, codes){
  var cv=document.getElementById(cvId); if(!cv) return;
  var dpr=window.devicePixelRatio||1;
  var w=cv.clientWidth||300, h=cv.height||34; cv.width=w*dpr; cv.height=h*dpr;
  var ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  var pad=2, n=codes.length; if(!n) return;
  var stepX=(w-pad*2)/n;
  var map={men:"#e8748a",premen:"#f0b27a",postmen:"#f3c6d4",none:"#e8e2ec"};
  for(var i=0;i<n;i++){ var c=map[codes[i]]||map.none; ctx.fillStyle=c; ctx.fillRect(pad+stepX*i+0.5, pad, stepX-1, h-pad*2); }
}
function renderSelfOverview(lastN){
  var box=document.getElementById("slOverview"); if(!box) return;
  if(!lastN.length){ box.innerHTML='<span class="ev-empty">最近 7 天还没有记录</span>'; return; }
  function avg(f){ var v=lastN.map(f).filter(function(x){return x!=null&&x>0;}); if(!v.length) return "-"; return (v.reduce(function(a,b){return a+b;},0)/v.length).toFixed(1); }
  box.innerHTML='<div class="sl-ov"><span>😴 睡眠 '+avg(function(e){return e.sleep;})+'</span><span>⚡ 精力 '+avg(function(e){return e.energy;})+'</span><span>😊 情绪 '+avg(function(e){return e.mood;})+'</span></div>';
}
function renderSelfCharts(){
  var data=loadSelfLog();
  var arr=(data.entries||[]).slice().sort(function(a,b){ return String(a.date).localeCompare(String(b.date)); });
  var seq=_slDateSeq(14);
  function find(ds){ for(var k=0;k<arr.length;k++){ if(arr[k].date===ds) return arr[k]; } return null; }
  var mood=[],sleep=[],exer=[],per=[];
  seq.forEach(function(ds){ var e=find(ds); mood.push(e?(e.mood||null):null); sleep.push(e&&e.sleepHours!=null?e.sleepHours:null); exer.push(e&&e.exerciseMinutes!=null?e.exerciseMinutes:null); per.push(e?(e.period||"none"):"none"); });
  drawSLLine("chartMood", mood, "#b48ed9", 5);
  var sNums=sleep.filter(function(x){return x!=null;}); var sMax=sNums.length?Math.max.apply(null,sNums):8; drawSLLine("chartSleep", sleep, "#6db3c9", Math.max(10, Math.ceil(sMax)));
  drawSLBars("chartExercise", exer, "#6cc08b");
  drawSLPeriod("chartPeriod", per);
  renderSelfOverview(arr.slice(-7));
}
function renderTodayInsight(){
  var el=document.getElementById("todayInsight"); if(!el) return;
  var data=loadSelfLog(); var t=slToday();
  var e=(data.entries||[]).find(function(x){ return x.date===t; });
  if(e && e.todayInsight){ el.textContent="✨ "+e.todayInsight; }
  else { el.textContent="配置 AI Key 后，保存今日记录会自动生成一句话洞察。"; }
}
function autoGenInsight(date, entry){
  var c=loadAIConfig();
  if(!(c && c.key && c.base && c.model)) return;
  var pmap={none:"",premen:"经前",men:"经期",postmen:"经后"};
  var u=date+": 睡"+(entry.sleep||"-")+((entry.sleepHours!=null)?(" "+entry.sleepHours+"h"):"")+" 精"+(entry.energy||"-")+" 绪"+(entry.mood||"-")
    +(entry.sleepQuality?(" 睡质"+entry.sleepQuality):"")
    +(entry.period&&entry.period!=="none"?(" "+pmap[entry.period]):"")
    +((entry.exerciseType)?(" 动:"+entry.exerciseType+(entry.exerciseMinutes!=null?(" "+entry.exerciseMinutes+"分"):"")):"")
    +(entry.note?(" 记:"+entry.note):"");
  var sys="你是温柔的生活观察员。根据用户今天的身心记录，用一句中文（不超过 40 字）给出温和的观察或提醒。非医疗建议，像朋友一样。";
  aiChat(c, [{role:"system",content:sys},{role:"user",content:u}], 25).then(function(res){
    var txt=(res.content||"").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"").replace(/^\s+|\s+$/g,"");
    if(!txt) return;
    var data=loadSelfLog(); var arr=data.entries||[];
    for(var i=0;i<arr.length;i++){ if(arr[i].date===date){ arr[i].todayInsight=txt; break; } }
    data.entries=arr; saveSelfLog(data);
    var el=document.getElementById("todayInsight"); if(el) el.textContent="✨ "+txt;
  }).catch(function(){});
}
var _recipeLoc=null;
function toggleRecipeLoc(){
  if(_recipeLoc){ _recipeLoc=null; var s=document.getElementById("recipeLocState"); if(s) s.textContent=""; var b=document.getElementById("recipeLocBtn"); if(b) b.classList.remove("on"); return; }
  getMyLocation();
}
function getMyLocation(){
  var b=document.getElementById("recipeLocBtn"), s=document.getElementById("recipeLocState");
  if(!navigator.geolocation){ if(s) s.textContent="当前浏览器不支持定位"; return; }
  if(s) s.textContent="📍 定位中…";
  navigator.geolocation.getCurrentPosition(function(pos){
    var lat=pos.coords.latitude, lon=pos.coords.longitude;
    fetch("https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat="+lat+"&lon="+lon, {headers:{"Accept":"application/json"}})
      .then(function(r){ return r.json(); }).then(function(j){
        var city=(j&&j.address&&(j.address.city||j.address.town||j.address.county||j.address.state))||"";
        _recipeLoc={city:city, lat:lat, lon:lon};
        if(s) s.textContent="📍 已定位："+(city||(lat.toFixed(2)+","+lon.toFixed(2)));
        if(b) b.classList.add("on");
      }).catch(function(){ _recipeLoc={city:""}; if(s) s.textContent="📍 定位成功，但解析城市失败（仍可用）"; if(b) b.classList.add("on"); });
  }, function(){ if(s) s.textContent="定位失败，将使用通用推荐"; }, {timeout:8000});
}
function recommendRecipe(again){
  var c=loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var scene=document.getElementById("recipeScene").value;
  var goal=document.getElementById("recipeGoal").value;
  var box=document.getElementById("recipeRecBox");
  box.innerHTML='<div class="ev-empty">🤖 正在生成推荐…</div>';
  var locTxt=(_recipeLoc&&_recipeLoc.city)?("所在城市："+_recipeLoc.city+"\n"):"";
  var sys="你是贴心的饮食助手。根据用户选择的【场景】和【目标】"+(scene==="外卖"?"（点外卖）":"（自己做）")+"以及"+(locTxt?"所在城市":"一般情况")+"，给出 3 条具体可执行的饮食参考。每条不超过 70 字。点外卖时给可点的品类+具体菜品示例+注意点；自己做时给食材清单+简易做法。减脂强调低油低糖高蛋白；增肌强调足量蛋白质；维持/生活化就均衡好操作。最后用一句提醒：仅供参考，非专业营养建议。";
  var user="场景："+scene+"\n目标："+goal+"\n"+(locTxt?locTxt:"")+(again?"\n请换一批不一样的推荐。":"");
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 40, {search: (scene==="外卖" && !!(_recipeLoc&&_recipeLoc.city))}).then(function(res){
    var txt=(res.content||"").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"");
    box.innerHTML='<div class="r-rec">'+esc(txt).replace(/\n/g,"<br>")+'</div>';
  }).catch(function(err){
    box.innerHTML='<div class="ev-empty" style="color:#e74c3c">出错了：'+esc(err.message||"")+'</div>';
  });
}
/* ========== 身心小记 · 周期复盘 / 智能预警 / 喝水提醒 ========== */
var _lastSelfReview = "";
var _waterTimer = null;

/* 定时喝水提醒（时间触发，不记录杯数） */
function setupWaterReminder(){
  if(_waterTimer){ clearInterval(_waterTimer); _waterTimer = null; }
  try{
    var s = loadSettings();
    var p = s.preferences || {};
    if(!p.waterReminder) return;
    var mins = (p.waterInterval && p.waterInterval >= 15) ? p.waterInterval : 120;
    _waterTimer = setInterval(function(){
      toast("💧 该喝水啦～记得补点水");
    }, mins * 60 * 1000);
  }catch(e){}
}

/* 智能预警（数据触发）：扫描最近 7 天，连续偏低给温和提醒 */
function checkSelfLogAlerts(){
  var box = document.getElementById("slAlert"); if(!box) return;
  var data = loadSelfLog();
  var arr = (data.entries||[]).slice().sort(function(a,b){ return String(a.date).localeCompare(String(b.date)); });
  var seq = _slDateSeq(7);
  var recent = [];
  seq.forEach(function(ds){ for(var k=0;k<arr.length;k++){ if(arr[k].date===ds){ recent.push(arr[k]); break; } } });
  if(recent.length < 3){ box.style.display="none"; return; }
  var maxShort=0, curShort=0, maxLow=0, curLow=0;
  recent.forEach(function(e){
    var shortSleep = (e.sleepHours != null && e.sleepHours < 7);
    var lowMood = (e.mood != null && e.mood > 0 && e.mood <= 2);
    curShort = shortSleep ? curShort+1 : 0; if(curShort>maxShort) maxShort=curShort;
    curLow = lowMood ? curLow+1 : 0; if(curLow>maxLow) maxLow=curLow;
  });
  var msgs = [];
  if(maxShort >= 3) msgs.push("最近 "+maxShort+" 天睡眠偏短，今晚早点休息好不好？🌙");
  if(maxLow >= 3) msgs.push("最近 "+maxLow+" 天情绪有点低，记得对自己温柔一点 💗");
  if(msgs.length){ box.innerHTML = "⚠️ " + msgs.join("　｜　"); box.style.display = "block"; }
  else { box.style.display = "none"; }
}

/* 周期复盘：基于已有记录，AI 生成周/月回顾（零新增填写） */
function generateSelfLogReview(span){
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast("请先在设置里配置 AI"); return; }
  var box = document.getElementById("selfReviewBox"); if(!box) return;
  var saveRow = document.getElementById("selfReviewSaveRow");
  var days = span === "month" ? 30 : 7;
  box.innerHTML = '<div class="ev-empty">🤖 正在生成'+(span==="month"?"月报":"周报")+'…</div>';
  _lastSelfReview = "";
  if(saveRow) saveRow.style.display = "none";
  var data = loadSelfLog();
  var arr = (data.entries||[]).slice().sort(function(a,b){ return String(a.date).localeCompare(String(b.date)); });
  var seq = _slDateSeq(days);
  var recent = [];
  seq.forEach(function(ds){ for(var k=0;k<arr.length;k++){ if(arr[k].date===ds){ recent.push(arr[k]); break; } } });
  if(!recent.length){ box.innerHTML = '<div class="ev-empty">最近还没记录，先去记几天吧～</div>'; return; }
  var pmap = {none:"",premen:"经前",men:"经期",postmen:"经后"};
  var ctx = recent.map(function(x){
    return x.date+": 睡"+(x.sleep||"-")+((x.sleepHours!=null&&x.sleepHours!=="")?(" "+x.sleepHours+"h"):"")+" 精"+(x.energy||"-")+" 绪"+(x.mood||"-")
      + (x.sleepQuality?(" 睡质"+x.sleepQuality):"")
      + (x.period&&x.period!=="none"?(" "+pmap[x.period]):"")
      + ((x.exerciseType||x.exercise)?(" 动:"+(x.exerciseType||x.exercise)+((x.exerciseMinutes!=null&&x.exerciseMinutes!=="")?(" "+x.exerciseMinutes+"分"):"")):"")
      + (x.note?(" 记:"+x.note):"");
  }).join("\n");
  var sys = "你是温柔的生活观察员。根据用户在"+(span==="month"?"过去一个月":"过去一周")+"的记录（睡眠/精力/情绪评分、生理期、运动、自由笔记），用 2-4 句中文做一段温和的回顾总结，点出 1-2 个趋势或亮点，并给一句可执行的小建议。非医疗建议，像朋友一样，不要说教。";
  var user = "我的记录：\n" + ctx;
  aiChat(c, [{role:"system",content:sys},{role:"user",content:user}], 40).then(function(res){
    var txt = (res.content||"").replace(/^```[a-zA-Z]*/,"").replace(/```$/,"").replace(/^\s+|\s+$/g,"");
    if(!txt){ box.innerHTML = '<div class="ev-empty">生成为空，稍后再试。</div>'; return; }
    _lastSelfReview = txt;
    box.innerHTML = '<div class="r-rec">'+esc(txt).replace(/\n/g,"<br>")+'</div>';
    if(saveRow) saveRow.style.display = "flex";
  }).catch(function(err){
    box.innerHTML = '<div class="ev-empty" style="color:#e74c3c">出错了：'+esc(err.message||"")+'</div>';
  });
}

/* 把生成的复盘存为灵感（复用灵感库通道） */
function saveSelfReviewToInspire(){
  if(!_lastSelfReview){ toast("还没有可保存的复盘"); return; }
  var insp = loadInspire();
  var id = "sl_review_"+Date.now();
  var rec = { id:id, content:_lastSelfReview, date:slToday(), time:"", status:"recorded",
    tags:["身心小记","周期复盘"], fromSelfLog:true,
    aiExtension:{source:"none", questions:[], directions:[], judgment:"", related:""} };
  insp.records.push(rec);
  saveInspire(insp);
  rec.kb = { at:Date.now(), variant:"none", md: inspireToMarkdown(rec, {withExt:false}) };
  saveInspire(insp);
  kbPushToCloud();
  toast("已存为灵感并标记入库，同步后可在电脑端「拉取灵感」归档到 00-灵感库");
}

/* ===== 英语成长台 · 场景实战 + 长期积累 ===== */
var engSceneSub = 'negotiation';
var engLongSub = 'vocab';

function loadEngScene(){
  var d = null;
  try{ d = JSON.parse(localStorage.getItem(ENG_SCENE_KEY)); }catch(e){}
  if(!d || !Array.isArray(d.cards)){ d = { cards: engSceneSeed(), lastCardId: '' }; saveEngScene(d); }
  return d;
}
function saveEngScene(d){ try{ localStorage.setItem(ENG_SCENE_KEY, JSON.stringify(d)); markLocalChange(); }catch(e){} }
function loadEngSceneChats(){
  var d = null;
  try{ d = JSON.parse(localStorage.getItem(ENG_SCENE_CHATS_KEY)); }catch(e){}
  if(!d || typeof d !== 'object'){ d = { negotiation: [], email: [], interview: [] }; }
  ['negotiation','email','interview'].forEach(function(k){ if(!Array.isArray(d[k])) d[k] = []; });
  return d;
}
function saveEngSceneChats(d){ try{ localStorage.setItem(ENG_SCENE_CHATS_KEY, JSON.stringify(d)); }catch(e){} }
function engSceneSeed(){
  return [
    {id:'sc1', term:'lead time', sentence:'Please confirm the lead time for this order.', cat:'谈判', note:'从下单到交货的周期', mastered:false},
    {id:'sc2', term:'FOB', sentence:'The price is FOB Shanghai.', cat:'谈判', note:'离岸价 Free On Board', mastered:false},
    {id:'sc3', term:'follow up', sentence:'I will follow up with the supplier tomorrow.', cat:'邮件', note:'跟进', mastered:false},
    {id:'sc4', term:'bulk discount', sentence:'Can we get a bulk discount for 1000 units?', cat:'谈判', note:'批量折扣', mastered:false},
    {id:'sc5', term:'walk me through', sentence:'Could you walk me through your supply chain project?', cat:'面试', note:'带我过一遍（面试常用）', mastered:false}
  ];
}
function renderEngScene(){
  var box = document.getElementById('engSceneCard'); if(!box) return;
  var d = loadEngScene();
  var pool = d.cards.filter(function(c){ return !c.mastered; });
  var card = null;
  if(d.lastCardId){ for(var _i=0;_i<pool.length;_i++){ if(pool[_i].id === d.lastCardId){ card = pool[_i]; break; } } }
  if(!card) card = pool.length ? pool[0] : (d.cards[0] || null);
  if(!card){
    box.innerHTML = '<div class="muted">还没有卡片，点「添加卡片」建第一张。</div>';
    box.removeAttribute('data-cur');
  } else {
    box.setAttribute('data-cur', card.id);
    box.innerHTML = '<div class="eng-card-term">'+esc(card.term)+' <span class="tag">'+esc(card.cat)+'</span></div>'
      + '<div class="eng-card-sentence">'+esc(card.sentence)+'</div>'
      + (card.note ? '<div class="eng-card-note">📝 '+esc(card.note)+'</div>' : '');
  }
  renderEngSceneListBar(d);
  renderEngSceneList(d);
  var _sum = document.getElementById('engSceneSummary');
  if(_sum){
    var _total = d.cards.length, _mst = d.cards.filter(function(c){ return c.mastered; }).length;
    _sum.innerHTML = '<div class="eng-sum-text">🃏 共 ' + _total + ' 张 · ✅ 已掌握 ' + _mst + ' 张 · 📝 待学 ' + (_total - _mst) + ' 张</div>'
      + '<button class="btn ghost sm" onclick="engExportSceneMD()">📤 导出到知识库</button>';
  }
  renderEngSceneChat();
}
function engSceneNextCard(){
  var d = loadEngScene();
  var pool = d.cards.filter(function(c){ return !c.mastered; });
  if(pool.length < 2){ return renderEngScene(); }
  var cur = null;
  var cb = document.getElementById('engSceneCard');
  if(cb){ cur = cb.getAttribute('data-cur'); }
  var picks = pool.filter(function(c){ return c.id !== cur; });
  if(!picks.length) picks = pool;
  var pick = picks[Math.floor(Math.random()*picks.length)];
  d.lastCardId = pick.id; saveEngScene(d); renderEngScene();
}
function engSceneMarkMastered(){
  var cb = document.getElementById('engSceneCard'); if(!cb) return;
  var cur = cb.getAttribute('data-cur'); if(!cur) return;
  var d = loadEngScene();
  var c = null;
  for(var i=0;i<d.cards.length;i++){ if(d.cards[i].id === cur){ c = d.cards[i]; break; } }
  if(!c) return;
  c.mastered = true; saveEngScene(d); renderEngScene(); toast('✅ 已记住，可在列表点击「再学」找回');
}
function engSceneToggleMastered(id){
  var d = loadEngScene();
  var c = null;
  for(var i=0;i<d.cards.length;i++){ if(d.cards[i].id === id){ c = d.cards[i]; break; } }
  if(!c) return;
  c.mastered = !c.mastered;
  if(!c.mastered){ d.lastCardId = id; }
  saveEngScene(d); renderEngScene();
  toast(c.mastered ? '✅ 已掌握，可在列表点击「再学」找回' : '↩️ 已放回复习队列');
}
function engSceneShowAdd(){ var b = document.getElementById('engSceneAddBox'); if(b){ b.style.display = (b.style.display === 'none') ? '' : 'none'; } }
function engSceneAdd(){
  var term = (document.getElementById('engSceneTerm').value||'').trim();
  var sentence = (document.getElementById('engSceneSentence').value||'').trim();
  var cat = document.getElementById('engSceneCat').value;
  var note = (document.getElementById('engSceneNote').value||'').trim();
  if(!term || !sentence){ toast('术语和句子都要填'); return; }
  var d = loadEngScene();
  d.cards.push({id:'sc'+Date.now(), term:term, sentence:sentence, cat:cat, note:note, mastered:false});
  saveEngScene(d);
  document.getElementById('engSceneTerm').value = '';
  document.getElementById('engSceneSentence').value = '';
  document.getElementById('engSceneNote').value = '';
  document.getElementById('engSceneAddBox').style.display = 'none';
  renderEngScene(); toast('已添加');
}
function engSceneDel(id){
  var d = loadEngScene();
  d.cards = d.cards.filter(function(c){ return c.id !== id; });
  saveEngScene(d); renderEngScene();
}
/* ===== 场景实战 · AI 批量生成卡片（2026-10-12） ===== */
var ENG_SCENE_CATS = ['谈判','邮件','面试','日常'];
function _engSceneNormCat(s){
  s = String(s||'').trim();
  for(var i=0;i<ENG_SCENE_CATS.length;i++){ if(s.indexOf(ENG_SCENE_CATS[i])>=0) return ENG_SCENE_CATS[i]; }
  var m = {negotiation:'谈判',negotiate:'谈判',bargain:'谈判',pricing:'谈判',quote:'谈判',quotation:'谈判',email:'邮件',mail:'邮件',interview:'面试',resume:'面试',daily:'日常',casual:'日常',greeting:'日常',smalltalk:'日常'};
  var low = s.toLowerCase();
  for(var k in m){ if(low.indexOf(k)>=0) return m[k]; }
  return '日常';
}
function engSceneIngest(items){
  var d = loadEngScene();
  var have = {};
  d.cards.forEach(function(c){ have[String(c.term||'').trim().toLowerCase()] = true; });
  var added = 0, skipped = 0, newIds = [];
  (items||[]).forEach(function(it){
    if(!it || typeof it !== 'object') return;
    var term = _aiStr(it.term || it.word || it.phrase);
    var sentence = _aiStr(it.sentence || it.example || it.usage);
    if(!term || !sentence) return;
    var key = term.toLowerCase();
    if(have[key]){ skipped++; return; }
    have[key] = true;
    var _id = 'sc'+Date.now()+'_'+added;
    d.cards.push({id:_id, term:term, sentence:sentence,
      cat:_engSceneNormCat(it.cat || it.category || it.type),
      note:_aiStr(it.note || it.meaning || it.cn || it.tip), mastered:false});
    newIds.push(_id); added++;
  });
  if(added){ d.lastBatchIds = newIds; saveEngScene(d); renderEngScene(); }
  return {added:added, skipped:skipped};
}
function engSceneAISpec(fromWork){
  if(fromWork) return {title:'🎬 从影视/书籍找表达', label:'给我一部影视 / 一本书的名字', ph:'例：The Office / Suits / 《原则》/ Friends',
    where:'这部作品', task:'挑出 6~10 个最地道、最实用、最值得学的英语表达（以台词/对白为主，附中文意思与使用情境）'};
  return {title:'🤖 AI 生成卡片', label:'给我主题 / 行业 / 场景，或粘贴一段英文（可留空，只用照片）', ph:'例：供应链 · 报价谈判 / 外贸 · 催款邮件 / job interview 常用表达…',
    where:'这个主题/材料', task:'挑出 6~10 个最实用、最值得学的商务/场景英语表达（词或短语 + 例句）'};
}
function engSceneAIFill(fromWork){
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast('请先在设置页配置 AI'); return; }
  var spec = engSceneAISpec(fromWork);
  showPrompt({ title:spec.title, fields:[{label:spec.label, placeholder:spec.ph}], withPhoto:true }).then(function(vals){
    if(!vals) return;
    var q = (vals[0] || '').trim();
    var photoId = vals[vals.length - 1];
    var tip = function(t){ var el = document.getElementById('engSceneAITip'); if(el) el.textContent = t || ''; };
    var prompt = '你是英语学习助手。请针对' + spec.where + '，' + spec.task
      + '。分类只能从「谈判/邮件/面试/日常」中选一个。只输出 JSON，格式为 {"items":[{"term":"词或短语","sentence":"一个地道例句","cat":"谈判/邮件/面试/日常","note":"中文意思或使用情境"}, ...]}，每条字段齐全，不要多余解释，不要出现「字数」「JSON」「字段」等字样。'
      + (q ? '\n\n材料/主题：' + q : '');
    function report(r){
      tip('');
      if(r.added) toast('✅ 已加入 ' + r.added + ' 张卡片' + (r.skipped ? ('，跳过 ' + r.skipped + ' 张重复') : ''));
      else toast(r.skipped ? ('这些表达你都已经有了（跳过 ' + r.skipped + ' 张）') : 'AI 没给出有效卡片，换个说法再试');
    }
    function doChat(userContent){
      tip('AI 正在生成…');
      var msgs = [{role:'system', content:'你是严谨的英语学习素材整理助手，输出必须是合法 JSON。'}, {role:'user', content:userContent}];
      aiChat(c, msgs, 60).then(function(res){
        var o = parseAIJSON(res.content);
        var items = (o && Object.prototype.toString.call(o.items) === '[object Array]') ? o.items : null;
        if(!items || !items.length){ tip('没找到合适的表达，换个说法再试'); return; }
        report(engSceneIngest(items));
      }).catch(function(err){ tip(''); toast('AI 出错：' + ((err && err.message) || '')); });
    }
    if(photoId){
      if(!aiSupportsVision(c)){ toast('当前模型不支持看图，请在设置页换成视觉模型（如 智谱 glm-5.3-flash）'); return; }
      getPhoto(photoId).then(function(data){ if(!data){ toast('没读到照片'); return; } doChat([{type:'text', text:prompt}, {type:'image_url', image_url:{url:data}}]); });
    } else {
      if(!q){ toast('至少给个主题或一张照片'); return; }
      doChat(prompt);
    }
  });
}
/* ===== 场景实战 · 列表：分类筛选 / 搜索 / 折叠 / 最近新增标记 ===== */
var engSceneFilter = 'all';
var engSceneQuery = '';
var engSceneExpanded = false;
var ENG_SCENE_SHOW_N = 10;
function _engSceneLastIds(d){ var m={}; ((d && d.lastBatchIds) || []).forEach(function(id){ m[id]=1; }); return m; }
function renderEngSceneListBar(d){
  var bar = document.getElementById('engSceneListBar'); if(!bar) return;
  d = d || loadEngScene();
  var chips = '<button class="chip'+(engSceneFilter==='all'?' active':'')+'" onclick="engSceneSetCat(\'all\')">全部</button>';
  chips += ENG_SCENE_CATS.map(function(c){
    var n = d.cards.filter(function(x){ return x.cat===c; }).length;
    return '<button class="chip'+(engSceneFilter===c?' active':'')+'" onclick="engSceneSetCat(\''+c+'\')">'+c+(n?(' '+n):'')+'</button>';
  }).join('');
  var newN = (d.lastBatchIds||[]).length;
  if(newN) chips += '<button class="chip'+(engSceneFilter==='__new'?' active':'')+'" onclick="engSceneSetCat(\'__new\')">🆕 最近新增 '+newN+'</button>';
  bar.innerHTML = '<div class="eng-list-bar"><div class="eng-filter-bar">'+chips+'</div>'
    + '<input id="engSceneSearch" class="eng-list-search" placeholder="🔍 搜术语/中文…" value="'+esc(engSceneQuery)+'" oninput="engSceneSetQuery(this.value)"></div>';
}
function renderEngSceneList(d){
  var list = document.getElementById('engSceneCardList'); if(!list) return;
  d = d || loadEngScene();
  var lastIds = _engSceneLastIds(d);
  var q = engSceneQuery.trim().toLowerCase();
  var arr = d.cards.filter(function(c){
    if(engSceneFilter==='__new'){ if(!lastIds[c.id]) return false; }
    else if(engSceneFilter!=='all'){ if(c.cat!==engSceneFilter) return false; }
    if(q){ var hay = ((c.term||'')+' '+(c.note||'')+' '+(c.sentence||'')).toLowerCase(); if(hay.indexOf(q)<0) return false; }
    return true;
  });
  if(!arr.length){ list.innerHTML = '<div class="muted">没有匹配的卡片。</div>'; return; }
  var ordered = arr.slice().reverse();
  var shown = engSceneExpanded ? ordered : ordered.slice(0, ENG_SCENE_SHOW_N);
  var html = shown.map(function(c){
    return '<div class="eng-card-row'+(c.mastered?' done':'')+'">'
      + '<div class="eng-card-info"><div class="eng-card-term-line">'+esc(c.term)
      + (lastIds[c.id]?' <span class="eng-fresh">🆕 新增</span>':'')
      + ' <span class="eng-cat-tag">'+esc(c.cat)+'</span></div>'
      + (c.note?'<div class="eng-card-cn">'+esc(c.note)+'</div>':'')
      + '</div>'
      + '<span class="eng-card-ops"><button class="btn ghost sm eng-st" title="点击切换掌握状态" onclick="engSceneToggleMastered(\''+c.id+'\')">'+(c.mastered?'✅ 再学':'⬜ 记住')+'</button> <button class="btn ghost sm" onclick="engSceneDel(\''+c.id+'\')">🗑️</button></span></div>';
  }).join('');
  if(ordered.length > ENG_SCENE_SHOW_N){
    html += engSceneExpanded ? '<button class="btn ghost sm eng-more" onclick="engSceneExpand(0)">收起</button>'
      : '<button class="btn ghost sm eng-more" onclick="engSceneExpand(1)">展开全部 '+ordered.length+' 张</button>';
  }
  list.innerHTML = html;
}
function engSceneSetCat(c){ engSceneFilter = c; engSceneExpanded = false; var d = loadEngScene(); renderEngSceneListBar(d); renderEngSceneList(d); }
function engSceneSetQuery(v){ engSceneQuery = v || ''; renderEngSceneList(); }
function engSceneExpand(on){ engSceneExpanded = !!on; renderEngSceneList(); }
function engSceneSwitch(scn){
  engSceneSub = scn;
  var chips = document.querySelectorAll('#cet6-sub-scene .eng-scene-tabs .chip');
  chips.forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-scn') === scn); });
  renderEngSceneChat();
}
function renderEngSceneChat(){
  var box = document.getElementById('engSceneChat'); if(!box) return;
  var chats = loadEngSceneChats();
  var msgs = chats[engSceneSub] || [];
  if(!msgs.length){
    var greet = engSceneSub === 'negotiation' ? '你好，我们开始谈吧。你想先聊交期还是价格？'
      : engSceneSub === 'email' ? '把你想写的邮件发给我，我来帮你润色成专业商务英语。'
      : '先做个英文自我介绍？';
    box.innerHTML = '<div class="m-msg ai">'+esc(greet)+'</div>';
    return;
  }
  box.innerHTML = msgs.map(function(m){ return '<div class="m-msg '+(m.role==='user'?'user':'ai')+'">'+esc(m.content)+'</div>'; }).join('');
  box.scrollTop = box.scrollHeight;
}
function engSceneSend(){
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast('请先在设置里配置 AI'); return; }
  var input = document.getElementById('engSceneInput');
  var q = (input.value||'').trim(); if(!q) return;
  input.value = '';
  var chats = loadEngSceneChats();
  chats[engSceneSub] = chats[engSceneSub] || [];
  chats[engSceneSub].push({role:'user', content:q});
  saveEngSceneChats(chats);
  var box = document.getElementById('engSceneChat');
  box.innerHTML += '<div class="m-msg user">'+esc(q)+'</div>';
  box.innerHTML += '<div class="m-msg ai" id="engSceneThinking">思考中…</div>';
  box.scrollTop = box.scrollHeight;
  var history = chats[engSceneSub].map(function(m){ return {role:m.role, content:m.content}; });
  aiChat(c, [{role:'system', content:ENG_SCENE_SYS[engSceneSub]}].concat(history), 60).then(function(res){
    var el = document.getElementById('engSceneThinking'); if(el) el.remove();
    var text = (res.content||'').replace(/^```[a-zA-Z]*/,'').replace(/```$/,'').trim();
    chats[engSceneSub].push({role:'assistant', content:text});
    saveEngSceneChats(chats);
    box.innerHTML += '<div class="m-msg ai">'+esc(text)+'</div>';
    box.scrollTop = box.scrollHeight;
  }).catch(function(err){
    var el = document.getElementById('engSceneThinking'); if(el) el.remove();
    box.innerHTML += '<div class="m-msg ai" style="color:#e74c3c">出错了：'+esc(err.message||'')+'</div>';
  });
}
function engSceneClear(){
  var chats = loadEngSceneChats();
  chats[engSceneSub] = []; saveEngSceneChats(chats); renderEngSceneChat();
}
/* 长期积累 */
var ENG_LONG_META = {
  vocab: { title:'📘 跨场景生词', fields:[{k:'word',ph:'单词'},{k:'phonetic',ph:'音标(可选)'},{k:'meaning',ph:'释义'},{k:'phrases',ph:'相关词组/搭配',hidden:true},{k:'examples',ph:'例句(英中对照)',hidden:true},{k:'source',ph:'来源:书/剧/生活(可选)'},{k:'note',ph:'备注(可选)'}] },
  quotes: { title:'💬 喜欢的英文句', fields:[{k:'sentence',ph:'英文句子'},{k:'source',ph:'出处(可选)'},{k:'note',ph:'为什么喜欢(可选)'}] },
  notes: { title:'🎬 阅读·观影笔记', fields:[{k:'title',ph:'书名/片名'},{k:'type',ph:'类型:书/剧/播客'},{k:'excerpt',ph:'摘抄/片段(可选)'},{k:'reflection',ph:'感想'}] },
  journals: { title:'✍️ 英文随笔', fields:[{k:'content',ph:'用英文写点什么…'}] }
};

/* 单条精查：给一个词/短语/句子，联网补全后直接收录 */
var ENG_ENRICH_SPEC = {
  vocab: { name:'生词', seedKey:'word',
    ask: '用户给的是一个单词或短语（中文或英文都行）',
    shape: '{"word":"规范写法（原形或常用形式）","phonetic":"国际音标，用 /.../ 包裹","meaning":"中文释义（含词性与常用义项）","phrases":["相关词组或固定搭配1","相关词组或固定搭配2"],"examples":["英文例句1（附中文翻译）","英文例句2（附中文翻译）"],"source":"","note":"记忆点：词根词缀 / 易混词 / 使用场景"}',
    req: 'phrases 给 3~5 条，examples 给 2~3 条' },
  quotes: { name:'金句', seedKey:'sentence',
    ask: '用户给的是一句中文意思，或一句英文',
    shape: '{"sentence":"地道自然的英文句子","source":"出处（不确定就留空）","note":"中文意思 + 用法或适用场景"}',
    req: 'sentence 要地道、好用、值得背下来' }
};
function loadEngLong(){
  var d = null;
  try{ d = JSON.parse(localStorage.getItem(ENG_LONG_KEY)); }catch(e){}
  if(!d || typeof d !== 'object'){ d = {vocab:[], quotes:[], notes:[], journals:[]}; }
  ['vocab','quotes','notes','journals'].forEach(function(k){ if(!Array.isArray(d[k])) d[k] = []; });
  return d;
}
function saveEngLong(d){ try{ localStorage.setItem(ENG_LONG_KEY, JSON.stringify(d)); markLocalChange(); }catch(e){} }
function renderEngLong(){
  var meta = ENG_LONG_META[engLongSub];
  var body = document.getElementById('engLongBody'); if(!body) return;
  var fields = meta.fields;
  var formFields = fields.filter(function(f){ return !f.hidden; });
  var form = '<div class="eng-add">' + formFields.map(function(f){ return '<div class="eng-add-field"><input id="engLong_'+f.k+'" placeholder="'+f.ph+'">'
    + '<button type="button" class="voice-btn" data-target="engLong_'+f.k+'" onclick="toggleVoice(\'engLong_'+f.k+'\')">🎤</button></div>'; }).join('')
    + '<button class="btn" onclick="engLongAdd()">保存</button></div>';
  var d = loadEngLong();
  var aiBtn = (engLongSub === 'journals') ? '' : '<div style="display:flex;gap:6px;flex-wrap:wrap">'
    + (ENG_ENRICH_SPEC[engLongSub] ? '<button class="btn ghost sm" onclick="engLongEnrich()">✨ AI 补全</button>' : '')
    + '<button class="btn ghost sm" onclick="engLongPhotoFill()">📷 拍图识别</button><button class="btn ghost sm" onclick="engLongAIFill()">🤖 AI 帮我找</button></div>';
  var _counts = '📘 生词 ' + (d.vocab||[]).length + ' · 💬 金句 ' + (d.quotes||[]).length + ' · 🎬 笔记 ' + (d.notes||[]).length + ' · ✍️ 随笔 ' + (d.journals||[]).length;
  body.innerHTML = '<div class="eng-summary"><div class="eng-sum-text">' + _counts + '</div>'
    + '<button class="btn ghost sm" onclick="engExportLongMD()">📤 导出到知识库</button></div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">'
    + '<div class="muted">' + meta.title + '</div>' + aiBtn + '</div>'
    + '<div id="engLongAITip" class="muted" style="margin-bottom:6px"></div>'
    + form + '<div id="engLongListBar"></div><div class="eng-long-list" id="engLongList"></div>';
  initVoiceInput();
  renderEngLongListBar(d);
  renderEngLongList(d);
}
function engLongSwitch(sub){
  engLongSub = sub;
  engLongQuery = ''; engLongExpanded = false; engLongFilter = 'all';
  var tabs = document.querySelectorAll('#engLongTabs .cet6-inner-tab');
  tabs.forEach(function(t){ t.classList.toggle('active', t.getAttribute('data-sub') === sub); });
  renderEngLong();
}
function engLongAdd(){
  var meta = ENG_LONG_META[engLongSub];
  var formFields = meta.fields.filter(function(f){ return !f.hidden; });
  var obj = {id:'el'+Date.now()};
  var empty = true;
  formFields.forEach(function(f){ var v = (document.getElementById('engLong_'+f.k).value||'').trim(); obj[f.k] = v; if(v) empty = false; });
  if(empty){ toast('至少填一项'); return; }
  var d = loadEngLong();
  d[engLongSub] = d[engLongSub] || [];
  d[engLongSub].push(obj); saveEngLong(d);
  formFields.forEach(function(f){ var el = document.getElementById('engLong_'+f.k); if(el) el.value = ''; });
  renderEngLong(); toast('已保存');
}
function engLongDel(sub, id){
  var d = loadEngLong();
  d[sub] = d[sub].filter(function(x){ return x.id !== id; });
  saveEngLong(d); renderEngLong();
}
/* ===== 长期积累 · 列表：类型筛选 / 搜索 / 折叠 ===== */
var engLongQuery = '';
var engLongExpanded = false;
var engLongFilter = 'all';
var ENG_LONG_SHOW_N = 10;
var ENG_LONG_NOTE_TYPES = ['书','剧','播客'];
var ENG_LONG_SEARCH_KEYS = ['word','phonetic','meaning','phrases','examples','source','note','sentence','title','type','excerpt','reflection','content'];
function _engLongNoteType(it){
  var t = String((it && it.type) || '').trim();
  if(!t) return '其他';
  for(var i=0;i<ENG_LONG_NOTE_TYPES.length;i++){ if(t.indexOf(ENG_LONG_NOTE_TYPES[i]) >= 0) return ENG_LONG_NOTE_TYPES[i]; }
  return '其他';
}
function _engLongHay(it){
  var parts = [];
  ENG_LONG_SEARCH_KEYS.forEach(function(k){ if(it[k]) parts.push(String(it[k])); });
  return parts.join(' ').toLowerCase();
}
function engLongListItems(d){
  d = d || loadEngLong();
  var arr = (d[engLongSub] || []).slice();
  if(engLongSub === 'notes' && engLongFilter !== 'all'){
    arr = arr.filter(function(it){ return _engLongNoteType(it) === engLongFilter; });
  }
  var q = engLongQuery.trim().toLowerCase();
  if(q){ arr = arr.filter(function(it){ return _engLongHay(it).indexOf(q) >= 0; }); }
  return arr;
}
function renderEngLongListBar(d){
  var bar = document.getElementById('engLongListBar'); if(!bar) return;
  d = d || loadEngLong();
  var chips = '';
  if(engLongSub === 'notes'){
    var pool = d.notes || [];
    chips += '<button class="chip'+(engLongFilter==='all'?' active':'')+'" onclick="engLongSetCat(\'all\')">全部</button>';
    ENG_LONG_NOTE_TYPES.concat(['其他']).forEach(function(t){
      var n = pool.filter(function(x){ return _engLongNoteType(x)===t; }).length;
      if(!n) return;
      chips += '<button class="chip'+(engLongFilter===t?' active':'')+'" onclick="engLongSetCat(\''+t+'\')">'+t+(n?(' '+n):'')+'</button>';
    });
  }
  var search = '<input id="engLongSearch" class="eng-list-search" placeholder="🔍 搜索…" value="'+esc(engLongQuery)+'" oninput="engLongSetQuery(this.value)">';
  bar.innerHTML = '<div class="eng-list-bar"><div class="eng-filter-bar">'+chips+'</div>'+search+'</div>';
}
function renderEngLongList(d){
  var list = document.getElementById('engLongList'); if(!list) return;
  d = d || loadEngLong();
  var metas = ENG_LONG_META[engLongSub];
  var fields = metas.fields;
  var SUB_KEYS = ['note','reflection','source','excerpt','type','phrases','examples'];
  var mainFields = fields.filter(function(f){ return SUB_KEYS.indexOf(f.k) < 0; });
  var subFields = (engLongSub === 'vocab') ? ['phrases','examples','note'] : (engLongSub === 'quotes') ? ['note','source'] : (engLongSub === 'notes') ? ['reflection'] : [];
  var arr = engLongListItems(d);
  var filtering = (engLongQuery.trim() !== '' || (engLongSub === 'notes' && engLongFilter !== 'all'));
  if(!arr.length){ list.innerHTML = '<div class="muted">' + (filtering ? '没有匹配的记录。' : '还没有记录，写下第一条吧。') + '</div>'; return; }
  var ordered = arr.slice().reverse();
  var shown = engLongExpanded ? ordered : ordered.slice(0, ENG_LONG_SHOW_N);
  var html = shown.map(function(it){
    return '<div class="eng-long-item"><div class="eng-long-main">' + mainFields.map(function(f){ return '<div>'+esc(it[f.k]||'')+'</div>'; }).join('')
      + (engLongSub === 'notes' && it.type ? '<div><span class="eng-cat-tag">'+esc(_engLongNoteType(it))+'</span></div>' : '')
      + subFields.map(function(k){ return it[k] ? '<div class="muted">'+esc(it[k])+'</div>' : ''; }).join('')
      + (engLongSub === 'notes' && it.excerpt ? '<div class="muted">“'+esc(it.excerpt)+'”</div>' : '')
      + '</div><button class="btn ghost sm" onclick="engLongDel(\''+engLongSub+'\',\''+it.id+'\')">🗑️</button></div>';
  }).join('');
  if(ordered.length > ENG_LONG_SHOW_N){
    html += engLongExpanded ? '<button class="btn ghost sm eng-more" onclick="engLongExpand(0)">收起</button>'
      : '<button class="btn ghost sm eng-more" onclick="engLongExpand(1)">展开全部 '+ordered.length+' 条</button>';
  }
  list.innerHTML = html;
}
function engLongSetQuery(v){ engLongQuery = v || ''; renderEngLongList(); }
function engLongExpand(on){ engLongExpanded = !!on; renderEngLongList(); }
function engLongSetCat(c){ engLongFilter = c; engLongExpanded = false; renderEngLongListBar(); renderEngLongList(); }
/* ===== 长期积累 · AI 辅助（找词句 / 识图） ===== */
var AI_VISION_HINTS = ['glm-4v','glm-4.1v','glm-4.5v','glm-5.3-flash','qwen-vl','qwen2-vl','qwen2.5-vl','qwen3-vl','gpt-4o','gpt-4.1','gemini','claude-3','claude-4','internvl','deepseek-vl'];
function aiSupportsVision(cfg){
  var m = String((cfg && cfg.model) || '').toLowerCase();
  for(var i=0;i<AI_VISION_HINTS.length;i++){ if(m.indexOf(AI_VISION_HINTS[i]) >= 0) return true; }
  return false;
}
function engLongAISpec(){
  if(engLongSub === 'vocab') return {
    task: '从材料中挑出 5~8 个最值得学的供应链/商务英语单词或短语',
    item: '{"word":"单词或短语","phonetic":"音标(可空)","meaning":"中文释义","source":"来源(书名/剧名/文章名)","note":"一个例句或记忆点"}',
    name: '生词' };
  if(engLongSub === 'quotes') return {
    task: '挑出 5~8 句地道、好用、值得背下来的英文句子',
    item: '{"sentence":"英文句子","source":"出处","note":"中文意思或喜欢的原因"}',
    name: '金句' };
  if(engLongSub === 'notes') return {
    task: '提炼这本书/影视/播客的核心要点，给出 3~6 条笔记',
    item: '{"title":"书名或片名","type":"书/剧/播客","excerpt":"摘抄或片段(可空)","reflection":"要点或感想"}',
    name: '笔记' };
  return null;
}
function engLongAIFill(){
  var spec = engLongAISpec();
  if(!spec){ toast('随笔请自己写哦～'); return; }
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast('请先在设置页配置 AI'); return; }
  showPrompt({
    title: '🤖 AI 帮我找' + spec.name,
    fields: [{label:'给我书名 / 剧名 / 主题，或粘贴一段英文（可留空，只用照片）', placeholder:'例：《原则》/ The Office / 供应商谈判常用表达…'}],
    withPhoto: true
  }).then(function(vals){
    if(!vals) return;
    var q = (vals[0] || '').trim();
    var photoId = vals[vals.length - 1];
    function tip(t){ var el = document.getElementById('engLongAITip'); if(el) el.textContent = t || ''; }
    var prompt = '你是英语学习助手。请针对下面的材料/主题，' + spec.task
      + '。只输出 JSON，格式为 {"items":[' + spec.item + ', ...]}，每条字段齐全，不要多余解释，不要出现「字数」「JSON」「字段」等字样。'
      + (q ? '\n\n材料/主题：' + q : '');
    function doChat(userContent){
      tip('AI 正在生成…');
      var msgs = [{role:'system', content:'你是严谨的英语学习素材整理助手，输出必须是合法 JSON。'},
                  {role:'user', content:userContent}];
      aiChat(c, msgs, 60).then(function(res){
        var o = parseAIJSON(res.content);
        var items = (o && Object.prototype.toString.call(o.items) === '[object Array]') ? o.items : null;
        if(!items || !items.length){ tip('没找到合适的条目，换个说法再试'); return; }
        var d = loadEngLong();
        d[engLongSub] = d[engLongSub] || [];
        var fields = ENG_LONG_META[engLongSub].fields;
        var added = 0;
        items.forEach(function(it){
          if(!it || typeof it !== 'object') return;
          var obj = {id:'el' + Date.now() + '_' + added};
          var ok = false;
          fields.forEach(function(f){ var v = _aiJoin(it[f.k]); obj[f.k] = v; if(v) ok = true; });
          if(ok){ d[engLongSub].push(obj); added++; }
        });
        saveEngLong(d); renderEngLong();
        tip('');
        toast(added ? ('✅ AI 已加入 ' + added + ' 条' + spec.name) : 'AI 没给出有效条目，再试一次');
      }).catch(function(err){ tip(''); toast('AI 出错：' + ((err && err.message) || '')); });
    }
    if(photoId){
      if(!aiSupportsVision(c)){ toast('当前模型不支持看图，请在设置页换成视觉模型（如 智谱 glm-5.3-flash）'); return; }
      getPhoto(photoId).then(function(data){
        if(!data){ toast('没读到照片'); return; }
        doChat([{type:'text', text:prompt}, {type:'image_url', image_url:{url:data}}]);
      });
    } else {
      if(!q){ toast('至少给个主题或一张照片'); return; }
      doChat(prompt);
    }
  });
}
/* 长期积累 · 直连拍图识别（表单行一键按钮） */
function engLongIngest(items, specName){
  if(!items || !items.length) return 0;
  var d = loadEngLong();
  d[engLongSub] = d[engLongSub] || [];
  var fields = ENG_LONG_META[engLongSub].fields;
  var added = 0;
  items.forEach(function(it){
    if(!it || typeof it !== 'object') return;
    var obj = {id:'el' + Date.now() + '_' + added};
    var ok = false;
    fields.forEach(function(f){ var v = _aiJoin(it[f.k]); obj[f.k] = v; if(v) ok = true; });
    if(ok){ d[engLongSub].push(obj); added++; }
  });
  if(added) saveEngLong(d);
  renderEngLong();
  return added;
}
function engLongPhotoFill(){
  var spec = engLongAISpec();
  if(!spec){ toast('随笔请自己写哦～'); return; }
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast('请先在设置页配置 AI'); return; }
  if(!aiSupportsVision(c)){ toast('当前模型不支持看图，请在设置页换成视觉模型（如 智谱 glm-5.3-flash / 通义 qwen-vl）'); return; }
  var tip = function(t){ var el = document.getElementById('engLongAITip'); if(el) el.textContent = t || ''; };
  tip('请选择或拍摄一张图片…');
  pickPhoto().then(function(photo){
    if(!photo || !photo.data){ tip(''); return; }
    var prompt = '你是英语学习助手。请识别这张图片（书页 / 单词表 / 台词截图 / 笔记等）中的内容，' + spec.task
      + '。只输出 JSON，格式为 {"items":[' + spec.item + ', ...]}，每条字段齐全，不要多余解释，不要出现「字数」「JSON」「字段」等字样。';
    tip('AI 正在识别图片…');
    var msgs = [{role:'system', content:'你是严谨的英语学习素材整理助手，能识别图片内容，输出必须是合法 JSON。'},
                {role:'user', content:[{type:'text', text:prompt}, {type:'image_url', image_url:{url:photo.data}}]}];
    aiChat(c, msgs, 60).then(function(res){
      var o = parseAIJSON(res.content);
      var items = (o && Object.prototype.toString.call(o.items) === '[object Array]') ? o.items : null;
      var added = engLongIngest(items, spec.name);
      tip('');
      toast(added ? ('✅ 已从图片识别并加入 ' + added + ' 条' + spec.name) : 'AI 没识别出有效条目，换张更清晰的图再试');
    }).catch(function(err){ tip(''); toast('AI 出错：' + ((err && err.message) || '')); });
  });
}

/* 长期积累 · 单条精查：给一个词/短语/句子，AI 补全后直接收录 */
function engLongEnrich(){
  var spec = ENG_ENRICH_SPEC[engLongSub];
  if(!spec){ toast('笔记和随笔请自己写哦～'); return; }
  var c = loadAIConfig();
  if(!(c && c.key && c.base && c.model)){ toast('请先在设置页配置 AI'); return; }
  var seedEl = document.getElementById('engLong_' + spec.seedKey);
  var seed = seedEl ? String(seedEl.value || '').trim() : '';
  function tip(t){ var x = document.getElementById('engLongAITip'); if(x) x.textContent = t || ''; }
  function go(q){
    q = String(q || '').trim();
    if(!q){ toast('先写一个单词 / 短语 / 句子'); return; }
    var canWeb = aiWebSupport(c);
    var prompt = '你是英语词典编纂助手。' + spec.ask + '，请整理成一份完整、准确的学习卡片。\n' +
      '只输出 JSON，格式为：' + spec.shape + '\n' +
      '要求：' + spec.req + '；中文说明用中文；不要多余解释；不要出现「字数」「JSON」「字段」等字样。\n\n' +
      '用户输入：' + q;
    tip(canWeb ? 'AI 正在联网查询…' : '当前模型没有内置联网，正在用模型已有知识整理…');
    var msgs = [{role:'system', content:'你是严谨的英语词典编纂助手，输出必须是合法 JSON。'},
                {role:'user', content:prompt}];
    aiChat(c, msgs, 60, {search: canWeb}).then(function(res){
      var o = parseAIJSON(res.content);
      if(!o || typeof o !== 'object'){ tip(''); toast('没解析出结果，换个写法再试'); return; }
      var d = loadEngLong();
      d[engLongSub] = d[engLongSub] || [];
      var obj = {id:'el' + Date.now()};
      var ok = false;
      ENG_LONG_META[engLongSub].fields.forEach(function(f){
        var raw2 = _aiJoin(o[f.k]);
        var v = (f.k === 'phrases' || f.k === 'examples') ? raw2 : _stripAIMeta(raw2);
        obj[f.k] = v;
        if(v) ok = true;
      });
      if(!obj[spec.seedKey]){ obj[spec.seedKey] = q; ok = true; }
      if(!ok){ tip(''); toast('AI 没给出有效内容，再试一次'); return; }
      d[engLongSub].push(obj);
      saveEngLong(d);
      if(seedEl) seedEl.value = '';
      renderEngLong();
      toast('✅ 已收录到' + spec.name + '（' + (canWeb ? '联网核实' : '模型知识·未联网') + '）');
    }).catch(function(err){ tip(''); toast('AI 出错：' + ((err && err.message) || '')); });
  }
  if(seed){ go(seed); }
  else {
    showPrompt({ title:'✨ AI 补全' + spec.name,
      fields:[{ label:'输入单词 / 词组 / 句子（中文或英文都行）',
        placeholder: engLongSub === 'vocab' ? '例：majeure / force majeure / 不可抗力' : '例：我们要严格遵守合同条款' }] })
      .then(function(v){ if(v) go(v[0]); });
  }
}
/* ===== 英语成长台 · 复习闯关 ===== */
var GAME_KEY = 'weh_eng_game_v1';
var ENG_INTERVALS = [0, 1, 3, 7, 15, 30];   /* 天：level 对应的下次复习间隔 */
var ENG_BADGES = [
  {id:'s3',  icon:'🔥', name:'三日不辍', desc:'连续复习打卡 3 天'},
  {id:'s7',  icon:'🏅', name:'一周坚持', desc:'连续复习打卡 7 天'},
  {id:'r50', icon:'⭐', name:'复习达人', desc:'累计复习 50 次'},
  {id:'r150',icon:'💎', name:'百炼成钢', desc:'累计复习 150 次'},
  {id:'c10', icon:'🧠', name:'掌握十卡', desc:'场景卡掌握满 10 张'},
  {id:'a20', icon:'📚', name:'积累有方', desc:'长期积累满 20 条'}
];
var _engGame = null;
function engTodayKey(){
  var d = new Date();
  return d.getFullYear() + '-' + ('0'+(d.getMonth()+1)).slice(-2) + '-' + ('0'+d.getDate()).slice(-2);
}
function loadEngGame(){
  var d = null;
  try{ d = JSON.parse(localStorage.getItem(GAME_KEY)); }catch(e){}
  if(!d || typeof d !== 'object'){ d = {streak:0, lastDay:'', stars:0, reviews:0, badges:[], history:[]}; }
  if(!Array.isArray(d.badges)) d.badges = [];
  if(!Array.isArray(d.history)) d.history = [];
  if(typeof d.streak !== 'number') d.streak = 0;
  if(typeof d.stars !== 'number') d.stars = 0;
  if(typeof d.reviews !== 'number') d.reviews = 0;
  if(typeof d.lastDay !== 'string') d.lastDay = '';
  return d;
}
function saveEngGame(d){ try{ localStorage.setItem(GAME_KEY, JSON.stringify(d)); markLocalChange(); }catch(e){} }
function engEnsureCardFields(){
  var d = loadEngScene();
  var changed = false;
  d.cards.forEach(function(c){
    if(typeof c.level !== 'number'){ c.level = 0; changed = true; }
    if(typeof c.due !== 'number'){ c.due = 0; changed = true; }
  });
  if(changed) saveEngScene(d);
  return d;
}
function engDueCards(){
  var d = engEnsureCardFields();
  var now = Date.now();
  return d.cards.filter(function(c){ return !c.due || c.due <= now; });
}
function engShuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function engPickGameItems(){
  var d = engEnsureCardFields();
  var now = Date.now();
  var pool = d.cards.slice().sort(function(a,b){ return (a.due||0) - (b.due||0); });
  var items = [];
  for(var i=0;i<pool.length && items.length<6;i++){
    var c = pool[i];
    if(!c.due || c.due <= now) items.push({kind:'card', id:c.id});
  }
  var L = loadEngLong();
  var extra = engShuffle((L.vocab||[]).slice()).slice(0,2);
  extra.forEach(function(v){ items.push({kind:'vocab', id:v.id}); });
  if(items.length > 8) items = items.slice(0,8);
  return engShuffle(items);
}
function engBadgeCheck(g){
  var d = loadEngScene();
  var masteredN = d.cards.filter(function(c){ return c.mastered; }).length;
  var L = loadEngLong();
  var accN = (L.vocab||[]).length + (L.quotes||[]).length + (L.notes||[]).length + (L.journals||[]).length;
  var newly = [];
  ENG_BADGES.forEach(function(b){
    if(g.badges.indexOf(b.id) >= 0) return;
    var hit = false;
    if(b.id === 's3') hit = g.streak >= 3;
    else if(b.id === 's7') hit = g.streak >= 7;
    else if(b.id === 'r50') hit = g.reviews >= 50;
    else if(b.id === 'r150') hit = g.reviews >= 150;
    else if(b.id === 'c10') hit = masteredN >= 10;
    else if(b.id === 'a20') hit = accN >= 20;
    if(hit){ g.badges.push(b.id); newly.push(b); }
  });
  return newly;
}
function renderEngBadges(g){
  return '<div class="eng-block" style="margin-top:12px"><div class="card-head">🏅 成就</div>'
    + '<div class="eng-badges">' + ENG_BADGES.map(function(b){
        var got = g.badges.indexOf(b.id) >= 0;
        return '<div class="eng-badge' + (got ? ' got' : '') + '" title="' + b.desc + '">'
          + '<div class="eng-badge-icon">' + b.icon + '</div>'
          + '<div class="eng-badge-name">' + b.name + '</div></div>';
      }).join('') + '</div></div>';
}
function renderEngHistory(g){
  var h = (g && g.history) || [];
  var rows = h.length ? h.slice(0, 8).map(function(x){
    return '<div class="eng-hist-row"><span>' + esc(x.day) + '</span><span>答对 ' + (x.ok||0) + ' / ' + (x.n||0) + '　+' + (x.ok||0) + ' ⭐</span></div>';
  }).join('') : '<div class="muted">还没有复习记录，完成一轮闯关就会记在这里。</div>';
  return '<div class="eng-block" style="margin-top:12px"><div class="card-head">📜 复习记录（最近 8 次）</div><div class="eng-hist-list">' + rows + '</div></div>';
}
function engGameQuestionHTML(){
  var it = _engGame.items[_engGame.idx];
  var front = '', back = '';
  if(it.kind === 'card'){
    var d = loadEngScene(); var c = null;
    d.cards.forEach(function(x){ if(x.id === it.id) c = x; });
    if(!c) return '';
    front = esc(c.term);
    back = esc(c.sentence) + (c.note ? '　—　' + esc(c.note) : '');
  } else {
    var L = loadEngLong(); var v = null;
    (L.vocab||[]).forEach(function(x){ if(x.id === it.id) v = x; });
    if(!v) return '';
    front = esc(v.word);
    back = esc(v.meaning) + (v.note ? '　—　' + esc(v.note) : '');
  }
  return '<div class="eng-block" style="margin-top:12px">'
    + '<div class="muted">第 ' + (_engGame.idx+1) + ' / ' + _engGame.items.length + ' 题</div>'
    + '<div class="eng-game-front">' + front + '</div>'
    + '<div class="eng-game-back" id="engGameBack" style="display:none">' + back + '</div>'
    + '<div class="eng-actions" style="margin-top:12px">'
    + '<button class="btn ghost" id="engGameRevealBtn" onclick="engGameReveal()">👀 看答案</button>'
    + '<button class="btn" onclick="engGameAnswer(1)">✅ 记住了</button>'
    + '<button class="btn ghost" onclick="engGameAnswer(0)">🤔 没记住</button>'
    + '</div></div>';
}
function renderEngGame(){
  var body = document.getElementById('engGameBody'); if(!body) return;
  var g = loadEngGame();
  var today = engTodayKey();
  var doneToday = (g.lastDay === today);
  var dueN = engDueCards().length;
  function sb(icon, n, label){ return '<div class="eng-game-stat"><div class="n">' + n + '</div><div class="l">' + icon + ' ' + label + '</div></div>'; }
  var html = '<div class="eng-game-stats">'
    + sb('🔥', g.streak, '连续') + sb('⭐', g.stars, '星星') + sb('🔁', g.reviews, '复习') + sb('📅', dueN, '待复习')
    + '</div>';
  if(_engGame && _engGame.idx < _engGame.items.length){
    html += engGameQuestionHTML();
  } else {
    html += '<div class="eng-block" style="margin-top:12px">'
      + '<button class="btn primary" onclick="engStartGame()">🎮 开始今日闯关' + (doneToday ? '（加练）' : '') + '</button>'
      + '<div class="muted" style="margin-top:10px;line-height:1.6">每天 5 分钟：复习到期的卡片 + 随机回顾你积累的生词。答对攒 ⭐，连续打卡有徽章。想导出到知识库，用「场景实战 / 长期积累」里的「📤 导出到知识库」。</div>'
      + '</div>';
  }
  html += renderEngHistory(g);
  html += renderEngBadges(g);
  body.innerHTML = html;
}
function engStartGame(){
  var items = engPickGameItems();
  if(!items.length){ toast('暂时没有可复习的卡片，先去场景实战加几张吧'); return; }
  _engGame = {items:items, idx:0, ok:0};
  renderEngGame();
}
function engGameReveal(){
  var b = document.getElementById('engGameBack'); if(b) b.style.display = 'block';
  var btn = document.getElementById('engGameRevealBtn'); if(btn) btn.style.display = 'none';
}
function engGameAnswer(ok){
  if(!_engGame) return;
  var it = _engGame.items[_engGame.idx];
  if(it && it.kind === 'card'){
    var d = engEnsureCardFields(); var c = null;
    d.cards.forEach(function(x){ if(x.id === it.id) c = x; });
    if(c){
      if(ok){
        c.level = Math.min((c.level||0)+1, ENG_INTERVALS.length-1);
        c.mastered = true;
        c.due = Date.now() + ENG_INTERVALS[c.level] * 86400000;
      } else {
        c.level = 0; c.mastered = false; c.due = 0;
      }
      saveEngScene(d);
    }
  }
  if(ok) _engGame.ok++;
  var g = loadEngGame(); g.reviews = (g.reviews||0) + 1; saveEngGame(g);
  _engGame.idx++;
  if(_engGame.idx >= _engGame.items.length){ engFinishGame(); }
  else { renderEngGame(); }
}
function engFinishGame(){
  var g = loadEngGame();
  var today = engTodayKey();
  var n = _engGame.items.length, okN = _engGame.ok;
  g.stars = (g.stars||0) + okN;
  if(g.lastDay !== today){
    var y = new Date(Date.now() - 86400000);
    var yk = y.getFullYear() + '-' + ('0'+(y.getMonth()+1)).slice(-2) + '-' + ('0'+y.getDate()).slice(-2);
    g.streak = (g.lastDay === yk) ? (g.streak||0)+1 : 1;
    g.lastDay = today;
  }
  var newly = engBadgeCheck(g);
  g.history = g.history || [];
  g.history.unshift({day:today, n:n, ok:okN, stars:okN});
  if(g.history.length > 30) g.history = g.history.slice(0,30);
  saveEngGame(g);
  _engGame = null;
  renderEngGame();
  var msg = '🎉 本轮完成！答对 ' + okN + ' / ' + n + '，+' + okN + ' ⭐';
  if(newly.length) msg += '　解锁：' + newly.map(function(b){ return b.icon + b.name; }).join('、');
  toast(msg);
}
function _engDownloadMD(filename, md){
  try{
    var blob = new Blob([md], {type:'text/markdown;charset=utf-8'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('已导出 Markdown，放进知识库即可');
  }catch(e){ toast('导出失败：' + e.message); }
}
/* 场景实战 → 仅导出碎片卡 */
function engExportSceneMD(){
  var d = loadEngScene();
  var today = engTodayKey();
  var md = '# 英语场景碎片卡 · ' + today + '\n';
  function _row(c){
    var s = '- **' + c.term + '**' + (c.mastered ? ' ✅' : '') + '\n';
    if(c.sentence) s += '  - ' + c.sentence + '\n';
    if(c.note) s += '  - ' + c.note + '\n';
    return s;
  }
  var total = 0;
  ENG_SCENE_CATS.concat(['其他']).forEach(function(cat){
    var arr = d.cards.filter(function(c){ return (ENG_SCENE_CATS.indexOf(c.cat) >= 0 ? c.cat : '其他') === cat; });
    if(!arr.length) return;
    total += arr.length;
    md += '\n## ' + (cat === '其他' ? '🗂️ 其他' : cat) + '（' + arr.length + '）\n\n' + arr.map(_row).join('');
  });
  md += '\n---\n共 ' + total + ' 张\n';
  _engDownloadMD('english-scene-cards-' + today + '.md', md);
}
/* 长期积累 → 仅导出 生词/金句/笔记/随笔 */
function engExportLongMD(){
  var L = loadEngLong();
  var today = engTodayKey();
  var md = '# 英语长期积累 · ' + today + '\n';
  function sec(title, arr, mk){
    md += '\n## ' + title + '（' + (arr || []).length + '）\n\n';
    (arr || []).forEach(function(it){ md += mk(it) + '\n'; });
  }
  sec('📘 跨场景生词', L.vocab, function(v){ return '- **' + (v.word||'') + '**' + (v.phonetic ? ' /' + v.phonetic + '/' : '') + ' — ' + (v.meaning||'') + (v.source ? '　〔' + v.source + '〕' : '') + (v.note ? '　' + v.note : '') + (v.phrases ? '\n  - 相关词组：' + v.phrases : '') + (v.examples ? '\n  - 例句：' + v.examples : ''); });
  sec('💬 喜欢的英文句', L.quotes, function(q){ return '- ' + (q.sentence||'') + (q.source ? '　—— ' + q.source : '') + (q.note ? '　（' + q.note + '）' : ''); });
  sec('🎬 阅读·观影笔记', L.notes, function(n){ return '- **' + (n.title||'') + '**' + (n.type ? '（' + n.type + '）' : '') + '\n  - ' + (n.excerpt ? ('摘抄：' + n.excerpt + '\n  - ') : '') + (n.reflection||''); });
  sec('✍️ 英文随笔', L.journals, function(j){ return '- ' + (j.content||''); });
  _engDownloadMD('english-accumulation-' + today + '.md', md);
}

