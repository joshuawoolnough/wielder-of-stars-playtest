import {CONSTELLATIONS} from '../data/constellations.js';

export function constellationChart(branch, nodes, selectedId) {
  const {stars, edges, talents} = CONSTELLATIONS[branch];
  const learned = nodes.filter(node => node.rank > 0);
  const litEdges = new Set(learned.flatMap(node => talents[node.id].edges));
  const lines = edges.map(([a,b], index) =>
    `<line x1="${stars[a][0]}" y1="${stars[a][1]}" x2="${stars[b][0]}" y2="${stars[b][1]}" class="${litEdges.has(index) ? 'lit' : ''}"/>`
  ).join('');
  const interactive = new Set(nodes.map(node => talents[node.id].star));
  const points = stars.map(([x,y], index) => interactive.has(index) ? '' :
    `<i aria-hidden="true" style="--x:${x}%;--y:${y}%"></i>`
  ).join('');
  const buttons = nodes.map(node => {
    const [x,y] = stars[talents[node.id].star];
    const status = node.rank === node.maxRank ? 'Mastered' : node.rank ? 'Learned' : node.canBuy ? 'Available' : 'Locked';
    return `<button id="node-${node.id}" style="--x:${x}%;--y:${y}%" data-state="${status}" data-rank="${node.rank}" aria-label="${node.name}, rank ${node.rank} of ${node.maxRank}, ${status}" aria-pressed="${node.id === selectedId}"><span aria-hidden="true">${status === 'Locked' ? '◇' : status === 'Available' ? '✧' : '✦'}</span><small aria-hidden="true">${node.rank}/${node.maxRank}</small></button>`;
  }).join('');
  return `<nav class="constellation" data-house="${branch}" aria-label="${branch} constellation"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${points}${buttons}</nav>`;
}
