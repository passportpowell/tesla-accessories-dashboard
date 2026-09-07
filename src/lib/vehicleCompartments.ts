import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { VehicleStudio } from './vehicle3d';
import {prepareDoors} from './vehicleDoors';
import {cutBox} from './geometryCut';

function roundedRect(w:number,d:number,r:number) {
  const s=new T.Shape();s.moveTo(-w/2+r,-d/2);s.lineTo(w/2-r,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);s.lineTo(w/2,d/2-r);s.quadraticCurveTo(w/2,d/2,w/2-r,d/2);s.lineTo(-w/2+r,d/2);s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);s.lineTo(-w/2,-d/2+r);s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);return s;
}
function frunkRimHeight(z:number){return 1.095-.155*z;}
export function prepareCompartments(studio:VehicleStudio) {
  const model=studio.model!;
  prepareDoors(studio);
  const bonnet=model.getObjectByName('bonnet');
  if(bonnet) {
    const hinge=new T.Group();hinge.name='bonnet-hinge';hinge.position.set(0,1.004,1.16);model.add(hinge);hinge.updateWorldMatrix(true,false);hinge.attach(bonnet);
    if(bonnet instanceof T.Mesh){
      bonnet.material=(bonnet.material as T.Material).clone();
      (bonnet.material as T.Material).side=T.DoubleSide;
      const lining=bonnet.clone();lining.geometry=bonnet.geometry.clone();
      lining.material=new T.MeshStandardMaterial({color:'#262a2d',roughness:.94,side:T.DoubleSide});
      const centre=new T.Box3().setFromBufferAttribute(lining.geometry.attributes.position as T.BufferAttribute).getCenter(new T.Vector3());
      lining.geometry.translate(-centre.x,-centre.y,-centre.z).scale(.91,1,.88).translate(centre.x,centre.y-.014,centre.z);
      lining.name='bonnet-insulation';hinge.add(lining);
    }
    const emblem=model.getObjectByName('91_chrome_0');if(emblem)hinge.attach(emblem);
    const tub=new T.Group();tub.name='frunk-compartment';
    const plastic=new T.MeshStandardMaterial({color:'#252a2e',roughness:.88,side:T.DoubleSide});
    const rim=roundedRect(1.04,.73,.14).getPoints(64);
    const positions:number[]=[],indices:number[]=[];
    for(const p of rim){const z=1.69+p.y;positions.push(p.x,frunkRimHeight(z),z,p.x*.88,.59,1.69+p.y*.84);}
    for(let i=0;i<rim.length-1;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
    const wallsGeometry=new T.BufferGeometry();wallsGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));wallsGeometry.setIndex(indices);wallsGeometry.computeVertexNormals();
    tub.add(new T.Mesh(wallsGeometry,plastic));
    const floorShape=roundedRect(.92,.62,.1);const floor=new T.Mesh(new T.ShapeGeometry(floorShape,32),plastic);floor.rotation.x=Math.PI/2;floor.position.set(0,.59,1.69);tub.add(floor);
    // Derive the under-bonnet deck from the real panel perimeter and height.
    const source=(bonnet as T.Mesh).geometry.attributes.position;
    const unique=new Map<string,T.Vector2>();for(let i=0;i<source.count;i++){const x=source.getX(i),z=source.getZ(i);unique.set(x.toFixed(5)+','+z.toFixed(5),new T.Vector2(x,z));}
    const sorted=[...unique.values()].sort((a,b)=>a.x-b.x||a.y-b.y);
    const cross=(o:T.Vector2,a:T.Vector2,b:T.Vector2)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
    const lower:T.Vector2[]=[],upper:T.Vector2[]=[];
    for(const p of sorted){while(lower.length>=2&&cross(lower.at(-2)!,lower.at(-1)!,p)<=0)lower.pop();lower.push(p);}
    for(const p of sorted.slice().reverse()){while(upper.length>=2&&cross(upper.at(-2)!,upper.at(-1)!,p)<=0)upper.pop();upper.push(p);}lower.pop();upper.pop();
    const deckShape=new T.Shape([...lower,...upper].map(p=>new T.Vector2(p.x*.99,1.72+(p.y-1.72)*.99)));
    deckShape.holes.push(new T.Path(roundedRect(1.04,.73,.14).getPoints(64).map(p=>new T.Vector2(p.x,1.69+p.y))));
    const deckGeo=new T.ShapeGeometry(deckShape,40);const deckPoints=deckGeo.attributes.position;
    model.updateMatrixWorld(true);
    for(let i=0;i<deckPoints.count;i++){const x=deckPoints.getX(i),z=deckPoints.getY(i);const hit=new T.Raycaster(new T.Vector3(x,2,z),new T.Vector3(0,-1,0)).intersectObject(bonnet,false)[0];deckPoints.setXYZ(i,x,(hit?.point.y??frunkRimHeight(z))-.018,z);}deckGeo.computeVertexNormals();tub.add(new T.Mesh(deckGeo,plastic));
    const gasketPoints=roundedRect(1.055,.745,.14).getPoints(100).map(p=>new T.Vector3(p.x,frunkRimHeight(1.69+p.y)+.005,1.69+p.y));
    tub.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(gasketPoints,true),160,.007,8,true),new T.MeshStandardMaterial({color:'#0d1012',roughness:.8})));
    studio.vehicle.add(tub);
  }
  const bootHinge=new T.Group();bootHinge.name='boot-hinge';bootHinge.position.set(0,1.46,-1.32);model.add(bootHinge);bootHinge.updateWorldMatrix(true,false);
  for(const name of ['tailgate-upper','tailgate-lower','36_glass_body_0','37_interior_0','66_chrome_0','60_black2_0']){const part=model.getObjectByName(name);if(part)bootHinge.attach(part);}
  // The inner lamp sections belong to the hatch, while the outer lamps remain
  // on the rear quarters. The gap in the source mesh is at x = ±0.56 m.
  for(const name of ['40_glass_lights_0','61_chrome_rear_2_0','62_chrome_rear_2_0','63_glass_lights_0','64_black2_0','65_black2_0','94_glass_lights_0','96_chrome_rear_lights_0','96_chrome_rear_lights_0_1']){
    const source=model.getObjectByName(name);
    if(!(source instanceof T.Mesh))continue;
    const cut=cutBox(source.geometry,new T.Box3(new T.Vector3(-.563,-5,-5),new T.Vector3(.563,5,5)));
    if(!cut.inside.attributes.position.count){cut.inside.dispose();cut.outside.dispose();continue;}
    const lamp=source.clone();lamp.name=name+'-hatch';lamp.geometry=cut.inside;model.add(lamp);model.updateWorldMatrix(true,true);bootHinge.attach(lamp);
    source.geometry.dispose();source.geometry=cut.outside;
  }
  const lining=new T.MeshStandardMaterial({color:'#101315',roughness:.96,side:T.DoubleSide});
  const hatch=model.getObjectByName('tailgate-lower');
  if(hatch instanceof T.Mesh){const inside=hatch.clone();inside.name='tailgate-inner-liner';inside.geometry=hatch.geometry.clone();inside.material=lining;
    const p=inside.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+.014);inside.geometry.computeVertexNormals();bootHinge.add(inside);
  }
  const bootLiner=new T.Group();bootLiner.name='boot-lining';
  const deck=new T.Mesh(new RoundedBoxGeometry(1.045,.03,.94,5,.015),lining);deck.position.set(0,.545,-1.755);deck.name='sub-trunk-lid';bootLiner.add(deck);
  const latch=new T.Mesh(new RoundedBoxGeometry(.11,.004,.045,3,.006),new T.MeshStandardMaterial({color:'#101416',roughness:.65}));latch.position.set(0,.562,-2.09);bootLiner.add(latch);
  const subHinge=new T.Group();subHinge.name='sub-trunk-hinge';subHinge.position.set(0,.56,-1.29);bootLiner.add(subHinge);bootLiner.updateMatrixWorld(true);subHinge.attach(deck);subHinge.attach(latch);
  const subFloor=new T.Mesh(new RoundedBoxGeometry(.94,.018,.79,3,.03),lining);subFloor.position.set(0,.29,-1.73);bootLiner.add(subFloor);
  for(const side of [-1,1]){const wall=new T.Mesh(new RoundedBoxGeometry(.025,.25,.84,3,.01),lining);wall.position.set(side*.50,.415,-1.73);bootLiner.add(wall);}
  for(const z of [-1.30,-2.16]){const wall=new T.Mesh(new RoundedBoxGeometry(1.025,.25,.025,3,.01),lining);wall.position.set(0,.415,z);bootLiner.add(wall);}
  for(const side of [-1,1]){
    const contour=[[-2.18,.59,.89],[-2.05,.66,1.01],[-1.85,.63,1.045],[-1.60,.53,1.08],[-1.38,.52,1.10],[-1.18,.54,1.11]];
    const verts:number[]=[],faces:number[]=[];
    for(const [z,x,top]of contour)verts.push(side*x,.48,z,side*x,top,z,side*Math.min(.75,x+.06),top+.015,z);
    for(let i=0;i<contour.length-1;i++){const a=i*3;faces.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);}
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setIndex(faces);geometry.computeVertexNormals();bootLiner.add(new T.Mesh(geometry,lining));
    // Side cubbies sit below the floor edge, inside the boot sidewall.
    const cubby=new T.Mesh(new RoundedBoxGeometry(.18,.12,.34,5,.04),new T.MeshStandardMaterial({color:'#101416',roughness:.94}));cubby.position.set(side*.60,.465,-1.97);bootLiner.add(cubby);
  }
  const sill=new T.Mesh(new RoundedBoxGeometry(1.12,.04,.085,6,.015),new T.MeshStandardMaterial({color:'#24282b',roughness:.79}));sill.position.set(0,.524,-2.21);bootLiner.add(sill);
  for(let i=0;i<36;i++){const rib=new T.Mesh(new RoundedBoxGeometry(.009,.003,.058,2,.001),lining);rib.position.set(-.52+i*.03,.546,-2.21);bootLiner.add(rib);}
  studio.vehicle.add(bootLiner);
}

