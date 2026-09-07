import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
export async function extract(sourceUrl='/.logs/model-3-cabin-source.glb'){
 const source=(await new GLTFLoader().loadAsync(sourceUrl)).scene;
 let b=new T.Box3().setFromObject(source);const size=b.getSize(new T.Vector3());source.scale.multiplyScalar(4.75/Math.max(size.x,size.z));source.updateMatrixWorld(true);b=new T.Box3().setFromObject(source);const c=b.getCenter(new T.Vector3());source.position.sub(new T.Vector3(c.x,b.min.y,c.z));source.updateMatrixWorld(true);
 const result=new T.Scene();
 result.userData={source:'https://sketchfab.com/3d-models/tesla-2018-model-3-5ef9b845aaf44203b6d04e2c677e444f',author:'Ameer Studio',license:'CC BY 4.0',modifications:'Interior components extracted; dimensions adapted and mirrored for a RHD cabin study. Not Model Y manufacturer CAD.'};
 const names:string[]=[];
 const pattern=/^(movsteer_10_|base_dvorright|hitam002_|Plastic_Plastic|belt_|black_black_|satin_red_|paint_black_|hitam005_|texture_Leather|aluminium2_|Putih|whiteleather_|Carpet_|black001_|black002_|black003_|black005_|chromeBELT_|texture_Buttons_|LCDs_|Seat_Leather_|Leather_white_|mirror_inside_|interiorlights_)/;
 const door=/^door_(lf|lr|rf|rr)_(JUST_BLACK|texture_Buttons|movsteer_100|Putih|Plastic|aluminium2)/;
 const adapt=new T.Matrix4().makeTranslation(0,.12,-.23).multiply(new T.Matrix4().makeScale(.95,1,-1));
 source.traverse(o=>{
  if(!(o instanceof T.Mesh)||!(pattern.test(o.name)||door.test(o.name)))return;
  const geometry=o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(adapt);
  const idx=geometry.index;
  if(idx)for(let i=0;i<idx.count;i+=3){const a=idx.getX(i);idx.setX(i,idx.getX(i+2));idx.setX(i+2,a);}
  else {const indices=[];for(let i=0;i<geometry.attributes.position.count;i+=3)indices.push(i+2,i+1,i);geometry.setIndex(indices);}
  const mesh=new T.Mesh(geometry,(o.material as T.Material).clone());mesh.name=o.name;result.add(mesh);names.push(mesh.name);
 });
 const out=await new GLTFExporter().parseAsync(result,{binary:true});
 const bytes=new Uint8Array(out as ArrayBuffer);let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return{base64:btoa(s),names};
}
