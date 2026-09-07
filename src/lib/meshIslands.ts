import * as T from 'three';

/** Connected surfaces let us articulate complete seat shells without slicing upholstery. */
export function meshIslands(geometry:T.BufferGeometry){
  const p=geometry.attributes.position,index=geometry.index,parents:number[]=[],remap:number[]=[],vertices=new Map<string,number>();
  const find=(v:number):number=>{while(parents[v]!==v){parents[v]=parents[parents[v]];v=parents[v];}return v;};
  for(let i=0;i<p.count;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join(',');let n=vertices.get(key);
    if(n===undefined){n=parents.length;parents.push(n);vertices.set(key,n);}remap.push(n);
  }
  const get=(i:number)=>index?index.getX(i):i,count=index?.count??p.count;
  for(let i=0;i<count;i+=3){const a=find(remap[get(i)]);parents[find(remap[get(i+1)])]=a;parents[find(remap[get(i+2)])]=a;}
  const islands=new Map<number,{indices:number[];bounds:T.Box3}>();
  for(let i=0;i<count;i+=3){const a=get(i),b=get(i+1),c=get(i+2),key=find(remap[a]);let group=islands.get(key);
    if(!group){group={indices:[],bounds:new T.Box3()};islands.set(key,group);}group.indices.push(a,b,c);
    for(const v of [a,b,c])group.bounds.expandByPoint(new T.Vector3(p.getX(v),p.getY(v),p.getZ(v)));
  }
  return [...islands.values()];
}