export function setCompartmentView(studio:VehicleStudio,view:string) {
  studio.controls.maxPolarAngle=['Cabin/interior','Dashboard/centre screen','Interior door','Rear seats','Open storage','Roof'].includes(view)?Math.PI-.02:Math.PI*.49;
  const bonnet=studio.model?.getObjectByName('bonnet-hinge'),boot=studio.model?.getObjectByName('boot-hinge');
  if(bonnet)bonnet.rotation.x=view==='Frunk'?-1.12:0;
  if(boot)boot.rotation.x=['Boot and sub-trunk','Camping'].includes(view)?1.18:0;
  const rearSeats=studio.vehicle.getObjectByName('rear-seat-backrests');if(rearSeats)rearSeats.rotation.x=view==='Camping'||studio.compartments.seats?1.88:0;
  const sub=studio.vehicle.getObjectByName('sub-trunk-hinge');if(sub)sub.rotation.x=studio.compartments.subtrunk&&view==='Boot and sub-trunk'?1.10:0;
  const glove=studio.vehicle.getObjectByName('glovebox-hinge');if(glove)glove.rotation.x=view==='Open storage'?-1.12:0;
  const armrest=studio.vehicle.getObjectByName('armrest-hinge');if(armrest)armrest.rotation.x=studio.compartments.armrest&&view!=='Camping'?-1.15:0;
  for(const side of ['left','right'])for(const row of ['front','rear']){const hinge=studio.model?.getObjectByName(`door-${row}-${side}-hinge`);if(hinge)hinge.rotation.y=(studio.compartments.doors??view==='Doors')?(side==='left'?1:-1)*.95:0;}
  for(const id of ['spoilers--1','spoilers--3']){const fittedSpoiler=studio.accessories.getObjectByName(id);
    if(fittedSpoiler&&boot){const pivot=new T.Vector3(0,1.46,-1.32),rotation=new T.Euler(boot.rotation.x,0,0);fittedSpoiler.rotation.copy(rotation);fittedSpoiler.position.copy(pivot).sub(pivot.clone().applyEuler(rotation));}}
  studio.vehicle.updateMatrixWorld(true);
}

