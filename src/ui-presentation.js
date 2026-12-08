// Read-only presentation of the existing model and tables; no transactions or state.
import {hasStep} from '../data/campaign.js';
import { ARCHETYPES, STAT_LABELS } from '../data/destiny.js';
export function archetypeBonusText(id){
  const a=ARCHETYPES[id];
  if(!a)return '';
  return a.name+' · '+(id==='wildcard'?'Three distinct attributes +8':Object.entries(a.bonuses).map(([key,n])=>`${STAT_LABELS[key]} +${n}`).join(' · '));
}
export function attributeFacts(v){
  return {
    vigour:`${v.maxHp} maximum health`,
    edge:`${(v.damage*100).toFixed(1).replace(/\.0$/,'')}% base blade damage`,
    guard:`${(v.mitigation*100).toFixed(1)}% incoming damage reduction`,
    swift:`${v.maxStamina} stamina · Dodge costs ${v.dodgeCost}`,
    focus:`${v.activeCooldown.toFixed(1)}s house recharge`,
    fortune:`${(v.critical*100).toFixed(1)}% critical chance · +25% damage`
  };
}
export function attributeHighlights(values) {
  return {
    vigour: values.maxHp,
    edge: `${Number((values.damage*100).toFixed(1))}%`,
    guard: `${Number((values.mitigation*100).toFixed(1))}%`,
    swift: values.maxStamina,
    focus: `${Number(values.activeCooldown.toFixed(2))}s`,
    fortune: `${Number((values.critical*100).toFixed(1))}%`,
  };
}

const effectUnits = {
  maxHp:['Maximum health',1,''], maxStamina:['Maximum stamina',1,''],
  dodgeCost:['Stamina per dodge',1,''], mitigation:['Damage reduced',100,'%'],
  guardCost:['Stamina per block',1,''], parryWindow:['Parry window',1,'s'],
  damage:['Base blade damage',100,'%'], heavyBonus:['Bonus charged damage',100,'%'],
  critical:['Critical hit chance',100,'%'], staminaRegen:['Stamina recovered per second',1,''],
  activeCooldown:['House recharge',1,'s'], activeHeal:['Health restored by house ability',1,''],
  blockDamage:['Damage through guard',100,'%'], blockCounter:['Guard counter bonus',100,'%'],
  dodgeCounter:['Dodge counter bonus',100,'%'], parryCounter:['Parry counter bonus',100,'%'],
};

export function talentEffect(effect, current, next) {
  const [label, scale, suffix] = effectUnits[effect];
  const format = value => Number((value * scale).toFixed(2)) + suffix;
  return `${label} ${format(current)}${next === null ? '' : ' → ' + format(next)}`;
}

export function drinkDescription(model) {
  const cap = model.values().maxStamina;
  const stamina = model.s.stamina;
  const restored = Number(Math.max(0, cap - stamina).toFixed(1));
  const use = stamina < cap ? `Restores ${restored || '<0.1'} stamina, up to ${cap}.` : `Stamina is full (${cap}).`;
  return model.s.archive.delivered ? use :
    use + ' Dum also needs one bottle. Mr Del can make a replacement from three mulberries.';
}

export function inventoryRecords(model){
  const s=model.s;
  return {
    equipment:s.opening.bladeClaimed?[{id:'blade',name:s.flags.fractured&&!hasStep(s,'restored')?'Bound star-edge':'Starlight Blade',quantity:1,description:'Your bound weapon. It cannot be sold or discarded.'}]:[],
    materials:[{id:'starFragments',name:'Star Fragments',quantity:s.progression.fragments,description:'Spend 10 in Talents to reset your learned abilities and get the points back. The first reset is free. Reshape at the Atrium, Chapel or either Library. Earn more from quests or the Archives.'},{id:'berries',name:'Mulberries',quantity:s.inventory.berries,description:'Three make a Stamina Drink. Use two with one pen for Ink Antidote.'},{id:'pens',name:'Discarded pens',quantity:s.supplies.pens,description:'Combine one pen with two mulberries at a workbench.'}],
    consumables:[{id:'drink',name:'Stamina drink',quantity:s.inventory.drink,description:drinkDescription(model)},{id:'antidote',name:'Ink Antidote',quantity:s.supplies.antidote,description:'Clears ink poison and protects against it for six seconds.'}],
    quest:[{id:'rift',name:'Rift Shards',quantity:s.shards.length,description:'Three tutorial fragments awaken the Stone Warden.'},
      {id:'football',name:'Football',quantity:hasStep(s,'football')&&!hasStep(s,'delivered')?1:0,description:'Take it to Huck and Tom at the Mirror sports grounds.'},
      {id:'campaign',name:'Blade Shards',quantity:s.campaign.shards.length,description:s.campaign.shards.join(' · ')}]
  };
}
