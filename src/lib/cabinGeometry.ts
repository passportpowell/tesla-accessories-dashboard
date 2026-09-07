import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cabinSeats, upholstery } from './cabinSeats';
import {cutBox} from './geometryCut';

const leather=()=>upholstery();
const satin=()=>new T.MeshStandardMaterial({color:'#353a40',roughness:.46,metalness:.25});
function box(w:number,h:number,d:number,m:T.Material,r=.01){return new T.Mesh(new RoundedBoxGeometry(w,h,d,5,r),m);}
function put<TObject extends T.Object3D>(root:T.Object3D,o:TObject,x:number,y:number,z:number){o.position.set(x,y,z);root.add(o);return o;}
export function stockScreen(){
  const g=new T.Group();g.name='stock-centre-screen';g.position.set(0,1.035,.3);
  g.add(box(.354,.225,.017,satin(),.012));
  const glass=new T.MeshPhysicalMaterial({color:'#10181d',roughness:.19,metalness:.12,clearcoat:1});
  put(g,box(.339,.211,.003,glass,.008),0,0,-.010);
  // The face is a screen surface on a physical housing, not a product photo overlay.
  const ui=new T.Group();ui.position.z=-.012;
  const white=new T.MeshBasicMaterial({color:'#dbe4e7'}),muted=new T.MeshBasicMaterial({color:'#59707b'});
  for(let i=0;i<5;i++)put(ui,box(.012,.002,.001,muted,.0005),-.075+i*.038,-.09,0);
  put(ui,box(.001,.169,.001,muted,.0002),.045,.009,0);
  for(let i=0;i<4;i++){const road=put(ui,box(.13,.001,.001,muted,.0002),-.042,-.04+i*.03,0);road.rotation.z=.18;}
  put(ui,box(.023,.047,.001,white,.009),.099,.018,0);
  g.add(ui);
  const stem=box(.045,.10,.045,satin(),.009);stem.position.set(0,-.13,.04);g.add(stem);
  return g;
}
function steeringWheel(){
  const group=new T.Group();group.name='stock-steering-wheel';group.position.set(-.43,1.03,.24);group.rotation.x=-.18;
  const mat=leather(),metal=new T.MeshStandardMaterial({color:'#9aa1a5',metalness:.7,roughness:.34});
  const rim=new T.Mesh(new T.TorusGeometry(.173,.0155,20,128),mat);group.add(rim);
  const hub=new T.Shape();hub.moveTo(-.105,.046);hub.quadraticCurveTo(-.09,.07,-.048,.07);hub.lineTo(.05,.07);hub.quadraticCurveTo(.105,.066,.113,.037);hub.lineTo(.064,-.025);hub.quadraticCurveTo(.012,-.077,-.035,-.036);hub.closePath();
  const centre=new T.Mesh(new T.ExtrudeGeometry(hub,{depth:.034,bevelEnabled:true,bevelSize:.012,bevelThickness:.009,bevelSegments:5,curveSegments:24}),mat);centre.position.z=-.03;group.add(centre);
  for(const side of [-1,1]){const spoke=put(group,box(.07,.042,.023,mat,.012),side*.12,.025,0);spoke.rotation.z=side*.23;const button=put(group,box(.011,.021,.006,satin(),.004),side*.095,.022,-.042);button.name=side<0?'right-scroll-wheel':'left-scroll-wheel';}
  const lower=put(group,box(.032,.12,.02,metal,.01),0,-.097,.003);lower.rotation.z=.06;
  put(group,box(.019,.11,.022,mat,.007),0,-.092,-.003);
  const column=put(group,new T.Mesh(new T.CylinderGeometry(.045,.054,.16,32),mat),0,0,.10);column.rotation.x=Math.PI/2;
  return group;
}
export function consoleBody(){
  const g=new T.Group();g.name='stock-centre-console';
  const shell=box(.285,.26,.94,leather(),.055);put(g,shell,0,.415,-.31);
  const top=box(.27,.018,.82,satin(),.012);put(g,top,0,.556,-.29);
  const bin=new T.Box3(new T.Vector3(-.111,.475,-.778),new T.Vector3(.111,.7,-.474));
  const panels:T.Mesh[]=[shell,top];
  for(const part of panels){part.geometry.translate(...part.position.toArray());part.position.set(0,0,0);const cut=cutBox(part.geometry,bin);part.geometry.dispose();cut.inside.dispose();part.geometry=cut.outside;}
  const liner=new T.MeshStandardMaterial({color:'#0d1012',roughness:1});
  put(g,box(.221,.006,.30,liner,.004),0,.475,-.626);
  for(const x of [-.111,.111])put(g,box(.006,.081,.30,liner,.002),x,.515,-.626);
  for(const z of [-.777,-.475])put(g,box(.221,.081,.006,liner,.002),0,.515,z);
  const pad=box(.26,.25,.026,leather(),.018);pad.rotation.x=.62;put(g,pad,0,.68,.20);pad.name='stock-charging-pad';
  for(const x of [-.059,.059]){const channel=box(.106,.192,.006,new T.MeshStandardMaterial({color:'#141719',roughness:.93}),.015);channel.rotation.x=.62;put(g,channel,x,.682,.182);}
  put(g,box(.24,.009,.255,satin(),.006),0,.572,-.037).name='console-storage-lid';
  put(g,box(.16,.004,.013,new T.MeshStandardMaterial({color:'#a0a6aa',metalness:.65,roughness:.3}),.002),0,.580,-.157);
  for(const x of [-.066,.066]){
    const rim=put(g,new T.Mesh(new T.TorusGeometry(.052,.005,12,64),satin()),x,.579,-.31);rim.rotation.x=Math.PI/2;
    const hole=put(g,new T.Mesh(new T.CircleGeometry(.049,64),new T.MeshStandardMaterial({color:'#050607',roughness:.9})),x,.573,-.31);hole.rotation.x=-Math.PI/2;
  }
  put(g,box(.266,.085,.34,leather(),.04),0,.622,-.632).name='stock-armrest';
  for(const x of [-.11,.11])put(g,box(.001,.002,.27,new T.MeshStandardMaterial({color:'#535658',roughness:1}),.0003),x,.665,-.632);
  put(g,box(.18,.075,.015,satin(),.01),0,.435,-.788);
  for(let i=0;i<5;i++)put(g,box(.15,.003,.003,new T.MeshStandardMaterial({color:'#090c0e',roughness:.7}),.001),0,.409+i*.012,-.799);
  return g;
}

