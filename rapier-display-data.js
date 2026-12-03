/* Explicit skill readings; no changes to the game's calculation definitions. */
(function(root){
'use strict';
function apply(G){
 const m=G.catalog.serverGuide.mechanics,u=m.uniqueGuide.displays.rapier;
 const definitions=[
  ['linear',1,1,2.23,7.5,'對頭目傷害 +0.8%',['穿刺／流血','單體','敏捷 100%','流血 21%・6 秒']],
  ['oblique',2,1,3.01,7.5,'對頭目傷害 +0.88%',['穿刺／流血','單體','敏捷 90%','流血 54%・6 秒']],
  ['shooting-star',3,1,2.02,7.5,'對頭目傷害 +0.96%',['穿刺／流血','單體','敏捷 110%','流血 21%・6 秒']],
  ['flashing-penetrator',4,5,5.41,9.3,'對頭目傷害 +5.2%',['穿刺／流血','單體','力量 30%','敏捷 90%','流血 21%・8 秒','打倒時冷卻歸零；每 8 秒一次'],'一穿到底'],
  ['star-splash',5,5,1.44,15.8,'對頭目傷害 +5.6%',['穿刺／流血／追擊','單體','11 連擊','敏捷 100%','流血 59%・8 秒'],'星星之火'],
  ['crucifixion',6,5,1.55,13.1,'對頭目傷害 +6%',['穿刺／流血','3 隻目標','6 連擊','敏捷 100%','流血 64%・8 秒','濺射 60%'],'十字路口']
 ];
 const displays=m.skillDisplays??(m.skillDisplays={});
 for(const [id,treeTier,talentRank,multiplier,cooldownSeconds,passive,attributes,branch]of definitions){
  displays[id]={treeTier,readings:[{talentRank,talentMax:5,masteryLevel:10,multiplier,cooldownSeconds,passive,attributes,...branch?{branch,branchRank:3,branchMax:3}:{}}]};
 }
 displays['flashing-penetrator'].branches=[{
  name:'穿透人心',currentRank:0,maxRank:3,confirmedRank:1,preview:true,
  desc:'一路刺穿，打裂對方的防禦一陣子。',
  multiplier:5.41,cooldownSeconds:9.4,
  attributes:['破防／流血','單體','力量 60%','敏捷 60%','流血 21%・8 秒'],effects:['破防 −10%・8 秒']
 }];
 function append(skill,row){
  const list=skill.readings,key=x=>JSON.stringify([x.talentRank,x.masteryLevel||null,x.branch||null]);
  const i=list.findIndex(x=>key(x)===key(row));if(i<0)list.push(row);else list[i]={...list[i],...row};
 }
 const first=u.skills.find(x=>x.key==='rapier-signature');first.treeTier=7;
 append(first,{talentRank:5,talentMax:5,masteryLevel:10,multiplier:3.78,cooldownSeconds:20.8,passive:'對頭目傷害 +6%',branch:'最後一刺必定暴擊',branchRank:3,branchMax:3,effects:['最後一下必定暴擊']});
 const lastStab=first.branches.find(x=>x.key==='final-stab');
 if(lastStab){lastStab.confirmedRank=3;lastStab.preview=false;}
 const second=u.skills.find(x=>x.key==='rapier-signature-2');second.treeTier=8;
 append(second,{talentRank:5,talentMax:5,masteryLevel:10,multiplier:63.92,cooldownSeconds:29,passive:'對頭目傷害 +6%'});
 if(!second.attributes.includes('天賦樹分支：穿雲'))second.attributes.push('天賦樹分支：穿雲');
}
root.SAORapierDisplays={apply};if(root.SAOCurrent)apply(root.SAOCurrent);
if(typeof module==='object')module.exports={apply};
})(typeof window==='object'?window:globalThis);
