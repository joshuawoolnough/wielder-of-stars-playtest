// Coordinates are simulation-space anchors. Art remains independently replaceable.
export const FIELD_TYPES = {
  seep: {name:'Ink Seep', hp:42, speed:68, range:125, radius:58, tell:.82, recovery:1.3, damage:11, tint:0x9b84bc},
  skirmisher: {name:'Ink Skirmisher', hp:56, speed:108, range:138, radius:54, tell:.64, recovery:1.15, damage:10, combo:true,tint:0x60c4bb},
  brute: {name:'Ink Brute', hp:86, speed:52, range:145, radius:83, tell:1.12, recovery:1.7, damage:22, poison:true,tint:0xb46abe}
};
export const FIELD_GROUPS = {
  'mirror-campus':[['seep',4800,2945],['skirmisher',5500,3860],['brute',6280,4930],['seep',7110,3150]],
  mirror:[['seep',820,225],['skirmisher',1120,350]],
  'mirror-atrium':[['brute',720,470]],
  'mirror-library':[['seep',940,355]],
  'mirror-plc':[['skirmisher',650,720]],
  'mirror-staffroom':[['seep',680,260]],
  'mirror-chapel':[['brute',680,375]],
  'mirror-admin':[['seep',740,435]],
  library:[['seep',1020,355]],
  plc:[['skirmisher',595,300]],
  staffroom:[['seep',665,265]],
  admin:[['brute',375,380]],
  atrium:[['seep',615,650]],
  chapel:[['seep',550,365]],
  'mirror-grounds':[['seep',930,555],['skirmisher',1160,650]],
  'mirror-backfields':[['skirmisher',880,405],['brute',1100,680]],
  'lower-archives':[['skirmisher',905,430],['brute',1020,602]],
  countinghouse:[['seep',590,375],['brute',950,424]]
};

export function configureSupplies(maps){
  const add=(scene,id,x,y,kind,label)=>maps[scene].objects.push({id,x,y,kind,label});
  add('library','pens-library',995,785,'pen-cache','Search the Library stationery');
  add('staffroom','pens-staffroom',600,665,'pen-cache','Search the Staffroom stationery');
  add('admin','pens-admin',870,730,'pen-cache','Check McKinnon’s stationery tray');
  add('campus','pens-primary',3590,5470,'pen-cache','Search the Primary supplies crate');
  add('campus','berries-green',3640,5500,'berry-tree','Gather mulberries near College Green');
  add('mirror-campus','berries-shore',5255,2425,'berry-tree','Gather mulberries near the Mirror ramp');
  add('real-grounds','berries-field',1040,697,'berry-tree','Gather mulberries by the grounds');
  add('mirror-backfields','berries-backfield',450,610,'berry-tree','Gather mulberries by the hedge');
}
