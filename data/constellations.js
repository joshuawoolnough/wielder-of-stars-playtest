// Traced from the star fields of the original house banners.
// Positions are percentages of the chart area. Only stars with IDs are interactive.
export const CONSTELLATIONS = {
  Castor: {
    stars: [[67,12],[56,36],[76,53],[48,77],[24,86],[16,70],[22,55]],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1]],
    talents: {
      'castor-vital-spark': {star:6, edges:[5]},
      'castor-endurance': {star:5, edges:[4]},
      'castor-sidestep': {star:3, edges:[2]},
      'castor-footwork': {star:2, edges:[1]},
      'castor-vitality': {star:4, edges:[3,4]},
      'castor-reserve': {star:1, edges:[5,6]},
      'castor-step': {star:0, edges:[0,1,2]},
    },
  },
  Sirius: {
    stars: [[76,14],[46,23],[22,31],[37,70],[21,88],[65,79]],
    edges: [[0,1],[1,2],[1,3],[3,4],[3,5]],
    talents: {
      'sirius-answer': {star:5, edges:[4]},
      'sirius-riposte': {star:2, edges:[1]},
      'sirius-brace': {star:1, edges:[2]},
      'sirius-ward': {star:4, edges:[3]},
      'sirius-guard': {star:3, edges:[2,4]},
      'sirius-parry': {star:0, edges:[0,1]},
    },
  },
  Altair: {
    stars: [[43,10],[29,42],[56,38],[80,50],[55,62],[47,86],[39,68]],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1]],
    talents: {
      'altair-spark': {star:6, edges:[5]},
      'altair-answer': {star:4, edges:[3]},
      'altair-followthrough': {star:2, edges:[1]},
      'altair-edgework': {star:1, edges:[6]},
      'altair-edge': {star:5, edges:[4,5]},
      'altair-charge': {star:3, edges:[1,2,3]},
      'altair-fortune': {star:0, edges:[0,6]},
    },
  },
  Hydrus: {
    stars: [[34,12],[44,20],[18,67],[52,67],[59,59],[75,63],[82,70],[80,90]],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],
    talents: {
      'hydrus-balance': {star:6, edges:[5]},
      'hydrus-mend': {star:5, edges:[4]},
      'hydrus-attuned': {star:4, edges:[3]},
      'hydrus-deep-breath': {star:2, edges:[1]},
      'hydrus-undertow': {star:1, edges:[0]},
      'hydrus-flow': {star:7, edges:[5,6]},
      'hydrus-focus': {star:3, edges:[2,3,4]},
      'hydrus-renewal': {star:0, edges:[0,1]},
    },
  },
};
