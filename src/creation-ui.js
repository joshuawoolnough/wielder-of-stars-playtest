import {combatValues, STAT_KEYS, STAT_LABELS} from '../data/destiny.js';
import {attributeHighlights} from './ui-presentation.js';
export {STAT_KEYS};
// Pure renderer for C&S's authoritative creationSnapshot. Never rolls or persists.
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HOUSE_NAMES=['Castor','Sirius','Altair','Hydrus'];
export function rollPresentation(snapshot=null){
  const ready=!!snapshot,rolled=ready&&['rolled','locked'].includes(snapshot.phase);
  const remaining=ready&&Number.isInteger(snapshot.remainingAttempts)?snapshot.remainingAttempts:'—';
  const highlights=snapshot?.stats ? attributeHighlights(combatValues(snapshot.stats)) : {};
  const house=HOUSE_NAMES.includes(snapshot?.house)?snapshot.house:null;
  return `<div class="roll-heading">${house?`<img class="house-banner" src="assets/${house.toLowerCase()}.png" alt="${house} house banner">`:'<span class="unassigned-symbol" aria-hidden="true">✦</span>'}<div><h3>${house||'House unassigned'}</h3><p>${ready?escape(snapshot.archetypeLabel||'Your profile'):'Rolls not yet available'}</p><span class="muted">${snapshot?.rollsUsed?'Draw '+snapshot.rollsUsed+' / 5':'Before your first draw'} · Attempts remaining: ${remaining}</span></div></div>
    <div class="stat-grid">${STAT_KEYS.map(key=>`<button id="stat-${key}" aria-pressed="false" aria-controls="statDetail" ${ready&&snapshot.stats?'':'disabled'}><span>${STAT_LABELS[key]}</span><strong>${highlights[key]??''}</strong></button>`).join('')}</div>
    <p id="statDetail" class="stat-detail" aria-live="polite">${snapshot?.stats?'Select an attribute to inspect its effect.':'One initial draw and four rerolls. House is allocated independently.'}</p>
    <p class="muted result-note">${ready&&snapshot.error?escape(snapshot.error):snapshot?.phase==='locked'?'Final result · Begin story keeps this destiny.':snapshot?.stats?'Accept this destiny, or use another draw.':'Your profile locks when you draw.'}</p>
    <div class="actions"><button id="rollInitial" ${ready&&snapshot.canRoll?'':'disabled'} class="primary" ${snapshot?.stats?'hidden':''}>Roll</button><button id="rollAgain" ${rolled&&snapshot.canReroll&&remaining>0?'':'disabled'} ${snapshot?.stats?'':'hidden'}>Reroll</button><button id="rollAccept" ${rolled&&snapshot.canAccept?'':'disabled'} class="primary" ${snapshot?.stats?'':'hidden'}>${snapshot?.phase==='locked'?'Begin story':'Accept destiny'}</button><button id="back">Back</button></div>`;
}
