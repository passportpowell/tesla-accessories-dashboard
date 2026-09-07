import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {VehicleStudio} from './vehicle3d';

export const catalogueGeometryProducts=new Set(['under-screen-storage--3','hidden-cabin-storage--3','hidden-cabin-storage--5','hidden-cabin-storage--7','hidden-cabin-storage--9','trunk-organisation--2','trunk-sill-rear-bumper-protection--2','main-screen-protection--4']);
const plastic=()=>new T.MeshStandardMaterial({color:'#171b1f',roughness:.74});
function box(g:T.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,m:T.Material,r=.003){const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r));o.material=m;o.position.set(x,y,z);g.add(o);return o;}
function tray(w:number,d:number,h:number,m:T.Material){const g=new T.Group();box(g,w,.004,d,0,0,0,m);for(const x of [-w/2,w/2])box(g,.004,h,d,x,h/2,0,m);for(const z of [-d/2,d/2])box(g,w,h,.004,0,h/2,z,m);return g;}
function follows(part:T.Object3D,parent:T.Object3D,offset:T.Matrix4){part.matrixAutoUpdate=false;return()=>{parent.updateWorldMatrix(true,false);part.matrix.copy(parent.matrixWorld).multiply(offset);};}

export function catalogueAccessory(studio:VehicleStudio,id:string):{object:T.Object3D;animate?: (seconds:number)=>void}|undefined{
  if(!catalogueGeometryProducts.has(id))return;
  const g=new T.Group(),m=plastic();
  if(id==='hidden-cabin-storage--7'){
    const armrest=studio.vehicle.getObjectByName('stock-armrest');if(!armrest)return;
    const cap=box(g,.273,.092,.35,0,0,0,new T.MeshStandardMaterial({color:'#303338',roughness:.86}),.044);
    return{object:g,animate:follows(cap,armrest,new T.Matrix4().makeTranslation(0,.008,0))};
  }
  if(id==='hidden-cabin-storage--3'){
    // TSL0737-B attaches to the underside of the lid and opens with it.
    const lid=studio.vehicle.getObjectByName('stock-armrest');if(!lid)return;
    const part=tray(.212,.274,.024,m);box(part,.203,.004,.16,0,.026,.051,m);box(part,.031,.008,.013,0,.030,-.031,m,.005);
    for(const x of [-.09,.09])box(part,.003,.006,.25,x,.029,0,m);
    part.rotation.x=Math.PI;part.position.y=-.063;part.updateMatrix();g.add(part);
    return{object:g,animate:follows(part,lid,part.matrix.clone())};
  }
  if(id==='under-screen-storage--3'){
    const top=tray(.32,.10,.014,m);top.position.set(0,1.045,.57);g.add(top);
    for(let i=0;i<40;i++)box(g,.002,.001,.088,-.151+i*.0077,1.048,.57,m,.0004);
    const clear=new T.MeshPhysicalMaterial({color:'#e0e5e8',roughness:.09,transmission:.65,thickness:.002,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide});
    const bottom=tray(.31,.12,.067,clear);bottom.position.set(0,.769,.486);g.add(bottom);box(g,.29,.004,.10,0,.773,.486,m);
    for(const x of [-.13,.13])box(g,.015,.265,.012,x,.908,.579,m);
  }
  if(id==='hidden-cabin-storage--9'){
    // Rear screen-bracket case, not an overhead visor case.
    box(g,.205,.044,.058,0,1.0,.568,m,.021);box(g,.17,.002,.002,0,.985,.537,m,.0005);
    box(g,.05,.05,.028,0,.965,.57,m,.009);
  }
  if(id==='main-screen-protection--4'){
    const screen=studio.vehicle.getObjectByName('stock-centre-screen'),lcd=screen?.children.find(o=>o.name.startsWith('LCDs_')) as T.Mesh|undefined;if(!lcd)return;
    const film=new T.Mesh(lcd.geometry.clone(),new T.MeshPhysicalMaterial({color:'#d9dce0',transparent:true,opacity:.085,roughness:.95,depthWrite:false,side:T.DoubleSide}));g.add(film);
    return{object:g,animate:follows(film,lcd,new T.Matrix4().makeTranslation(0,0,-.001))};
  }
  if(id==='trunk-sill-rear-bumper-protection--2'){
    const metal=new T.MeshStandardMaterial({color:'#242a30',metalness:.75,roughness:.31});
    for(const side of [-1,1]){
      box(g,.51,.008,.087,side*.275,.551,-2.211,metal,.01);
      for(let i=0;i<20;i++)box(g,.006,.003,.060,side*(.038+i*.024),.556,-2.211,metal,.001);
      const access=new T.Mesh(new T.CylinderGeometry(.020,.020,.002,32),m);access.position.set(side*.35,.558,-2.211);g.add(access);
    }
  }
  if(id==='trunk-organisation--2'){
    const felt=new T.MeshStandardMaterial({color:'#353638',roughness:1,side:T.DoubleSide});
    for(const side of [-1,1]){
      const shape=new T.Shape();shape.moveTo(-.19,0);shape.lineTo(.19,0);shape.lineTo(.19,.172);shape.quadraticCurveTo(.15,.187,.12,.17);shape.lineTo(-.17,.145);shape.quadraticCurveTo(-.2,.14,-.19,.10);
      const part=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.009,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:3}),felt);
      part.rotation.y=side*Math.PI/2;part.position.set(side*.523,.555,-1.94);g.add(part);
    }
  }
  if(id==='hidden-cabin-storage--5'){
    const updates:(()=>void)[]=[];
    for(const row of ['front','rear'])for(const side of [-1,1]){
      const hinge=studio.model?.getObjectByName(`door-${row}-${side<0?'left':'right'}-hinge`);if(!hinge)continue;
      const part=tray(.069,row==='front'?.49:.34,.049,m);part.position.set(side*.697,.426,row==='front'?.11:-.91);
      for(let i=0;i<12;i++)box(part,.057,.003,.003,0,.004,-.18+i*.029,m,.0007);
      box(part,.061,.047,.005,0,.027,-.09,m);part.updateMatrix();g.add(part);
      updates.push(follows(part,hinge,new T.Matrix4().makeTranslation(-hinge.position.x,-hinge.position.y,-hinge.position.z).multiply(part.matrix.clone())));
    }
    return{object:g,animate:()=>updates.forEach(fn=>fn())};
  }
  return g.children.length?{object:g}:undefined;
}