export function frunkDividers() {
  const group=new T.Group();const material=new T.MeshStandardMaterial({color:'#292e32',roughness:.77});
  const floor=new T.Mesh(new RoundedBoxGeometry(.90,.018,.60,3,.008),material);floor.position.set(0,.61,1.69);group.add(floor);
  for(let i=0;i<15;i++){const rib=new T.Mesh(new RoundedBoxGeometry(.012,.005,.59,2,.002),material);rib.position.set(-.42+i*.06,.625,1.69);group.add(rib);}
  for(const x of [-.18,.18]) {
    const shape=new T.Shape();shape.moveTo(-.29,0);shape.lineTo(.29,0);shape.lineTo(.29,.135);shape.quadraticCurveTo(.19,.14,.11,.19);shape.lineTo(-.24,.205);shape.quadraticCurveTo(-.29,.205,-.29,.17);shape.closePath();
    const divider=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:true,bevelThickness:.003,bevelSize:.004,bevelSegments:3}),material);divider.rotation.y=Math.PI/2;divider.position.set(x,.625,1.69);group.add(divider);
    for(let n=0;n<12;n++){const rib=new T.Mesh(new RoundedBoxGeometry(.004,.135,.006,2,.002),material);rib.position.set(x+.017,.70,1.45+n*.038);rib.rotation.x=.18;group.add(rib);}
  }
  return group;
}

export function frunkLight() {
  const points=roundedRect(1.025,.715,.13).getPoints(120).map(p=>new T.Vector3(p.x,frunkRimHeight(1.69-p.y)+.008,1.69-p.y));
  const material=new T.MeshStandardMaterial({color:'#fff6dd',emissive:'#ffeac7',emissiveIntensity:2,roughness:.35});
  const light=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),160,.003,6,true),material);
  return {light,animate:(seconds:number)=>{material.emissiveIntensity=1.5+.65*(.5+.5*Math.sin(seconds*2));}};
}
