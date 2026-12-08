// R008 authored key-pose exports. All frames are presentation-only.
export const DIRECTIONS=['s','sw','w','nw','n','ne','e','se'];
export const STATES={idle:2,walk:6,run:6,charge:2,light:4,heavy:4,guard:3,block:3,guardbreak:3,release:2,parry:2,dodge:3,hurt:2,defeat:4,celebrate:3};
export const CELL={width:64,height:96,pivot:[.5,.94],scale:.725};
export const COLUMNS=Object.values(STATES).reduce((a,b)=>a+b,0);
export const KEY_POSES={idle:[0,0],walk:[0,1,0,0,2,0],run:[0,1,1,0,2,2],charge:[3,6],light:[4,4,5,0],heavy:[6,6,5,0],guard:[3,7,7],block:[7,9,7],guardbreak:[7,9,0],release:[7,0],parry:[7,5],dodge:[0,8,0],hurt:[9,9],defeat:[9,8,10,10],celebrate:[0,11,11]};
export function registerStudent(texture){let col=0;for(const [state,n]of Object.entries(STATES)){for(let f=0;f<n;f++)for(let d=0;d<8;d++)texture.add(`${state}-${DIRECTIONS[d]}-${f}`,0,(col+f)*64,d*96,64,96);col+=n;}}
export function registerCrowd(texture){for(let d=0;d<8;d++)for(const [state,n]of Object.entries(STATES))for(let f=0;f<n;f++)texture.add(`${state}-${DIRECTIONS[d]}-${f}`,0,(state==='walk'||state==='run'?f%2:0)*64,d*96,64,96);}
