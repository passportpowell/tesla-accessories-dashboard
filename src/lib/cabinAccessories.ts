import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { VehicleStudio } from './vehicle3d';

// Dimensions are visual estimates from the linked manufacturer photographs.
// These are independent meshes, not photographs pasted over the car.
export const cabinGeometryProducts = new Set([
  'physical-controls-s3xy-ecosystem--1', 'physical-controls-s3xy-ecosystem--2',
  'physical-controls-s3xy-ecosystem--4', 'physical-controls-s3xy-ecosystem--6',
  'physical-controls-s3xy-ecosystem--7', 'driver-display-instrument-cluster--1',
  'driver-display-instrument-cluster--2', 'main-screen-swivel--1',
  'blind-spot-monitoring--1',
]);
const plastic=()=>new T.MeshPhysicalMaterial({color:'#202429',roughness:.42,clearcoat:.3});
const metal=()=>new T.MeshStandardMaterial({color:'#90979b',metalness:.8,roughness:.32});
const glass=()=>new T.MeshPhysicalMaterial({color:'#080e13',roughness:.16,clearcoat:1});
function box(w:number,h:number,d:number,m:T.Material,r=.002){return new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),m);}
function at(root:T.Object3D,o:T.Object3D,x:number,y:number,z:number){o.position.set(x,y,z);root.add(o);return o;}

function dial(radius:number,depth:number,screen=false){
  const g=new T.Group();
  const rim=new T.Mesh(new T.CylinderGeometry(radius,radius,depth,64),plastic());rim.rotation.x=Math.PI/2;g.add(rim);
  for(let i=0;i<64;i++){const a=i/64*Math.PI*2;const grip=box(.0012,.004,depth*.7,metal(),.0003);grip.position.set(Math.cos(a)*radius,Math.sin(a)*radius,0);grip.rotation.z=a;g.add(grip);}
  const face=new T.Mesh(new T.CircleGeometry(radius*.88,64),screen?glass():metal());face.rotation.y=Math.PI;face.position.z=-depth/2-.0005;g.add(face);
  const outline=new T.Mesh(new T.TorusGeometry(radius*.92,.0009,8,64),metal());outline.position.z=-depth/2-.001;g.add(outline);
  if(screen){
    const arc=new T.Mesh(new T.TorusGeometry(radius*.70,.001,8,48,Math.PI*1.3),new T.MeshBasicMaterial({color:'#9feacf'}));arc.rotation.z=-.5;arc.position.z=-depth/2-.0015;g.add(arc);
    at(g,box(.004,.012,.0008,new T.MeshBasicMaterial({color:'#e4e9ef'}),.001),0,0,-depth/2-.002);
  }
  return g;
}

export function underScreenBar(design:'ctrl'|'tesstudio'){
  const g=new T.Group();g.name='under-screen-controls';
  at(g,box(.349,.033,.022,plastic(),.005),0,-.135,0);
  if(design==='ctrl'){
    // Ctrl-Platform: two metal end dials and eight narrow centre buttons.
    for(const x of [-.115,.115])at(g,dial(.014,.018),x,-.132,-.018);
    for(let i=0;i<8;i++){
      const x=-.075+i*.0214;at(g,box(.013,.003,.002,metal(),.001),x,-.142,-.013);
      at(g,box(.003,.004,.0008,new T.MeshBasicMaterial({color:'#b8c7cf'}),.0006),x,-.133,-.012);
    }
  }else{
    // Tesstudio 3.0: a central LCD dial and ten individual silver rocker keys.
    at(g,dial(.020,.023,true),0,-.134,-.021);
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const key=at(g,box(.019,.008,.010,metal(),.0015),side*(.043+i*.026),-.136,-.014);key.rotation.x=-.22;
      at(g,box(.015,.001,.001,new T.MeshBasicMaterial({color:'#dbe1e5'}),.0003),side*(.043+i*.026),-.138,-.021);
    }
  }
  return g;
}

