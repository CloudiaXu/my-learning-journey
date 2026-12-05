import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../web/client.js',import.meta.url),'utf8');
function section(start,end){return source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));}
test('typing a follow-up invalidates only the old AI proposal and persists the new question',()=>{
 const nodes={'discussion-question':{value:'這張照片還能怎麼理解？'}},draft={chat:{query:'old',result:{reply:'old'},saved:true}};
 let rendered=0,persisted=0;
 vm.runInNewContext(section('$("discussion-question").oninput =','$("discussion-send").onclick ='),{$:id=>nodes[id],draft,renderDiscussion:()=>rendered++,persist:()=>persisted++});
 nodes['discussion-question'].oninput();
 assert.equal(draft.chat.query,nodes['discussion-question'].value);assert.equal(draft.chat.result,null);assert.equal(draft.chat.saved,false);assert.equal(rendered,1);assert.equal(persisted,1);
});
test('editor validation unlocks correction but network uncertainty freezes the same payload',async()=>{
 for(const code of ['VALIDATION','NETWORK']){
 const controls=[{disabled:false}],nodes={'edit-save':{},'edit-fields':{querySelectorAll:()=>controls},'edit-summary':{value:'edited'},'edit-status':{}};
 const draft={edit:{ai:null,pending:null}},ctx={edit:{record:{id:'note',collection:'test',rawContent:'original'},sha:'sha'},editPending:null,draft,$:id=>nodes[id],crypto:{randomUUID:()=> 'request'},readContent:()=>({summary:'edited'}),persist:()=>true,rpc:async()=>{throw Object.assign(Error('failed'),{code});},error:()=>{}};
 vm.createContext(ctx);vm.runInContext(section('$("edit-save").onclick =','$("edit-cancel").onclick ='),ctx);
 await nodes['edit-save'].onclick();
 assert.equal(controls[0].disabled,code==='NETWORK');assert.equal(!!ctx.editPending,code==='NETWORK');assert.equal(nodes['edit-save'].disabled,false);
 }
});
test('pending report cannot be regenerated before unknown save outcome is resolved',async()=>{
 let notice='';const ctx={draft:{reports:{review:{pending:{id:'pending'}}}},notify:s=>notice=s};vm.createContext(ctx);
 vm.runInContext(section('async function generate(task','$("review-generate").onclick ='),ctx);
 await ctx.generate('review');assert.match(notice,/保存結果/);assert.equal(ctx.draft.reports.review.pending.id,'pending');
});

function successfulEditorSave() {
  const node=(tag,text)=>({tag,text,children:[],append(...children){this.children.push(...children);}});
  const sourceRoot=()=>({children:[],replaceChildren(){this.children=[];},append(...children){this.children.push(...children);},querySelectorAll(){return this.children.flatMap(label=>label.children||[]).filter(x=>x.tag==='input'&&x.checked);}});
  const controls=[{disabled:false}];
  const nodes={'edit-save':{},'edit-fields':{querySelectorAll:()=>controls},'edit-summary':{value:'edited'},'edit-status':{},'note-editor':{},'service-status':{textContent:'整理提案已準備好，確認後才保存。',className:'status-error'},'review-sources':sourceRoot(),'plan-sources':sourceRoot()};
  const old={record:{id:'note-1',kind:'notes',title:'一張照片記事',collection:'test',rawContent:'original'},sha:'old-sha'};
  const saved={record:{...old.record,title:'修改後的記事標題'},sha:'saved-sha'};
  const context={edit:old,editPending:null,draft:{edit:{ai:null,pending:null}},records:[old],reviews:[], $:id=>nodes[id],n:node,crypto:{randomUUID:()=> 'request'},readContent:()=>({title:saved.record.title,summary:'edited'}),persist:()=>true,rpc:async()=>saved,renderLibrary:()=>{},notify:()=>{},error:e=>{throw e;}};
  vm.createContext(context);
  vm.runInContext(section('function renderSources()','function reportText('),context);
  context.renderSources();
  for(const id of ['review-sources','plan-sources'])nodes[id].children[0].children[0].checked=true;
  vm.runInContext(section('$("edit-save").onclick =','$("edit-cancel").onclick ='),context);
  return {nodes,context};
}
test('saving an edited title refreshes both source labels and preserves checked IDs',async()=>{
  const {nodes}=successfulEditorSave();
  await nodes['edit-save'].onclick();
  for(const id of ['review-sources','plan-sources']){
    assert.equal(nodes[id].children[0].children[1].text,'修改後的記事標題');
    assert.equal(nodes[id].querySelectorAll('input:checked')[0].value,'notes/note-1');
  }
});
test('successful edit replaces stale proposal status with a success message',async()=>{
  const {nodes}=successfulEditorSave();
  await nodes['edit-save'].onclick();
  assert.equal(nodes['service-status'].textContent,'修改已保存至 GitHub。');
  assert.equal(nodes['service-status'].className,'');
  assert.equal(nodes['note-editor'].hidden,true);
});
