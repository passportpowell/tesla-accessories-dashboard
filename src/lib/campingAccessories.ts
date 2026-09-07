import * as T from 'three';
import type { VehicleStudio } from './vehicle3d';

export const campingGeometryProducts=new Set(['camping-mattresses--1','camping-mattresses--2','panoramic-roof-sunshades--4']);

// Design references: Snuuzu SMTMY (white knit foam / black sides), Tlyard
// MY000158-2 (grey diamond air chambers / integrated pillow), Tesla 1623600.
// The silhouettes follow the manufacturer photographs; fit dimensions are estimates.
function halfWidth(t:number){
  const shoulder=.075*Math.exp(-(((t-.50)/.19)**2));
  return .515+shoulder-.055*Math.exp(-(((t-.96)/.10)**2));
}
function mattress(air:boolean){
  const group=new T.Group(),positions:number[]=[],indices:number[]=[],uv:number[]=[];
  const rows=100,columns=56;
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const t=j/rows,u=i/columns,x=(u*2-1)*halfWidth(t),z=-2.15+t*1.93;
    const edge=Math.pow(Math.max(0,Math.sin(u*Math.PI)),.2)*Math.pow(Math.max(0,Math.sin(t*Math.PI)),.15);
    const pillow=air?.065*Math.exp(-(((t-.90)/.13)**2)):0;
    const quilting=air?-.005*(Math.cos(x*48+z*38)*Math.cos(x*48-z*38))**8:.0015*Math.sin(z*140+Math.sin(x*32)*1.4);
    const y=.713+(air?.103:.081)*edge+pillow+quilting;
    positions.push(x,y,z);uv.push(u,t);
    if(i<columns&&j<rows){const a=j*(columns+1)+i;indices.push(a,a+columns+1,a+1,a+1,a+columns+1,a+columns+2);}
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const top=new T.MeshStandardMaterial({color:air?'#697275':'#e7e5dc',roughness:.96,side:T.DoubleSide});
  group.add(new T.Mesh(geometry,top));
  const outline:T.Vector3[]=[];
  for(let i=0;i<=columns;i++)outline.push(new T.Vector3(...positions.slice(i*3,i*3+3) as [number,number,number]));
  for(let j=1;j<=rows;j++){const i=(j*(columns+1)+columns)*3;outline.push(new T.Vector3(...positions.slice(i,i+3) as [number,number,number]));}
  for(let i=columns-1;i>=0;i--){const k=(rows*(columns+1)+i)*3;outline.push(new T.Vector3(...positions.slice(k,k+3) as [number,number,number]));}
  for(let j=rows-1;j>0;j--){const k=j*(columns+1)*3;outline.push(new T.Vector3(...positions.slice(k,k+3) as [number,number,number]));}
  const wall:number[]=[],faces:number[]=[];
  outline.forEach(p=>wall.push(p.x,p.y,p.z,p.x,.64,p.z));
  for(let i=0;i<outline.length;i++){const a=i*2,b=((i+1)%outline.length)*2;faces.push(a,b,a+1,a+1,b,b+1);}
  const sides=new T.BufferGeometry();sides.setAttribute('position',new T.Float32BufferAttribute(wall,3));sides.setIndex(faces);sides.computeVertexNormals();
  group.add(new T.Mesh(sides,new T.MeshStandardMaterial({color:air?'#535d61':'#1a1d1f',roughness:.94,side:T.DoubleSide})));
  group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(outline,true),320,.0025,5,true),new T.MeshStandardMaterial({color:air?'#9badae':'#b9bcb9',roughness:.8})));
  return group;
}

function roofShade(studio:VehicleStudio){
  const source=studio.model?.getObjectByName('46_glass_body_0');if(!(source instanceof T.Mesh))return;
  const pixels=new Uint8Array(16*16*4);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const hole=x%4===1&&y%4===1;pixels.set([32,34,35,hole?0:255],(y*16+x)*4);}
  const textile=new T.DataTexture(pixels,16,16);textile.needsUpdate=true;textile.wrapS=textile.wrapT=T.RepeatWrapping;textile.repeat.set(65,65);textile.generateMipmaps=true;textile.minFilter=T.LinearMipmapLinearFilter;textile.magFilter=T.LinearFilter;textile.anisotropy=8;
  const geo=source.geometry.clone().applyMatrix4(source.matrixWorld),p=geo.attributes.position,uv:number[]=[];
  for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)-.017);uv.push(p.getX(i),p.getZ(i));}geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  return new T.Mesh(geo,new T.MeshStandardMaterial({map:textile,alphaTest:.5,side:T.DoubleSide,roughness:1}));
}

export function campingAccessory(studio:VehicleStudio,id:string){
  if(id==='camping-mattresses--1')return mattress(false);
  if(id==='camping-mattresses--2')return mattress(true);
  if(id==='panoramic-roof-sunshades--4')return roofShade(studio);
}
