import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Product, State } from './model';
import { wheelAssignments } from './model';
import { selectedFinish } from './accessoryFinishes';
import type { VehicleStudio } from './vehicle3d';
import { frunkLight } from './vehicleCompartments';
import { applyCabinAccessory } from './cabinAccessories';
import { campingAccessory } from './campingAccessories';
import {replacementAccessory} from './replacementAccessories';
import {catalogueAccessory} from './catalogueAccessories';

export { geometryProducts } from './geometryProductIds';
const rubber = () => new T.MeshStandardMaterial({color:'#171a1c',roughness:.86});
const blackMetal = () => new T.MeshPhysicalMaterial({color:'#34393e',roughness:.43,metalness:.35,clearcoat:.35});
function round(w:number,h:number,d:number,material:T.Material,r=.006) { return new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),material); }
function mesh(geometry:T.BufferGeometry,material:T.Material,x=0,y=0,z=0) {const o=new T.Mesh(geometry,material);o.position.set(x,y,z);return o;}

export function carbonMaterial(finish?: string) {
  const pixels=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++) for(let x=0;x<32;x++) {
    const stripe=((Math.floor(x/8)+Math.floor(y/8))%4)<2;
    const shine=(stripe?x:y)%8;
    const v = finish === 'forged'
      ? 25 + Math.floor((Math.sin(Math.floor(x / 3) * 17 + Math.floor((y + x / 2) / 4) * 31) + 1) * 19)
      : shine<4?32+shine*5:32+(7-shine)*5;
    const i=(y*32+x)*4;pixels.set([v,v+2,v+3,255],i);
  }
  const texture=new T.DataTexture(pixels,32,32);texture.needsUpdate=true;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(26,26);texture.colorSpace=T.SRGBColorSpace;
  return new T.MeshPhysicalMaterial({color:'#65696b',map:texture,roughness:finish === 'matte' ? .67 : .3,metalness:.45,clearcoat:finish === 'matte' ? .13 : 1,clearcoatRoughness:.2});
}

export function wheelCover(design:'turbine'|'disc', finish?: { face?: string; centreCap?: string }) {
  const root=new T.Group(),material=blackMetal();
  if (finish?.face) material.color.set(finish.face);
  material.side=T.DoubleSide;
  const backing=mesh(new T.CircleGeometry(.273,96),rubber(),0,0,-.002);root.add(backing);
  const lip=new T.Mesh(new T.TorusGeometry(.278,.005,8,100),material);root.add(lip);
  if(design==='disc') {
    const profile=[new T.Vector2(.001,.024),new T.Vector2(.066,.026),new T.Vector2(.083,.019),new T.Vector2(.22,.015),new T.Vector2(.276,.004)];
    const face=new T.Mesh(new T.LatheGeometry(profile,128),material);
    face.name = 'disc-face';
    face.rotation.x = Math.PI / 2;
    root.add(face);
    for(const r of [.075,.085,.268])root.add(mesh(new T.TorusGeometry(r,.0018,6,100),rubber(),0,0,.022));
    for(let i=0;i<4;i++){const vent=round(.056,.004,.003,rubber(),.001);const a=i*Math.PI/2;vent.position.set(Math.sin(a)*.269,Math.cos(a)*.269,.01);vent.rotation.z=-a;root.add(vent);}
  } else {
    for(let i=0;i<10;i++) {
      const blade=new T.Shape();blade.moveTo(.074,-.021);blade.bezierCurveTo(.15,-.09,.216,-.12,.273,-.06);blade.quadraticCurveTo(.277,-.011,.274,.008);blade.bezierCurveTo(.219,-.007,.137,.042,.079,.035);blade.closePath();
      const g=new T.ExtrudeGeometry(blade,{depth:.01,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:3,steps:1,curveSegments:18});
      const positions=g.attributes.position;
      for(let v=0;v<positions.count;v++){const x=positions.getX(v),y=positions.getY(v),r=Math.hypot(x,y),a=Math.atan2(y,x);positions.setZ(v,positions.getZ(v)+.018*Math.sin((r-.075)/.205*Math.PI)+.015*Math.sin(a*6));}g.computeVertexNormals();
      const spoke=new T.Mesh(g,material);spoke.rotation.z=i*Math.PI/5;spoke.position.z=.008;root.add(spoke);
    }
  }
  const hubMaterial = finish?.centreCap ? material.clone() : material;
  if (finish?.centreCap) hubMaterial.color.set(finish.centreCap);
  const hub=mesh(new T.CylinderGeometry(.074,.073,.021,64),hubMaterial,0,0,.022);hub.rotation.x=Math.PI/2;root.add(hub);
  root.add(mesh(new T.TorusGeometry(.048,.0015,8,64),new T.MeshStandardMaterial({color:'#6d7479',metalness:.75,roughness:.35}),0,0,.034));
  return root;
}

