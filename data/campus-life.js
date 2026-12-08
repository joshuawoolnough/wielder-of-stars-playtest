export const RESIDENTS={corke:{name:'Mr Corke',scene:'atrium',x:1020,y:520},aldous:{name:'Mr Aldous',scene:'admin',x:720,y:600},vazquez:{name:'Mr Vazquez',scene:'real-grounds',x:880,y:380},rawlings:{name:'Mr Rawlings',scene:'staffroom',x:940,y:660},mckinnon:{name:'Mrs McKinnon',scene:'admin',x:1040,y:565}};
export const AMBIENT_STUDENTS=[
 ['campus',3550,4900,'stu1'],['campus',3590,5550,'stu2'],['campus',3720,5900,'stu3'],['campus',4150,3700,'stu4'],['campus',3340,4750,'stu5'],['campus',3660,5750,'stu6'],
 ['atrium',420,650,'stu7'],['atrium',850,600,'stu8'],['library',530,850,'stu2'],['library',950,820,'stu3'],['plc',180,600,'stu4'],['staffroom',240,670,'stu5'],['chapel',550,850,'stu6'],['real-grounds',730,520,'stu1'],['real-backfields',850,650,'stu8']
,['campus',2961,4054,'stu1'],['campus',4025,4589,'stu2'],['campus',4648,4196,'stu3'],['campus',6419,2519,'stu4'],['campus',5917,2046,'stu5'],['campus',5404,2065,'stu6'],['campus',2771,3711,'stu7'],['campus',3213,3593,'stu8'],['campus',3892,6388,'stu1'],['campus',4771,6377,'stu2'],['campus',5683,6147,'stu3'],['campus',6661,5899,'stu4'],['campus',7009,5793,'stu5'],['campus',7573,5584,'stu6'],['campus',5265,4292,'stu7'],['campus',5708,4888,'stu8'],['campus',6701,2049,'stu1'],['campus',7237,2008,'stu2']].map(([scene,x,y,avatar],i)=>({id:'ambient-student-'+i,kind:'ambient-student',scene,x,y,avatar,speaker:'Student '+(i+1),label:'Talk to the student'}));
export const SUPPLY_STUDENTS = ['ambient-student-0','ambient-student-8','ambient-student-13'];
export const TEACHER_GIFTS = {'resident-mckinnon':'antidote','resident-rawlings':'drink','resident-aldous':'drink'};
export const STUDENT_IDS=AMBIENT_STUDENTS.map(o=>o.id);
export function configureCampusLife(MAPS){
 for(const [actor,o]of Object.entries(RESIDENTS))MAPS[o.scene].objects.push({id:'resident-'+actor,kind:'resident-teacher',actor,...o,label:'Speak to '+o.name});
 for(const o of AMBIENT_STUDENTS)MAPS[o.scene].objects.push({...o});
 for(const name of['campus','mirror-campus']){
  MAPS[name].objects.push({id:'craft-'+name,kind:'crafting-table',x:3370,y:4950,label:'Use the courtyard crafting table'});
  MAPS[name].obstacles.push({type:'table',x:3322,y:4898,w:96,h:28});
 }
 for(const map of Object.values(MAPS))for(const o of map.objects.filter(o=>o.kind==='crafting-table'&&!map.campus))map.obstacles.push({type:'table',x:o.x-48,y:o.y-52,w:96,h:28});
}
export function residentHint(s){
 if(!s.opening.woolnoughMet)return 'Mr Woolnough went down to the dry lake. Take the balcony stairs to College Green and follow the path.';
 if(!s.opening.bladeClaimed)return 'Speak to Mr Woolnough before approaching that light in the basin. Stay where he can see you.';
 if(!s.flags.warden)return 'Watch the stone figure before you strike. After it attacks, there is a moment when it cannot answer.';
 if(!s.flags.fractured)return 'The lake threshold is open. Come back if the far side looks unsafe.';
 if(!s.flags.peter)return 'Look for someone who knows the other shore. You can return by the ramp whenever you need to.';
 if(!s.flags.crafted)return 'Mr Del is in the Real Library. He can show you what to make with the mulberries.';
 if(!s.archive.delivered)return 'Dee and Dum are waiting in the other Library. Take a stamina drink; you can make replacements at a marked workbench.';
 if(!s.archive.defeated)return 'Read the west catalogue before approaching the Archivist. Keep the doorway behind you clear.';
 if(!s.archive.settled)return 'Go back to Dee and Dum. They will want to know that the shelves have settled.';
 return 'Huck and Tom are by the Mirror sports grounds. The upper fields have visitors too. Use the marked paths and come back the way you went.';
}
export function studentHint(s,index){
 const choices=!s.flags.warden?['Why has the lake emptied so quickly? Mr Woolnough was looking at the cracks.','Did you see that light from the balcony? I thought someone had dropped a torch.','That stone figure by the lake… was it facing this way before?']:
 !s.flags.crafted?['Does Mr Del really make a drink from those mulberries? I thought they were just for the birds.','Why does the lake look different every time someone describes it?','Have you checked the Library? Mr Del usually knows where things are.']:
 !s.archive.settled?['Who keeps moving the Library books? I put that one back yesterday.','Could those two boys be waiting for someone to bring them a drink?','I wonder why the old catalogue has so many blank endings.']:
 ['Was that a water rat near the upper fields? He looked as though he was waiting for someone.','Someone said they met a mole on the other side. How would a mole get so lost?','I wonder who left a football by the equipment. It has been there all morning.'];
 return choices[index%choices.length];
}
