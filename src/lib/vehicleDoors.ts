import * as T from 'three';
import type {VehicleStudio} from './vehicle3d';
import {cutBox} from './geometryCut';

export function prepareDoors(studio:VehicleStudio){
  const model=studio.model;if(!model)return;
  for(const side of [-1,1])for(const row of ['front','rear']){
    const name=`door-${row}-${side<0?'left':'right'}`,panel=model.getObjectByName(name);if(!panel)return;
    const hinge=new T.Group();hinge.name=name+'-hinge';hinge.position.set(side*.78,.65,row==='front'?.91:-.20);model.add(hinge);model.updateMatrixWorld(true);hinge.attach(panel);
  }
  // Split the compound glass and handles at the actual door boundaries.
  for(const name of ['47_glass_body_0','44_chrome_0','80_body_0','85_chrome_0','97_black_0']){
    const source=model.getObjectByName(name);if(!(source instanceof T.Mesh))continue;
    if(name==='47_glass_body_0'){
      source.userData.sourceGeometry=source.geometry;
      let remaining=source.geometry.clone();
      for(const side of [-1,1])for(const row of ['front','rear']){
        const region=new T.Box3(new T.Vector3(side<0?-5:0,-5,row==='front'?-.28:-1.22),new T.Vector3(side<0?0:5,5,row==='front'?5:-.28));
        const cut=cutBox(remaining,region);remaining.dispose();remaining=cut.outside;
        const child=source.clone();child.name=`${name}-door-${row}-${side<0?'left':'right'}-hinge`;child.geometry=cut.inside;model.add(child);model.updateMatrixWorld(true);model.getObjectByName(`door-${row}-${side<0?'left':'right'}-hinge`)?.attach(child);
      }
      source.geometry=remaining;continue;
    }
    const p=source.geometry.attributes.position,idx=source.geometry.index,parts=new Map<string,number[]>();
    for(let i=0;i<(idx?.count??p.count);i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
      const key=z< -1.22?'fixed':`door-${z>-.28?'front':'rear'}-${x<0?'left':'right'}-hinge`;
      const list=parts.get(key)||[];list.push(a,b,c);parts.set(key,list);
    }
    for(const [name,faces]of parts){if(name==='fixed')continue;const child=source.clone();child.name=source.name+'-'+name;child.geometry=source.geometry.clone();child.geometry.setIndex(faces);model.add(child);model.updateMatrixWorld(true);model.getObjectByName(name)?.attach(child);}
    source.userData.sourceGeometry=source.geometry;source.geometry=source.geometry.clone();source.geometry.setIndex(parts.get('fixed')||[]);
  }
}

export function attachDoorTrims(studio:VehicleStudio,cabin:T.Object3D){
  const trims:T.Object3D[]=[];cabin.traverse(o=>{if(/^door_(lf|lr|rf|rr)_/.test(o.name))trims.push(o);});
  for(const part of trims){const row=/^door_[lr]f_/.test(part.name)?'front':'rear',side=part.name.startsWith('door_l')?'left':'right';studio.vehicle.updateMatrixWorld(true);studio.model?.getObjectByName(`door-${row}-${side}-hinge`)?.attach(part);}
}
