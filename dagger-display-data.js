/* Explicit dagger readings; character displays do not replace calculation definitions. */
(function(root){
'use strict';
function apply(G){
 const m=G.catalog.serverGuide.mechanics;
 const displays=m.skillDisplays??(m.skillDisplays={});
 const definitions=[
  ['stab',1,1,2.66,8,'對頭目傷害 +0.8%',['穿刺／暴擊','單體','敏捷 100%','招式暴擊率 +20%']],
  ['twin-stab',2,1,1.93,10,'對頭目傷害 +0.88%',['穿刺／流血','單體','2 連擊','敏捷 100%','流血 20%・5 秒'],'雙刃劍'],
  ['venom',3,1,2.4,11,'對頭目傷害 +0.96%',['穿刺／流血','單體','敏捷 80%','體質 20%','流血 40%・6 秒']],
  ['flurry',4,1,1.19,15.5,'對頭目傷害 +1.04%',['穿刺／追擊','單體','5 連擊','敏捷 110%']],
  ['backstab',5,5,8.69,14.3,'對頭目傷害 +5.6%',['穿刺／暴擊','單體','敏捷 120%','招式暴擊率 +50%']],
  ['knife-fan',6,5,1.66,12.7,'對頭目傷害 +6%',['穿刺／流血','3 隻目標','3 連擊','敏捷 90%','流血 25%・5 秒'],'刀刀見血']
 ];
 function append(target,row){
  const key=x=>JSON.stringify([x.talentRank??null,x.masteryLevel??null,x.branch??null,x.multiplier??null,x.cooldownSeconds]);
  if(!target.readings.some(x=>key(x)===key(row)))target.readings.push(row);
 }
 for(const [id,treeTier,talentRank,multiplier,cooldownSeconds,passive,attributes,branch]of definitions){
  const entry=displays[id]??(displays[id]={treeTier,readings:[]});entry.treeTier=treeTier;
  append(entry,{talentRank,talentMax:5,masteryLevel:10,multiplier,cooldownSeconds,passive,attributes,...branch?{branch,branchRank:3,branchMax:3}:{}});
 }
 const first=m.uniqueGuide.displays.dagger.skills.find(x=>x.key==='dagger-signature');
 first.treeTier=7;first.desc='一刀引爆目標身上所有的毒，毒越多越痛。';
 for(const value of ['穿刺／暴擊','必須使用短刀'])if(!first.attributes.includes(value))first.attributes.push(value);
 append(first,{talentRank:5,talentMax:5,multiplier:7.16,cooldownSeconds:15.7,passive:'對頭目傷害 +6%'});
 append(first,{talentRank:5,talentMax:5,masteryLevel:8,multiplier:7.16,cooldownSeconds:15.8,passive:'對頭目傷害 +6%'});
 const buffs=m.buffDisplays??(m.buffDisplays={});
 for(const [id,party,durationSeconds,cooldownSeconds,attributes,passive]of [
  ['shadow',true,15,45,['攻速 +10%'],'全抗性 +0.8%'],
  ['killer-focus',false,8,32,['暴擊 +26%','暴擊傷害 +39%'],'迴避 +0.75%']
 ]){
  const entry=buffs[id]??(buffs[id]={readings:[]});
  append(entry,{party,durationSeconds,cooldownSeconds,attributes,passive});
 }
}
root.SAODaggerDisplays={apply};if(root.SAOCurrent)apply(root.SAOCurrent);
if(typeof module==='object')module.exports={apply};
})(typeof window==='object'?window:globalThis);
