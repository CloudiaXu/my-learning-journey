'use strict';
const $=id=>document.getElementById(id), KEY='mlj-prototype-v1';
let state={raw:'',collection:'DevFest Taipei 2026',notes:[],direction:'',theme:'light'}, storageOK=true, timer;
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||'{}')};if(!Array.isArray(state.notes))state.notes=[];}catch{storageOK=false;}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4500);}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;return true;}catch{storageOK=false;notify('無法保存到瀏覽器，請先匯出或複製內容。');return false;}}
$('raw').value=state.raw;$('collection').value=state.collection;$('direction').value=state.direction;document.body.classList.toggle('dark',state.theme==='dark');
$('today').textContent=new Intl.DateTimeFormat('zh-TW',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
function updateDraft(){state.raw=$('raw').value;state.collection=$('collection').value;$('count').textContent=state.raw.length+' 字';$('collection-label').textContent=state.collection||'未分類';$('save').disabled=!state.raw.trim();$('organize').disabled=!state.raw.trim();}
updateDraft();
$('raw').addEventListener('input',()=>{updateDraft();$('proposal').hidden=true;$('save').textContent='直接保存 ↗';$('draft-state').textContent=persist()?'草稿已保存在此瀏覽器':'草稿未保存，請複製內容';});
$('collection').addEventListener('input',()=>{updateDraft();persist();});
$('organize').onclick=()=>{$('summary').value='這是一份介面示範，尚未分析原文。你可以在這裡自行整理重點。';$('proposal').hidden=false;$('save').textContent='保存這個版本 ↗';$('summary').focus();};
$('discard').onclick=()=>{$('proposal').hidden=true;$('save').textContent='直接保存 ↗';$('raw').focus();};
$('save').onclick=()=>{if(!state.raw.trim())return;const note={id:crypto.randomUUID(),createdAt:new Date().toISOString(),collection:state.collection||'未分類',rawContent:state.raw,summary:$('proposal').hidden?'':$('summary').value,mode:'browser-prototype'};state.notes.unshift(note);state.raw='';if(!persist()){state.notes.shift();state.raw=note.rawContent;return;}$('raw').value='';$('proposal').hidden=true;$('save').textContent='直接保存 ↗';updateDraft();$('draft-state').textContent='已保存，可開始下一筆';notify('已保存到此瀏覽器，可到知識庫查看。');};
function node(tag,text,className){const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el;}
function renderNotes(){const root=$('notes');root.replaceChildren();const q=$('search').value.toLocaleLowerCase();const notes=state.notes.filter(n=>{const date=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(n.createdAt));return (!$('from').value||date>=$('from').value)&&(!$('to').value||date<=$('to').value)&&[n.rawContent,n.summary,n.collection].join(' ').toLocaleLowerCase().includes(q);});if(!notes.length){root.append(node('p',state.notes.length?'沒有符合篩選的筆記。':'這裡還很安靜。留下一句話，就有了第一筆。','empty'));return;}notes.forEach(n=>{const card=node('article','','note');card.append(node('small',new Date(n.createdAt).toLocaleString('zh-TW')+' / '+n.collection),node('h2',n.rawContent.split('\n')[0].slice(0,60)),node('p',n.summary||n.rawContent));if(n.summary){const d=node('details','');d.append(node('summary','查看原始紀錄'),node('p',n.rawContent));card.append(d);}const download=node('button','下載 Markdown','text-button');download.onclick=()=>downloadFile(n.id+'.md','# '+n.rawContent.split('\n')[0]+'\n\n## 原始紀錄\n\n'+n.rawContent+(n.summary?'\n\n## 手動整理／模擬提案\n\n'+n.summary:''),'text/markdown;charset=utf-8');card.append(download);root.append(card);});}
function route(){const name=['capture','library','review','plan'].includes(location.hash.slice(1))?location.hash.slice(1):'capture';document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==name);document.querySelectorAll('nav a').forEach(a=>{const active=a.hash==='#'+name;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(name==='library')renderNotes();}
window.addEventListener('hashchange',route);route();['search','from','to'].forEach(id=>$(id).addEventListener('input',renderNotes));
$('theme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';document.body.classList.toggle('dark',state.theme==='dark');persist();};
$('direction').addEventListener('input',()=>{state.direction=$('direction').value;$('direction-state').textContent=persist()?'方向已保存到此瀏覽器。':'未保存，請先複製文字。';});
function downloadFile(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>downloadFile('my-learning-journey.json',JSON.stringify(state,null,2),'application/json');
$('clear').onclick=()=>{if(!confirm('清除這個原型的全部本機筆記與草稿？請先匯出備份。'))return;try{localStorage.removeItem(KEY);location.reload();}catch{notify('無法清除資料，請檢查瀏覽器設定。');}};
window.addEventListener('storage',e=>{if(e.key===KEY)notify('另一個分頁更新了資料，請先複製目前內容再重新載入。');});
if(!storageOK)notify('瀏覽器資料無法讀取，請保留並匯出目前輸入。');
