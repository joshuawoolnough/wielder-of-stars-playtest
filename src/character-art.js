// Original editable pixel artwork. Simulation never reads these frame lengths.
import {DIRECTIONS,STATES,CELL} from './actor-contract.js';
export {DIRECTIONS,STATES,CELL};


export const STAFF={
 mrw:{skin:'#dbb38a',shade:'#ad7c5e',hair:'#65402e',light:'#916042',style:0,coat:'#d6cbb1',trousers:'#42454b',glasses:true},
 wrm:{skin:'#dbb38a',shade:'#ad7c5e',hair:'#65402e',light:'#916042',style:4,coat:'#d6cbb1',trousers:'#42454b',glasses:true},
 mck:{skin:'#d5ad8c',shade:'#ae8062',hair:'#302328',light:'#51404a',style:3,coat:'#232a34',trousers:'#232a34'},
 corke:{skin:'#d1b79d',shade:'#a58670',hair:'#73808b',light:'#a2abb2',style:4,coat:'#7d8992',trousers:'#525e69'},
 delrosario:{skin:'#bc8a64',shade:'#8c6046',hair:'#172b30',light:'#344750',style:1,coat:'#d9e1df',trousers:'#56616a'},
 rawlings:{skin:'#dfb58e',shade:'#b17e5e',hair:'#7b4430',light:'#a26841',style:2,coat:'#263e50',trousers:'#263e50',bald:true,beard:true},
 nodrid:{skin:'#d9af8a',shade:'#a77b5b',hair:'#202b36',light:'#3c4750',style:0,coat:'#25334a',trousers:'#293548'},
 romeo:{skin:'#dbaf8b',shade:'#ab7e61',hair:'#604330',light:'#916044',style:2,coat:'#292f3c',trousers:'#303641',bald:true,beard:true},
 cascun:{skin:'#ddb18a',shade:'#b07f5e',hair:'#392f2a',light:'#645039',style:4,coat:'#526584',trousers:'#596471',beard:true},
 aldous:{skin:'#dfb38a',shade:'#ad7b5b',hair:'#866442',light:'#baa071',style:2,coat:'#365c7b',trousers:'#46525a',bald:true},
 castellino:{skin:'#b77f55',shade:'#8e593c',hair:'#26313a',light:'#465561',style:4,coat:'#24374b',trousers:'#2e4155'},
 vazquez:{skin:'#c79770',shade:'#976c4f',hair:'#252d35',light:'#49515b',style:3,coat:'#294354',trousers:'#314555',beard:true},
 nolan:{skin:'#e3b38b',shade:'#b67d5c',hair:'#a26232',light:'#ce8f4b',style:0,coat:'#b7ccd7',trousers:'#414e5a',beard:true}
};
// Current staff are stationary, authored96px key-pose sheets. No fake locomotion is registered.
export function installActors(scene){for(const id of ['mrw','corke','aldous','delrosario','vazquez','rawlings','mckinnon']){const t=scene.textures.get('actor-'+id);for(let f=0;f<2;f++)t.add('idle-s-'+f,0,f*96,0,96,96);}}