function loftAcrossDash(profile:number[][],material:T.Material){
  const positions:number[]=[],indices:number[]=[],uv:number[]=[];const n=profile.length;
  for(let i=0;i<=64;i++){const x=-.73+1.46*i/64,curve=1-(x/.73)**2;
    for(let j=0;j<n;j++){const [y,z]=profile[j];positions.push(x,y-.018*(1-curve),z+.36+.045*curve);uv.push(i/64,j/n);}
    if(i<64)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return new T.Mesh(geo,material);
}
export function walnut(){
  const data=new Uint8Array(512*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<512;x++){
    const grain=Math.sin(y*3.1+Math.sin(x*.024)*1.5+Math.sin(x*.077)*.22)*.5+.5;
    const fine=Math.sin(y*17.17+x*.157)*.5+.5,v=.76+grain*.16+fine*.08;
    data.set([164*v,134*v,100*v,255],(y*512+x)*4);
  }
  const texture=new T.DataTexture(data,512,128);texture.needsUpdate=true;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;texture.wrapS=texture.wrapT=T.RepeatWrapping;
  return new T.MeshStandardMaterial({map:texture,roughness:.62,side:T.DoubleSide});
}
function dashboard(){
  const g=new T.Group();g.name='stock-dashboard';
  const dashMat=leather();dashMat.side=T.DoubleSide;
  g.add(loftAcrossDash([[.77,.08],[.90,.065],[.93,.11],[.955,.28],[1.01,.51],[1.016,.73],[.94,.84],[.64,.73],[.64,.36]],dashMat));
  const wood=walnut();
  g.add(loftAcrossDash([[.90,.062],[.946,.088],[.954,.2],[.936,.22]],wood));
  g.add(loftAcrossDash([[.954,.19],[.96,.19],[.974,.28],[.968,.28]],new T.MeshStandardMaterial({color:'#080b0d',roughness:.7,side:T.DoubleSide})));
  const glove=put(g,box(.55,.153,.006,leather(),.012),.39,.798,.440);glove.name='stock-glovebox-lid';glove.visible=false;
  // Passenger and driver floor wells meet the dash, avoiding open hull gaps.
  for(const x of [-.43,.43]){put(g,box(.52,.018,.80,leather(),.008),x,.25,.30);put(g,box(.52,.39,.028,leather(),.012),x,.445,.73);}
  for(const [x,w,h]of [[-.45,.075,.066],[-.58,.034,.105]]){const pedal=put(g,box(w,h,.012,new T.MeshStandardMaterial({color:'#111518',roughness:.94}),.009),x,.34,.53);pedal.rotation.x=-.18;}
  return g;
}
function doorPanels(){
  const group=new T.Group();group.name='stock-interior-doors';
  for(const side of [-1,1]){
    const door=new T.Group();door.name=side<0?'driver-door-trim':'passenger-door-trim';group.add(door);
    const shape=new T.Shape();shape.moveTo(-.88,.36);shape.quadraticCurveTo(-.86,.32,-.77,.32);shape.lineTo(.58,.32);shape.quadraticCurveTo(.72,.36,.74,.51);shape.lineTo(.70,1.08);shape.quadraticCurveTo(.37,1.07,-.1,1.055);shape.lineTo(-.82,1.03);shape.closePath();
    const geom=new T.ExtrudeGeometry(shape,{depth:.036,bevelEnabled:true,bevelSize:.009,bevelThickness:.008,bevelSegments:5,curveSegments:24});
    const p=geom.attributes.position;for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i),d=p.getZ(i);p.setXYZ(i,side*(.747-d),y,z);}geom.computeVertexNormals();door.add(new T.Mesh(geom,leather()));
    const trim=put(door,box(.022,.037,.73,walnut(),.008),side*.716,.94,.26);
    trim.rotation.x=-.028;
    const arm=put(door,box(.095,.068,.72,leather(),.028),side*.666,.665,-.08);arm.rotation.x=.025;
    const handle=put(door,box(.057,.055,.31,satin(),.02),side*.67,.755,.32);handle.rotation.x=-.48;
    put(door,box(.009,.028,.092,new T.MeshStandardMaterial({color:'#0b0e10',roughness:.7}),.007),side*.66,.832,.405);
    for(let i=0;i<4;i++)put(door,box(.02,.003,.023,satin(),.004),side*.643,.702,.12-i*.032);
    const speaker=put(door,new T.Mesh(new T.CircleGeometry(.135,64),new T.MeshStandardMaterial({color:'#111416',roughness:1,side:T.DoubleSide})),side*.70,.46,.40);speaker.rotation.y=Math.PI/2;speaker.scale.y=.82;
    const pocket=put(door,box(.052,.102,.67,new T.MeshStandardMaterial({color:'#121619',roughness:.95}),.032),side*.689,.427,-.25);pocket.rotation.x=.04;
  }
  return group;
}

/** Remove warped generated controls and replace them with independent, editable parts. */
export function buildCabin(){
  const replacements=new T.Group();replacements.name='precision-cabin-parts';
  replacements.add(dashboard(),doorPanels(),stockScreen(),steeringWheel(),consoleBody(),cabinSeats());
  put(replacements,box(1.42,.022,2.16,leather(),.01),0,.26,-.45);
  return replacements;
}
