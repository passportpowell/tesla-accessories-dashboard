import fs from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then(value => { this.result=value; this.onloadend?.(); }); }
};
const bytes = await fs.readFile(process.argv[2]);
const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength), '');
const source = gltf.scene;
let box = new THREE.Box3().setFromObject(source);
source.scale.multiplyScalar(4.75 / box.getSize(new THREE.Vector3()).z);
source.updateMatrixWorld(true);
box = new THREE.Box3().setFromObject(source);
const centre = box.getCenter(new THREE.Vector3());
source.position.sub(new THREE.Vector3(centre.x,box.min.y,centre.z));
source.updateMatrixWorld(true);
const output = new THREE.Scene();
output.userData = { author:'763468712', license:'CC BY 4.0', source:'https://sketchfab.com/3d-models/tesla-model-y-2021-c0a86cac582d4b33aba0fb1b1912d970', modifications:'Panels separated, coordinate system normalized, optimized for browser' };
const combined = new Map();
source.traverse(o => {
  if (!o.isMesh) return;
  const geometry=o.geometry.clone().applyMatrix4(o.matrixWorld);
  const key=o.name.startsWith('103_')?'body':o.name.startsWith('98_')?'doors':null;
  if(key) { const group=combined.get(key)||[];group.push({geometry,material:o.material});combined.set(key,group); }
  else { const m=new THREE.Mesh(geometry,o.material);m.name=o.name;output.add(m); }
});
for(const [label,geometries] of combined) {
  const vmap=new Map(),parents=[],triangles=[];let count=0;
  function find(a){while(parents[a]!==a){parents[a]=parents[parents[a]];a=parents[a];}return a;}
  for(const {geometry:g} of geometries){
    const p=g.attributes.position,normal=g.attributes.normal,idx=g.index,remap=[];
    for(let i=0;i<p.count;i++) {const key=[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*100000)).join(',');let id=vmap.get(key);if(id===undefined){id=count++;vmap.set(key,id);parents[id]=id;}remap.push(id);}
    for(let i=0;i<idx.count;i+=3){const ids=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],roots=ids.map(id=>remap[id]);parents[find(roots[1])]=find(roots[0]);parents[find(roots[2])]=find(roots[0]);triangles.push({roots,positions:ids.flatMap(id=>[p.getX(id),p.getY(id),p.getZ(id)]),normals:ids.flatMap(id=>[normal.getX(id),normal.getY(id),normal.getZ(id)])});}
  }
  const groups=new Map();
  for(const tri of triangles){const id=find(tri.roots[0]);const group=groups.get(id)||{positions:[],normals:[]};group.positions.push(...tri.positions);group.normals.push(...tri.normals);groups.set(id,group);}
  let index=0;
  for(const group of groups.values()){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(group.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(group.normals,3));g.computeBoundingBox();
    const c=g.boundingBox.getCenter(new THREE.Vector3()),s=g.boundingBox.getSize(new THREE.Vector3());
    let name=`${label}-component-${index++}`;
    if(label==='doors')name=`door-${c.z>0?'front':'rear'}-${c.x>0?'right':'left'}`;
    else if(Math.abs(c.x)<.1 && c.z>1.5 && c.y>.8)name='bonnet';
    else if(Math.abs(c.x)<.1 && c.z<-1.7 && c.y>1)name='tailgate-upper';
    else if(Math.abs(c.x)<.1 && c.z<-2.2 && c.y>.7)name='tailgate-lower';
    else if(Math.abs(c.x)<.1 && c.z>1.5)name='bumper-front';
    else if(Math.abs(c.x)<.1 && c.z<-1.7)name='bumper-rear';
    const mesh=new THREE.Mesh(mergeVertices(g,1e-6),geometries[0].material);mesh.name=name;output.add(mesh);
    console.log(name,group.positions.length/9,c.toArray().map(n=>+n.toFixed(3)),s.toArray().map(n=>+n.toFixed(3)));
  }
}
const binary=await new GLTFExporter().parseAsync(output,{binary:true});
await fs.writeFile('.logs/model-y-panels.glb',Buffer.from(binary));
