// Source-preserving roll table, with canonical Fortune and separately selected archetypes.
export const STAT_KEYS=['vigour','edge','guard','swift','focus','fortune'];
export const STAT_LABELS = {vigour:'Health', edge:'Blade Damage', guard:'Defence', swift:'Stamina', focus:'House Recharge', fortune:'Luck'};
export const HOUSE_BONUSES={Castor:{vigour:22,guard:18},Sirius:{edge:22,swift:15},Altair:{fortune:18,focus:16},Hydrus:{focus:20,swift:12,fortune:8}};
export const ARCHETYPES={
 scholar:{name:'The Scholar',bonuses:{focus:10,vigour:5}},athlete:{name:'The Athlete',bonuses:{swift:12,edge:5}},
 artist:{name:'The Artist',bonuses:{fortune:12,focus:6}},prefect:{name:'The Prefect',bonuses:{guard:10,vigour:8}},
 newcomer:{name:'The Newcomer',bonuses:{fortune:10,swift:8}},observer:{name:'The Observer',bonuses:{focus:14,fortune:4}},
 veteran:{name:'The Veteran',bonuses:{edge:10,guard:8}},wildcard:{name:'The Wildcard',bonuses:{}}
};
export const ROLES=['Regular Student','Class Secretary','Sub-Secretary','House Leader','House Patron','School Captain'];
export const STAT_DESCRIPTIONS={vigour:'Maximum health',edge:'Blade damage',guard:'Incoming damage reduction',swift:'Maximum stamina and dodge cost',focus:'House ability recharge',fortune:'Chance of a stronger blade hit'};
export function combatValues(stats){if(!stats)return {maxHp:100,maxStamina:100,damage:1,mitigation:0,dodgeCost:25,activeCooldown:16,critical:0};return {
 maxHp:Math.round(80+stats.vigour*.4),maxStamina:Math.round(80+stats.swift*.4),damage:1.03+(stats.edge-46)*.0025,
 mitigation:.092+(stats.guard-46)*.001,dodgeCost:25-Math.round((stats.swift-46)*.055),activeCooldown:15.7-(stats.focus-46)*.025,critical:.012+(stats.fortune-46)*.001
};}
export function ceremonyLines(identity){const p=identity.profile;return [
 {speaker:'The Constellation Ceremony',text:'The Atrium fills with students. Beyond the lectern, the staff wait beneath the four house banners. Mr Corke raises his hand; the room falls quiet.'},
 {speaker:'Mr Corke',text:`Welcome, students and faculty, to another academic year at Redfield College. Today we welcome ${p.name} into our community.`},
 {speaker:'Mr Corke',text:`The four constellations have made their decree. By the authority of our founding stars, your path begins in… ${identity.result.house}!`},
 {speaker:'The Constellation Ceremony',text:`Light catches the ${identity.result.house} banner. Applause fills the Atrium. For a moment, the stars above seem very close.`},
 {speaker:'The College Green',text:'The assembly disperses. Step onto the Green-facing balcony and descend to the path below. Beyond College Green, something at the lake catches the morning light.'}
];}