function mudflap(design:'hidden'|'tesery'|'basenor',side:number,rear:boolean) {
  const shape=new T.Shape();
  if(design==='basenor'){
    // BASENOR has a tall arch return on the front pair and a squarer rear apron.
    shape.moveTo(-.108,rear?.115:.23);shape.bezierCurveTo(-.14,.12,-.125,-.025,-.10,-.09);
    shape.quadraticCurveTo(-.09,-.113,-.057,-.115);shape.lineTo(.10,-.115);
    shape.quadraticCurveTo(.12,-.112,.12,-.086);shape.lineTo(.11,.085);
    shape.quadraticCurveTo(-.02,.06,-.06,rear?.12:.225);shape.closePath();
  }else{
    shape.moveTo(-.11,.15);shape.quadraticCurveTo(-.12,.02,-.096,-.06);shape.quadraticCurveTo(-.084,-.10,-.03,-.10);shape.lineTo(.085,-.10);shape.quadraticCurveTo(.112,-.09,.112,-.062);shape.lineTo(.104,.09);shape.quadraticCurveTo(.03,.08,-.035,.115);shape.lineTo(-.11,.15);
  }
  const g=new T.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:true,bevelThickness:.002,bevelSize:.003,bevelSegments:3,curveSegments:20});
  const flap=new T.Mesh(g,rubber());flap.scale.set(side,design==='hidden'?.72:design==='tesery'?1.16:1,1);return flap;
}

function surface(studio:VehicleStudio,x:number,z:number) {
  const caster=new T.Raycaster(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));
  const hit=caster.intersectObject(studio.model!,true).find(h=>h.object.visible);
  return hit?.point.y;
}

