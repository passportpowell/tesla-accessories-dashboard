import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {VehicleStudio} from './vehicle3d';

export const replacementGeometryProducts=new Set(['frunk-storage--1','interior-exterior-cosmetic-trim--9','hidden-cabin-storage--4','door-warning-lights--1','infotainment-carplay-data--9']);
const black=()=>new T.MeshStandardMaterial({color:'#151a1d',roughness:.76});
function box(w:number,h:number,d:number,m:T.Material,r=.004){return new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),m);}
function at(g:T.Object3D,o:T.Object3D,x:number,y:number,z:number){o.position.set(x,y,z);g.add(o);return o;}

function frunkOrganizer(){
  const g=new T.Group(),m=black();
  // Legacy TR-MY-FRNKORG: 33.7 x 15 x 6.5 inches, asymmetric six-section insert.
  at(g,box(.81,.012,.34,m,.045),0,.609,1.69);
  const outline=new T.Shape();outline.moveTo(-.34,-.1905);outline.lineTo(.34,-.1905);outline.quadraticCurveTo(.428,-.1905,.428,-.105);outline.lineTo(.428,.105);outline.quadraticCurveTo(.428,.1905,.34,.1905);outline.lineTo(-.34,.1905);outline.quadraticCurveTo(-.428,.1905,-.428,.105);outline.lineTo(-.428,-.105);outline.quadraticCurveTo(-.428,-.1905,-.34,-.1905);
  const points=outline.getPoints(80),vertices:number[]=[],indices:number[]=[];
  for(const p of points)vertices.push(p.x*.94,.613,1.69+p.y*.9,p.x,.774,1.69+p.y);
  for(let i=0;i<points.length-1;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();m.side=T.DoubleSide;g.add(new T.Mesh(geo,m));
  for(const x of [-.244,.244])at(g,box(.009,.157,.366,m,.002),x,.691,1.69);
  at(g,box(.163,.128,.008,m,.002),-.329,.68,1.69);
  for(const z of [1.626,1.754])at(g,box(.163,.128,.008,m,.002),.329,.68,z);
  for(let x=-.20;x<.22;x+=.047)for(let z=1.55;z<1.84;z+=.05)at(g,box(.037,.002,.04,m,.005),x,.617,z);
  return g;
}

function pedalCovers(){
  const g=new T.Group(),metal=new T.MeshStandardMaterial({color:'#909a9f',metalness:.72,roughness:.43}),rubber=black();
  for(const brake of [true,false]){
    const pedal=new T.Group(),w=brake?.116:.058,h=brake?.088:.121;
    at(pedal,box(w,h,.012,metal,.009),0,0,0);
    for(let row=0;row<(brake?4:6);row++)for(let col=0;col<(brake?4:2);col++){
      if(brake&&row>1&&col===3)continue;
      const dot=new T.Mesh(new T.CylinderGeometry(.005,.005,.003,16),rubber);dot.rotation.x=Math.PI/2;at(pedal,dot,-w*.32+col*(brake?.024:.031),h*.31-row*.017,-.008);
    }
    for(const x of [-w*.37,w*.37]){const screw=new T.Mesh(new T.CylinderGeometry(.005,.005,.002,16),rubber);screw.rotation.x=Math.PI/2;at(pedal,screw,x,h*.39,-.008);}
    if(brake)at(pedal,box(.027,.035,.003,rubber,.006),.035,-.019,-.009);
    pedal.position.set(brake?-.29:-.46,.527,brake?.690:.706);pedal.rotation.x=.22;g.add(pedal);
    at(g,box(.012,.16,.015,rubber,.003),brake?-.29:-.46,.626,brake?.710:.726);
  }
  return g;
}

function gloveOrganizer(){
  const g=new T.Group(),m=black();
  at(g,box(.44,.006,.21,m,.002),.385,.775,.723);
  at(g,box(.44,.006,.19,m,.002),.385,.830,.723);
  for(const x of [.175,.595])at(g,box(.006,.111,.21,m,.002),x,.829,.723);
  at(g,box(.006,.052,.19,m,.002),.292,.803,.723);
  at(g,box(.006,.052,.19,m,.002),.48,.858,.723);
  return g;
}

function viofo(){
  const g=new T.Group(),m=black();
  const profile=new T.Shape();profile.moveTo(-.038,-.010);profile.lineTo(.038,-.01);profile.lineTo(.034,.016);profile.lineTo(-.025,.028);profile.quadraticCurveTo(-.04,.02,-.038,-.01);
  const geometry=new T.ExtrudeGeometry(profile,{depth:.047,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:3});
  const p=geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getX(i),z=p.getY(i),x=p.getZ(i)-.0235;p.setXYZ(i,x,y,z);}geometry.computeVertexNormals();g.add(new T.Mesh(geometry,m));
  at(g,box(.037,.038,.002,new T.MeshStandardMaterial({color:'#123042',roughness:.19}),.002),0,.012,-.012);
  for(let i=0;i<4;i++)at(g,box(.008,.005,.002,m,.001),-.015+i*.010,-.016,-.013);
  at(g,box(.014,.008,.003,m,.004),0,-.027,-.013);
  const lens=new T.Mesh(new T.CylinderGeometry(.009,.010,.01,32),m);lens.rotation.x=Math.PI/2;at(g,lens,0,-.015,.028);
  const glass=new T.Mesh(new T.CircleGeometry(.007,32),new T.MeshPhysicalMaterial({color:'#172d3c',metalness:.3,roughness:.08,clearcoat:1}));at(g,glass,0,-.015,.034);
  for(const side of [-1,1])for(let i=0;i<7;i++)at(g,box(.001,.001,.015,new T.MeshStandardMaterial({color:'#040608'}),.0003),side*.025,-.022+i*.008,.008);
  at(g,box(.041,.010,.032,m,.003),0,.043,.012);g.position.set(.23,1.29,.58);return g;
}

export function replacementAccessory(studio:VehicleStudio,id:string):{object:T.Object3D;animate?:(seconds:number)=>void}|undefined{
  if(id==='frunk-storage--1')return{object:frunkOrganizer()};
  if(id==='interior-exterior-cosmetic-trim--9'){const original=studio.vehicle.getObjectByName('stock-pedals');if(original)studio.hideOriginal(original);return{object:pedalCovers()};}
  if(id==='hidden-cabin-storage--4')return{object:gloveOrganizer()};
  if(id==='infotainment-carplay-data--9')return{object:viofo()};
  if(id==='door-warning-lights--1'){
    const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#ba1513',emissive:'#ff1a04',emissiveIntensity:2,roughness:.25}),followers:{object:T.Object3D;hinge:T.Object3D;inverse:T.Matrix4}[]=[];
    for(const side of [-1,1]){const hinge=studio.model?.getObjectByName(`door-front-${side<0?'left':'right'}-hinge`);if(!hinge)continue;const part=new T.Group();at(part,box(.027,.038,.012,m,.01),side*.75,.55,-.22);g.add(part);hinge.updateWorldMatrix(true,false);followers.push({object:part,hinge,inverse:new T.Matrix4().makeTranslation(-hinge.position.x,-hinge.position.y,-hinge.position.z)});part.matrixAutoUpdate=false;}
    return{object:g,animate:t=>{const pulse=.5+.5*Math.sin(t*7);m.emissiveIntensity=.5+3*pulse;studio.host.dataset.doorLightPhase=pulse.toFixed(3);for(const f of followers){f.hinge.updateWorldMatrix(true,false);f.object.matrix.copy(f.hinge.matrixWorld).multiply(f.inverse);f.object.visible=Math.abs(f.hinge.rotation.y)>.1;}}};
  }
}
