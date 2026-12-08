import {combatValues} from '../data/destiny.js';
import {LEVEL_CAP,xpForLevel,levelForXP,REWARDS,TALENTS} from '../data/progression.js';
export const emptyProgression = () => ({xp:0,fragments:0,awards:[],ranks:{},revision:0,respecs:0,salvages:0,fragmentSpent:0});
export const emptyArchive = () => ({requested:false,delivered:false,clue:false,address:0,defeated:false,settled:false,salvaged:false});
export function grantReward(s,id) {
 const r=REWARDS[id];if(!r||s.progression.awards.includes(id))return false;
 s.progression.awards.push(id);s.progression.xp+=r.xp;s.progression.fragments+=r.fragments;s.progression.revision++;return true;
}
export function growthValues(s) {
 const v={...combatValues(s.identity.kind==='rolled'?s.identity.result.stats:null),guardCost:18,parryWindow:.16,staminaRegen:24,heavyBonus:0,activeHeal:0,blockDamage:.25,blockCounter:.20,dodgeCounter:.35,parryCounter:.60};
 for(const t of TALENTS)v[t.effect]+=t.amount*(s.progression?.ranks[t.id]||0);
 if(s.campaign?.steps.includes('restored'))v.damage+=.15;
 v.mitigation=Math.min(.6,v.mitigation);v.critical=Math.min(.5,v.critical);return v;
}
export function growthSnapshot(s) {
 const p=s.progression,level=levelForXP(p.xp),spent=Object.values(p.ranks).reduce((a,b)=>a+b,0),points=level-1-spent;
 return {level,cap:LEVEL_CAP,xp:p.xp,nextXP:level===LEVEL_CAP?null:xpForLevel(level+1),points,spent,fragments:p.fragments,revision:p.revision,respecCost:p.respecs===0?0:10,nodes:TALENTS.map(t=>{
 const rank=p.ranks[t.id]||0;const denial=rank===t.maxRank?'Fully learned':t.requires&&!p.ranks[t.requires]?'Learn '+TALENTS.find(n=>n.id===t.requires).name+' first':points<t.cost?'Earn another talent point':null;
 return {...t,rank,denial,canBuy:!denial};})};
}
export function validateGrowth(s) {
 const p=s.progression,a=s.archive;
 if(!p||!a||!Array.isArray(p.awards)||new Set(p.awards).size!==p.awards.length||p.awards.some(k=>!Object.hasOwn(REWARDS,k)))throw Error('Invalid advancement rewards.');
 for(const k of ['xp','fragments','revision','respecs','salvages','fragmentSpent'])if(!Number.isSafeInteger(p[k])||p[k]<0||p[k]>1e9)throw Error('Invalid advancement values.');
 if(!p.ranks||typeof p.ranks!=='object'||Array.isArray(p.ranks))throw Error('Invalid talent ranks.');
 for(const [id,rank] of Object.entries(p.ranks)){const t=TALENTS.find(t=>t.id===id);if(!t||!Number.isInteger(rank)||rank<1||rank>t.maxRank||(t.requires&&!p.ranks[t.requires]))throw Error('Invalid talent prerequisites or rank.');}
 if(growthSnapshot(s).points<0)throw Error('Too many talent points spent.');
 if(p.xp!==p.awards.reduce((n,k)=>n+REWARDS[k].xp,0))throw Error('XP does not match settled rewards.');
 if(p.fragmentSpent!==Math.max(0,p.respecs-1)*10||p.fragments!==p.awards.reduce((n,k)=>n+REWARDS[k].fragments,0)+p.salvages*5-p.fragmentSpent)throw Error('Invalid fragment ledger.');
 for(const k of ['requested','delivered','clue','defeated','settled','salvaged'])if(typeof a[k]!=='boolean')throw Error('Missing Archives progress.');
 if(!Number.isInteger(a.address)||a.address<0||a.address>3)throw Error('Invalid address checkpoint.');
 if((a.requested&&!s.flags.crafted)||(a.delivered&&!a.requested)||(a.clue&&!a.delivered)||(a.address&&!a.clue)||(a.defeated&&a.address!==3)||(a.settled&&!a.defeated)||(a.salvaged&&!a.defeated))throw Error('Invalid Archives sequence.');
 for(const [id,done] of Object.entries({warden:s.flags.warden,crafted:s.flags.crafted,'archives-open':a.delivered,'archive-clue':a.clue,archivist:a.defeated,'archives-settled':a.settled}))if(p.awards.includes(id)!==done)throw Error('Advancement does not match the journey.');
 for(const [id,done] of Object.entries({'tweedle-request':a.requested,'archives-open':a.delivered,'archive-clue':a.clue,archivist:a.defeated,'archives-settled':a.settled}))if(s.receipts.includes(id)!==done)throw Error('Invalid Archives receipt.');
 if(s.scene==='archives-hall'&&!a.delivered)throw Error('The Archives are not open.');
}
