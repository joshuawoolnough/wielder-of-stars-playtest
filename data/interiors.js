// R012b human-scale furniture. Units match the existing ~62px visible student height.
export const FURNITURE={shelf:{w:80,h:28,rise:76,pose:0},table:{w:96,h:40,rise:52,pose:1},bench:{w:100,h:26,rise:35},counter:{w:100,h:36,rise:54},chair:{w:22,h:14,rise:34},board:{w:76,h:26,rise:70},desk:{w:96,h:40,rise:52,pose:1},dais:{w:260,h:100,rise:30}};
const unit=(type,x,y)=>({type,x,y,w:FURNITURE[type].w,h:FURNITURE[type].h});
export function configureInteriors(MAPS,SPAWNS){
 const library=[];for(const y of[200,360,520])for(const x of[210,300,420])library.push(unit('shelf',x,y));for(const y of[250,460,670])for(const x of[990,1140])library.push(unit('table',x,y));library.push(unit('shelf',1030,145),unit('shelf',1130,145),unit('shelf',1230,145));
 const plc=[];for(const y of[270,490,710])for(const x of[260,480,700])plc.push(unit('table',x,y));for(const x of[220,310,400,490,580,670,760])plc.push(unit('shelf',x,140));
 const staff=[unit('counter',200,160),unit('shelf',450,160),unit('shelf',550,160)];for(const y of[340,510])for(const x of[380,600,820])staff.push(unit('table',x,y));
 for(const mirror of[false,true]){
 const id=n=>(mirror?'mirror-':'')+n;
 for(const [name,items]of[['library',library],['plc',plc],['staffroom',staff]]){const m=MAPS[id(name)];m.furnished=true;m.roomStyle=name;m.obstacles=items.map(o=>({...o}));for(const table of items.filter(o=>o.type==='table'))for(const dx of[18,62])m.obstacles.push(unit('chair',table.x+dx,table.y+table.h+22));}
 MAPS[id('library')].obstacles.push(unit('board',1170,885));MAPS[id('staffroom')].obstacles.push(unit('board',1010,150));
 const lib=MAPS[id('library')],plcMap=MAPS[id('plc')],staffMap=MAPS[id('staffroom')];
 Object.assign(lib.objects.find(o=>o.id==='plc'),{x:90,y:430,label:'Enter the PLC · west',dest:id('plc'),spawn:{x:920,y:430}});
 Object.assign(plcMap.objects.find(o=>o.id==='library'),{x:1010,y:430,label:'Return east to the Library',dest:id('library'),spawn:{x:180,y:430}});SPAWNS[id('plc')]={x:920,y:430};
 lib.objects.push({id:'library-staffroom',kind:'door',x:1410,y:750,label:'Enter the Staffroom · east',dest:id('staffroom'),spawn:{x:180,y:700}});
 staffMap.objects.push({id:'staffroom-library',kind:'door',x:90,y:700,label:'Return west to the Library',dest:id('library'),spawn:{x:1310,y:750}});
 const atrium=MAPS[id('atrium')],chapel=MAPS[id('chapel')];SPAWNS[id('chapel')]={x:550,y:850};atrium.furnished=true;atrium.roomStyle='atrium';atrium.obstacles=[{type:'dais',x:510,y:120,w:260,h:100},unit('bench',180,220),unit('bench',290,220),unit('bench',900,220),unit('bench',1010,220)];const admin=MAPS[id('admin')];admin.furnished=true;admin.roomStyle='admin';admin.obstacles=[unit('desk',250,260),unit('desk',430,260),unit('desk',610,260),unit('chair',280,330),unit('chair',460,330),unit('chair',640,330),unit('shelf',980,170),unit('shelf',980,290)];
 Object.assign(atrium.objects.find(o=>o.id==='chapel-door'),{x:90,y:690,dest:id('chapel'),spawn:{x:990,y:820}});
 Object.assign(chapel.objects.find(o=>o.id==='atrium'),{x:1010,y:750,dest:id('atrium'),spawn:{x:180,y:690}});
 chapel.objects.push({id:'chapel-carpark-exit',kind:'door',x:90,y:930,label:'Leave by the carpark entrance',dest:mirror?'mirror-campus':'campus',spawn:{x:2630,y:5380}});
 MAPS[mirror?'mirror-campus':'campus'].objects.push({id:'chapel-carpark-door',kind:'door',x:2700,y:5380,label:'Enter the Chapel from the carpark',dest:id('chapel'),spawn:{x:180,y:930}});
 // A safe workbench in each campus plus two indoor services. All use the existing recipe.
 for(const [name,x,y]of[['library',825,555],['plc',850,820],['staffroom',1020,550]])MAPS[id(name)].objects.push({id:'craft-'+id(name),kind:'crafting-table',x,y,label:'Use the crafting table'});
 }
 // Archive combat rectangle and encounter coordinates stay fixed; subdivide only corner shelving.
 const hall=MAPS['archives-hall'];hall.furnished=true;hall.roomStyle='archives';hall.obstacles=hall.obstacles.flatMap(o=>[0,1,2].map(i=>unit('shelf',o.x+i*82,o.y+o.h-28)));
 // Comfortable chairs/pews instead of block-sized altar/platform stretches.
 for(const id of['chapel','mirror-chapel']){MAPS[id].furnished=true;MAPS[id].roomStyle='chapel';MAPS[id].obstacles=MAPS[id].obstacles.flatMap((o,i)=>i===0?[unit('table',500,190)]:[unit('bench',o.x,o.y),unit('bench',o.x+110,o.y)]);}
}
