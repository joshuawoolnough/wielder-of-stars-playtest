export const CAMPAIGN_SHARDS = ['SH_ALT_R','SH_ALT_M','SH_HYD_M','SH_SIR_R','SH_CAS_R','SH_SIR_M','SH_CAS_M','SH_HYD_R'];
export const CAMPAIGN_STEPS = {
  request:[], football:[], delivered:['request','football'], mole:[], ratty:[],
  reunion:['delivered','mole','ratty'], lowerClue:['reunion'], observatory:['reunion'],
  experiment:['observatory'], warning:['experiment'], boat:['warning'],
  atrium:['boat'], aldous:['atrium'], rescue:['aldous'], supplies:['aldous'],
  echo:['rescue','supplies'], restored:['echo']
};
export const emptyCampaign = () => ({steps:[],shards:[]});
export const hasStep = (state,id) => state.campaign.steps.includes(id);
export const hasPair = state => CAMPAIGN_SHARDS.slice(0,2).every(id=>state.campaign.shards.includes(id));
export const SHARD_STEPS = {SH_HYD_M:'boat',SH_SIR_R:'atrium',SH_CAS_R:'rescue',SH_SIR_M:'supplies',SH_CAS_M:'echo',SH_HYD_R:'echo'};
export const ENTRY_STEPS = {'observatory':'reunion','lower-archives':'reunion','countinghouse':'aldous','echo-vault':'rescue'};

export function routeUnlocked(state,scene){
  return (!ENTRY_STEPS[scene] || hasStep(state,ENTRY_STEPS[scene])) &&
    (scene!=='echo-vault' || hasStep(state,'supplies'));
}

export function configureCampaign(maps,spawns){
  const add = (scene,id,x,y,label,kind='campaign',dest) => maps[scene].objects.push({id,x,y,label,kind,dest});
  const room = (id,name,world) => {
    maps[id] = {name, world, width:1500,height:1080,obstacles:[],props:[],objects:[]};
    spawns[id] = {x:750,y:905};
  };
  const mirror = 'MIRROR REDFIELD';
  room('observatory','Observatory · working layout',mirror);
  room('lower-archives','Lower Archives · working layout',mirror);
  room('countinghouse','Countinghouse · working layout',mirror);
  room('echo-vault','Lower Archives · Echo chamber',mirror);
  add('mirror-backfields','observatory-path',1210,580,'Follow the Observatory path','door','observatory');
  add('observatory','observatory-exit',750,985,'Return to the Mirror back fields','door','mirror-backfields');
  add('observatory','zeus',750,400,'Speak to Zeus');
  const lower = maps['archives-hall'].objects.find(o=>o.id==='lower-archives');
  Object.assign(lower,{kind:'door',dest:'lower-archives',label:'Descend into the lower Archives'});
  add('lower-archives','lower-exit',750,990,'Return to the catalogue hall','door','archives-hall');
  add('lower-archives','paired-clue',510,405,'Read the observatory markings');
  add('lower-archives','echo-door',1170,550,'Approach the Echo chamber','door','echo-vault');
  add('echo-vault','echo-exit',750,985,'Return to the lower Archives','door','lower-archives');
  add('echo-vault','echo-start',750,590,'Confront the Echo');
  add('echo-vault','SH_CAS_M',600,405,'Claim Mirror Castor fragment');
  add('echo-vault','SH_HYD_R',900,405,'Claim Real Hydrus fragment');
  add('mirror-campus','countinghouse-path',6300,5950,'Enter the Countinghouse','door','countinghouse');
  add('countinghouse','counting-exit',750,985,'Return to the Mirror sports-ground path','door','mirror-campus');
  const exit = maps.countinghouse.objects[0];
  exit.spawn={x:6382.67,y:6033.91};
  add('countinghouse','supplies',760,440,'Recover the stolen supplies');
  add('countinghouse','SH_SIR_M',925,500,'Claim Mirror Sirius fragment');
  add('mirror','recover-boat',360,635,'Recover the boat');
  add('mirror','SH_HYD_M',460,635,'Claim Mirror Hydrus fragment');
  add('atrium','defend-atrium',650,545,'Defend the house tapestries');
  add('atrium','SH_SIR_R',525,540,'Claim Real Sirius fragment');
  add('plc','rescue-del',565,690,'Free Mr Del');
  add('plc','SH_CAS_R',675,690,'Claim Real Castor fragment');
  add('library','restore-blade',675,700,'Restore the Starlight Blade');
}
