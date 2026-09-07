import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export function upholstery(color='#15191c'){
  const data=new Uint8Array(128*128*4);let seed=3827;
  for(let i=0;i<128*128;i++){seed=(seed*1664525+1013904223)>>>0;const v=100+(seed%90);data.set([v,v,v,255],i*4);}
  const grain=new T.DataTexture(data,128,128);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(12,12);grain.needsUpdate=true;
  return new T.MeshPhysicalMaterial({color,roughness:.76,bumpMap:grain,bumpScale:.00045,clearcoat:.08});
}
function rounded(w:number,h:number,d:number,m:T.Material,r:number){return new T.Mesh(new RoundedBoxGeometry(w,h,d,8,r),m);}
function at(g:T.Object3D,m:T.Object3D,x:number,y:number,z:number){m.position.set(x,y,z);g.add(m);return m;}
function seam(points:number[][]){return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p as [number,number,number]))),50,.00085,5,false),new T.MeshStandardMaterial({color:'#51565a',roughness:.93}));}

function backrest(width:number,mat:T.Material){
  const g=new T.Group(),w=width/2;
  const outline=new T.Shape();outline.moveTo(-w+.035,0);outline.quadraticCurveTo(-w,-.005,-w,.06);outline.lineTo(-w-.006,.22);outline.quadraticCurveTo(-w-.015,.38,-w+.017,.48);outline.quadraticCurveTo(-w+.044,.535,-w+.10,.55);outline.lineTo(w-.10,.55);outline.quadraticCurveTo(w-.034,.54,w-.014,.48);outline.quadraticCurveTo(w+.01,.36,w,.20);outline.lineTo(w,.06);outline.quadraticCurveTo(w,.008,w-.035,0);outline.closePath();
  const geo=new T.ExtrudeGeometry(outline,{depth:.061,bevelEnabled:true,bevelSize:.022,bevelThickness:.024,bevelSegments:8,curveSegments:40});
  const p=geo.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>.03)p.setZ(i,p.getZ(i)+.024*Math.cos(p.getX(i)/w*Math.PI/2)*Math.sin(p.getY(i)/.55*Math.PI));geo.computeVertexNormals();
  geo.deleteAttribute('normal');const smooth=mergeVertices(geo,.00001);smooth.computeVertexNormals();geo.dispose();g.add(new T.Mesh(smooth,mat));
  for(const side of [-1,1]){const bolster=rounded(.080,.43,.061,mat,.035);bolster.position.set(side*(w-.038),.265,.064);bolster.rotation.z=-side*.033;g.add(bolster);g.add(seam([[side*(w-.085),.07,.095],[side*(w-.080),.26,.118],[side*(w-.090),.46,.096]]));}
  const head=at(g,rounded(.215,.185,.105,mat,.067),0,.63,.018);head.rotation.x=-.08;
  g.add(seam([[-.077,.568,.072],[0,.556,.074],[.077,.568,.072]]));
  return g;
}

export function cabinSeats(){
  const g=new T.Group();g.name='stock-seats';const mat=upholstery();
  for(const side of [-1,1]){
    const seat=new T.Group();seat.name=side<0?'driver-seat':'passenger-seat';seat.position.set(side*.432,0,-.29);g.add(seat);
    at(seat,rounded(.43,.075,.48,mat,.044),0,.506,0);
    for(const s of [-1,1]){const bolster=at(seat,rounded(.088,.105,.43,mat,.041),s*.205,.544,-.005);bolster.rotation.z=s*.08;seat.add(seam([[s*.153,.552,.195],[s*.151,.567,0],[s*.15,.55,-.185]]));}
    seat.add(seam([[-.149,.548,.186],[0,.552,.204],[.149,.548,.186]]));
    const back=at(seat,backrest(.435,mat),0,.535,-.238);back.rotation.x=-.105;
    for(const x of [-.14,.14])at(seat,rounded(.025,.035,.55,new T.MeshStandardMaterial({color:'#0b0e10',metalness:.5,roughness:.5}),.006),x,.29,0);
    at(seat,rounded(.35,.115,.36,new T.MeshStandardMaterial({color:'#15181a',roughness:.8}),.03),0,.391,-.05);
  }
  const rear=new T.Group();rear.name='rear-seat-backrests';rear.position.set(0,.555,-1.285);g.add(rear);
  for(const x of [-.433,0,.433]){
    const back=backrest(x===0?.35:.418,mat);back.position.x=x;back.rotation.x=-.10;if(x===0)back.scale.y=.92;rear.add(back);
    at(g,rounded(x===0?.36:.435,.091,.42,mat,.043),x,.51,-1.045);
  }
  return g;
}
