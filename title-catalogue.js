/* Public title catalogue. Uses the same translated records as the guide. */
(function(root){
'use strict';
const categories={story:'主線',unique:'獨特技能',achievement:'成就',ranking:'排行',firstClear:'首通',special:'特殊'};
const text=x=>typeof x==='string'?x:x?.zh||'';
const known=x=>typeof x==='string'&&x.trim()&&!/(?:\.{3}|…|[?？]{2})/.test(x);
const floorLabel=x=>Number.isInteger(x.floor)&&x.floor>0?'第 '+x.floor+' 層'+(x.floorType==='unlock'?'起（修行開放）':''):x.category==='ranking'?'無固定樓層':x.category==='achievement'?'依成就條件':'—';
function entries(D,achievements){
 const rows=new Map(),server=D.serverTitles||{};
 function put(id,record){
  const translated=text(server[id]?.name),name=known(translated)?translated:record.name;
  if(!known(name))return;
  rows.set(id,{id,floor:null,retention:'—',...record,name});
 }
 for(const chapter of D.chapters||[]){
  for(const [step,reward]of [[null,chapter.reward],...(chapter.steps||[]).map((s,i)=>[i+1,s.reward])]){
   for(const id of reward?.titles||[]){
    const label=known(text(chapter.title))?text(chapter.title):'第 '+chapter.floor+' 層主線';
    put(id,{category:'story',floor:chapter.floor,name:text(server[id]?.name),condition:'完成'+label+(step?'的第 '+step+' 步':'並領取獎勵')+'。',description:text(server[id]?.desc),links:[{page:'quests',id:chapter.id,label}]});
   }
  }
 }
 for(const [style,name]of Object.entries(D.uniqueNames||{})){
  const id='uq-'+style;
  put(id,{category:'unique',floor:D.uniqueQuests?.[style]?.needFloor,floorType:'unlock',name:text(server[id]?.name),condition:'習得「'+text(name)+'」。',description:text(server[id]?.desc),links:[{page:'unique',id:style,label:text(name)+'與修行條件'}]});
 }
 for(const achievement of achievements?.entries||[]){
  if(achievement.hidden||!achievement.title)continue;
  const id=achievement.title,name=known(text(server[id]?.name))?text(server[id].name):text(achievement.titleName);
  put(id,{category:'achievement',floor:achievement.floor,name,condition:known(achievement.desc)?achievement.desc:'完成對應成就。',links:[{page:'achievements',id:achievement.id,label:known(achievement.name)?achievement.name:'查看成就條件'}]});
 }
 for(const [id,t]of Object.entries(server)){
  if(rows.has(id)||!/^fc-f\d+$/.test(id))continue;
  const floor=Number(id.slice(4)),achievement=(achievements?.entries||[]).find(x=>x.id===id&&!x.hidden),desc=achievement?.desc||text(t.desc);
  put(id,{category:'firstClear',floor,name:text(t.name),condition:known(desc)?desc:'參與第 '+floor+' 層頭目的全服首次擊倒。',links:[achievement?{page:'achievements',id,label:'查看首通成就'}:{page:'bosses',id:'f'+floor+'-boss',label:'第 '+floor+' 層頭目'}]});
 }
 for(const [id,name,condition,retention]of [
  ['longLivers','藏壽組','等級榜前 10 名；同等級時，先升到該級者優先。','隨排名自動授予；掉出前 10 名收回，角色倒下後失去。'],
  ['frontliner','攻略組','攻略榜前 100 名；參與全服首殺取得積分，依帳號累積。','掉出前 100 名收回；新角色仍符合帳號排名條件時可取得。'],
  ['clearOni','攻略之鬼','等級榜與攻略榜同時位於前 10 名。','任一榜掉出前 10 名收回，角色倒下後失去。']
 ])put(id,{category:'ranking',name,condition,retention,links:[{page:'systems',label:'排行規則'}]});
 put('beater',{category:'special',floor:1,name:'封弊者',condition:'拿走第 1 層頭目的最後一擊。',links:[{page:'bosses',id:'f1-boss',label:'第 1 層頭目'}]});
 return [...rows.values()].sort((a,b)=>Object.keys(categories).indexOf(a.category)-Object.keys(categories).indexOf(b.category)||a.name.localeCompare(b.name,'zh-Hant'));
}
function create({D,main,$,esc,table}){
 const records=()=>entries(D,root.SAO_ACHIEVEMENTS);
 function render(params){
  const rows=records(),selected=rows.find(x=>x.id===params.get('id'));
  main.innerHTML=`<div class="page-intro"><div><div class="eyebrow">DATABASE / TITLES</div><h1>稱號圖鑑</h1><p>查詢主線、獨特技能、成就、排行與首通稱號的取得條件。</p></div></div><div class="filters"><label class="field">搜尋稱號與條件<input id="title-search" type="search" placeholder="例如：攻略組、二刀流、瘴氣"></label><label class="field">分類<select id="title-category"><option value="all">全部分類</option>${Object.entries(categories).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label><span id="title-count" class="count" role="status"></span><button id="title-reset" class="button secondary">清除篩選</button></div><p class="section-note">「—」表示沒有額外提供維持條件。成就能力加成請查看對應成就；本頁不將其視為裝備稱號後的加成。</p><div id="title-results" class="title-catalogue"></div>`;
  function update(){
   const query=$('title-search').value.trim().toLowerCase(),category=$('title-category').value;
   const found=rows.filter(x=>(category==='all'||category===x.category)&&(!query||(x.id+' '+x.name+' '+floorLabel(x)+' '+x.condition+' '+(x.description||'')).toLowerCase().includes(query)));
   $('title-count').textContent=found.length+'／'+rows.length+' 個稱號';
   $('title-results').innerHTML=table(['稱號','分類','對應樓層','取得條件','維持條件','相關內容'],found.map(x=>`<tr><td><strong>${esc(x.name)}</strong></td><td>${categories[x.category]}</td><td>${esc(floorLabel(x))}</td><td>${esc(x.condition)}</td><td>${esc(x.retention)}</td><td>${(x.links||[]).map(link=>`<a href="#${link.page}${link.id?'?id='+encodeURIComponent(link.id):''}">${esc(link.label)}</a>`).join('<br>')}</td></tr>`).join(''));
  }
  if(selected)$('title-search').value=selected.name;
  $('title-search').oninput=update;$('title-category').onchange=update;
  $('title-reset').onclick=()=>{$('title-search').value='';$('title-category').value='all';update();};update();
 }
 return {entries:records,render};
}
const api={entries,create,categories};root.SAOTitleCatalogue=api;
if(typeof module==='object')module.exports=api;
})(typeof window==='object'?window:globalThis);