function spoiler(studio:VehicleStudio,sport=false,finish?:string) {
  const positions:number[]=[],indices:number[]=[],uv:number[]=[];
  const centreHeight=surface(studio,0,-2.215)??1.13;
  for(let i=0;i<=48;i++) {
    const width=sport?.70:.65,x=-width+width*2*i/48,z=-2.25+.075*Math.pow(Math.abs(x)/width,2);
    // A ray beyond the tailgate can hit the bumper. Continue the liftgate's
    // shallow crown at the tips instead of dropping the spoiler down the body.
    const y=Math.max(centreHeight-.035,surface(studio,x,z+.025)??centreHeight);
    // Four edges form a narrow swept lip seated on the actual tailgate surface.
    const raised=sport?.037*(1-(x/width)**2)+.02:0;
    for(const [dz,dy] of [[.028,.004],[-(sport?.063:.028),.026+raised],[-(sport?.065:.03),.013+raised],[.028,-.003]]){positions.push(x,y+dy,z+dz);uv.push(i/48,dz>0?0:1);}
    if(i<48)for(let q=0;q<4;q++){const a=i*4+q,b=i*4+(q+1)%4,c=a+4,d=b+4;indices.push(a,b,c,b,d,c);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return new T.Mesh(g,carbonMaterial(finish));
}

function roofRack(studio:VehicleStudio) {
  const g=new T.Group(),material=blackMetal();
  for(const z of [.52,-.69]) {
    const y=Math.max(surface(studio,-.62,z)||1.5,surface(studio,.62,z)||1.5);
    for(const x of [-.64,.64]){const foot=round(.072,.094,.115,rubber(),.018);foot.position.set(x,y+.035,z);g.add(foot);}
    const bar=round(1.43,.036,.083,material,.018);bar.position.set(0,y+.085,z);g.add(bar);
  }
  return g;
}

export function applyAccessories(studio:VehicleStudio,products:Product[],state:State) {
  if (!products.length && !studio.accessories.children.length) {
    delete studio.host.dataset.swivelAngle;
    delete studio.host.dataset.bsmPhase;
    delete studio.host.dataset.doorLightPhase;
    return;
  }
  for(const child of studio.accessories.children.slice())studio.remove(child.name);
  studio.restoreOriginals();
  const screen=studio.vehicle.getObjectByName('stock-centre-screen');
  if(screen)screen.rotation.set(0,0,0);
  delete studio.host.dataset.swivelAngle;delete studio.host.dataset.bsmPhase;delete studio.host.dataset.doorLightPhase;
  const assignments=wheelAssignments(state),mirror=studio.model?.getObjectByName('80_body_0') as T.Mesh|undefined;
  if(mirror?.userData.stockMaterial)mirror.material=mirror.userData.stockMaterial;
  studio.vehicle.updateMatrixWorld(true);
  for(const p of products) {
    const finish = selectedFinish(p.id, state);
    const catalogue=catalogueAccessory(studio,p.id,finish?.colour);if(catalogue){studio.equip(p.id,catalogue.object,catalogue.animate);continue;}
    const replacement=replacementAccessory(studio,p.id);if(replacement){studio.equip(p.id,replacement.object,replacement.animate);continue;}
    const camping=campingAccessory(studio,p.id);if(camping){studio.equip(p.id,camping);continue;}
    const cabin=applyCabinAccessory(studio,p.id);
    if(cabin){studio.equip(p.id,cabin.object,cabin.animate);continue;}
    const group=new T.Group();
    let animate: ((seconds:number)=>void)|undefined;
    if(p.id==='wheel-covers--1'||p.id==='wheel-covers--2') {
      const colours = { face: finish?.colour, centreCap: selectedFinish(p.id, state, 'centre-cap')?.colour };
      for(const z of [1.465,-1.416]) {
        if(assignments.mix && (z>0?assignments.front:assignments.rear)!==p.id)continue;
        for(const side of [-1,1]){const cover=wheelCover(p.id==='wheel-covers--1'?'turbine':'disc',colours);cover.position.set(side*.913,.369,z);cover.rotation.y=side*Math.PI/2;group.add(cover);}
      }
    } else if(p.id==='wheel-covers--4') {
      for(const z of [1.465,-1.416])for(const side of [-1,1]){const cap=mesh(new T.CylinderGeometry(.006,.006,.012,6),carbonMaterial(),side*.918,.51,z+.2);cap.rotation.x=.65;group.add(cap);}
    } else if(p.id==='rim-protectors--1') {
      const material = finish?.id === '21-carbon' ? carbonMaterial() : rubber();
      for(const z of [1.465,-1.416])for(const side of [-1,1]){const ring=mesh(new T.TorusGeometry(.286,.009,12,128),material,side*.917,.369,z);ring.rotation.y=Math.PI/2;group.add(ring);}
    } else if(['mud-flaps--1','mud-flaps--2','mud-flaps--5'].includes(p.id)) {
      for(const z of [1.465,-1.416])for(const side of [-1,1]){const flap=mudflap(p.id==='mud-flaps--1'?'hidden':p.id==='mud-flaps--2'?'tesery':'basenor',side,z<0);flap.position.set(side*.82,p.id==='mud-flaps--1'?.23:.18,z-.34);flap.rotation.x=-.17;group.add(flap);}
    } else if(p.id==='spoilers--1'||p.id==='spoilers--3')group.add(spoiler(studio,p.id==='spoilers--3',finish?.id));
    else if(p.id==='roof-rack--1')group.add(roofRack(studio));
    else if(p.id==='frunk-lighting--1'){const led=frunkLight();group.add(led.light);animate=led.animate;}
    else if(p.id==='interior-exterior-cosmetic-trim--2') {
      const original=studio.model?.getObjectByName('75_black_0');
      if(original instanceof T.Mesh){
        const cover=original.clone();cover.geometry=original.geometry.clone();
        const a=cover.geometry.attributes.position,uv:number[]=[];
        for(let i=0;i<a.count;i++)uv.push(a.getZ(i)*3,a.getY(i)*3);
        cover.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cover.material=carbonMaterial(finish?.id);
        studio.hideOriginal(original);cover.matrixAutoUpdate=false;group.add(cover);
        animate=()=>{original.updateWorldMatrix(true,false);cover.matrix.copy(original.matrixWorld);};
      }
    }
    else if((p.id==='mirror-caps--1'||p.id==='mirror-caps--2')&&mirror) {
      if(!mirror.userData.stockMaterial)mirror.userData.stockMaterial=mirror.material;
      const originals:T.Mesh[]=[];studio.model?.traverse(o=>{if(o instanceof T.Mesh&&o.name.startsWith('80_body_0-door-'))originals.push(o);});
      if(!originals.length)originals.push(mirror);
      const pairs=originals.map(original=>{const clone=original.clone();clone.geometry=original.geometry.clone();const a=clone.geometry.attributes.position,uv:number[]=[];
        for(let i=0;i<a.count;i++){
          const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
          // TSL3412's raised inboard horn is a different shell profile, not
          // a different photograph on the smooth OEM-shaped cap.
          if(p.id==='mirror-caps--2'){
            const peak=Math.exp(-(((Math.abs(x)-.82)/.065)**2)-((z-.61)/.08)**2);
            const upper=T.MathUtils.smoothstep(y,1.07,1.147);
            a.setY(i,y+.055*peak*upper);a.setZ(i,z-.035*peak*upper);
          }
          uv.push(z*2,y*2);
        }
        clone.geometry.computeVertexNormals();
        clone.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));clone.material=carbonMaterial(finish?.id);studio.hideOriginal(original);clone.matrixAutoUpdate=false;group.add(clone);return{original,clone};});
      animate=()=>{for(const {original,clone}of pairs){original.updateWorldMatrix(true,false);clone.matrix.copy(original.matrixWorld);}};
    }
    if(group.children.length)studio.equip(p.id,group,animate);
  }
}
