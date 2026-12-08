// R012 local field-edge cutouts. Campus geography is unchanged; no quest state lives here.
export const GROUNDS_ANCHORS={grounds:[6312.67,6003.91],backfields:[8160.47,2756.11]};
export const GROUNDS_MAPS={},GROUNDS_SPAWNS={},GROUNDS_GATES={campus:[],'mirror-campus':[]};
for(const mirror of[false,true])for(const back of[false,true]){
 const id=(mirror?'mirror-':'real-')+(back?'backfields':'grounds'),anchor=GROUNDS_ANCHORS[back?'backfields':'grounds'],campus=mirror?'mirror-campus':'campus';
 const objects=[{id:id+'-exit',kind:'grounds-exit',x:800,y:990,label:'Return to the '+(back?'upper-field path':'sports-ground path'),dest:campus,spawn:{x:anchor[0]+70,y:anchor[1]+30},stageProp:7}];
 if(mirror&&!back)objects.push({id:'huck',kind:'grounds-npc',actor:'huck',x:570,y:420,label:'Speak to Huck',card:'huck-intro'},{id:'tom',kind:'grounds-npc',actor:'tom',x:660,y:420,label:'Speak to Tom',card:'huck-intro'});
 if(!mirror&&!back)objects.push({id:'real-football',kind:'grounds-inspect',stageProp:0,x:1050,y:580,label:'Inspect the football',card:'football-inspect',hook:'football-acquire'});
 if(back)objects.push({id:mirror?'mole':'ratty',kind:'grounds-npc',actor:mirror?'mole':'ratty',x:570,y:430,label:mirror?'Speak to Mole':'Speak to Ratty',card:mirror?'mole-intro':'ratty-intro'}, {id:mirror?'SH_ALT_M':'SH_ALT_R',kind:'grounds-inspect',stageProp:mirror?2:1,x:990,y:500,label:'Inspect the '+(mirror?'Mirror':'Real')+' Altair fragment',card:mirror?'altair-mirror-inspect':'altair-real-inspect',hook:mirror?'SH_ALT_M':'SH_ALT_R'});
 GROUNDS_MAPS[id]={name:(mirror?'Mirror ':'Real ')+(back?'back-field edge':'sports-ground edge'),world:mirror?'MIRROR REDFIELD':'REAL REDFIELD',grounds:true,groundsBack:back,width:1600,height:1100,obstacles:[{x:180,y:180,w:340,h:46,art:mirror?4:3},{x:1080,y:180,w:340,h:46,art:mirror?4:3},{x:180,y:800,w:340,h:46,art:mirror?4:3},{x:1080,y:800,w:340,h:46,art:mirror?4:3},{x:1150,y:420,w:100,h:65,art:5},{x:290,y:510,w:60,h:45,art:6}],props:[],objects};
 GROUNDS_SPAWNS[id]={x:800,y:900};
 GROUNDS_GATES[campus].push({id:back?'backfields-gate':'grounds-gate',kind:'grounds-entry',chapter3:true,x:anchor[0],y:anchor[1],label:back?'Enter the back-field edge':'Enter the sports-ground edge',dest:id,spawn:{x:800,y:900}});
}
export const GROUNDS_REVIEW_HOOKS={lead:'archives-settled → twins lead',footballAcquire:'real-football',footballDeliver:'huck/tom',discoveries:['SH_ALT_M','SH_ALT_R'],reunion:'both discoveries/meetings → approved reunion settlement'};

// Human-scale base depths; retain each original obstacle baseline and horizontal span.
for(const map of Object.values(GROUNDS_MAPS))for(const o of map.obstacles){const h=o.art===3?12:o.art===4?18:o.art===5?28:22;o.y+=o.h-h;o.h=h;}
