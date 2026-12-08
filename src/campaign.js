import {CAMPAIGN_SHARDS,CAMPAIGN_STEPS,SHARD_STEPS,emptyCampaign,hasPair,hasStep} from '../data/campaign.js';
import {grantReward} from './progression.js';

const STAGE_REWARD = {delivered:'football-returned',reunion:'friends-reunited',experiment:'stars-aligned',atrium:'atrium-defended',rescue:'del-rescued',supplies:'supplies-recovered',echo:'echo-defeated',restored:'blade-restored'};

export function validateCampaign(state) {
  if (!Object.hasOwn(state,'campaign')) state.campaign = emptyCampaign();
  const {steps,shards} = state.campaign ?? {};
  for (const [list,valid] of [[steps,Object.keys(CAMPAIGN_STEPS)],[shards,CAMPAIGN_SHARDS]]) {
    if (!Array.isArray(list) || new Set(list).size!==list.length || list.some(id=>!valid.includes(id))) throw Error('Invalid campaign record.');
  }
  if ((steps.length||shards.length)&&!state.archive.settled) throw Error('Return to the twins before the grounds campaign.');
  if (steps.some(id=>CAMPAIGN_STEPS[id].some(req=>!steps.includes(req)))) throw Error('Invalid campaign sequence.');
  if ((steps.includes('reunion')&&!hasPair(state)) ||
      shards.some(id=>SHARD_STEPS[id]&&!steps.includes(SHARD_STEPS[id])) ||
      (steps.includes('restored')&&shards.length!==CAMPAIGN_SHARDS.length)) throw Error('Invalid campaign shard record.');
  for (const [step,reward] of Object.entries(STAGE_REWARD)) {
    if (steps.includes(step)!==state.progression.awards.includes(reward)) throw Error('Invalid campaign reward record.');
  }
}
export function recordStep(state,id) {
  if (hasStep(state,id)) return false;
  state.campaign.steps.push(id);
  if (STAGE_REWARD[id]) grantReward(state,STAGE_REWARD[id]);
  return true;
}
export function campaignVisible(state,o) {
  const done=id=>hasStep(state,id);
  if (o.id==='real-football') return !done('football');
  if (CAMPAIGN_SHARDS.includes(o.id)) return !state.campaign.shards.includes(o.id) && (!SHARD_STEPS[o.id]||done(SHARD_STEPS[o.id]));
  const gates = {'observatory-path':'reunion','lower-archives':'reunion','countinghouse-path':'aldous',
    'echo-door':'rescue','recover-boat':'warning','defend-atrium':'boat','rescue-del':'aldous','restore-blade':'echo','echo-start':'supplies'};
  if (gates[o.id]&&!done(gates[o.id])) return false;
  const cleared = {'recover-boat':'boat','defend-atrium':'atrium','rescue-del':'rescue','supplies':'supplies','restore-blade':'restored','echo-start':'echo'};
  return !cleared[o.id]||!done(cleared[o.id]);
}
export function campaignObjective(s) {
  const done=id=>hasStep(s,id);
  const pending = [
    ['request','Meet Huck and Tom at the Mirror sports grounds'],
    ['football','Collect the football at the Real sports grounds'],
    ['delivered','Return the football to Huck and Tom'],
    ['mole','Speak to Mole at the Mirror back fields'],
    ['ratty','Speak to Ratty at the Real back fields'],
  ];
  for (const [id,text] of pending) if (!done(id)) return text;
  if (!hasPair(s)) return 'Collect both Altair fragments at the back fields';
  if (!done('reunion')) return 'Return to Mole in the Mirror back fields';
  if (!done('observatory')) return 'Follow the back-field path to Zeus at the Observatory';
  if (!done('experiment')) return 'Speak to Zeus about the paired Altair fragments';
  if (!done('warning')) return 'Speak to Zeus about the disturbance at the boat ramp';
  if (!done('boat')) return 'Recover the boat near the Mirror shore';
  if (!done('atrium')) return 'Defend the house tapestries in the Real Atrium';
  if (!done('aldous')) return 'Report to Mr Aldous in Admin';
  if (!done('rescue')) return 'Find Mr Del in the PLC west of the Real Library';
  if (!done('supplies')) return 'Recover the supplies at the Mirror Countinghouse';
  if (!done('echo')) return 'Enter the Echo chamber below the Mirror Archives';
  const shardLocations = {
    SH_HYD_M:'the Mirror shore by the boat', SH_SIR_R:'the Real Atrium tapestries',
    SH_CAS_R:'the PLC in the Real school', SH_SIR_M:'the Mirror Countinghouse',
    SH_CAS_M:'the Echo chamber', SH_HYD_R:'the Echo chamber'
  };
  const missing = CAMPAIGN_SHARDS.find(id=>!s.campaign.shards.includes(id));
  if (missing) return 'Collect a Blade Shard at '+shardLocations[missing]+' ('+s.campaign.shards.length+'/8)';
  if (!done('restored')) return 'Take all eight fragments to Mr Del in the Real Library';
  return 'Chapter Four complete · The Starlight Blade is restored';
}
export const campaignMethods = {
  campaignInteraction(o) {
    const s=this.s;
    if (!s.archive.settled) return false;
    const done=id=>hasStep(s,id);
    const commit=id=>{if (!done(id)) this.transact(n=>recordStep(n,id));};
    const scene=id=>this.emit('scene-dialogue',{id});
    if (o.id==='huck'||o.id==='tom') {
      if (done('delivered')) this.say('Huck',['Mole is at the Mirror back fields. The upper path will take you there.']);
      else if (done('request')&&done('football')) {commit('delivered');scene('football-delivery');}
      else {commit('request');scene('huck-intro');}
    } else if(o.id==='real-football') {commit('football');scene('football-inspect');}
    else if(o.id==='mole'||o.id==='ratty') {
      if (done('reunion')) this.say(o.id==='mole'?'Mole':'Ratty',['We will keep to the path. Take those pieces to the Observatory before trying to join them.']);
      else if(o.id==='mole'&&done('mole')&&done('ratty')&&done('delivered')&&hasPair(s)) {commit('reunion');scene('reunion');}
      else {commit(o.id);scene(o.card);}
    } else if(CAMPAIGN_SHARDS.includes(o.id)) {
      if (!campaignVisible(s,o)) return true;
      this.transact(n=>n.campaign.shards.push(o.id));
      if(o.card) scene(o.card); else this.emit('notice',{text:'Blade Shard recovered'});
    } else if(o.id==='paired-clue') {
      commit('lowerClue');
      this.say('Faded markings',['Two matching Altair stars point back up to the Observatory.']);
    } else if(o.id==='zeus') {
      if (!done('observatory')) {commit('observatory');this.say('Zeus',['Two pieces of Altair, from different shores. Look at how the marks face one another.']);}
      else if (!done('experiment')) {commit('experiment');this.say('Zeus',['Set the pieces here, side by side.','Did you see that? Something moved in the reflection. Take both pieces with you.']);}
      else if(!done('warning')) {commit('warning');this.say('Zeus',['Find the boat on this shore before trying to cross. You will need to reach the school again.']);}
      else this.say('Zeus',[campaignObjective(s)]);
    } else if(o.id==='recover-boat') {
      commit('boat');this.say('The boat',['You pull the boat free. The ramp crossing is open again. Something glints nearby.']);
    } else if(o.id==='defend-atrium') {
      this.startCampaignBoss('atrium');
    } else if(o.id==='resident-aldous'&&done('atrium')&&!done('aldous')) {
      commit('aldous');this.say('Mr Aldous',['Mr Del went down to the PLC. See if he is still there. We can hold the Atrium now.']);
    } else if(o.id==='rescue-del') {
      if(this.field.some(e=>e.hp>0)){this.say('Mr Del',['Clear the Ink creature in the PLC first.']);return true;}
      commit('rescue');this.say('Mr Del',['Good to see a familiar face. Someone with yours took supplies towards the Mirror Countinghouse.','There is a piece of the blade by that broken cabinet. Take it with you.']);
    } else if(o.id==='supplies') {
      if(this.field.some(e=>e.hp>0)){this.say('Countinghouse',['Clear the Ink creatures before moving the supplies.']);return true;}
      commit('supplies');this.say('Countinghouse',['The missing protein supplies are here. Ink tracks lead towards the lower Archives.']);
    } else if(o.id==='echo-start') {
      this.startCampaignBoss('echo');
    } else if(o.id==='restore-blade') {
      if(s.campaign.shards.length<8) this.say('Mr Del',['Bring all eight Blade Shards here. The pieces will tell us where they fit.']);
      else {commit('restored');this.say('Mr Del',['There. Try lifting it now. It should feel like one blade again.']);}
    } else return false;
    return true;
  }
};
