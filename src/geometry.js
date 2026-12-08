export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function inside(p,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
export function segmentDistance(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);}
export function touches(p,r,poly){return inside(p,poly)||poly.some((a,i)=>segmentDistance(p,a,poly[(i+1)%poly.length])<r);}
export function boxPoly(o){return [[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]];}
export const project=(p)=>[p[0],p[1]*.78];
export function direction(x,y,eight=true){if(!x&&!y)return 's';if(!eight)return Math.abs(x)>Math.abs(y)?(x>0?'e':'w'):(y>0?'s':'n');const names=['e','se','s','sw','w','nw','n','ne'];return names[(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8];}
