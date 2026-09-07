import * as T from 'three';
type Vertex={p:T.Vector3;n:T.Vector3;uv:T.Vector2};
/** Exact triangle clipping preserves straight compartment edges and original UVs. */
export function cutBox(g:T.BufferGeometry,box:T.Box3){
  const inside:Vertex[]=[],outside:Vertex[]=[],p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,idx=g.index;
  const planes=[new T.Plane(new T.Vector3(1,0,0),-box.min.x),new T.Plane(new T.Vector3(-1,0,0),box.max.x),new T.Plane(new T.Vector3(0,1,0),-box.min.y),new T.Plane(new T.Vector3(0,-1,0),box.max.y),new T.Plane(new T.Vector3(0,0,1),-box.min.z),new T.Plane(new T.Vector3(0,0,-1),box.max.z)];
  const read=(i:number):Vertex=>({p:new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),n:n?new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)):new T.Vector3(0,1,0),uv:uv?new T.Vector2(uv.getX(i),uv.getY(i)):new T.Vector2()});
  const triangulate=(polygon:Vertex[],to:Vertex[])=>{for(let j=1;j<polygon.length-1;j++)to.push(polygon[0],polygon[j],polygon[j+1]);};
  for(let i=0;i<(idx?.count??p.count);i+=3){let polygon=[read(idx?idx.getX(i):i),read(idx?idx.getX(i+1):i+1),read(idx?idx.getX(i+2):i+2)];
    for(const plane of planes){const keep:Vertex[]=[],reject:Vertex[]=[];for(let k=0;k<polygon.length;k++){const a=polygon[k],b=polygon[(k+1)%polygon.length],da=plane.distanceToPoint(a.p),db=plane.distanceToPoint(b.p);(da>=0?keep:reject).push(a);if((da>=0)!==(db>=0)){const t=da/(da-db),v={p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),uv:a.uv.clone().lerp(b.uv,t)};keep.push(v);reject.push(v);}}triangulate(reject,outside);polygon=keep;if(!polygon.length)break;}
    triangulate(polygon,inside);
  }
  const make=(vertices:Vertex[])=>{const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(v=>v.p.toArray()),3));geometry.setAttribute('normal',new T.Float32BufferAttribute(vertices.flatMap(v=>v.n.toArray()),3));geometry.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(v=>v.uv.toArray()),2));return geometry;};
  return{inside:make(inside),outside:make(outside)};
}