export function s3xyButtons(count=4){
  const g=new T.Group();const material=plastic();material.side=T.DoubleSide;
  for(let i=0;i<count;i++){
    const shape=new T.Shape();shape.moveTo(-.019,-.012);shape.lineTo(.012,-.014);shape.quadraticCurveTo(.019,-.012,.019,-.006);shape.lineTo(.011,.017);shape.quadraticCurveTo(.008,.021,.003,.018);shape.lineTo(-.018,.006);shape.quadraticCurveTo(-.022,.002,-.019,-.012);
    const button=new T.Group();const bezel=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.004,bevelEnabled:true,bevelSize:.0015,bevelThickness:.001,bevelSegments:3}),metal());button.add(bezel);
    const face=new T.Mesh(new T.ShapeGeometry(shape,20),material);face.scale.set(.86,.86,1);face.position.z=.0066;button.add(face);
    button.rotation.x=-Math.PI/2+.25;button.rotation.z=i%2?Math.PI:0;button.position.set((i-(count-1)/2)*.046,.645,.065);g.add(button);
  }
  return g;
}

export function s3xyKnob(){
  const g=new T.Group();
  at(g,box(.241,.006,.083,plastic(),.007),0,.632,-.21);
  const knob=dial(.033,.023,true);knob.rotation.x=Math.PI/2;at(g,knob,0,.649,-.21);
  for(const x of [-.079,.079]){
    at(g,box(.058,.002,.051,plastic(),.009),x,.637,-.21);
    at(g,box(.038,.002,.003,metal(),.001),x,.639,-.21);
  }
  return g;
}

function dash(){
  const g=new T.Group();g.position.set(-.43,1.037,.49);
  at(g,box(.230,.083,.018,plastic(),.007),0,0,0);
  at(g,box(.218,.072,.002,glass(),.004),0,0,-.011);
  at(g,box(.071,.026,.066,plastic(),.008),0,-.049,.01);
  const cyan=new T.MeshBasicMaterial({color:'#7ad9ee'}),muted=new T.MeshBasicMaterial({color:'#566a77'});
  const ring=new T.Mesh(new T.TorusGeometry(.025,.0012,8,64),cyan);ring.position.z=-.013;g.add(ring);
  for(const side of [-1,1])for(let i=0;i<3;i++)at(g,box(.033,.002,.001,muted,.0005),side*.074,.018-i*.017,-.013);
  const car=box(.009,.022,.001,new T.MeshBasicMaterial({color:'#ecf1f3'}),.003);car.position.set(0,0,-.013);g.add(car);
  return g;
}

export function applyCabinAccessory(studio:VehicleStudio,id:string):{object:T.Object3D;animate?: (seconds:number)=>void}|undefined{
  if(!cabinGeometryProducts.has(id))return;
  if(!studio.vehicle.getObjectByName('stock-centre-screen'))return;
  const group=new T.Group();
  const screen=studio.vehicle.getObjectByName('stock-centre-screen')!;
  if(id==='physical-controls-s3xy-ecosystem--1')group.add(s3xyKnob());
  else if(id==='physical-controls-s3xy-ecosystem--2'||id==='physical-controls-s3xy-ecosystem--4')group.add(s3xyButtons(id.endsWith('--2')?4:2));
  else if(id==='physical-controls-s3xy-ecosystem--6'||id==='physical-controls-s3xy-ecosystem--7'){
    const bar=underScreenBar(id.endsWith('--6')?'ctrl':'tesstudio');group.add(bar);
    const offset=new T.Matrix4().makeTranslation(0,-.017,-.034);
    return{object:group,animate:()=>{screen.updateWorldMatrix(true,false);bar.matrix.copy(screen.matrixWorld).multiply(offset);bar.matrixAutoUpdate=false;}};
  }else if(id.startsWith('driver-display-instrument-cluster--'))group.add(dash());
  else if(id==='main-screen-swivel--1'){
    const mount=box(.055,.048,.069,metal(),.01);at(group,mount,0,.88,.52);
    return{object:group,animate:seconds=>{screen.rotation.y=.28*Math.sin(seconds*Math.PI/3);screen.rotation.x=.07*Math.sin(seconds*Math.PI/6);studio.host.dataset.swivelAngle=screen.rotation.y.toFixed(3);}};
  }else if(id==='blind-spot-monitoring--1'){
    // The BSM indicators live on the Dash face, rather than floating in the cabin.
    const material=new T.MeshBasicMaterial({color:'#ffaf32'});
    for(const side of [-1,1]){const icon=new T.Mesh(new T.RingGeometry(.004,.006,3),material);icon.position.set(-.43+side*.10,1.04,.476);icon.rotation.y=Math.PI;group.add(icon);}
    return{object:group,animate:seconds=>{const pulse=.5+.5*Math.sin(seconds*3);material.color.setRGB(1,.30+.30*pulse,.025);group.visible=pulse>.2;studio.host.dataset.bsmPhase=pulse.toFixed(3);}};
  }else return;
  return{object:group};
}
